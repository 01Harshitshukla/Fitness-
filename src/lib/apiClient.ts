import { auth } from './firebase';
import type { CustomWorkoutExercise, SanitizedUserContext, WorkoutCategory } from '../types/fitness';

async function authenticatedPost<T>(endpoint: string, payload: unknown): Promise<T> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in before using AI coaching features.');
  }

  const idToken = await currentUser.getIdToken();
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const message =
      typeof data.error === 'string'
        ? data.error
        : `Request failed with status ${response.status}. Please try again.`;
    throw new Error(message);
  }
  return data as T;
}

export async function requestCoachChat(params: {
  message: string;
  mode: 'coach' | 'nutrition';
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  context: SanitizedUserContext;
}): Promise<string> {
  const data = await authenticatedPost<{ reply: string }>('/api/coach/chat', params);
  return data.reply;
}

export interface GeneratedAdaptiveWorkout {
  title: string;
  category: WorkoutCategory;
  estimatedMinutes: number;
  focusSummary: string;
  adaptationNote: string;
  exercises: CustomWorkoutExercise[];
}

export async function requestAdaptiveWorkout(params: {
  category: WorkoutCategory;
  durationMinutes: number;
  userFeedback?: string;
  context: SanitizedUserContext;
}): Promise<GeneratedAdaptiveWorkout> {
  const data = await authenticatedPost<{ workout: GeneratedAdaptiveWorkout }>(
    '/api/coach/generate-workout',
    params
  );
  return data.workout;
}

export async function requestWeeklyReport(context: SanitizedUserContext): Promise<string> {
  const data = await authenticatedPost<{ report: string }>('/api/coach/weekly-report', { context });
  return data.report;
}

export type NutritionAssistTask = 'meal-ideas' | 'macros' | 'food-label' | 'hydration';

export async function requestNutritionAssist(params: {
  task: NutritionAssistTask;
  userInput: string;
  context: SanitizedUserContext;
}): Promise<string> {
  const data = await authenticatedPost<{ guidance: string }>('/api/nutrition/assist', params);
  return data.guidance;
}
