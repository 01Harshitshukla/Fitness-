import { Award, FileText, Loader2, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFitness } from '../context/FitnessContext';
import { requestWeeklyReport } from '../lib/apiClient';
import {
  computeActiveStreak,
  formatLoad,
  formatShortDate,
  formatWeekdayShort,
  getLastNDates,
} from '../lib/dateUtils';
import type { NavTab } from '../types/fitness';

interface ProgressViewProps {
  onNavigate: (tab: NavTab) => void;
}

export function ProgressView({ onNavigate }: ProgressViewProps) {
  const { profile, workoutLogs, dailyCheckIns, deleteWorkoutLog, getSanitizedContext } = useFitness();
  const unit = profile?.unitSystem ?? 'metric';

  const [selectedExercise, setSelectedExercise] = useState<string>('');
  const [weeklyReport, setWeeklyReport] = useState<string>('');
  const [loadingReport, setLoadingReport] = useState(false);
  const [reportError, setReportError] = useState('');

  // 14-day consistency grid (100% real logged data)
  const last14Days = useMemo(() => {
    const workoutCountByDay = new Map<string, number>();
    for (const log of workoutLogs) {
      workoutCountByDay.set(log.dateKey, (workoutCountByDay.get(log.dateKey) ?? 0) + 1);
    }
    return getLastNDates(14).map((dateKey) => ({
      dateKey,
      day: formatWeekdayShort(dateKey),
      short: formatShortDate(dateKey),
      sessions: workoutCountByDay.get(dateKey) ?? 0,
    }));
  }, [workoutLogs]);

  const activeStreak = useMemo(
    () => computeActiveStreak(workoutLogs.map((l) => l.dateKey)),
    [workoutLogs]
  );

  // Extract distinct exercises actually logged by this user for strength progression
  const loggedExerciseNames = useMemo(() => {
    const set = new Set<string>();
    for (const log of workoutLogs) {
      for (const ex of log.exercises) {
        if (ex.name) set.add(ex.name);
      }
    }
    return Array.from(set).sort();
  }, [workoutLogs]);

  const activeExercise =
    selectedExercise && loggedExerciseNames.includes(selectedExercise)
      ? selectedExercise
      : loggedExerciseNames[0] || '';

  const strengthSeries = useMemo(() => {
    if (!activeExercise) return [];
    const points: Array<{ date: string; load: number; sets: number }> = [];
    const chronological = [...workoutLogs].reverse();
    for (const log of chronological) {
      const match = log.exercises.find((e) => e.name === activeExercise);
      if (match) {
        const displayLoad =
          unit === 'imperial' ? Math.round(match.loadKg * 2.20462) : Math.round(match.loadKg);
        points.push({
          date: formatShortDate(log.dateKey),
          load: displayLoad,
          sets: match.setsCompleted,
        });
      }
    }
    return points;
  }, [activeExercise, workoutLogs, unit]);

  // Sleep, Recovery, Energy, Fatigue, Soreness & Mobility series (real check-ins only)
  const checkInSeries = useMemo(() => {
    return [...dailyCheckIns]
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
      .slice(-14)
      .map((c) => ({
        date: formatShortDate(c.dateKey),
        sleep: c.sleepHours,
        recovery: c.recoveryScore,
        energy: c.energyLevel,
        fatigue: c.fatigueLevel,
        soreness: c.sorenessLevel,
        mobility: c.mobilityLevel,
        hydration: c.hydrationLiters,
        hydrationTarget: c.hydrationTargetLiters,
      }));
  }, [dailyCheckIns]);

  // Honest earned milestones from verifiable user activity only
  const milestones = useMemo(() => {
    const totalWorkouts = workoutLogs.length;
    const totalCheckIns = dailyCheckIns.length;
    const hydrationGoalsHit = dailyCheckIns.filter(
      (c) => c.hydrationLiters >= c.hydrationTargetLiters
    ).length;

    return [
      {
        title: 'First Completed Session',
        detail: 'Log your first real workout.',
        achieved: totalWorkouts >= 1,
        progress: `${Math.min(1, totalWorkouts)} / 1`,
      },
      {
        title: 'Consistent Foundation',
        detail: 'Complete 5 structured workouts.',
        achieved: totalWorkouts >= 5,
        progress: `${Math.min(5, totalWorkouts)} / 5`,
      },
      {
        title: '3-Day Training Rhythm',
        detail: 'Build a 3-day active workout streak.',
        achieved: activeStreak >= 3,
        progress: `${Math.min(3, activeStreak)} / 3 days`,
      },
      {
        title: 'Recovery Awareness',
        detail: 'Log 5 daily readiness check-ins.',
        achieved: totalCheckIns >= 5,
        progress: `${Math.min(5, totalCheckIns)} / 5`,
      },
      {
        title: 'Hydration Discipline',
        detail: 'Meet your daily hydration goal 3 times.',
        achieved: hydrationGoalsHit >= 3,
        progress: `${Math.min(3, hydrationGoalsHit)} / 3`,
      },
    ];
  }, [workoutLogs.length, dailyCheckIns, activeStreak]);

  const handleGenerateWeeklyReport = async () => {
    setLoadingReport(true);
    setReportError('');
    try {
      const report = await requestWeeklyReport(getSanitizedContext());
      setWeeklyReport(report);
    } catch (err) {
      setReportError(err instanceof Error ? err.message : 'Unable to generate weekly report.');
    } finally {
      setLoadingReport(false);
    }
  };

  const avgSleep = useMemo(() => {
    if (dailyCheckIns.length === 0) return null;
    const total = dailyCheckIns.slice(0, 7).reduce((s, c) => s + c.sleepHours, 0);
    return (total / Math.min(7, dailyCheckIns.length)).toFixed(1);
  }, [dailyCheckIns]);

  const avgRecovery = useMemo(() => {
    if (dailyCheckIns.length === 0) return null;
    const total = dailyCheckIns.slice(0, 7).reduce((s, c) => s + c.recoveryScore, 0);
    return (total / Math.min(7, dailyCheckIns.length)).toFixed(1);
  }, [dailyCheckIns]);

  return (
    <div className="space-y-8">
      {/* Header & AI Weekly Progress Report Trigger */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-4xl font-bold">Health &amp; Progress Analytics</h2>
          <p className="text-sm text-[#949BA6]">
            Measured strictly from your logged workouts, readiness check-ins, sleep, and hydration—never simulated estimates.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateWeeklyReport}
          disabled={loadingReport}
          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] bg-[#F4F5F7] text-[#0A0B0D] text-sm font-semibold hover:bg-white transition-colors disabled:opacity-60 whitespace-nowrap"
        >
          {loadingReport ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
          <span>{loadingReport ? 'Analyzing Logs...' : 'Generate Weekly Report'}</span>
        </button>
      </section>

      {/* AI Weekly Report Panel */}
      {(weeklyReport || reportError) && (
        <section className="border border-[#2E3440] bg-[#121418] p-6 space-y-3">
          <div className="flex items-center justify-between border-b border-[#252932] pb-3">
            <h3 className="font-display text-2xl font-bold">Weekly Progress Report</h3>
            <span className="text-xs font-mono-tabular text-[#949BA6]">Based on actual logged history</span>
          </div>
          {reportError ? (
            <p className="text-sm text-red-200">{reportError}</p>
          ) : (
            <div className="text-sm text-[#E5E7EB] leading-relaxed whitespace-pre-wrap">{weeklyReport}</div>
          )}
        </section>
      )}

      {/* Summary KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border border-[#252932] bg-[#121418] divide-y lg:divide-y-0 divide-x divide-[#252932]">
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#949BA6]">Total Sessions</p>
          <p className="text-2xl font-bold font-mono-tabular">{workoutLogs.length}</p>
          <p className="text-xs text-[#666E7A]">Completed all-time</p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#949BA6]">Active Streak</p>
          <p className="text-2xl font-bold font-mono-tabular">{activeStreak} days</p>
          <p className="text-xs text-[#666E7A]">Weekly target: {profile?.weeklyDays ?? 3}d</p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#949BA6]">Avg Sleep (7d)</p>
          <p className="text-2xl font-bold font-mono-tabular">{avgSleep ? `${avgSleep}h` : '—'}</p>
          <p className="text-xs text-[#666E7A]">Goal: {profile?.sleepGoalHours ?? 8}h</p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#949BA6]">Avg Recovery (7d)</p>
          <p className="text-2xl font-bold font-mono-tabular">
            {avgRecovery ? `${avgRecovery} / 5` : '—'}
          </p>
          <p className="text-xs text-[#666E7A]">{dailyCheckIns.length} check-ins logged</p>
        </div>
      </section>

      {/* 14-Day Workout Consistency Strip */}
      <section className="border border-[#252932] bg-[#121418] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-2xl font-bold">14-Day Consistency</h3>
            <p className="text-xs text-[#949BA6]">Highlighted columns represent days with completed sessions.</p>
          </div>
          <span className="text-xs font-mono-tabular text-[#949BA6]">
            {last14Days.filter((d) => d.sessions > 0).length} / 14 active days
          </span>
        </div>

        <div className="grid grid-cols-7 sm:grid-cols-14 gap-2">
          {last14Days.map((day) => (
            <div
              key={day.dateKey}
              className={`border p-2.5 text-center space-y-1 ${
                day.sessions > 0
                  ? 'bg-[#F4F5F7] text-[#0A0B0D] border-[#F4F5F7]'
                  : 'bg-[#0D0F12] text-[#666E7A] border-[#252932]'
              }`}
              title={`${day.short}: ${day.sessions} session(s)`}
            >
              <p className="text-[10px] font-medium">{day.day}</p>
              <p className="text-xs font-mono-tabular font-semibold">{day.sessions}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Charts Grid: Strength Progression + Sleep & Readiness + Hydration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Strength Progression */}
        <section className="border border-[#252932] bg-[#121418] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-2xl font-bold">Strength Progression</h3>
              <p className="text-xs text-[#949BA6]">
                Logged load ({unit === 'imperial' ? 'lb' : 'kg'}) &amp; sets across completed sessions.
              </p>
            </div>

            {loggedExerciseNames.length > 0 && (
              <select
                value={activeExercise}
                onChange={(e) => setSelectedExercise(e.target.value)}
                aria-label="Select exercise for strength chart"
                className="bg-[#0D0F12] border border-[#252932] px-3 py-1.5 text-xs text-[#F4F5F7] max-w-[200px]"
              >
                {loggedExerciseNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {strengthSeries.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-center space-y-3 border border-[#1E222B] bg-[#0D0F12] p-6">
              <p className="text-sm text-[#F4F5F7] font-medium">No strength sessions logged yet</p>
              <p className="text-xs text-[#949BA6] max-w-xs">
                Complete a workout and enter your working load to plot progression automatically.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('workouts')}
                className="px-4 py-2 min-h-[40px] bg-[#F4F5F7] text-[#0A0B0D] text-xs font-semibold"
              >
                Start a Workout
              </button>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={strengthSeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid stroke="#1E222B" strokeDasharray="3 3" />
                  <XAxis dataKey="date" stroke="#666E7A" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#666E7A" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0D0F12',
                      border: '1px solid #2E3440',
                      fontSize: '12px',
                      color: '#F4F5F7',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="load"
                    name={`Load (${unit === 'imperial' ? 'lb' : 'kg'})`}
                    stroke="#F4F5F7"
                    strokeWidth={2}
                    dot={{ r: 3, fill: '#F4F5F7' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sets"
                    name="Sets Completed"
                    stroke="#949BA6"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    dot={{ r: 2.5, fill: '#949BA6' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Hydration Tracking */}
        <section className="border border-[#252932] bg-[#121418] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-2xl font-bold">Hydration Tracking</h3>
              <p className="text-xs text-[#949BA6]">Daily liters logged vs. your target ({profile?.hydrationTargetLiters ?? 2.5} L).</p>
            </div>
          </div>

          {checkInSeries.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-center space-y-3 border border-[#1E222B] bg-[#0D0F12] p-6">
              <p className="text-sm text-[#F4F5F7] font-medium">No hydration entries yet</p>
              <p className="text-xs text-[#949BA6] max-w-xs">
                Tap +250 ml or +500 ml on the Home screen to record your daily intake.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="px-4 py-2 min-h-[40px] bg-[#F4F5F7] text-[#0A0B0D] text-xs font-semibold"
              >
                Log Hydration
              </button>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={checkInSeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid stroke="#1E222B" strokeDasharray="3 3" />
                  <XAxis dataKey="date" stroke="#666E7A" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#666E7A" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0D0F12',
                      border: '1px solid #2E3440',
                      fontSize: '12px',
                      color: '#F4F5F7',
                    }}
                  />
                  <ReferenceLine
                    y={profile?.hydrationTargetLiters ?? 2.5}
                    stroke="#949BA6"
                    strokeDasharray="4 4"
                  />
                  <Bar dataKey="hydration" name="Hydration (L)" fill="#F4F5F7" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Sleep, Recovery, Energy, Fatigue, Soreness & Mobility Chart */}
        <section className="lg:col-span-2 border border-[#252932] bg-[#121418] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-2xl font-bold">
                Sleep, Readiness, Fatigue, Soreness &amp; Mobility
              </h3>
              <p className="text-xs text-[#949BA6]">
                1–5 daily readiness scales paired with sleep hours to reveal overreaching early.
              </p>
            </div>
          </div>

          {checkInSeries.length === 0 ? (
            <div className="h-60 flex flex-col items-center justify-center text-center space-y-3 border border-[#1E222B] bg-[#0D0F12] p-6">
              <p className="text-sm text-[#F4F5F7] font-medium">No readiness check-ins logged yet</p>
              <p className="text-xs text-[#949BA6] max-w-sm">
                Log sleep, recovery, energy, fatigue, soreness, and mobility on Home to visualize recovery trends.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="px-4 py-2 min-h-[40px] bg-[#F4F5F7] text-[#0A0B0D] text-xs font-semibold"
              >
                Log First Check-In
              </button>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={checkInSeries} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                  <CartesianGrid stroke="#1E222B" strokeDasharray="3 3" />
                  <XAxis dataKey="date" stroke="#666E7A" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#666E7A" tick={{ fontSize: 11 }} domain={[0, 10]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0D0F12',
                      border: '1px solid #2E3440',
                      fontSize: '12px',
                      color: '#F4F5F7',
                    }}
                  />
                  <Line type="monotone" dataKey="sleep" name="Sleep (hrs)" stroke="#F4F5F7" strokeWidth={2.2} />
                  <Line type="monotone" dataKey="recovery" name="Recovery (1–5)" stroke="#CBD5E1" strokeWidth={1.8} />
                  <Line type="monotone" dataKey="energy" name="Energy (1–5)" stroke="#949BA6" strokeWidth={1.5} />
                  <Line
                    type="monotone"
                    dataKey="fatigue"
                    name="Fatigue (1–5)"
                    stroke="#666E7A"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                  />
                  <Line
                    type="monotone"
                    dataKey="mobility"
                    name="Mobility (1–5)"
                    stroke="#E2E8F0"
                    strokeWidth={1.4}
                    strokeDasharray="2 3"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Fitness Milestones */}
      <section className="border border-[#252932] bg-[#121418] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-bold">Fitness Milestones</h3>
          <span className="text-xs font-mono-tabular text-[#949BA6]">
            {milestones.filter((m) => m.achieved).length} / {milestones.length} earned
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {milestones.map((m) => (
            <div
              key={m.title}
              className={`border p-4 space-y-2 ${
                m.achieved
                  ? 'border-[#F4F5F7] bg-[#181B21]'
                  : 'border-[#252932] bg-[#0D0F12] opacity-75'
              }`}
            >
              <div className="flex items-center justify-between">
                <Award className={`w-4 h-4 ${m.achieved ? 'text-[#F4F5F7]' : 'text-[#666E7A]'}`} />
                <span className="text-xs font-mono-tabular text-[#949BA6]">{m.progress}</span>
              </div>
              <p className="text-sm font-semibold text-[#F4F5F7]">{m.title}</p>
              <p className="text-xs text-[#949BA6]">{m.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Activity History Table */}
      <section className="border border-[#252932] bg-[#121418] overflow-hidden">
        <div className="p-6 border-b border-[#252932]">
          <h3 className="font-display text-2xl font-bold">Activity History</h3>
        </div>

        {workoutLogs.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#949BA6]">
            Your completed workouts will appear here with duration, sets, volume, and RPE.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#252932] text-xs text-[#949BA6] bg-[#0D0F12]">
                  <th className="py-3 px-5 font-medium">Date</th>
                  <th className="py-3 px-5 font-medium">Workout</th>
                  <th className="py-3 px-5 font-medium">Category</th>
                  <th className="py-3 px-5 font-medium text-right">Sets</th>
                  <th className="py-3 px-5 font-medium text-right">Volume</th>
                  <th className="py-3 px-5 font-medium text-right">RPE</th>
                  <th className="py-3 px-5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#252932]">
                {workoutLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#181B21]/60 transition-colors">
                    <td className="py-3.5 px-5 font-mono-tabular text-xs text-[#949BA6] whitespace-nowrap">
                      {formatShortDate(log.dateKey)}
                    </td>
                    <td className="py-3.5 px-5 font-medium text-[#F4F5F7]">{log.title}</td>
                    <td className="py-3.5 px-5 text-xs text-[#949BA6] whitespace-nowrap">{log.category}</td>
                    <td className="py-3.5 px-5 font-mono-tabular text-xs text-right">{log.totalSets}</td>
                    <td className="py-3.5 px-5 font-mono-tabular text-xs text-right whitespace-nowrap">
                      {log.totalVolumeKg > 0 ? formatLoad(log.totalVolumeKg, unit) : 'Bodyweight'}
                    </td>
                    <td className="py-3.5 px-5 font-mono-tabular text-xs text-right">{log.rpe}/10</td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => deleteWorkoutLog(log.id)}
                        aria-label={`Delete ${log.title} log`}
                        className="p-2 text-[#666E7A] hover:text-red-300 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
