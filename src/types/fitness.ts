export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type WorkoutLocation = 'home' | 'gym' | 'hybrid';
export type UnitSystem = 'metric' | 'imperial';

export type WorkoutCategory =
  | 'Full Body'
  | 'Upper Body'
  | 'Lower Body'
  | 'Push / Pull / Legs'
  | 'Core & Stability'
  | 'Mobility'
  | 'Cardio & Endurance'
  | 'Recovery';

export const WORKOUT_CATEGORIES: WorkoutCategory[] = [
  'Full Body',
  'Upper Body',
  'Lower Body',
  'Push / Pull / Legs',
  'Core & Stability',
  'Mobility',
  'Cardio & Endurance',
  'Recovery',
];

export const EQUIPMENT_OPTIONS: string[] = [
  'Bodyweight Only',
  'Dumbbells',
  'Barbell & Plates',
  'Pull-Up Bar',
  'Resistance Bands',
  'Kettlebell',
  'Bench',
  'Cable Machine',
  'Cardio Machine / Rower',
  'Foam Roller & Mat',
];

export const GOAL_OPTIONS: string[] = [
  'Build Functional Strength',
  'Improve Muscular Endurance',
  'Increase Mobility & Joint Health',
  'Build Cardio Conditioning',
  'Maintain Long-Term Consistency',
  'Support Energy & Recovery',
];

export const DIETARY_OPTIONS: string[] = [
  'No Specific Restriction',
  'High-Protein Balanced',
  'Vegetarian',
  'Vegan',
  'Pescatarian',
  'Dairy-Free',
  'Gluten-Free',
  'Halal',
  'Whole-Food Focused',
];

export interface UserProfile {
  userId: string;
  name: string;
  age: number;
  experience: ExperienceLevel;
  workoutLocation: WorkoutLocation;
  equipment: string[];
  weeklyDays: number;
  sessionMinutes: number;
  goals: string[];
  dietaryPreferences: string[];
  sleepGoalHours: number;
  recoveryHabits: string;
  healthLimitations: string;
  unitSystem: UnitSystem;
  hydrationTargetLiters: number;
  shareMeasurementsWithAI: boolean;
  shareLimitationsWithAI: boolean;
  onboardingCompleted: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PrivateMeasurements {
  userId: string;
  heightCm: number | null;
  weightKg: number | null;
  maskOnScreen: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CommonMistake {
  mistake: string;
  fix: string;
}

export interface ExerciseAlternative {
  name: string;
  reason: string;
}

export type VisualMotif =
  | 'barbell'
  | 'upper'
  | 'lower'
  | 'core'
  | 'mobility'
  | 'endurance'
  | 'recovery'
  | 'fullbody';

export interface ExerciseDetail {
  id: string;
  name: string;
  visualMotif: VisualMotif;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipment: string[];
  sets: number;
  reps: string;
  restSeconds: number;
  techniqueSteps: string[];
  commonMistakes: CommonMistake[];
  safetyInstructions: string;
  alternatives: ExerciseAlternative[];
}

export interface WorkoutTemplate {
  id: string;
  title: string;
  category: WorkoutCategory;
  visualMotif: VisualMotif;
  difficulty: ExperienceLevel;
  locationTags: WorkoutLocation[];
  estimatedMinutes: number;
  focusSummary: string;
  adaptationNote?: string;
  source: 'library' | 'ai-generated';
  exercises: ExerciseDetail[];
}

export interface LoggedExerciseRecord {
  name: string;
  setsCompleted: number;
  targetSets: number;
  reps: string;
  loadKg: number;
}

export interface WorkoutLog {
  id: string;
  userId: string;
  workoutId: string;
  title: string;
  category: WorkoutCategory;
  source: 'library' | 'ai-generated';
  durationMinutes: number;
  rpe: number;
  dateKey: string;
  notes: string;
  exercises: LoggedExerciseRecord[];
  totalSets: number;
  totalVolumeKg: number;
  createdAt?: unknown;
}

export interface CustomWorkoutExercise {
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
}

export interface CustomWorkout {
  id: string;
  userId: string;
  title: string;
  category: WorkoutCategory;
  estimatedMinutes: number;
  adaptationNote: string;
  focusSummary: string;
  exercises: CustomWorkoutExercise[];
  createdAt?: unknown;
}

export interface DailyCheckIn {
  userId: string;
  dateKey: string;
  sleepHours: number;
  hydrationLiters: number;
  hydrationTargetLiters: number;
  recoveryScore: number; // 1-5
  energyLevel: number; // 1-5
  fatigueLevel: number; // 1-5
  sorenessLevel: number; // 1-5
  soreArea: string;
  mobilityLevel: number; // 1-5
  note: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type CoachMode = 'coach' | 'nutrition';

export interface CoachMessage {
  id: string;
  userId: string;
  role: 'user' | 'assistant';
  mode: CoachMode;
  content: string;
  createdAt?: unknown;
}

export type NavTab = 'home' | 'workouts' | 'coach' | 'progress' | 'profile';

export interface SanitizedUserContext {
  name: string;
  age: number;
  experience: ExperienceLevel;
  workoutLocation: WorkoutLocation;
  equipment: string[];
  weeklyDays: number;
  sessionMinutes: number;
  goals: string[];
  dietaryPreferences: string[];
  sleepGoalHours: number;
  hydrationTargetLiters: number;
  recoveryHabits: string;
  healthLimitations?: string;
  measurements?: {
    heightCm: number | null;
    weightKg: number | null;
  };
  recentWorkouts: Array<{
    dateKey: string;
    title: string;
    category: string;
    durationMinutes: number;
    rpe: number;
    totalSets: number;
    totalVolumeKg: number;
  }>;
  recentCheckIns: Array<{
    dateKey: string;
    sleepHours: number;
    hydrationLiters: number;
    recoveryScore: number;
    energyLevel: number;
    fatigueLevel: number;
    sorenessLevel: number;
    soreArea: string;
    mobilityLevel: number;
  }>;
}
