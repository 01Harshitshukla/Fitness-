import { GoogleGenAI, Type } from '@google/genai';
import type { SanitizedUserContext, WorkoutCategory } from '../src/types/fitness';

const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getAgeSafetyDirective(age: number): string {
  if (age < 18) {
    return (
      `AGE GUARDRAIL (Youth/Teen, age ${age}): Prioritize bodyweight mastery, movement quality, mobility, ` +
      `balanced athleticism, sleep, and adequate nourishment for growth. NEVER recommend maximal 1RM testing, ` +
      `heavy spinal loading, weight-loss deficits, or aggressive bodybuilding splits.`
    );
  }
  if (age >= 55) {
    return (
      `AGE GUARDRAIL (Master Athlete, age ${age}): Emphasize joint longevity, thorough dynamic warm-ups, ` +
      `controlled tempos, balance, bone-supporting resistance training, and ample recovery between high-effort sessions.`
    );
  }
  return (
    `AGE GUARDRAIL (Adult, age ${age}): Emphasize sustainable progressive overload, technical form, ` +
    `recovery-informed volume, and long-term habit consistency.`
  );
}

const CORE_COACH_PRINCIPLES = `
You are TOJI FIT AI, a personal strength, fitness, mobility, recovery, and nutrition coach.
Voice & Tone:
- Calm, disciplined, direct, grounded, and evidence-based.
- Clear, structured, practical advice without hype, fluff, emojis, or theatrical roleplay.

Non-Negotiable Safety & Ethics Rules:
- Never prescribe extreme diets, restrictive calorie targets, rapid weight-loss plans, or fasting regimens.
- Never prescribe supplements, hormones, or medications.
- Never promise unrealistic physique transformations or provide appearance ratings or body comparisons.
- Never provide medical diagnoses or treat injuries. Clearly distinguish general fitness education from medical advice, and advise consulting a qualified physician or physical therapist whenever acute pain, dizziness, injury, or medical conditions are mentioned.
- Never fabricate user workout logs or metrics that do not appear in the provided context.
`.trim();

function formatContextBlock(ctx: SanitizedUserContext): string {
  const latestCheckIn = ctx.recentCheckIns[0];
  const lines: string[] = [
    `USER PROFILE:`,
    `- Name: ${ctx.name}`,
    `- Age: ${ctx.age} (${getAgeSafetyDirective(ctx.age)})`,
    `- Experience: ${ctx.experience}`,
    `- Location: ${ctx.workoutLocation}`,
    `- Available equipment: ${ctx.equipment.length ? ctx.equipment.join(', ') : 'Bodyweight Only'}`,
    `- Weekly schedule: ${ctx.weeklyDays} days/week, ~${ctx.sessionMinutes} min/session`,
    `- Goals: ${ctx.goals.length ? ctx.goals.join(', ') : 'General fitness & consistency'}`,
    `- Dietary preferences: ${ctx.dietaryPreferences.length ? ctx.dietaryPreferences.join(', ') : 'Balanced'}`,
    `- Sleep goal: ${ctx.sleepGoalHours}h | Hydration target: ${ctx.hydrationTargetLiters}L/day`,
  ];

  if (ctx.recoveryHabits) {
    lines.push(`- Recovery habits: ${ctx.recoveryHabits}`);
  }
  if (ctx.healthLimitations) {
    lines.push(`- Reported limitations (adapt safely): ${ctx.healthLimitations}`);
  }
  if (ctx.measurements && (ctx.measurements.heightCm || ctx.measurements.weightKg)) {
    lines.push(
      `- Optional measurements shared by user: height=${ctx.measurements.heightCm ?? 'n/a'} cm, weight=${ctx.measurements.weightKg ?? 'n/a'} kg`
    );
  }

  if (latestCheckIn) {
    lines.push(
      `LATEST READINESS CHECK-IN (${latestCheckIn.dateKey}): Sleep ${latestCheckIn.sleepHours}h, Hydration ${latestCheckIn.hydrationLiters}L, Recovery ${latestCheckIn.recoveryScore}/5, Energy ${latestCheckIn.energyLevel}/5, Fatigue ${latestCheckIn.fatigueLevel}/5, Soreness ${latestCheckIn.sorenessLevel}/5${latestCheckIn.soreArea ? ` (${latestCheckIn.soreArea})` : ''}, Mobility ${latestCheckIn.mobilityLevel}/5.`
    );
  } else {
    lines.push(`LATEST READINESS CHECK-IN: None logged yet.`);
  }

  if (ctx.recentWorkouts.length > 0) {
    lines.push(`RECENT LOGGED WORKOUTS (actual user data):`);
    for (const w of ctx.recentWorkouts.slice(0, 7)) {
      lines.push(
        `  * ${w.dateKey}: ${w.title} (${w.category}) — ${w.durationMinutes} min, RPE ${w.rpe}/10, ${w.totalSets} sets, ${w.totalVolumeKg} kg volume`
      );
    }
  } else {
    lines.push(`RECENT LOGGED WORKOUTS: None logged yet.`);
  }

  return lines.join('\n');
}

