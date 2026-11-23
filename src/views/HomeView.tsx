import { ArrowRight, Check, Droplets, Dumbbell, MessageSquare, Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useFitness } from '../context/FitnessContext';
import { WORKOUT_LIBRARY } from '../data/workoutLibrary';
import { computeActiveStreak, formatShortDate, getLastNDates, getTodayDateKey } from '../lib/dateUtils';
import type { NavTab, WorkoutTemplate } from '../types/fitness';
import { TrainingVisual } from '../components/TrainingVisual';

interface HomeViewProps {
  onNavigate: (tab: NavTab) => void;
  onStartWorkout: (workout: WorkoutTemplate) => void;
  onAskCoachPrompt: (prompt: string) => void;
}

const SCALE_LABELS = ['1', '2', '3', '4', '5'];

export function HomeView({ onNavigate, onStartWorkout, onAskCoachPrompt }: HomeViewProps) {
  const { profile, workoutLogs, dailyCheckIns, upsertDailyCheckIn } = useFitness();
  const todayKey = getTodayDateKey();
  const todayCheckIn = useMemo(
    () => dailyCheckIns.find((c) => c.dateKey === todayKey) ?? null,
    [dailyCheckIns, todayKey]
  );

  // Controlled daily readiness & hydration state
  const [sleepHours, setSleepHours] = useState<number>(todayCheckIn?.sleepHours ?? profile?.sleepGoalHours ?? 7.5);
  const [hydrationLiters, setHydrationLiters] = useState<number>(todayCheckIn?.hydrationLiters ?? 0);
  const [recoveryScore, setRecoveryScore] = useState<number>(todayCheckIn?.recoveryScore ?? 3);
  const [energyLevel, setEnergyLevel] = useState<number>(todayCheckIn?.energyLevel ?? 3);
  const [fatigueLevel, setFatigueLevel] = useState<number>(todayCheckIn?.fatigueLevel ?? 2);
  const [sorenessLevel, setSorenessLevel] = useState<number>(todayCheckIn?.sorenessLevel ?? 2);
  const [soreArea, setSoreArea] = useState<string>(todayCheckIn?.soreArea ?? '');
  const [mobilityLevel, setMobilityLevel] = useState<number>(todayCheckIn?.mobilityLevel ?? 3);
  const [note, setNote] = useState<string>(todayCheckIn?.note ?? '');
  const [savingCheckIn, setSavingCheckIn] = useState(false);

  useEffect(() => {
    if (todayCheckIn) {
      setSleepHours(todayCheckIn.sleepHours);
      setHydrationLiters(todayCheckIn.hydrationLiters);
      setRecoveryScore(todayCheckIn.recoveryScore);
      setEnergyLevel(todayCheckIn.energyLevel);
      setFatigueLevel(todayCheckIn.fatigueLevel);
      setSorenessLevel(todayCheckIn.sorenessLevel);
      setSoreArea(todayCheckIn.soreArea);
      setMobilityLevel(todayCheckIn.mobilityLevel);
      setNote(todayCheckIn.note);
    }
  }, [todayCheckIn]);

  const hydrationTarget = profile?.hydrationTargetLiters ?? 2.5;

  // Honest real-data metrics
  const last7Dates = useMemo(() => new Set(getLastNDates(7)), []);
  const sessionsThisWeek = useMemo(
    () => workoutLogs.filter((l) => last7Dates.has(l.dateKey)).length,
    [workoutLogs, last7Dates]
  );
  const currentStreak = useMemo(
    () => computeActiveStreak(workoutLogs.map((l) => l.dateKey)),
    [workoutLogs]
  );

  // Recommend an appropriate workout strictly based on real readiness & location
  const recommendedWorkout = useMemo(() => {
    const highStrain =
      todayCheckIn &&
      (todayCheckIn.fatigueLevel >= 4 || todayCheckIn.sorenessLevel >= 4 || todayCheckIn.sleepHours < 6);
    if (highStrain) {
      return WORKOUT_LIBRARY.find((w) => w.category === 'Recovery') ?? WORKOUT_LIBRARY[0];
    }
    const lowMobility = todayCheckIn && todayCheckIn.mobilityLevel <= 2;
    if (lowMobility) {
      return WORKOUT_LIBRARY.find((w) => w.category === 'Mobility') ?? WORKOUT_LIBRARY[0];
    }
    const loc = profile?.workoutLocation ?? 'home';
    const matching = WORKOUT_LIBRARY.filter((w) => w.locationTags.includes(loc));
    return matching[0] ?? WORKOUT_LIBRARY[0];
  }, [todayCheckIn, profile?.workoutLocation]);

  const readinessGuidance = useMemo(() => {
    if (!todayCheckIn) {
      return 'Log today’s sleep, energy, fatigue, soreness, and mobility below so your training recommendations adapt accurately.';
    }
    if (todayCheckIn.fatigueLevel >= 4 || todayCheckIn.sorenessLevel >= 4) {
      return 'Elevated fatigue or soreness logged today. Prioritize active recovery, light mobility, hydration, and reduced training load.';
    }
    if (todayCheckIn.sleepHours < 6) {
      return 'Short sleep logged last night. Keep technical standards sharp and consider trimming working volume by one set.';
    }
    if (todayCheckIn.energyLevel >= 4 && todayCheckIn.recoveryScore >= 4) {
      return 'Strong recovery and energy logged. You are well-positioned for focused strength work with progressive control.';
    }
    return 'Steady readiness today. Execute clean reps with controlled rest intervals and stay consistent with hydration.';
  }, [todayCheckIn]);

  const handleSaveCheckIn = async (overrideHydration?: number) => {
    setSavingCheckIn(true);
    try {
      await upsertDailyCheckIn(todayKey, {
        sleepHours,
        hydrationLiters: overrideHydration !== undefined ? overrideHydration : hydrationLiters,
        hydrationTargetLiters: hydrationTarget,
        recoveryScore,
        energyLevel,
        fatigueLevel,
        sorenessLevel,
        soreArea,
        mobilityLevel,
        note,
      });
    } finally {
      setSavingCheckIn(false);
    }
  };

  const handleQuickWater = async (delta: number) => {
    const next = Math.min(12, Math.max(0, Number((hydrationLiters + delta).toFixed(2))));
    setHydrationLiters(next);
    await handleSaveCheckIn(next);
  };

  return (
    <div className="space-y-8">
      {/* Hero / Daily Training Brief */}
      <section className="grid grid-cols-1 lg:grid-cols-12 border border-[#252932] bg-[#121418] items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular text-[#949BA6]">
              <span>{formatShortDate(todayKey)}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{profile?.workoutLocation || 'home'} training</span>
              <span aria-hidden="true">·</span>
              <span>Target {profile?.weeklyDays ?? 3}d/wk</span>
            </div>
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
              Welcome back, {profile?.name || 'Athlete'}
            </h2>
            <p className="text-sm sm:text-base text-[#949BA6] leading-relaxed max-w-xl">
              {readinessGuidance}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onStartWorkout(recommendedWorkout)}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] bg-[#F4F5F7] text-[#0A0B0D] text-sm font-semibold hover:bg-white transition-colors"
            >
              <Dumbbell className="w-4 h-4" />
              <span>Start {recommendedWorkout.category}</span>
            </button>
            <button
              type="button"
              onClick={() => onAskCoachPrompt("Explain today's workout and how I should pace it based on my readiness.")}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] border border-[#2E3440] text-sm text-[#F4F5F7] hover:bg-[#181B21] transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Brief with AI Coach</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#252932] flex flex-col">
          <TrainingVisual
            motif={recommendedWorkout.visualMotif}
            label={recommendedWorkout.title}
            className="h-44 lg:h-full min-h-[180px]"
          />
          <div className="p-4 flex items-center justify-between gap-3 bg-[#101216]">
            <div className="min-w-0">
              <p className="text-xs text-[#949BA6]">Suggested Session</p>
              <p className="text-sm font-semibold text-[#F4F5F7] truncate">{recommendedWorkout.title}</p>
            </div>
            <span className="text-xs font-mono-tabular text-[#949BA6] whitespace-nowrap shrink-0">
              {recommendedWorkout.estimatedMinutes} min
            </span>
          </div>
        </div>
      </section>

      {/* Honest 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border border-[#252932] bg-[#121418] divide-y lg:divide-y-0 divide-x divide-[#252932]">
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#949BA6]">Sessions (7 Days)</p>
          <p className="text-2xl font-bold font-mono-tabular text-[#F4F5F7]">
            {sessionsThisWeek}
            <span className="text-sm font-normal text-[#666E7A]"> / {profile?.weeklyDays ?? 3}</span>
          </p>
          <p className="text-xs text-[#666E7A]">Logged workouts</p>
        </div>

        <div className="p-5 space-y-1">
          <p className="text-xs text-[#949BA6]">Active Streak</p>
          <p className="text-2xl font-bold font-mono-tabular text-[#F4F5F7]">
            {currentStreak} <span className="text-sm font-normal text-[#666E7A]">days</span>
          </p>
          <p className="text-xs text-[#666E7A]">Consecutive training</p>
        </div>

        <div className="p-5 space-y-1">
          <p className="text-xs text-[#949BA6]">Hydration Today</p>
          <p className="text-2xl font-bold font-mono-tabular text-[#F4F5F7]">
            {hydrationLiters.toFixed(2)}
            <span className="text-sm font-normal text-[#666E7A]"> / {hydrationTarget} L</span>
          </p>
          <p className="text-xs text-[#666E7A]">
            {Math.min(100, Math.round((hydrationLiters / hydrationTarget) * 100))}% of daily goal
          </p>
        </div>

        <div className="p-5 space-y-1">
          <p className="text-xs text-[#949BA6]">Sleep &amp; Recovery</p>
          <p className="text-2xl font-bold font-mono-tabular text-[#F4F5F7]">
            {todayCheckIn ? `${todayCheckIn.sleepHours}h` : '—'}
          </p>
          <p className="text-xs text-[#666E7A]">
            {todayCheckIn ? `Recovery ${todayCheckIn.recoveryScore}/5` : 'Not logged today'}
          </p>
        </div>
      </section>

      {/* Main Split: Daily Readiness & Hydration Tracker + Recent Logged Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Readiness, Sleep, Mobility & Hydration Check-In */}
        <section className="lg:col-span-7 border border-[#252932] bg-[#121418] p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252932] pb-4">
            <div>
              <h3 className="font-display text-2xl font-bold">Daily Readiness &amp; Hydration</h3>
              <p className="text-xs text-[#949BA6]">
                Log sleep, hydration, energy, fatigue, soreness, and mobility to inform your AI coach.
              </p>
            </div>
            <span className="text-xs font-mono-tabular text-[#949BA6]">
              {todayCheckIn ? 'Logged today' : 'Pending'}
            </span>
          </div>

          {/* Quick Hydration Controls */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium flex items-center gap-2">
                <Droplets className="w-4 h-4 text-[#949BA6]" />
                Hydration Intake
              </span>
              <span className="text-sm font-mono-tabular text-[#F4F5F7]">
                {hydrationLiters.toFixed(2)} L / {hydrationTarget} L
              </span>
            </div>
            <div className="w-full h-1.5 bg-[#1D2129]">
              <div
                className="h-full bg-[#F4F5F7] transition-all duration-200"
                style={{ width: `${Math.min(100, (hydrationLiters / hydrationTarget) * 100)}%` }}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleQuickWater(0.25)}
                disabled={savingCheckIn}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] border border-[#252932] bg-[#181B21] text-xs font-mono-tabular text-[#F4F5F7] hover:border-[#F4F5F7] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> 250 ml
              </button>
              <button
                type="button"
                onClick={() => handleQuickWater(0.5)}
                disabled={savingCheckIn}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] border border-[#252932] bg-[#181B21] text-xs font-mono-tabular text-[#F4F5F7] hover:border-[#F4F5F7] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> 500 ml
              </button>
              <button
                type="button"
                onClick={() => handleQuickWater(-0.25)}
                disabled={savingCheckIn || hydrationLiters <= 0}
                className="px-3 py-2 min-h-[40px] border border-[#252932] text-xs font-mono-tabular text-[#949BA6] hover:text-[#F4F5F7] disabled:opacity-40 transition-colors"
              >
                −250 ml
              </button>
            </div>
          </div>

          {/* Sleep & Sore Area Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#252932]">
            <div>
              <label htmlFor="home-sleep" className="block text-xs text-[#949BA6] mb-1.5">
                Sleep Last Night (hours)
              </label>
              <input
                id="home-sleep"
                type="number"
                min={0}
                max={24}
                step={0.5}
                value={sleepHours}
                onChange={(e) => setSleepHours(Number(e.target.value))}
                className="w-full bg-[#0D0F12] border border-[#252932] px-3.5 py-2.5 text-sm font-mono-tabular text-[#F4F5F7] focus:border-[#F4F5F7] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="home-sore-area" className="block text-xs text-[#949BA6] mb-1.5">
                Sore Area (optional)
              </label>
              <input
                id="home-sore-area"
                type="text"
                maxLength={80}
                value={soreArea}
                onChange={(e) => setSoreArea(e.target.value)}
                placeholder="e.g. Hamstrings, Shoulders, None"
                className="w-full bg-[#0D0F12] border border-[#252932] px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder-[#666E7A] focus:border-[#F4F5F7] focus:outline-none"
              />
            </div>
          </div>

          {/* 1–5 Granular Readiness Scales */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'Overall Recovery', hint: '1 Low · 5 Restored', val: recoveryScore, set: setRecoveryScore },
              { label: 'Energy', hint: '1 Drained · 5 Sharp', val: energyLevel, set: setEnergyLevel },
              { label: 'Fatigue', hint: '1 Fresh · 5 Exhausted', val: fatigueLevel, set: setFatigueLevel },
              { label: 'Muscle Soreness', hint: '1 None · 5 Heavy', val: sorenessLevel, set: setSorenessLevel },
              { label: 'Mobility / Joint Feel', hint: '1 Stiff · 5 Fluid', val: mobilityLevel, set: setMobilityLevel },
            ].map((metric) => (
              <div key={metric.label} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#F4F5F7] font-medium">{metric.label}</span>
                  <span className="text-[#666E7A]">{metric.hint}</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {SCALE_LABELS.map((label, idx) => {
                    const num = idx + 1;
                    const active = metric.val === num;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => metric.set(num)}
                        className={`min-h-[40px] border text-xs font-mono-tabular transition-colors ${
                          active
                            ? 'bg-[#F4F5F7] text-[#0A0B0D] border-[#F4F5F7] font-semibold'
                            : 'bg-[#0D0F12] text-[#949BA6] border-[#252932] hover:text-[#F4F5F7]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div>
            <label htmlFor="home-note" className="block text-xs text-[#949BA6] mb-1.5">
              Daily Note (optional)
            </label>
            <input
              id="home-note"
              type="text"
              maxLength={400}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="How is your body feeling before training today?"
              className="w-full bg-[#0D0F12] border border-[#252932] px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder-[#666E7A] focus:border-[#F4F5F7] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => handleSaveCheckIn()}
            disabled={savingCheckIn}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] bg-[#F4F5F7] text-[#0A0B0D] text-sm font-semibold hover:bg-white transition-colors disabled:opacity-60"
          >
            <Check className="w-4 h-4" />
            <span>{savingCheckIn ? 'Saving...' : todayCheckIn ? 'Update Today’s Check-In' : 'Save Today’s Check-In'}</span>
          </button>
        </section>

        {/* Recent Activity & Quick Actions */}
        <section className="lg:col-span-5 border border-[#252932] bg-[#121418] p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#252932] pb-4">
              <h3 className="font-display text-2xl font-bold">Recent Activity</h3>
              <button
                type="button"
                onClick={() => onNavigate('progress')}
                className="text-xs text-[#949BA6] hover:text-[#F4F5F7] inline-flex items-center gap-1"
              >
                <span>Full Progress</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {workoutLogs.length === 0 ? (
              <div className="py-10 space-y-4 text-center">
                <p className="text-sm text-[#F4F5F7] font-medium">No completed sessions yet</p>
                <p className="text-xs text-[#949BA6] max-w-xs mx-auto leading-relaxed">
                  Complete your first workout from the structured library or generate an adaptive session to start building real strength and consistency history.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('workouts')}
                  className="px-4 py-2.5 min-h-[44px] bg-[#F4F5F7] text-[#0A0B0D] text-xs font-semibold hover:bg-white transition-colors"
                >
                  Explore Workouts
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#252932]">
                {workoutLogs.slice(0, 5).map((log) => (
                  <div key={log.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F4F5F7] truncate">{log.title}</p>
                      <p className="text-xs text-[#949BA6] font-mono-tabular">
                        {formatShortDate(log.dateKey)} · {log.category} · {log.totalSets} sets
                      </p>
                    </div>
                    <div className="text-right font-mono-tabular shrink-0">
                      <p className="text-xs text-[#F4F5F7]">{log.durationMinutes} min</p>
                      <p className="text-xs text-[#666E7A]">RPE {log.rpe}/10</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-[#252932] pt-4 space-y-2">
            <p className="text-xs text-[#949BA6]">Quick Coaching Prompts</p>
            <div className="space-y-1.5">
              {[
                'Suggest a recovery routine for today.',
                'Help me build a consistent weekly schedule.',
                'Analyze my weekly activity and recovery.',
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => onAskCoachPrompt(prompt)}
                  className="w-full text-left px-3 py-2.5 min-h-[42px] border border-[#252932] bg-[#0D0F12] text-xs text-[#949BA6] hover:text-[#F4F5F7] hover:border-[#4B5362] transition-colors flex items-center justify-between gap-2"
                >
                  <span className="truncate">{prompt}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
