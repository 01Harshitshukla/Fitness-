import { ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react';
import { useState } from 'react';
import { useFitness } from '../context/FitnessContext';
import {
  DIETARY_OPTIONS,
  EQUIPMENT_OPTIONS,
  GOAL_OPTIONS,
  type ExperienceLevel,
  type UnitSystem,
  type WorkoutLocation,
} from '../types/fitness';

const TOTAL_STEPS = 5;

export function OnboardingWizard() {
  const { user, saveOnboarding, signOutUser } = useFitness();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Step 1: Identity & Units
  const [name, setName] = useState(user?.displayName || '');
  const [age, setAge] = useState('26');
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');

  // Step 2: Optional Private Measurements
  const [heightInput, setHeightInput] = useState('');
  const [weightInput, setWeightInput] = useState('');
  const [maskMeasurements, setMaskMeasurements] = useState(true);

  // Step 3: Experience, Location & Equipment
  const [experience, setExperience] = useState<ExperienceLevel>('beginner');
  const [workoutLocation, setWorkoutLocation] = useState<WorkoutLocation>('home');
  const [equipment, setEquipment] = useState<string[]>(['Bodyweight Only', 'Dumbbells']);

  // Step 4: Weekly Schedule & Goals
  const [weeklyDays, setWeeklyDays] = useState(3);
  const [sessionMinutes, setSessionMinutes] = useState(40);
  const [goals, setGoals] = useState<string[]>([
    'Build Functional Strength',
    'Maintain Long-Term Consistency',
  ]);

  // Step 5: Nutrition, Sleep, Recovery & Limitations
  const [dietaryPreferences, setDietaryPreferences] = useState<string[]>(['High-Protein Balanced']);
  const [sleepGoalHours, setSleepGoalHours] = useState('8');
  const [hydrationTargetLiters, setHydrationTargetLiters] = useState('2.5');
  const [recoveryHabits, setRecoveryHabits] = useState('');
  const [healthLimitations, setHealthLimitations] = useState('');

  const toggleList = (list: string[], value: string, max: number, setter: (v: string[]) => void) => {
    if (list.includes(value)) {
      setter(list.filter((item) => item !== value));
    } else if (list.length < max) {
      setter([...list, value]);
    }
  };

  const validateCurrentStep = (): boolean => {
    setError('');
    if (step === 1) {
      if (!name.trim()) {
        setError('Please enter your name.');
        return false;
      }
      const parsedAge = Number(age);
      if (!Number.isFinite(parsedAge) || parsedAge < 13 || parsedAge > 100) {
        setError('Please enter a valid age between 13 and 100.');
        return false;
      }
    }
    if (step === 2) {
      if (heightInput.trim()) {
        const h = Number(heightInput);
        const cm = unitSystem === 'imperial' ? h * 2.54 : h;
        if (!Number.isFinite(cm) || cm < 100 || cm > 250) {
          setError(
            unitSystem === 'imperial'
              ? 'Enter height in inches between 40 and 98, or leave blank.'
              : 'Enter height in cm between 100 and 250, or leave blank.'
          );
          return false;
        }
      }
      if (weightInput.trim()) {
        const w = Number(weightInput);
        const kg = unitSystem === 'imperial' ? w / 2.20462 : w;
        if (!Number.isFinite(kg) || kg < 30 || kg > 300) {
          setError(
            unitSystem === 'imperial'
              ? 'Enter weight in lb between 66 and 660, or leave blank.'
              : 'Enter weight in kg between 30 and 300, or leave blank.'
          );
          return false;
        }
      }
    }
    if (step === 3 && equipment.length === 0) {
      setError('Select at least one equipment option (such as Bodyweight Only).');
      return false;
    }
    if (step === 4 && goals.length === 0) {
      setError('Select at least one primary fitness goal.');
      return false;
    }
    if (step === 5) {
      const s = Number(sleepGoalHours);
      const hyd = Number(hydrationTargetLiters);
      if (!Number.isFinite(s) || s < 4 || s > 12) {
        setError('Sleep goal should be between 4 and 12 hours.');
        return false;
      }
      if (!Number.isFinite(hyd) || hyd < 1 || hyd > 6) {
        setError('Daily hydration target should be between 1 and 6 liters.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setStep((prev) => Math.min(TOTAL_STEPS, prev + 1));
  };

  const handleComplete = async () => {
    if (!validateCurrentStep()) return;
    setSaving(true);
    setError('');
    try {
      const parsedHeight = heightInput.trim() ? Number(heightInput) : null;
      const parsedWeight = weightInput.trim() ? Number(weightInput) : null;
      const heightCm =
        parsedHeight != null
          ? Math.round((unitSystem === 'imperial' ? parsedHeight * 2.54 : parsedHeight) * 10) / 10
          : null;
      const weightKg =
        parsedWeight != null
          ? Math.round((unitSystem === 'imperial' ? parsedWeight / 2.20462 : parsedWeight) * 10) / 10
          : null;

      await saveOnboarding({
        name: name.trim(),
        age: Number(age),
        heightCm,
        weightKg,
        maskMeasurements,
        experience,
        workoutLocation,
        equipment,
        weeklyDays,
        sessionMinutes,
        goals,
        dietaryPreferences: dietaryPreferences.length ? dietaryPreferences : ['No Specific Restriction'],
        sleepGoalHours: Number(sleepGoalHours),
        hydrationTargetLiters: Number(hydrationTargetLiters),
        recoveryHabits,
        healthLimitations,
        unitSystem,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0B0D] text-[#F4F5F7] flex flex-col">
      <header className="border-b border-[#252932] px-6 h-16 flex items-center justify-between">
        <span className="font-display text-2xl font-bold tracking-wider">TOJI FIT AI</span>
        <div className="flex items-center gap-6 text-xs font-mono-tabular text-[#949BA6]">
          <span>
            Step {step} / {TOTAL_STEPS}
          </span>
          <button
            type="button"
            onClick={signOutUser}
            className="text-[#949BA6] hover:text-[#F4F5F7] transition-colors"
          >
            Sign Out
          </button>
        </div>
      </header>

      <div className="w-full h-0.5 bg-[#181B21]">
        <div
          className="h-full bg-[#F4F5F7] transition-transform origin-left duration-200"
          style={{ transform: `scaleX(${step / TOTAL_STEPS})` }}
        />
      </div>

      <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-10 md:py-14 flex flex-col justify-between gap-8">
        <div className="space-y-8">
          {step === 1 && (
            <section className="space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-mono-tabular text-[#949BA6]">01. Athlete Profile</p>
                <h1 className="font-display text-4xl font-bold">Start with the essentials</h1>
                <p className="text-sm text-[#949BA6]">
                  Your age helps TOJI FIT AI calibrate safe, age-appropriate exercise volume and recovery guidance.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="onb-name" className="block text-xs text-[#949BA6] mb-1.5">
                    Name
                  </label>
                  <input
                    id="onb-name"
                    type="text"
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full bg-[#121418] border border-[#252932] px-4 py-3 text-sm text-[#F4F5F7] placeholder-[#666E7A] focus:border-[#F4F5F7] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="onb-age" className="block text-xs text-[#949BA6] mb-1.5">
                      Age (years)
                    </label>
                    <input
                      id="onb-age"
                      type="number"
                      min={13}
                      max={100}
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="w-full bg-[#121418] border border-[#252932] px-4 py-3 text-sm font-mono-tabular text-[#F4F5F7] focus:border-[#F4F5F7] focus:outline-none"
                    />
                  </div>
                  <div>
                    <span className="block text-xs text-[#949BA6] mb-1.5">Preferred Units</span>
                    <div className="grid grid-cols-2 border border-[#252932] bg-[#121418] p-1">
                      {(['metric', 'imperial'] as const).map((unit) => (
                        <button
                          key={unit}
                          type="button"
                          onClick={() => setUnitSystem(unit)}
                          className={`min-h-[38px] text-xs font-medium transition-colors ${
                            unitSystem === unit
                              ? 'bg-[#F4F5F7] text-[#0A0B0D]'
                              : 'text-[#949BA6] hover:text-[#F4F5F7]'
                          }`}
                        >
                          {unit === 'metric' ? 'Metric (kg, cm)' : 'Imperial (lb, in)'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {step === 2 && (
            <section className="space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-mono-tabular text-[#949BA6]">02. Optional Measurements</p>
                <h1 className="font-display text-4xl font-bold">Completely optional and private</h1>
                <p className="text-sm text-[#949BA6]">
                  Measurements are stored in an isolated private record visible only to you, and are never used for appearance scores or comparisons. You can leave both blank.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="onb-height" className="block text-xs text-[#949BA6] mb-1.5">
                    Height ({unitSystem === 'metric' ? 'cm' : 'inches'}) — Optional
                  </label>
                  <input
                    id="onb-height"
                    type="number"
                    step="0.5"
                    value={heightInput}
                    onChange={(e) => setHeightInput(e.target.value)}
                    placeholder={unitSystem === 'metric' ? 'e.g. 176' : 'e.g. 69'}
                    className="w-full bg-[#121418] border border-[#252932] px-4 py-3 text-sm font-mono-tabular text-[#F4F5F7] placeholder-[#666E7A] focus:border-[#F4F5F7] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="onb-weight" className="block text-xs text-[#949BA6] mb-1.5">
                    Current Weight ({unitSystem === 'metric' ? 'kg' : 'lb'}) — Optional
                  </label>
                  <input
                    id="onb-weight"
                    type="number"
                    step="0.5"
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    placeholder={unitSystem === 'metric' ? 'e.g. 72' : 'e.g. 158'}
                    className="w-full bg-[#121418] border border-[#252932] px-4 py-3 text-sm font-mono-tabular text-[#F4F5F7] placeholder-[#666E7A] focus:border-[#F4F5F7] focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex items-start gap-3 p-4 border border-[#252932] bg-[#121418] cursor-pointer">
                <input
                  type="checkbox"
                  checked={maskMeasurements}
                  onChange={(e) => setMaskMeasurements(e.target.checked)}
                  className="mt-0.5 accent-[#F4F5F7]"
                />
                <span className="text-sm text-[#949BA6]">
                  <strong className="text-[#F4F5F7] font-medium flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" /> Mask measurements on screen by default
                  </strong>
                  Keep height and weight hidden behind a reveal toggle inside your Profile.
                </span>
              </label>
            </section>
          )}

          {step === 3 && (
            <section className="space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-mono-tabular text-[#949BA6]">03. Training Environment</p>
                <h1 className="font-display text-4xl font-bold">Experience &amp; equipment</h1>
                <p className="text-sm text-[#949BA6]">
                  Workouts and adaptive AI plans strictly match what you actually have access to.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="block text-xs text-[#949BA6] mb-2">Fitness Experience</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setExperience(lvl)}
                        className={`min-h-[44px] border px-3 py-2 text-sm capitalize transition-colors ${
                          experience === lvl
                            ? 'bg-[#F4F5F7] text-[#0A0B0D] border-[#F4F5F7] font-semibold'
                            : 'bg-[#121418] text-[#949BA6] border-[#252932] hover:text-[#F4F5F7]'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs text-[#949BA6] mb-2">Primary Workout Location</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['home', 'gym', 'hybrid'] as const).map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => setWorkoutLocation(loc)}
                        className={`min-h-[44px] border px-3 py-2 text-sm capitalize transition-colors ${
                          workoutLocation === loc
                            ? 'bg-[#F4F5F7] text-[#0A0B0D] border-[#F4F5F7] font-semibold'
                            : 'bg-[#121418] text-[#949BA6] border-[#252932] hover:text-[#F4F5F7]'
                        }`}
                      >
                        {loc}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs text-[#949BA6] mb-2">Available Equipment</span>
                  <div className="grid grid-cols-2 gap-2">
                    {EQUIPMENT_OPTIONS.map((item) => {
                      const active = equipment.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleList(equipment, item, 20, setEquipment)}
                          className={`min-h-[44px] border px-3.5 py-2 text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${
                            active
                              ? 'border-[#F4F5F7] bg-[#181B21] text-[#F4F5F7]'
                              : 'border-[#252932] bg-[#121418] text-[#949BA6] hover:text-[#F4F5F7]'
                          }`}
                        >
                          <span className="truncate">{item}</span>
                          {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          )}

          {step === 4 && (
            <section className="space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-mono-tabular text-[#949BA6]">04. Cadence &amp; Objectives</p>
                <h1 className="font-display text-4xl font-bold">Schedule &amp; fitness goals</h1>
                <p className="text-sm text-[#949BA6]">
                  Choose a schedule you can sustain week after week.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-[#252932] bg-[#121418] p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#949BA6]">
                    <span>Weekly Training Days</span>
                    <span className="font-mono-tabular text-[#F4F5F7] text-sm">{weeklyDays} days / week</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={7}
                    value={weeklyDays}
                    onChange={(e) => setWeeklyDays(Number(e.target.value))}
                    className="w-full accent-[#F4F5F7]"
                  />
                </div>

                <div className="border border-[#252932] bg-[#121418] p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#949BA6]">
                    <span>Target Session Length</span>
                    <span className="font-mono-tabular text-[#F4F5F7] text-sm">{sessionMinutes} min</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={90}
                    step={5}
                    value={sessionMinutes}
                    onChange={(e) => setSessionMinutes(Number(e.target.value))}
                    className="w-full accent-[#F4F5F7]"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs text-[#949BA6] mb-2">Primary Goals (select up to 4)</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {GOAL_OPTIONS.map((g) => {
                    const active = goals.includes(g);
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => toggleList(goals, g, 4, setGoals)}
                        className={`min-h-[44px] border px-3.5 py-2.5 text-left text-sm flex items-center justify-between gap-2 transition-colors ${
                          active
                            ? 'border-[#F4F5F7] bg-[#181B21] text-[#F4F5F7]'
                            : 'border-[#252932] bg-[#121418] text-[#949BA6] hover:text-[#F4F5F7]'
                        }`}
                      >
                        <span>{g}</span>
                        {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {step === 5 && (
            <section className="space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-mono-tabular text-[#949BA6]">05. Nutrition, Recovery &amp; Safety</p>
                <h1 className="font-display text-4xl font-bold">Habits &amp; health context</h1>
                <p className="text-sm text-[#949BA6]">
                  Used to tailor meal suggestions, hydration habits, and joint-safe exercise alternatives.
                </p>
              </div>

              <div>
                <span className="block text-xs text-[#949BA6] mb-2">Dietary Preferences</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {DIETARY_OPTIONS.map((diet) => {
                    const active = dietaryPreferences.includes(diet);
                    return (
                      <button
                        key={diet}
                        type="button"
                        onClick={() => toggleList(dietaryPreferences, diet, 6, setDietaryPreferences)}
                        className={`min-h-[42px] border px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                          active
                            ? 'border-[#F4F5F7] bg-[#181B21] text-[#F4F5F7]'
                            : 'border-[#252932] bg-[#121418] text-[#949BA6] hover:text-[#F4F5F7]'
                        }`}
                      >
                        <span className="truncate">{diet}</span>
                        {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="onb-sleep" className="block text-xs text-[#949BA6] mb-1.5">
                    Target Sleep (hours/night)
                  </label>
                  <input
                    id="onb-sleep"
                    type="number"
                    step="0.5"
                    min={4}
                    max={12}
                    value={sleepGoalHours}
                    onChange={(e) => setSleepGoalHours(e.target.value)}
                    className="w-full bg-[#121418] border border-[#252932] px-4 py-3 text-sm font-mono-tabular text-[#F4F5F7] focus:border-[#F4F5F7] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="onb-hydration" className="block text-xs text-[#949BA6] mb-1.5">
                    Daily Hydration Goal (liters)
                  </label>
                  <input
                    id="onb-hydration"
                    type="number"
                    step="0.25"
                    min={1}
                    max={6}
                    value={hydrationTargetLiters}
                    onChange={(e) => setHydrationTargetLiters(e.target.value)}
                    className="w-full bg-[#121418] border border-[#252932] px-4 py-3 text-sm font-mono-tabular text-[#F4F5F7] focus:border-[#F4F5F7] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="onb-recovery" className="block text-xs text-[#949BA6] mb-1.5">
                  Sleep &amp; Recovery Habits (optional)
                </label>
                <input
                  id="onb-recovery"
                  type="text"
                  maxLength={500}
                  value={recoveryHabits}
                  onChange={(e) => setRecoveryHabits(e.target.value)}
                  placeholder="e.g. Evening stretching, morning walks, shift work"
                  className="w-full bg-[#121418] border border-[#252932] px-4 py-3 text-sm text-[#F4F5F7] placeholder-[#666E7A] focus:border-[#F4F5F7] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="onb-limits" className="block text-xs text-[#949BA6] mb-1.5">
                  Relevant Health or Joint Limitations (optional)
                </label>
                <textarea
                  id="onb-limits"
                  rows={2}
                  maxLength={500}
                  value={healthLimitations}
                  onChange={(e) => setHealthLimitations(e.target.value)}
                  placeholder="e.g. Mild right knee sensitivity on deep squats, lower back stiffness"
                  className="w-full bg-[#121418] border border-[#252932] px-4 py-3 text-sm text-[#F4F5F7] placeholder-[#666E7A] focus:border-[#F4F5F7] focus:outline-none resize-none"
                />
              </div>
            </section>
          )}

          {error && (
            <div className="border border-red-900/70 bg-red-950/30 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}
        </div>

        <footer className="flex items-center justify-between border-t border-[#252932] pt-6">
          <button
            type="button"
            onClick={() => {
              setError('');
              setStep((prev) => Math.max(1, prev - 1));
            }}
            disabled={step === 1 || saving}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] border border-[#252932] text-sm text-[#949BA6] hover:text-[#F4F5F7] hover:border-[#4B5362] transition-colors disabled:opacity-40"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          {step < TOTAL_STEPS ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-2.5 min-h-[44px] bg-[#F4F5F7] text-[#0A0B0D] text-sm font-semibold hover:bg-white transition-colors"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleComplete}
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 min-h-[44px] bg-[#F4F5F7] text-[#0A0B0D] text-sm font-semibold hover:bg-white transition-colors disabled:opacity-60"
            >
              <span>{saving ? 'Saving Profile...' : 'Enter Workspace'}</span>
              <Check className="w-4 h-4" />
            </button>
          )}
        </footer>
      </main>
    </div>
  );
}