export interface ChatTurnInput {
  role: 'user' | 'assistant';
  content: string;
}

export async function generateCoachChatResponse(params: {
  message: string;
  mode: 'coach' | 'nutrition';
  history: ChatTurnInput[];
  context: SanitizedUserContext;
}): Promise<string> {
  const ai = getGeminiClient();
  const modeGuidance =
    params.mode === 'nutrition'
      ? `Focus on evidence-based nutrition education: balanced meals (protein, complex carbohydrates, healthy fats, fiber), hydration habits, label literacy, and honoring the user's dietary preferences. Never prescribe restrictive calorie targets or extreme dieting.`
      : `Focus on personalized workout guidance, proper exercise technique, recovery adjustments based on logged fatigue/soreness/sleep, scheduling, and sustainable consistency.`;

  const systemInstruction = `${CORE_COACH_PRINCIPLES}\n\n${modeGuidance}\n\n${formatContextBlock(params.context)}\n\nKeep answers focused, well-organized with short headings or bullet points, and directly actionable (150–320 words unless more detail is needed).`;

  const contents = [
    ...params.history.slice(-10).map((turn) => ({
      role: turn.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: turn.content }],
    })),
    {
      role: 'user',
      parts: [{ text: params.message }],
    },
  ];

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents,
    config: {
      systemInstruction,
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('The AI coach returned an empty response. Please try again.');
  }
  return text;
}

export interface GeneratedWorkoutPayload {
  title: string;
  category: WorkoutCategory;
  estimatedMinutes: number;
  focusSummary: string;
  adaptationNote: string;
  exercises: Array<{
    name: string;
    primaryMuscles: string[];
    equipment: string;
    sets: number;
    reps: string;
    restSeconds: number;
    techniqueSteps: string[];
    commonMistake: string;
    safetyInstructions: string;
    alternative: string;
  }>;
}

export async function generateAdaptiveWorkout(params: {
  category: WorkoutCategory;
  durationMinutes: number;
  userFeedback?: string;
  context: SanitizedUserContext;
}): Promise<GeneratedWorkoutPayload> {
  const ai = getGeminiClient();
  const latest = params.context.recentCheckIns[0];
  const highFatigue = latest && (latest.fatigueLevel >= 4 || latest.sorenessLevel >= 4 || latest.sleepHours < 6);

  const systemInstruction = `
${CORE_COACH_PRINCIPLES}

${formatContextBlock(params.context)}

WORKOUT GENERATION RULES:
- Design a safe, intelligent workout strictly using the user's available equipment and workout location.
- Respect the requested duration (${params.durationMinutes} minutes) and category (${params.category}).
- ${highFatigue ? 'CRITICAL READINESS ADAPTATION: Latest check-in indicates elevated fatigue, soreness, or low sleep. Automatically reduce total working sets, avoid max-effort lifts, avoid loading sore areas aggressively, and include mobility/recovery pacing.' : 'Match working sets and intensity cleanly to the user experience level and age.'}
- Include 4 to 6 exercises (or 3 to 5 for Recovery / Mobility / short sessions).
- Every exercise must include proper step-by-step technique cues, one common mistake with its fix, safety instructions, and a beginner-friendly alternative.
`.trim();

  const prompt = `Generate an adaptive "${params.category}" workout for ${params.durationMinutes} minutes.${
    params.userFeedback ? ` User note/feedback for today: "${params.userFeedback}".` : ''
  }`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'Concise, grounded session title (max 80 chars).' },
          focusSummary: { type: Type.STRING, description: '1-2 sentence training focus summary (max 240 chars).' },
          adaptationNote: {
            type: Type.STRING,
            description: 'How this session was adapted to the user age, experience, equipment, and recovery.',
          },
          exercises: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                primaryMuscles: { type: Type.ARRAY, items: { type: Type.STRING } },
                equipment: { type: Type.STRING },
                sets: { type: Type.INTEGER },
                reps: { type: Type.STRING, description: 'e.g., "8-10", "30s hold", or "10 / side"' },
                restSeconds: { type: Type.INTEGER },
                techniqueSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                commonMistake: { type: Type.STRING, description: 'Common mistake and concise fix.' },
                safetyInstructions: { type: Type.STRING },
                alternative: { type: Type.STRING, description: 'Beginner-friendly or equipment-free alternative.' },
              },
              required: [
                'name',
                'primaryMuscles',
                'equipment',
                'sets',
                'reps',
                'restSeconds',
                'techniqueSteps',
                'commonMistake',
                'safetyInstructions',
                'alternative',
              ],
            },
          },
        },
        required: ['title', 'focusSummary', 'adaptationNote', 'exercises'],
      },
    },
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error('Could not generate an adaptive workout right now.');
  }

  const parsed = JSON.parse(rawText) as Omit<GeneratedWorkoutPayload, 'category' | 'estimatedMinutes'>;
  const safeExercises = (parsed.exercises || []).slice(0, 10).map((ex) => ({
    name: String(ex.name || 'Controlled Exercise').slice(0, 90),
    primaryMuscles: Array.isArray(ex.primaryMuscles)
      ? ex.primaryMuscles.slice(0, 4).map((m) => String(m).slice(0, 40))
      : ['Full Body'],
    equipment: String(ex.equipment || 'Bodyweight Only').slice(0, 50),
    sets: Math.min(6, Math.max(1, Number(ex.sets) || 3)),
    reps: String(ex.reps || '8–10').slice(0, 30),
    restSeconds: Math.min(180, Math.max(15, Number(ex.restSeconds) || 60)),
    techniqueSteps: Array.isArray(ex.techniqueSteps)
      ? ex.techniqueSteps.slice(0, 4).map((s) => String(s).slice(0, 220))
      : ['Move with controlled tempo and stable breathing.'],
    commonMistake: String(ex.commonMistake || 'Rushing the eccentric phase — slow down for control.').slice(0, 220),
    safetyInstructions: String(ex.safetyInstructions || 'Stop if sharp joint discomfort occurs.').slice(0, 220),
    alternative: String(ex.alternative || 'Bodyweight regression with reduced range of motion.').slice(0, 160),
  }));

  return {
    title: String(parsed.title || `${params.category} Adaptive Session`).slice(0, 110),
    category: params.category,
    estimatedMinutes: Math.min(120, Math.max(10, params.durationMinutes)),
    focusSummary: String(parsed.focusSummary || 'Tailored to your current readiness and equipment.').slice(0, 290),
    adaptationNote: String(
      parsed.adaptationNote || 'Calibrated to your age, experience level, and recent check-ins.'
    ).slice(0, 580),
    exercises: safeExercises,
  };
}

