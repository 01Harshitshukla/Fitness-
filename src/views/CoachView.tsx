import { Loader2, Send, ShieldCheck, Trash2, Utensils } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFitness } from '../context/FitnessContext';
import {
  requestCoachChat,
  requestNutritionAssist,
  type NutritionAssistTask,
} from '../lib/apiClient';
import type { CoachMode } from '../types/fitness';

interface CoachViewProps {
  pendingPrompt?: string | null;
  onConsumePendingPrompt?: () => void;
}

const COACH_STARTERS = [
  "Explain today's workout.",
  'How do I perform a Romanian Deadlift safely?',
  'Suggest a recovery routine.',
  'Explain how muscles develop.',
  'Help me build a consistent fitness routine.',
  'Analyze my weekly activity.',
];

const NUTRITION_TASKS: Array<{ id: NutritionAssistTask; label: string; placeholder: string }> = [
  {
    id: 'meal-ideas',
    label: 'Balanced Meal Ideas',
    placeholder: 'e.g. Quick post-workout dinner ideas with high protein and simple prep',
  },
  {
    id: 'macros',
    label: 'Protein, Carbs & Fats',
    placeholder: 'e.g. Explain how carbohydrates and protein support strength training recovery',
  },
  {
    id: 'food-label',
    label: 'Understand a Food Label',
    placeholder: 'Paste nutrition facts or ingredients (e.g. Greek yogurt, protein bar, oat cereal)...',
  },
  {
    id: 'hydration',
    label: 'Hydration Habits',
    placeholder: 'e.g. Build a practical daily hydration routine around morning workouts',
  },
];

