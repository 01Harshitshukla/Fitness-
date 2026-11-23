import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  deleteUser,
  onAuthStateChanged,
  reauthenticateWithPopup,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import { getTodayDateKey, timestampToMillis } from '../lib/dateUtils';
import type {
  CoachMessage,
  CoachMode,
  CustomWorkout,
  CustomWorkoutExercise,
  DailyCheckIn,
  LoggedExerciseRecord,
  PrivateMeasurements,
  SanitizedUserContext,
  UserProfile,
  WorkoutCategory,
  WorkoutLog,
} from '../types/fitness';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'neutral' | 'error';
}

export interface OnboardingPayload {
  name: string;
  age: number;
  heightCm: number | null;
  weightKg: number | null;
  maskMeasurements: boolean;
  experience: UserProfile['experience'];
  workoutLocation: UserProfile['workoutLocation'];
  equipment: string[];
  weeklyDays: number;
  sessionMinutes: number;
  goals: string[];
  dietaryPreferences: string[];
  sleepGoalHours: number;
  hydrationTargetLiters: number;
  recoveryHabits: string;
  healthLimitations: string;
  unitSystem: UserProfile['unitSystem'];
}

interface FitnessContextValue {
  user: User | null;
  authReady: boolean;
  loadingData: boolean;
  profile: UserProfile | null;
  measurements: PrivateMeasurements | null;
  workoutLogs: WorkoutLog[];
  customWorkouts: CustomWorkout[];
  dailyCheckIns: DailyCheckIn[];
  coachMessages: CoachMessage[];
  toast: ToastMessage | null;
  showToast: (text: string, tone?: 'neutral' | 'error') => void;
  dismissToast: () => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  saveOnboarding: (payload: OnboardingPayload) => Promise<void>;
  updateProfile: (
    updates: Partial<
      Omit<UserProfile, 'userId' | 'createdAt' | 'updatedAt' | 'onboardingCompleted'>
    >
  ) => Promise<void>;
  updateMeasurements: (updates: {
    heightCm: number | null;
    weightKg: number | null;
    maskOnScreen: boolean;
  }) => Promise<void>;
  logWorkoutSession: (payload: {
    workoutId: string;
    title: string;
    category: WorkoutCategory;
    source: 'library' | 'ai-generated';
    durationMinutes: number;
    rpe: number;
    notes: string;
    exercises: LoggedExerciseRecord[];
  }) => Promise<void>;
  deleteWorkoutLog: (logId: string) => Promise<void>;
  saveCustomWorkout: (payload: {
    title: string;
    category: WorkoutCategory;
    estimatedMinutes: number;
    adaptationNote: string;
    focusSummary: string;
    exercises: CustomWorkoutExercise[];
  }) => Promise<string>;
  deleteCustomWorkout: (workoutId: string) => Promise<void>;
  upsertDailyCheckIn: (
    dateKey: string,
    values: {
      sleepHours: number;
      hydrationLiters: number;
      hydrationTargetLiters: number;
      recoveryScore: number;
      energyLevel: number;
      fatigueLevel: number;
      sorenessLevel: number;
      soreArea: string;
      mobilityLevel: number;
      note: string;
    }
  ) => Promise<void>;
  appendCoachMessage: (role: 'user' | 'assistant', mode: CoachMode, content: string) => Promise<void>;
  clearCoachHistory: (mode?: CoachMode) => Promise<void>;
  getSanitizedContext: () => SanitizedUserContext;
  exportAllUserData: () => void;
  deleteAccountAndAllData: () => Promise<void>;
}

const FitnessContext = createContext<FitnessContextValue | null>(null);