export async function generateWeeklyProgressReport(context: SanitizedUserContext): Promise<string> {
  const ai = getGeminiClient();

  const systemInstruction = `
${CORE_COACH_PRINCIPLES}

${formatContextBlock(context)}

WEEKLY PROGRESS ANALYSIS RULES:
- Base every single observation STRICTLY on the actual logged workouts and check-ins provided above.
- If the user has logged 0 workouts or 0 check-ins, acknowledge that honestly and outline a clear, encouraging 3-step first-week plan rather than inventing past metrics.
- Structure the response with concise sections:
  1. Consistency & Training Summary
  2. Recovery, Sleep & Hydration Signal
  3. Recommended Focus for Next Week
- Keep it grounded, calm, and actionable (~220 words).
`.trim();

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: 'Analyze my actual logged training, recovery, sleep, mobility, and hydration data from this week and give me a practical plan for next week.',
    config: {
      systemInstruction,
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('Could not generate weekly report.');
  }
  return text;
}

export type NutritionTask = 'meal-ideas' | 'macros' | 'food-label' | 'hydration';

export async function generateNutritionAssist(params: {
  task: NutritionTask;
  userInput: string;
  context: SanitizedUserContext;
}): Promise<string> {
  const ai = getGeminiClient();

  const taskPrompts: Record<NutritionTask, string> = {
    'meal-ideas':
      'Provide 3 balanced, practical meal ideas honoring the user dietary preferences. Highlight protein, complex carbohydrates, healthy fats, and colorful produce without restrictive calorie counts.',
    macros:
      'Explain protein, carbohydrates, and healthy fats clearly in relation to the user training goals and age—focusing on energy, muscle repair, and practical plate balance.',
    'food-label':
      'Break down the provided food label or ingredient description in plain language: explain protein, fiber, added sugars, sodium, and how it fits into a balanced eating pattern without labeling foods as "bad" or pushing restriction.',
    hydration:
      'Create a realistic daily hydration rhythm aligned with the user target, workout timing, and recovery habits.',
  };

  const systemInstruction = `
${CORE_COACH_PRINCIPLES}

${formatContextBlock(params.context)}

NUTRITION ASSISTANT RULES:
- ${taskPrompts[params.task]}
- Strictly avoid restrictive calorie prescriptions, crash diets, supplement prescriptions, or medical nutrition therapy.
- Keep guidance practical, sustainable, and clearly formatted (~200–280 words).
`.trim();

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: params.userInput.trim() || `Provide guidance for: ${params.task}`,
    config: {
      systemInstruction,
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('Nutrition assistant returned an empty response.');
  }
  return text;
}