export function CoachView({ pendingPrompt, onConsumePendingPrompt }: CoachViewProps) {
  const {
    profile,
    workoutLogs,
    dailyCheckIns,
    coachMessages,
    appendCoachMessage,
    clearCoachHistory,
    getSanitizedContext,
  } = useFitness();

  const [mode, setMode] = useState<CoachMode>('coach');
  const [input, setInput] = useState('');
  const [nutritionTask, setNutritionTask] = useState<NutritionAssistTask>('meal-ideas');
  const [nutritionInput, setNutritionInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const visibleMessages = useMemo(
    () => coachMessages.filter((m) => m.mode === mode),
    [coachMessages, mode]
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [visibleMessages.length, sending]);

  const sendCoachMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setError('');
    setInput('');

    try {
      const historyForContext = visibleMessages.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      await appendCoachMessage('user', 'coach', trimmed);

      const reply = await requestCoachChat({
        message: trimmed,
        mode: 'coach',
        history: historyForContext,
        context: getSanitizedContext(),
      });

      await appendCoachMessage('assistant', 'coach', reply);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Coach right now.');
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt && pendingPrompt.trim()) {
      setMode('coach');
      const prompt = pendingPrompt;
      onConsumePendingPrompt?.();
      void sendCoachMessage(prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleNutritionSubmit = async () => {
    if (sending) return;
    setSending(true);
    setError('');

    const activeTaskMeta = NUTRITION_TASKS.find((t) => t.id === nutritionTask)!;
    const promptText =
      nutritionInput.trim() || `Help me with: ${activeTaskMeta.label} tailored to my preferences.`;
    setNutritionInput('');

    try {
      await appendCoachMessage('user', 'nutrition', `[${activeTaskMeta.label}] ${promptText}`);
      const guidance = await requestNutritionAssist({
        task: nutritionTask,
        userInput: promptText,
        context: getSanitizedContext(),
      });
      await appendCoachMessage('assistant', 'nutrition', guidance);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load nutrition guidance right now.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher & Grounded Context Strip */}
      <section className="flex flex-wrap items-center justify-between gap-4 border-b border-[#252932] pb-5">
        <div className="space-y-1">
          <h2 className="font-display text-4xl font-bold">
            {mode === 'coach' ? 'AI Personal Fitness Coach' : 'AI Nutrition Assistant'}
          </h2>
          <p className="text-xs font-mono-tabular text-[#949BA6]">
            Context synced: {workoutLogs.length} logged workouts · {dailyCheckIns.length} readiness check-ins · Age {profile?.age}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="grid grid-cols-2 border border-[#252932] bg-[#121418] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('coach');
                setError('');
              }}
              className={`px-4 py-2 min-h-[38px] text-xs font-medium whitespace-nowrap transition-colors ${
                mode === 'coach'
                  ? 'bg-[#F4F5F7] text-[#0A0B0D] font-semibold'
                  : 'text-[#949BA6] hover:text-[#F4F5F7]'
              }`}
            >
              Fitness Coach
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('nutrition');
                setError('');
              }}
              className={`px-4 py-2 min-h-[38px] text-xs font-medium whitespace-nowrap transition-colors ${
                mode === 'nutrition'
                  ? 'bg-[#F4F5F7] text-[#0A0B0D] font-semibold'
                  : 'text-[#949BA6] hover:text-[#F4F5F7]'
              }`}
            >
              Nutrition
            </button>
          </div>

          {visibleMessages.length > 0 && (
            <button
              type="button"
              onClick={() => clearCoachHistory(mode)}
              aria-label="Clear conversation history"
              className="min-h-[44px] min-w-[44px] border border-[#252932] bg-[#121418] flex items-center justify-center text-[#949BA6] hover:text-red-300 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      {/* Nutrition Task Selector */}
      {mode === 'nutrition' && (
        <section className="border border-[#252932] bg-[#121418] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[#949BA6] flex items-center gap-1.5">
              <Utensils className="w-3.5 h-3.5" />
              Preferences: {(profile?.dietaryPreferences || ['Balanced']).join(', ')} · Hydration Goal:{' '}
              <span className="font-mono-tabular text-[#F4F5F7]">{profile?.hydrationTargetLiters ?? 2.5} L</span>
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {NUTRITION_TASKS.map((t) => {
              const active = nutritionTask === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setNutritionTask(t.id)}
                  className={`min-h-[44px] px-3 py-2 border text-xs text-left transition-colors ${
                    active
                      ? 'bg-[#F4F5F7] text-[#0A0B0D] border-[#F4F5F7] font-semibold'
                      : 'bg-[#0D0F12] text-[#949BA6] border-[#252932] hover:text-[#F4F5F7]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Persistent Conversation Feed */}
      <section className="border border-[#252932] bg-[#121418] flex flex-col min-h-[420px] max-h-[560px]">
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {visibleMessages.length === 0 ? (
            <div className="py-8 space-y-6">
              <div className="space-y-2 max-w-xl">
                <p className="text-sm font-semibold text-[#F4F5F7]">
                  {mode === 'coach'
                    ? 'Persistent, context-aware coaching'
                    : 'Balanced, sustainable nutrition education'}
                </p>
                <p className="text-xs text-[#949BA6] leading-relaxed">
                  {mode === 'coach'
                    ? 'Every answer adapts to your age, experience, available equipment, recent logged workouts, and sleep, energy, fatigue, soreness, and mobility check-ins.'
                    : 'Explore balanced meals, macronutrient education, food label breakdowns, and hydration habits—without restrictive calorie targets or extreme dieting.'}
                </p>
              </div>

              {mode === 'coach' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {COACH_STARTERS.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => sendCoachMessage(starter)}
                      disabled={sending}
                      className="text-left px-3.5 py-3 min-h-[44px] border border-[#252932] bg-[#0D0F12] text-xs text-[#D4D8DF] hover:border-[#F4F5F7] transition-colors"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            visibleMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[11px] font-mono-tabular text-[#666E7A] mb-1">
                  {msg.role === 'user' ? profile?.name || 'You' : 'TOJI FIT AI'}
                </span>
                <div
                  className={`max-w-2xl px-4 py-3.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#F4F5F7] text-[#0A0B0D]'
                      : 'bg-[#0D0F12] border border-[#252932] text-[#E5E7EB]'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))
          )}

          {sending && (
            <div className="flex items-center gap-2 text-xs text-[#949BA6]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Analyzing your profile and recent logs...</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {error && (
          <div className="mx-5 mb-3 border border-red-900/70 bg-red-950/30 px-4 py-2.5 text-xs text-red-200">
            {error}
          </div>
        )}

        {/* Composer */}
        <div className="border-t border-[#252932] p-4 bg-[#0D0F12]">
          {mode === 'coach' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendCoachMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                maxLength={2000}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about form, workout modifications, recovery, or weekly progress..."
                className="flex-1 bg-[#121418] border border-[#252932] px-4 py-3 text-sm text-[#F4F5F7] placeholder-[#666E7A] focus:border-[#F4F5F7] focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] bg-[#F4F5F7] text-[#0A0B0D] text-sm font-semibold hover:bg-white transition-colors disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleNutritionSubmit();
              }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
            >
              <input
                type="text"
                maxLength={2000}
                value={nutritionInput}
                onChange={(e) => setNutritionInput(e.target.value)}
                placeholder={
                  NUTRITION_TASKS.find((t) => t.id === nutritionTask)?.placeholder ||
                  'Ask a nutrition question...'
                }
                className="flex-1 bg-[#121418] border border-[#252932] px-4 py-3 text-sm text-[#F4F5F7] placeholder-[#666E7A] focus:border-[#F4F5F7] focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] bg-[#F4F5F7] text-[#0A0B0D] text-sm font-semibold hover:bg-white transition-colors disabled:opacity-50 whitespace-nowrap"
              >
                <Send className="w-4 h-4" />
                <span>Get Guidance</span>
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Medical Boundary Notice */}
      <p className="text-xs text-[#666E7A] flex items-start gap-2 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#949BA6] shrink-0 mt-0.5" />
        <span>
          TOJI FIT AI provides general fitness, recovery, and nutrition education—not medical diagnoses or clinical treatment. Consult a qualified physician, registered dietitian, or physical therapist for acute pain, injury, or medical conditions.
        </span>
      </p>
    </div>
  );
}
