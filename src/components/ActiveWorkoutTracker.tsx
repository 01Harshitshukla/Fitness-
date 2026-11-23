import { ArrowLeft, Check, ChevronDown, ChevronUp, Clock, Pause, Play, ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useFitness } from '../context/FitnessContext';
import type { LoggedExerciseRecord, WorkoutTemplate } from '../types/fitness';

interface ActiveWorkoutTrackerProps {
  workout: WorkoutTemplate;
  onClose: () => void;
  onCompleted: () => void;
}

interface ExerciseTrackState {
  name: string;
  targetSets: number;
  reps: string;
  completedSets: boolean[];
  loadInput: string;
  expanded: boolean;
}

export function ActiveWorkoutTracker({
  workout,
  onClose,
  onCompleted,
}: ActiveWorkoutTrackerProps) {
  const { profile, logWorkoutSession } = useFitness();
  const unit = profile?.unitSystem ?? 'metric';

  const [elapsedSec, setElapsedSec] = useState(0);
  const [running, setRunning] = useState(true);
  const [rpe, setRpe] = useState(7);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [tracks, setTracks] = useState<ExerciseTrackState[]>(() =>
    workout.exercises.map((ex, idx) => ({
      name: ex.name,
      targetSets: ex.sets,
      reps: ex.reps,
      completedSets: Array.from({ length: ex.sets }, () => false),
      loadInput: '',
      expanded: idx === 0,
    }))
  );

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const formatClock = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const toggleSet = (exIdx: number, setIdx: number) => {
    setTracks((prev) =>
      prev.map((item, i) =>
        i === exIdx
          ? {
              ...item,
              completedSets: item.completedSets.map((done, j) => (j === setIdx ? !done : done)),
            }
          : item
      )
    );
  };

  const updateTrack = (exIdx: number, patch: Partial<ExerciseTrackState>) => {
    setTracks((prev) => prev.map((item, i) => (i === exIdx ? { ...item, ...patch } : item)));
  };

  const totalCompletedSets = tracks.reduce(
    (sum, t) => sum + t.completedSets.filter(Boolean).length,
    0
  );
  const totalTargetSets = tracks.reduce((sum, t) => sum + t.targetSets, 0);

  const handleFinish = async () => {
    setError('');
    if (totalCompletedSets === 0) {
      setError('Check off at least one completed set before saving this session.');
      return;
    }

    setSaving(true);
    try {
      const exercises: LoggedExerciseRecord[] = tracks.map((t) => {
        const rawLoad = Number(t.loadInput);
        const validLoad = Number.isFinite(rawLoad) && rawLoad > 0 ? rawLoad : 0;
        const loadKg = unit === 'imperial' ? Math.round((validLoad / 2.20462) * 10) / 10 : validLoad;
        return {
          name: t.name,
          setsCompleted: t.completedSets.filter(Boolean).length,
          targetSets: t.targetSets,
          reps: t.reps.trim() || '8',
          loadKg,
        };
      });

      const durationMinutes = Math.max(1, Math.round(elapsedSec / 60) || workout.estimatedMinutes);

      await logWorkoutSession({
        workoutId: workout.id,
        title: workout.title,
        category: workout.category,
        source: workout.source,
        durationMinutes,
        rpe,
        notes,
        exercises,
      });
      onCompleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save workout session.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sticky Session Header */}
      <div className="border border-[#252932] bg-[#121418] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs text-[#949BA6] hover:text-[#F4F5F7] mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Workouts</span>
          </button>
          <h2 className="font-display text-3xl font-bold truncate">{workout.title}</h2>
          <p className="text-xs font-mono-tabular text-[#949BA6]">
            {workout.category} · {totalCompletedSets}/{totalTargetSets} sets completed
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="border border-[#252932] bg-[#0D0F12] px-4 py-2 flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-[#949BA6]" />
            <span className="font-mono-tabular text-base font-semibold">{formatClock(elapsedSec)}</span>
          </div>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            aria-label={running ? 'Pause timer' : 'Resume timer'}
            className="min-h-[44px] min-w-[44px] border border-[#252932] bg-[#181B21] flex items-center justify-center text-[#F4F5F7] hover:border-[#F4F5F7] transition-colors"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {workout.adaptationNote && (
        <div className="border border-[#252932] bg-[#121418] px-5 py-3.5 text-xs text-[#949BA6]">
          <strong className="text-[#F4F5F7] font-medium">Readiness Adaptation: </strong>
          {workout.adaptationNote}
        </div>
      )}

      {/* Exercises List */}
      <div className="space-y-4">
        {workout.exercises.map((ex, idx) => {
          const track = tracks[idx];
          const doneCount = track.completedSets.filter(Boolean).length;
          return (
            <section key={ex.id + idx} className="border border-[#252932] bg-[#121418]">
              <div className="p-5 flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-mono-tabular text-[#949BA6]">
                    0{idx + 1}. {ex.primaryMuscles.join(', ')} · Rest {ex.restSeconds}s
                  </p>
                  <h3 className="text-lg font-semibold text-[#F4F5F7]">{ex.name}</h3>
                  <p className="text-xs text-[#666E7A]">
                    Equipment: {ex.equipment.join(', ')} · Target {ex.sets} × {ex.reps}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => updateTrack(idx, { expanded: !track.expanded })}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] border border-[#252932] text-xs text-[#949BA6] hover:text-[#F4F5F7]"
                >
                  <span>{track.expanded ? 'Hide Form Cues' : 'Technique & Safety'}</span>
                  {track.expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              {track.expanded && (
                <div className="px-5 pb-5 pt-3 border-t border-[#252932] grid grid-cols-1 md:grid-cols-2 gap-5 text-xs text-[#949BA6]">
                  <div className="space-y-2">
                    <p className="text-[#F4F5F7] font-semibold">Proper Technique</p>
                    <ol className="space-y-1.5 list-decimal list-inside">
                      {ex.techniqueSteps.map((step, sIdx) => (
                        <li key={sIdx} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="space-y-3">
                    {ex.commonMistakes.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-[#F4F5F7] font-semibold">Common Mistakes</p>
                        {ex.commonMistakes.map((m, mIdx) => (
                          <p key={mIdx} className="leading-relaxed">
                            <span className="text-[#D4D8DF]">{m.mistake}:</span> {m.fix}
                          </p>
                        ))}
                      </div>
                    )}
                    <div className="space-y-1">
                      <p className="text-[#F4F5F7] font-semibold flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5" /> Safety Cue
                      </p>
                      <p className="leading-relaxed">{ex.safetyInstructions}</p>
                    </div>
                    {ex.alternatives.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-[#F4F5F7] font-semibold">Alternative</p>
                        <p>
                          {ex.alternatives[0].name} — {ex.alternatives[0].reason}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Set Completion & Load Inputs */}
              <div className="p-5 border-t border-[#252932] bg-[#0F1115] space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-[#949BA6] mb-1">
                      Load ({unit === 'imperial' ? 'lb' : 'kg'}, optional)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={500}
                      step="0.5"
                      value={track.loadInput}
                      onChange={(e) => updateTrack(idx, { loadInput: e.target.value })}
                      placeholder="Bodyweight / 0"
                      className="w-full bg-[#121418] border border-[#252932] px-3 py-2 text-sm font-mono-tabular text-[#F4F5F7] placeholder-[#666E7A] focus:border-[#F4F5F7] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#949BA6] mb-1">Reps / Duration</label>
                    <input
                      type="text"
                      maxLength={30}
                      value={track.reps}
                      onChange={(e) => updateTrack(idx, { reps: e.target.value })}
                      className="w-full bg-[#121418] border border-[#252932] px-3 py-2 text-sm font-mono-tabular text-[#F4F5F7] focus:border-[#F4F5F7] focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col justify-end">
                    <span className="text-xs font-mono-tabular text-[#949BA6] pb-2.5">
                      Completed: {doneCount} / {track.targetSets} sets
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {track.completedSets.map((done, sIdx) => (
                    <button
                      key={sIdx}
                      type="button"
                      onClick={() => toggleSet(idx, sIdx)}
                      className={`min-h-[44px] px-4 border text-xs font-mono-tabular inline-flex items-center gap-2 transition-colors ${
                        done
                          ? 'bg-[#F4F5F7] text-[#0A0B0D] border-[#F4F5F7] font-semibold'
                          : 'bg-[#121418] text-[#949BA6] border-[#252932] hover:text-[#F4F5F7]'
                      }`}
                    >
                      {done && <Check className="w-3.5 h-3.5" />}
                      <span>Set {sIdx + 1}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Session Effort & Save */}
      <section className="border border-[#252932] bg-[#121418] p-6 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Session Perceived Exertion (RPE)</span>
            <span className="font-mono-tabular text-[#F4F5F7]">{rpe} / 10</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={rpe}
            onChange={(e) => setRpe(Number(e.target.value))}
            className="w-full accent-[#F4F5F7]"
          />
          <p className="text-xs text-[#666E7A]">
            1–4 Easy · 5–6 Moderate · 7–8 Challenging with clean form · 9–10 Near maximum effort
          </p>
        </div>

        <div>
          <label htmlFor="session-notes" className="block text-xs text-[#949BA6] mb-1.5">
            Session Notes (optional)
          </label>
          <textarea
            id="session-notes"
            rows={2}
            maxLength={600}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Form observations, energy levels, or weights to repeat next session..."
            className="w-full bg-[#0D0F12] border border-[#252932] px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder-[#666E7A] focus:border-[#F4F5F7] focus:outline-none resize-none"
          />
        </div>

        {error && (
          <div className="border border-red-900/70 bg-red-950/30 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#252932]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 min-h-[44px] border border-[#252932] text-sm text-[#949BA6] hover:text-[#F4F5F7]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleFinish}
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 min-h-[44px] bg-[#F4F5F7] text-[#0A0B0D] text-sm font-semibold hover:bg-white transition-colors disabled:opacity-60"
          >
            <Check className="w-4 h-4" />
            <span>{saving ? 'Saving Session...' : 'Complete & Save Workout'}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