export function FitnessProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [measurements, setMeasurements] = useState<PrivateMeasurements | null>(null);
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLog[]>([]);
  const [customWorkouts, setCustomWorkouts] = useState<CustomWorkout[]>([]);
  const [dailyCheckIns, setDailyCheckIns] = useState<DailyCheckIn[]>([]);
  const [coachMessages, setCoachMessages] = useState<CoachMessage[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: 'neutral' | 'error' = 'neutral') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3600);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setProfile(null);
        setMeasurements(null);
        setWorkoutLogs([]);
        setCustomWorkouts([]);
        setDailyCheckIns([]);
        setCoachMessages([]);
        setLoadingData(false);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;

    setLoadingData(true);
    const uid = user.uid;
    let profileLoaded = false;

    const markLoaded = () => {
      if (!profileLoaded) {
        profileLoaded = true;
        setLoadingData(false);
      }
    };

    const profileRef = doc(db, 'users', uid);
    const unsubProfile = onSnapshot(
      profileRef,
      (snap) => {
        setProfile(snap.exists() ? (snap.data() as UserProfile) : null);
        markLoaded();
      },
      (err) => {
        markLoaded();
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      }
    );

    const measRef = doc(db, 'users', uid, 'private', 'measurements');
    const unsubMeas = onSnapshot(
      measRef,
      (snap) => {
        setMeasurements(snap.exists() ? (snap.data() as PrivateMeasurements) : null);
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}/private/measurements`)
    );

    // Every list query explicitly filters by userId == uid to match hardened security rules
    const logsQuery = query(collection(db, 'users', uid, 'workoutLogs'), where('userId', '==', uid));
    const unsubLogs = onSnapshot(
      logsQuery,
      (snap) => {
        const rows: WorkoutLog[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<WorkoutLog, 'id'>),
          id: d.id,
        }));
        rows.sort((a, b) => timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt));
        setWorkoutLogs(rows);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/workoutLogs`)
    );

    const customQuery = query(collection(db, 'users', uid, 'customWorkouts'), where('userId', '==', uid));
    const unsubCustom = onSnapshot(
      customQuery,
      (snap) => {
        const rows: CustomWorkout[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<CustomWorkout, 'id'>),
          id: d.id,
        }));
        rows.sort((a, b) => timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt));
        setCustomWorkouts(rows);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/customWorkouts`)
    );

    const checkInsQuery = query(collection(db, 'users', uid, 'dailyCheckIns'), where('userId', '==', uid));
    const unsubCheckIns = onSnapshot(
      checkInsQuery,
      (snap) => {
        const rows: DailyCheckIn[] = snap.docs.map((d) => d.data() as DailyCheckIn);
        rows.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
        setDailyCheckIns(rows);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/dailyCheckIns`)
    );

    const messagesQuery = query(collection(db, 'users', uid, 'coachMessages'), where('userId', '==', uid));
    const unsubMessages = onSnapshot(
      messagesQuery,
      (snap) => {
        const rows: CoachMessage[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<CoachMessage, 'id'>),
          id: d.id,
        }));
        rows.sort((a, b) => timestampToMillis(a.createdAt) - timestampToMillis(b.createdAt));
        setCoachMessages(rows);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/coachMessages`)
    );

    return () => {
      unsubProfile();
      unsubMeas();
      unsubLogs();
      unsubCustom();
      unsubCheckIns();
      unsubMessages();
    };
  }, [authReady, user]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to sign in.';
      if (!message.includes('popup-closed-by-user')) {
        showToast('Sign-in could not be completed. Please try again.', 'error');
      }
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    showToast('Signed out.');
  }, [showToast]);

  const saveOnboarding = useCallback(
    async (payload: OnboardingPayload) => {
      if (!user) throw new Error('Not signed in.');
      const uid = user.uid;
      const batch = writeBatch(db);
      const profileRef = doc(db, 'users', uid);
      const measRef = doc(db, 'users', uid, 'private', 'measurements');

      const profileDoc = {
        userId: uid,
        name: payload.name.trim().slice(0, 80),
        age: Math.min(100, Math.max(13, Math.round(payload.age))),
        experience: payload.experience,
        workoutLocation: payload.workoutLocation,
        equipment: payload.equipment.slice(0, 20),
        weeklyDays: Math.min(7, Math.max(1, Math.round(payload.weeklyDays))),
        sessionMinutes: Math.min(120, Math.max(15, Math.round(payload.sessionMinutes))),
        goals: payload.goals.slice(0, 8),
        dietaryPreferences: payload.dietaryPreferences.slice(0, 10),
        sleepGoalHours: Math.min(12, Math.max(4, Number(payload.sleepGoalHours))),
        recoveryHabits: payload.recoveryHabits.trim().slice(0, 500),
        healthLimitations: payload.healthLimitations.trim().slice(0, 500),
        unitSystem: payload.unitSystem,
        hydrationTargetLiters: Math.min(6, Math.max(1, Number(payload.hydrationTargetLiters))),
        shareMeasurementsWithAI: false,
        shareLimitationsWithAI: Boolean(payload.healthLimitations.trim()),
        onboardingCompleted: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const measDoc = {
        userId: uid,
        heightCm:
          payload.heightCm != null ? Math.min(250, Math.max(100, Number(payload.heightCm))) : null,
        weightKg:
          payload.weightKg != null ? Math.min(300, Math.max(30, Number(payload.weightKg))) : null,
        maskOnScreen: payload.maskMeasurements,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      batch.set(profileRef, profileDoc);
      batch.set(measRef, measDoc);

      try {
        await batch.commit();
        showToast('Profile saved. Welcome to TOJI FIT AI.');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
      }
    },
    [user, showToast]
  );

  const updateProfile = useCallback(
    async (
      updates: Partial<
        Omit<UserProfile, 'userId' | 'createdAt' | 'updatedAt' | 'onboardingCompleted'>
      >
    ) => {
      if (!user || !profile) throw new Error('Profile not ready.');
      const uid = user.uid;
      const profileRef = doc(db, 'users', uid);

      const safeUpdates: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };

      if (updates.name !== undefined) safeUpdates.name = updates.name.trim().slice(0, 80);
      if (updates.age !== undefined) safeUpdates.age = Math.min(100, Math.max(13, Math.round(updates.age)));
      if (updates.experience !== undefined) safeUpdates.experience = updates.experience;
      if (updates.workoutLocation !== undefined) safeUpdates.workoutLocation = updates.workoutLocation;
      if (updates.equipment !== undefined) safeUpdates.equipment = updates.equipment.slice(0, 20);
      if (updates.weeklyDays !== undefined)
        safeUpdates.weeklyDays = Math.min(7, Math.max(1, Math.round(updates.weeklyDays)));
      if (updates.sessionMinutes !== undefined)
        safeUpdates.sessionMinutes = Math.min(120, Math.max(15, Math.round(updates.sessionMinutes)));
      if (updates.goals !== undefined) safeUpdates.goals = updates.goals.slice(0, 8);
      if (updates.dietaryPreferences !== undefined)
        safeUpdates.dietaryPreferences = updates.dietaryPreferences.slice(0, 10);
      if (updates.sleepGoalHours !== undefined)
        safeUpdates.sleepGoalHours = Math.min(12, Math.max(4, Number(updates.sleepGoalHours)));
      if (updates.recoveryHabits !== undefined)
        safeUpdates.recoveryHabits = updates.recoveryHabits.trim().slice(0, 500);
      if (updates.healthLimitations !== undefined)
        safeUpdates.healthLimitations = updates.healthLimitations.trim().slice(0, 500);
      if (updates.unitSystem !== undefined) safeUpdates.unitSystem = updates.unitSystem;
      if (updates.hydrationTargetLiters !== undefined)
        safeUpdates.hydrationTargetLiters = Math.min(6, Math.max(1, Number(updates.hydrationTargetLiters)));
      if (updates.shareMeasurementsWithAI !== undefined)
        safeUpdates.shareMeasurementsWithAI = updates.shareMeasurementsWithAI;
      if (updates.shareLimitationsWithAI !== undefined)
        safeUpdates.shareLimitationsWithAI = updates.shareLimitationsWithAI;

      try {
        await updateDoc(profileRef, safeUpdates);
        showToast('Profile updated.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      }
    },
    [user, profile, showToast]
  );

  const updateMeasurements = useCallback(
    async (updates: { heightCm: number | null; weightKg: number | null; maskOnScreen: boolean }) => {
      if (!user) throw new Error('Not signed in.');
      const uid = user.uid;
      const measRef = doc(db, 'users', uid, 'private', 'measurements');
      const safeHeight =
        updates.heightCm != null ? Math.min(250, Math.max(100, Number(updates.heightCm))) : null;
      const safeWeight =
        updates.weightKg != null ? Math.min(300, Math.max(30, Number(updates.weightKg))) : null;

      try {
        if (measurements) {
          await updateDoc(measRef, {
            heightCm: safeHeight,
            weightKg: safeWeight,
            maskOnScreen: updates.maskOnScreen,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(measRef, {
            userId: uid,
            heightCm: safeHeight,
            weightKg: safeWeight,
            maskOnScreen: updates.maskOnScreen,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        showToast('Private measurements updated.');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}/private/measurements`);
      }
    },
    [user, measurements, showToast]
  );

  const logWorkoutSession = useCallback(
    async (payload: {
      workoutId: string;
      title: string;
      category: WorkoutCategory;
      source: 'library' | 'ai-generated';
      durationMinutes: number;
      rpe: number;
      notes: string;
      exercises: LoggedExerciseRecord[];
    }) => {
      if (!user) throw new Error('Not signed in.');
      const uid = user.uid;
      const colRef = collection(db, 'users', uid, 'workoutLogs');

      const trimmedExercises = payload.exercises.slice(0, 25);
      const totalSets = trimmedExercises.reduce((sum, ex) => sum + Math.max(0, ex.setsCompleted), 0);
      const totalVolumeKg = Math.round(
        trimmedExercises.reduce((sum, ex) => {
          const avgReps = Number.parseInt(ex.reps, 10) || 8;
          return sum + Math.max(0, ex.setsCompleted) * avgReps * Math.max(0, ex.loadKg);
        }, 0)
      );

      try {
        await addDoc(colRef, {
          userId: uid,
          workoutId: payload.workoutId.slice(0, 100),
          title: payload.title.trim().slice(0, 120),
          category: payload.category,
          source: payload.source,
          durationMinutes: Math.min(240, Math.max(1, Math.round(payload.durationMinutes))),
          rpe: Math.min(10, Math.max(1, Math.round(payload.rpe))),
          dateKey: getTodayDateKey(),
          notes: payload.notes.trim().slice(0, 600),
          exercises: trimmedExercises,
          totalSets: Math.min(200, totalSets),
          totalVolumeKg: Math.min(200000, totalVolumeKg),
          createdAt: serverTimestamp(),
        });
        showToast('Workout session saved.');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/workoutLogs`);
      }
    },
    [user, showToast]
  );

  const deleteWorkoutLog = useCallback(
    async (logId: string) => {
      if (!user) return;
      const uid = user.uid;
      try {
        await deleteDoc(doc(db, 'users', uid, 'workoutLogs', logId));
        showToast('Workout entry removed.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${uid}/workoutLogs/${logId}`);
      }
    },
    [user, showToast]
  );

  const saveCustomWorkout = useCallback(
    async (payload: {
      title: string;
      category: WorkoutCategory;
      estimatedMinutes: number;
      adaptationNote: string;
      focusSummary: string;
      exercises: CustomWorkoutExercise[];
    }) => {
      if (!user) throw new Error('Not signed in.');
      const uid = user.uid;
      try {
        const docRef = await addDoc(collection(db, 'users', uid, 'customWorkouts'), {
          userId: uid,
          title: payload.title.trim().slice(0, 120),
          category: payload.category,
          estimatedMinutes: Math.min(120, Math.max(10, Math.round(payload.estimatedMinutes))),
          adaptationNote: payload.adaptationNote.trim().slice(0, 600),
          focusSummary: payload.focusSummary.trim().slice(0, 300),
          exercises: payload.exercises.slice(0, 15),
          createdAt: serverTimestamp(),
        });
        showToast('Adaptive workout saved to your library.');
        return docRef.id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/customWorkouts`);
      }
    },
    [user, showToast]
  );

  const deleteCustomWorkout = useCallback(
    async (workoutId: string) => {
      if (!user) return;
      const uid = user.uid;
      try {
        await deleteDoc(doc(db, 'users', uid, 'customWorkouts', workoutId));
        showToast('Saved workout deleted.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${uid}/customWorkouts/${workoutId}`);
      }
    },
    [user, showToast]
  );

  const upsertDailyCheckIn = useCallback(
    async (
      dateKey: string,
      values: {
        sleepHours: number;
        hydrationLiters: number;
        hydrationTargetLiters: number;
        recoveryScore: number;
        energyLevel: number;
        fatigueLevel: number;
        sorenessLevel: number;
        soreArea: string;
        mobilityLevel: number;
        note: string;
      }
    ) => {
      if (!user) throw new Error('Not signed in.');
      const uid = user.uid;
      const ref = doc(db, 'users', uid, 'dailyCheckIns', dateKey);
      const existsAlready = dailyCheckIns.some((c) => c.dateKey === dateKey);

      const safeFields = {
        sleepHours: Math.min(24, Math.max(0, Number(values.sleepHours.toFixed(1)))),
        hydrationLiters: Math.min(12, Math.max(0, Number(values.hydrationLiters.toFixed(2)))),
        hydrationTargetLiters: Math.min(6, Math.max(1, Number(values.hydrationTargetLiters.toFixed(1)))),
        recoveryScore: Math.min(5, Math.max(1, Math.round(values.recoveryScore))),
        energyLevel: Math.min(5, Math.max(1, Math.round(values.energyLevel))),
        fatigueLevel: Math.min(5, Math.max(1, Math.round(values.fatigueLevel))),
        sorenessLevel: Math.min(5, Math.max(1, Math.round(values.sorenessLevel))),
        soreArea: values.soreArea.trim().slice(0, 80),
        mobilityLevel: Math.min(5, Math.max(1, Math.round(values.mobilityLevel))),
        note: values.note.trim().slice(0, 400),
      };

      try {
        if (existsAlready) {
          await updateDoc(ref, {
            ...safeFields,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            userId: uid,
            dateKey,
            ...safeFields,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        showToast('Daily check-in updated.');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}/dailyCheckIns/${dateKey}`);
      }
    },
    [user, dailyCheckIns, showToast]
  );

  const appendCoachMessage = useCallback(
    async (role: 'user' | 'assistant', mode: CoachMode, content: string) => {
      if (!user) throw new Error('Not signed in.');
      const uid = user.uid;
      const trimmed = content.trim().slice(0, 6000);
      if (!trimmed) return;
      try {
        await addDoc(collection(db, 'users', uid, 'coachMessages'), {
          userId: uid,
          role,
          mode,
          content: trimmed,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/coachMessages`);
      }
    },
    [user]
  );

  const clearCoachHistory = useCallback(
    async (mode?: CoachMode) => {
      if (!user) return;
      const uid = user.uid;
      const toDelete = mode ? coachMessages.filter((m) => m.mode === mode) : coachMessages;
      if (toDelete.length === 0) return;

      try {
        const batch = writeBatch(db);
        for (const msg of toDelete.slice(0, 450)) {
          batch.delete(doc(db, 'users', uid, 'coachMessages', msg.id));
        }
        await batch.commit();
        showToast(mode ? `Cleared ${mode} history.` : 'Coaching history cleared.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${uid}/coachMessages`);
      }
    },
    [user, coachMessages, showToast]
  );

  const getSanitizedContext = useCallback((): SanitizedUserContext => {
    const p = profile;
    return {
      name: p?.name || user?.displayName || 'Athlete',
      age: p?.age ?? 25,
      experience: p?.experience ?? 'beginner',
      workoutLocation: p?.workoutLocation ?? 'home',
      equipment: p?.equipment ?? ['Bodyweight Only'],
      weeklyDays: p?.weeklyDays ?? 3,
      sessionMinutes: p?.sessionMinutes ?? 40,
      goals: p?.goals ?? [],
      dietaryPreferences: p?.dietaryPreferences ?? [],
      sleepGoalHours: p?.sleepGoalHours ?? 8,
      hydrationTargetLiters: p?.hydrationTargetLiters ?? 2.5,
      recoveryHabits: p?.recoveryHabits ?? '',
      healthLimitations:
        p?.shareLimitationsWithAI && p.healthLimitations ? p.healthLimitations : undefined,
      measurements:
        p?.shareMeasurementsWithAI && measurements
          ? {
              heightCm: measurements.heightCm,
              weightKg: measurements.weightKg,
            }
          : undefined,
      recentWorkouts: workoutLogs.slice(0, 10).map((w) => ({
        dateKey: w.dateKey,
        title: w.title,
        category: w.category,
        durationMinutes: w.durationMinutes,
        rpe: w.rpe,
        totalSets: w.totalSets,
        totalVolumeKg: w.totalVolumeKg,
      })),
      recentCheckIns: dailyCheckIns.slice(0, 10).map((c) => ({
        dateKey: c.dateKey,
        sleepHours: c.sleepHours,
        hydrationLiters: c.hydrationLiters,
        recoveryScore: c.recoveryScore,
        energyLevel: c.energyLevel,
        fatigueLevel: c.fatigueLevel,
        sorenessLevel: c.sorenessLevel,
        soreArea: c.soreArea,
        mobilityLevel: c.mobilityLevel,
      })),
    };
  }, [profile, measurements, workoutLogs, dailyCheckIns, user]);

  const exportAllUserData = useCallback(() => {
    const bundle = {
      exportedAt: new Date().toISOString(),
      application: 'TOJI FIT AI',
      profile,
      privateMeasurements: measurements,
      workoutLogs,
      customWorkouts,
      dailyCheckIns,
      coachMessages,
    };

    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `toji-fit-ai-export-${getTodayDateKey()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Full data export downloaded.');
  }, [profile, measurements, workoutLogs, customWorkouts, dailyCheckIns, coachMessages, showToast]);

  const deleteAccountAndAllData = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    const uid = currentUser.uid;

    const subcollections = ['workoutLogs', 'customWorkouts', 'dailyCheckIns', 'coachMessages'] as const;

    try {
      for (const colName of subcollections) {
        const snap = await getDocs(
          query(collection(db, 'users', uid, colName), where('userId', '==', uid))
        );
        const docs = snap.docs;
        for (let i = 0; i < docs.length; i += 400) {
          const batch = writeBatch(db);
          for (const d of docs.slice(i, i + 400)) {
            batch.delete(d.ref);
          }
          await batch.commit();
        }
      }

      // Delete private measurements and main profile doc
      await deleteDoc(doc(db, 'users', uid, 'private', 'measurements')).catch(() => undefined);
      await deleteDoc(doc(db, 'users', uid)).catch(() => undefined);

      // Delete Firebase Auth account (handle requires-recent-login cleanly)
      try {
        await deleteUser(currentUser);
      } catch (authErr) {
        const msg = authErr instanceof Error ? authErr.message : '';
        if (msg.includes('requires-recent-login')) {
          await reauthenticateWithPopup(currentUser, googleProvider);
          await deleteUser(currentUser);
        } else {
          throw authErr;
        }
      }

      showToast('Account and all personal data permanently deleted.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete account deletion.';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  const value = useMemo<FitnessContextValue>(
    () => ({
      user,
      authReady,
      loadingData,
      profile,
      measurements,
      workoutLogs,
      customWorkouts,
      dailyCheckIns,
      coachMessages,
      toast,
      showToast,
      dismissToast,
      signInWithGoogle,
      signOutUser,
      saveOnboarding,
      updateProfile,
      updateMeasurements,
      logWorkoutSession,
      deleteWorkoutLog,
      saveCustomWorkout,
      deleteCustomWorkout,
      upsertDailyCheckIn,
      appendCoachMessage,
      clearCoachHistory,
      getSanitizedContext,
      exportAllUserData,
      deleteAccountAndAllData,
    }),
    [
      user,
      authReady,
      loadingData,
      profile,
      measurements,
      workoutLogs,
      customWorkouts,
      dailyCheckIns,
      coachMessages,
      toast,
      showToast,
      dismissToast,
      signInWithGoogle,
      signOutUser,
      saveOnboarding,
      updateProfile,
      updateMeasurements,
      logWorkoutSession,
      deleteWorkoutLog,
      saveCustomWorkout,
      deleteCustomWorkout,
      upsertDailyCheckIn,
      appendCoachMessage,
      clearCoachHistory,
      getSanitizedContext,
      exportAllUserData,
      deleteAccountAndAllData,
    ]
  );

  return <FitnessContext.Provider value={value}>{children}</FitnessContext.Provider>;
}

export function useFitness(): FitnessContextValue {
  const ctx = useContext(FitnessContext);
  if (!ctx) throw new Error('useFitness must be used inside FitnessProvider');
  return ctx;
}
