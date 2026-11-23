import {
  ArrowLeft,
  BookmarkPlus,
  Dumbbell,
  Loader2,
  MessageSquare,
  Play,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { TrainingVisual } from '../components/TrainingVisual';
import { useFitness } from '../context/FitnessContext';
import { WORKOUT_LIBRARY } from '../data/workoutLibrary';
import { requestAdaptiveWorkout, type GeneratedAdaptiveWorkout } from '../lib/apiClient';
import {
  WORKOUT_CATEGORIES,
  type CustomWorkout,
  type VisualMotif,
  type WorkoutCategory,
  type WorkoutTemplate,
} from '../types/fitness';

interface WorkoutsViewProps {
  onStartWorkout: (workout: WorkoutTemplate) => void;
  onAskCoachPrompt: (prompt: string) => void;
}

function categoryToMotif(category: WorkoutCategory): VisualMotif {
  switch (category) {
    case 'Upper Body':
      return 'upper';
    case 'Lower Body':
      return 'lower';
    case 'Push / Pull / Legs':
      return 'barbell';
    case 'Core & Stability':
      return 'core';
    case 'Mobility':
      return 'mobility';
    case 'Cardio & Endurance':
      return 'endurance';
    case 'Recovery':
      return 'recovery';
    default:
      return 'fullbody';
  }
}

function customToTemplate(custom: CustomWorkout | GeneratedAdaptiveWorkout, id: string): WorkoutTemplate {
  return {
    id,
    title: custom.title,
    category: custom.category,
    visualMotif: categoryToMotif(custom.category),
    difficulty: 'intermediate',
    locationTags: ['home', 'gym', 'hybrid'],
    estimatedMinutes: custom.estimatedMinutes,
    focusSummary: custom.focusSummary,
    adaptationNote: custom.adaptationNote,
    source: 'ai-generated',
    exercises: custom.exercises.map((ex, idx) => ({
      id: `${id}-ex-${idx}`,
      name: ex.name,
      visualMotif: categoryToMotif(custom.category),
      primaryMuscles: ex.primaryMuscles,
      secondaryMuscles: [],
      equipment: [ex.equipment],
      sets: ex.sets,
      reps: ex.reps,
      restSeconds: ex.restSeconds,
      techniqueSteps: ex.techniqueSteps,
      commonMistakes: ex.commonMistake
        ? [{ mistake: 'Form Watchpoint', fix: ex.commonMistake }]
        : [],
      safetyInstructions: ex.safetyInstructions,
      alternatives: ex.alternative ? [{ name: ex.alternative, reason: 'Adapted alternative' }] : [],
    })),
  };
}

export function WorkoutsView({ onStartWorkout, onAskCoachPrompt }: WorkoutsViewProps) {
  const { profile, customWorkouts, saveCustomWorkout, deleteCustomWorkout, getSanitizedContext } =
    useFitness();

  const [selectedCategory, setSelectedCategory] = useState<'All' | WorkoutCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWorkout, setSelectedWorkout] = useState<WorkoutTemplate | null>(null);

  // Adaptive AI Workout Builder state
  const [showGenerator, setShowGenerator] = useState(false);
  const [genCategory, setGenCategory] = useState<WorkoutCategory>('Full Body');
  const [genDuration, setGenDuration] = useState<number>(profile?.sessionMinutes ?? 40);
  const [genFeedback, setGenFeedback] = useState('');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [generatedPreview, setGeneratedPreview] = useState<GeneratedAdaptiveWorkout | null>(null);
  const [savingGenerated, setSavingGenerated] = useState(false);

  const filteredWorkouts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return WORKOUT_LIBRARY.filter((w) => {
      if (selectedCategory !== 'All' && w.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        w.title.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q) ||
        w.focusSummary.toLowerCase().includes(q) ||
        w.exercises.some(
          (e) =>
            e.name.toLowerCase().includes(q) ||
            e.primaryMuscles.some((m) => m.toLowerCase().includes(q))
        )
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleGenerateAdaptive = async () => {
    setGenerating(true);
    setGenError('');
    setGeneratedPreview(null);
    try {
      const ctx = getSanitizedContext();
      const workout = await requestAdaptiveWorkout({
        category: genCategory,
        durationMinutes: genDuration,
        userFeedback: genFeedback.trim() || undefined,
        context: ctx,
      });
      setGeneratedPreview(workout);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Unable to generate workout right now.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveGenerated = async () => {
    if (!generatedPreview) return;
    setSavingGenerated(true);
    try {
      await saveCustomWorkout(generatedPreview);
    } finally {
      setSavingGenerated(false);
    }
  };

  if (selectedWorkout) {
    return (
      <div className="space-y-6">
        <div className="border border-[#252932] bg-[#121418]">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setSelectedWorkout(null)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#949BA6] hover:text-[#F4F5F7]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>All Workouts</span>
                </button>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular text-[#949BA6]">
                  <span>{selectedWorkout.category}</span>
                  <span>·</span>
                  <span>{selectedWorkout.estimatedMinutes} min</span>
                  <span>·</span>
                  <span>{selectedWorkout.exercises.length} exercises</span>
                </div>
                <h2 className="font-display text-4xl font-bold">{selectedWorkout.title}</h2>
                <p className="text-sm text-[#949BA6] leading-relaxed">{selectedWorkout.focusSummary}</p>
                {selectedWorkout.adaptationNote && (
                  <p className="text-xs text-[#D4D8DF] border-t border-[#252932] pt-3">
                    Adaptation Note: {selectedWorkout.adaptationNote}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onStartWorkout(selectedWorkout)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] bg-[#F4F5F7] text-[#0A0B0D] text-sm font-semibold hover:bg-white transition-colors"
                >
                  <Play className="w-4 h-4" />
                  <span>Start Live Session</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAskCoachPrompt(
                      `Review "${selectedWorkout.title}" (${selectedWorkout.category}) for me and suggest any adjustments based on my equipment and recent recovery.`
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] border border-[#2E3440] text-sm text-[#F4F5F7] hover:bg-[#181B21] transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Ask AI Coach to Adapt</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#252932]">
              <TrainingVisual
                motif={selectedWorkout.visualMotif}
                label={selectedWorkout.title}
                className="h-48 lg:h-full min-h-[220px]"
              />
            </div>
          </div>
        </div>

        {/* Detailed Exercise Breakdown */}
        <div className="space-y-4">
          {selectedWorkout.exercises.map((ex, idx) => (
            <article key={ex.id + idx} className="border border-[#252932] bg-[#121418] p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#252932] pb-4">
                <div className="space-y-1">
                  <p className="text-xs font-mono-tabular text-[#949BA6]">
                    Exercise 0{idx + 1} · {ex.sets} sets × {ex.reps} · Rest {ex.restSeconds}s
                  </p>
                  <h3 className="text-xl font-semibold text-[#F4F5F7]">{ex.name}</h3>
                  <p className="text-xs text-[#949BA6]">
                    Primary: {ex.primaryMuscles.join(', ')}
                    {ex.secondaryMuscles.length > 0 && ` · Secondary: ${ex.secondaryMuscles.join(', ')}`}
                  </p>
                  <p className="text-xs text-[#666E7A]">Equipment: {ex.equipment.join(', ')}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onAskCoachPrompt(
                      `How do I perform ${ex.name} safely with proper form, and what should I adjust if I feel stiffness?`
                    )
                  }
                  className="px-3.5 py-2 min-h-[40px] border border-[#252932] text-xs text-[#949BA6] hover:text-[#F4F5F7] hover:border-[#4B5362] transition-colors whitespace-nowrap"
                >
                  Ask Coach Form Check
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold text-[#F4F5F7]">Proper Technique</h4>
                  <ol className="space-y-2 text-xs text-[#949BA6] list-decimal list-inside">
                    {ex.techniqueSteps.map((step, sIdx) => (
                      <li key={sIdx} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="space-y-4 text-xs">
                  {ex.commonMistakes.length > 0 && (
                    <div className="space-y-1.5">
                      <h4 className="font-semibold text-[#F4F5F7]">Common Mistakes &amp; Fixes</h4>
                      {ex.commonMistakes.map((cm, cIdx) => (
                        <p key={cIdx} className="text-[#949BA6] leading-relaxed">
                          <span className="text-[#D4D8DF]">{cm.mistake}:</span> {cm.fix}
                        </p>
                      ))}
                    </div>
                  )}

                  <div className="space-y-1">
                    <h4 className="font-semibold text-[#F4F5F7] flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5" /> Safety Instructions
                    </h4>
                    <p className="text-[#949BA6] leading-relaxed">{ex.safetyInstructions}</p>
                  </div>

                  {ex.alternatives.length > 0 && (
                    <div className="space-y-1">
                      <h4 className="font-semibold text-[#F4F5F7]">Beginner-Friendly Alternatives</h4>
                      {ex.alternatives.map((alt, aIdx) => (
                        <p key={aIdx} className="text-[#949BA6] leading-relaxed">
                          <span className="text-[#D4D8DF]">{alt.name}:</span> {alt.reason}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header + Adaptive Workout Builder Toggle */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-4xl font-bold">Structured Training Library</h2>
          <p className="text-sm text-[#949BA6]">
            Eight evidence-based disciplines with form mechanics, common mistakes, safety cues, and beginner alternatives.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowGenerator((prev) => !prev)}
          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] bg-[#F4F5F7] text-[#0A0B0D] text-sm font-semibold hover:bg-white transition-colors whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>{showGenerator ? 'Close Adaptive Builder' : 'Generate Adaptive Workout'}</span>
        </button>
      </section>

      {/* Intelligent Adaptive Workout Generator Panel */}
      {showGenerator && (
        <section className="border border-[#2E3440] bg-[#121418] p-6 space-y-5">
          <div className="space-y-1 border-b border-[#252932] pb-4">
            <h3 className="font-display text-2xl font-bold">Adaptive AI Workout Generator</h3>
            <p className="text-xs text-[#949BA6]">
              Calibrated automatically to your age ({profile?.age}), experience ({profile?.experience}), equipment ({profile?.equipment.length || 1} items), and latest logged fatigue, soreness, and sleep.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="gen-cat" className="block text-xs text-[#949BA6] mb-1.5">
                Training Category
              </label>
              <select
                id="gen-cat"
                value={genCategory}
                onChange={(e) => setGenCategory(e.target.value as WorkoutCategory)}
                className="w-full bg-[#0D0F12] border border-[#252932] px-3.5 py-2.5 text-sm text-[#F4F5F7] focus:border-[#F4F5F7] focus:outline-none"
              >
                {WORKOUT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="gen-dur" className="block text-xs text-[#949BA6] mb-1.5">
                Session Duration ({genDuration} min)
              </label>
              <input
                id="gen-dur"
                type="range"
                min={15}
                max={90}
                step={5}
                value={genDuration}
                onChange={(e) => setGenDuration(Number(e.target.value))}
                className="w-full mt-2.5 accent-[#F4F5F7]"
              />
            </div>

            <div>
              <label htmlFor="gen-fb" className="block text-xs text-[#949BA6] mb-1.5">
                Today’s Feedback (optional)
              </label>
              <input
                id="gen-fb"
                type="text"
                maxLength={350}
                value={genFeedback}
                onChange={(e) => setGenFeedback(e.target.value)}
                placeholder="e.g. Slight lower-back tightness, low impact"
                className="w-full bg-[#0D0F12] border border-[#252932] px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder-[#666E7A] focus:border-[#F4F5F7] focus:outline-none"
              />
            </div>
          </div>

          {genError && (
            <div className="border border-red-900/70 bg-red-950/30 px-4 py-3 text-sm text-red-200">
              {genError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGenerateAdaptive}
            disabled={generating}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] bg-[#F4F5F7] text-[#0A0B0D] text-sm font-semibold hover:bg-white transition-colors disabled:opacity-60"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Dumbbell className="w-4 h-4" />}
            <span>{generating ? 'Designing Adapted Session...' : 'Build Session'}</span>
          </button>

          {generatedPreview && (
            <div className="border-t border-[#252932] pt-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-mono-tabular text-[#949BA6]">
                    {generatedPreview.category} · {generatedPreview.estimatedMinutes} min ·{' '}
                    {generatedPreview.exercises.length} exercises
                  </p>
                  <h4 className="font-display text-2xl font-bold">{generatedPreview.title}</h4>
                  <p className="text-sm text-[#949BA6]">{generatedPreview.focusSummary}</p>
                  <p className="text-xs text-[#D4D8DF]">{generatedPreview.adaptationNote}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleSaveGenerated}
                    disabled={savingGenerated}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] border border-[#2E3440] text-xs font-medium text-[#F4F5F7] hover:bg-[#181B21]"
                  >
                    <BookmarkPlus className="w-4 h-4" />
                    <span>{savingGenerated ? 'Saving...' : 'Save Workout'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartWorkout(customToTemplate(generatedPreview, `ai-${Date.now()}`))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] bg-[#F4F5F7] text-[#0A0B0D] text-xs font-semibold hover:bg-white"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Start Now</span>
                  </button>
                </div>
              </div>

              <div className="divide-y divide-[#252932] border-t border-[#252932]">
                {generatedPreview.exercises.map((ex, i) => (
                  <div key={i} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="text-sm font-medium text-[#F4F5F7]">{ex.name}</p>
                      <p className="text-[#949BA6]">
                        {ex.primaryMuscles.join(', ')} · {ex.equipment} · Alt: {ex.alternative}
                      </p>
                    </div>
                    <span className="font-mono-tabular text-[#F4F5F7]">
                      {ex.sets} × {ex.reps} · {ex.restSeconds}s rest
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* User's Saved Adaptive Workouts (Real Firestore Records) */}
      {customWorkouts.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-[#F4F5F7]">Your Saved Adaptive Sessions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {customWorkouts.map((cw) => {
              const template = customToTemplate(cw, cw.id);
              return (
                <div
                  key={cw.id}
                  className="border border-[#252932] bg-[#121418] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <p className="text-xs font-mono-tabular text-[#949BA6]">
                      {cw.category} · {cw.estimatedMinutes} min · {cw.exercises.length} exercises
                    </p>
                    <h4 className="text-lg font-semibold text-[#F4F5F7]">{cw.title}</h4>
                    <p className="text-xs text-[#949BA6] leading-relaxed">{cw.adaptationNote}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#252932]">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onStartWorkout(template)}
                        className="px-3.5 py-2 min-h-[40px] bg-[#F4F5F7] text-[#0A0B0D] text-xs font-semibold hover:bg-white"
                      >
                        Start Session
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedWorkout(template)}
                        className="px-3.5 py-2 min-h-[40px] border border-[#252932] text-xs text-[#949BA6] hover:text-[#F4F5F7]"
                      >
                        Details
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteCustomWorkout(cw.id)}
                      aria-label={`Delete ${cw.title}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#666E7A] hover:text-red-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Search & 8-Category Filter Bar */}
      <section className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#666E7A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search workouts, exercises, or muscle groups..."
            className="w-full bg-[#121418] border border-[#252932] pl-10 pr-4 py-3 text-sm text-[#F4F5F7] placeholder-[#666E7A] focus:border-[#F4F5F7] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(['All', ...WORKOUT_CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 min-h-[40px] text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                  active
                    ? 'bg-[#F4F5F7] text-[#0A0B0D] border-[#F4F5F7] font-semibold'
                    : 'bg-[#121418] text-[#949BA6] border-[#252932] hover:text-[#F4F5F7]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Library Grid */}
      {filteredWorkouts.length === 0 ? (
        <div className="border border-[#252932] bg-[#121418] p-10 text-center space-y-3">
          <p className="text-sm font-medium text-[#F4F5F7]">No workouts match your search</p>
          <p className="text-xs text-[#949BA6]">
            Clear your search filter or generate a tailored session with the Adaptive Builder above.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 min-h-[40px] border border-[#252932] text-xs text-[#F4F5F7] hover:bg-[#181B21]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredWorkouts.map((workout) => (
            <article
              key={workout.id}
              className="border border-[#252932] bg-[#121418] flex flex-col justify-between"
            >
              <div>
                <TrainingVisual motif={workout.visualMotif} label={workout.title} className="h-36 w-full" />
                <div className="p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-mono-tabular text-[#949BA6]">
                    <span>{workout.category}</span>
                    <span>·</span>
                    <span>{workout.estimatedMinutes} min</span>
                    <span>·</span>
                    <span className="capitalize">{workout.difficulty}</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#F4F5F7]">{workout.title}</h3>
                  <p className="text-xs text-[#949BA6] leading-relaxed">{workout.focusSummary}</p>
                  <p className="text-xs text-[#666E7A] pt-1">
                    {workout.exercises.map((e) => e.name).join(' · ')}
                  </p>
                </div>
              </div>

              <div className="px-5 py-4 border-t border-[#252932] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedWorkout(workout)}
                  className="px-3.5 py-2 min-h-[40px] border border-[#252932] text-xs text-[#F4F5F7] hover:bg-[#181B21] transition-colors"
                >
                  Inspect Exercises
                </button>
                <button
                  type="button"
                  onClick={() => onStartWorkout(workout)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] bg-[#F4F5F7] text-[#0A0B0D] text-xs font-semibold hover:bg-white transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Start</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
