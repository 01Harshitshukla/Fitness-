import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { requireFirebaseAuth } from './server/firebaseAuthMiddleware';
import { createSlidingWindowRateLimiter } from './server/rateLimiter';
import {
  generateAdaptiveWorkout,
  generateCoachChatResponse,
  generateNutritionAssist,
  generateWeeklyProgressReport,
  type ChatTurnInput,
  type NutritionTask,
} from './server/geminiCoach';
import { WORKOUT_CATEGORIES, type SanitizedUserContext, type WorkoutCategory } from './src/types/fitness';

const PORT = 3000;
const VALID_CATEGORIES = new Set<string>(WORKOUT_CATEGORIES);
const VALID_NUTRITION_TASKS = new Set<NutritionTask>(['meal-ideas', 'macros', 'food-label', 'hydration']);

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function validateAndSanitizeContext(raw: unknown): SanitizedUserContext | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const name = sanitizeString(obj.name, 80) || 'Athlete';
  const age = clampNumber(obj.age, 13, 100, 25);
  const experience =
    obj.experience === 'beginner' || obj.experience === 'intermediate' || obj.experience === 'advanced'
      ? obj.experience
      : 'beginner';
  const workoutLocation =
    obj.workoutLocation === 'home' || obj.workoutLocation === 'gym' || obj.workoutLocation === 'hybrid'
      ? obj.workoutLocation
      : 'home';

  const equipment = Array.isArray(obj.equipment)
    ? obj.equipment.slice(0, 20).map((e) => sanitizeString(e, 50)).filter(Boolean)
    : ['Bodyweight Only'];

  const goals = Array.isArray(obj.goals)
    ? obj.goals.slice(0, 8).map((g) => sanitizeString(g, 60)).filter(Boolean)
    : [];

  const dietaryPreferences = Array.isArray(obj.dietaryPreferences)
    ? obj.dietaryPreferences.slice(0, 10).map((d) => sanitizeString(d, 50)).filter(Boolean)
    : [];

  const recentWorkouts = Array.isArray(obj.recentWorkouts)
    ? obj.recentWorkouts.slice(0, 14).map((w) => {
        const rec = (w && typeof w === 'object' ? w : {}) as Record<string, unknown>;
        return {
          dateKey: sanitizeString(rec.dateKey, 10),
          title: sanitizeString(rec.title, 120),
          category: sanitizeString(rec.category, 40),
          durationMinutes: clampNumber(rec.durationMinutes, 1, 240, 30),
          rpe: clampNumber(rec.rpe, 1, 10, 6),
          totalSets: clampNumber(rec.totalSets, 0, 200, 0),
          totalVolumeKg: clampNumber(rec.totalVolumeKg, 0, 200000, 0),
        };
      })
    : [];

  const recentCheckIns = Array.isArray(obj.recentCheckIns)
    ? obj.recentCheckIns.slice(0, 14).map((c) => {
        const rec = (c && typeof c === 'object' ? c : {}) as Record<string, unknown>;
        return {
          dateKey: sanitizeString(rec.dateKey, 10),
          sleepHours: clampNumber(rec.sleepHours, 0, 24, 7),
          hydrationLiters: clampNumber(rec.hydrationLiters, 0, 12, 2),
          recoveryScore: clampNumber(rec.recoveryScore, 1, 5, 3),
          energyLevel: clampNumber(rec.energyLevel, 1, 5, 3),
          fatigueLevel: clampNumber(rec.fatigueLevel, 1, 5, 3),
          sorenessLevel: clampNumber(rec.sorenessLevel, 1, 5, 2),
          soreArea: sanitizeString(rec.soreArea, 80),
          mobilityLevel: clampNumber(rec.mobilityLevel, 1, 5, 3),
        };
      })
    : [];

  const measurementsRaw =
    obj.measurements && typeof obj.measurements === 'object'
      ? (obj.measurements as Record<string, unknown>)
      : null;

  return {
    name,
    age,
    experience,
    workoutLocation,
    equipment,
    weeklyDays: clampNumber(obj.weeklyDays, 1, 7, 3),
    sessionMinutes: clampNumber(obj.sessionMinutes, 15, 120, 45),
    goals,
    dietaryPreferences,
    sleepGoalHours: clampNumber(obj.sleepGoalHours, 4, 12, 8),
    hydrationTargetLiters: clampNumber(obj.hydrationTargetLiters, 1, 6, 2.5),
    recoveryHabits: sanitizeString(obj.recoveryHabits, 500),
    healthLimitations: sanitizeString(obj.healthLimitations, 500) || undefined,
    measurements: measurementsRaw
      ? {
          heightCm:
            measurementsRaw.heightCm != null ? clampNumber(measurementsRaw.heightCm, 100, 250, 170) : null,
          weightKg:
            measurementsRaw.weightKg != null ? clampNumber(measurementsRaw.weightKg, 30, 300, 70) : null,
        }
      : undefined,
    recentWorkouts,
    recentCheckIns,
  };
}

function formatApiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : 'Unexpected server error.';
  if (msg.includes('GEMINI_API_KEY')) {
    return {
      status: 503,
      message: 'AI coaching service is unavailable. Please ensure GEMINI_API_KEY is configured in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'AI coaching quota is temporarily busy. Please try again in a moment.',
    };
  }
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
    return {
      status: 503,
      message: 'AI service credentials could not be verified. Please check your key in Settings > Secrets.',
    };
  }
  return { status: 500, message: 'Unable to complete the AI coaching request right now. Please try again.' };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Minimal security headers compatible with AI Studio iframe embedding
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Public health check (non-sensitive)
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Protected AI endpoints: Firebase ID-token auth + sliding-window per-UID rate limiting
  const aiRateLimiter = createSlidingWindowRateLimiter({
    windowMs: 60_000,
    maxRequests: 20,
    keyPrefix: 'ai',
  });

  app.post('/api/coach/chat', requireFirebaseAuth, aiRateLimiter, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const message = sanitizeString(body.message, 2000);
      const mode = body.mode === 'nutrition' ? 'nutrition' : 'coach';
      const context = validateAndSanitizeContext(body.context);

      if (!message) {
        res.status(400).json({ error: 'Please enter a message for your coach.' });
        return;
      }
      if (!context) {
        res.status(400).json({ error: 'Valid user coaching context is required.' });
        return;
      }

      const history: ChatTurnInput[] = Array.isArray(body.history)
        ? body.history
            .slice(-12)
            .map((item) => {
              const turn = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
              const role: 'user' | 'assistant' = turn.role === 'assistant' ? 'assistant' : 'user';
              return { role, content: sanitizeString(turn.content, 2000) };
            })
            .filter((t) => t.content.length > 0)
        : [];

      const reply = await generateCoachChatResponse({ message, mode, history, context });
      res.json({ reply });
    } catch (err) {
      console.error('Error in /api/coach/chat:', err);
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/coach/generate-workout', requireFirebaseAuth, aiRateLimiter, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const categoryRaw = sanitizeString(body.category, 40);
      const category: WorkoutCategory = VALID_CATEGORIES.has(categoryRaw)
        ? (categoryRaw as WorkoutCategory)
        : 'Full Body';
      const durationMinutes = clampNumber(body.durationMinutes, 15, 120, 40);
      const userFeedback = sanitizeString(body.userFeedback, 400);
      const context = validateAndSanitizeContext(body.context);

      if (!context) {
        res.status(400).json({ error: 'Valid user profile context is required.' });
        return;
      }

      const workout = await generateAdaptiveWorkout({
        category,
        durationMinutes,
        userFeedback: userFeedback || undefined,
        context,
      });
      res.json({ workout });
    } catch (err) {
      console.error('Error in /api/coach/generate-workout:', err);
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/coach/weekly-report', requireFirebaseAuth, aiRateLimiter, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const context = validateAndSanitizeContext(body.context);
      if (!context) {
        res.status(400).json({ error: 'Valid user profile context is required.' });
        return;
      }

      const report = await generateWeeklyProgressReport(context);
      res.json({ report });
    } catch (err) {
      console.error('Error in /api/coach/weekly-report:', err);
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/nutrition/assist', requireFirebaseAuth, aiRateLimiter, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const taskRaw = sanitizeString(body.task, 30) as NutritionTask;
      const task: NutritionTask = VALID_NUTRITION_TASKS.has(taskRaw) ? taskRaw : 'meal-ideas';
      const userInput = sanitizeString(body.userInput, 2000);
      const context = validateAndSanitizeContext(body.context);

      if (!context) {
        res.status(400).json({ error: 'Valid user profile context is required.' });
        return;
      }

      const guidance = await generateNutritionAssist({ task, userInput, context });
      res.json({ guidance });
    } catch (err) {
      console.error('Error in /api/nutrition/assist:', err);
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TOJI FIT AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
