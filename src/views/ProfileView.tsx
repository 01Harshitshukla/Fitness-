import { Check, Download, Eye, EyeOff, Lock, LogOut, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useFitness } from '../context/FitnessContext';
import { formatHeight, formatWeight } from '../lib/dateUtils';
import {
  DIETARY_OPTIONS,
  EQUIPMENT_OPTIONS,
  GOAL_OPTIONS,
  type ExperienceLevel,
  type UnitSystem,
  type WorkoutLocation,
} from '../types/fitness';

export function ProfileView() {
  const {
    user,
    profile,
    measurements,
    updateProfile,
    updateMeasurements,
    clearCoachHistory,
    exportAllUserData,
    deleteAccountAndAllData,
    signOutUser,
  } = useFitness();

  // Editable Profile State
  const [name, setName] = useState(profile?.name || '');
  const [age, setAge] = useState(String(profile?.age ?? 26));
  const [unitSystem, setUnitSystem] = useState<UnitSystem>(profile?.unitSystem ?? 'metric');
  const [experience, setExperience] = useState<ExperienceLevel>(profile?.experience ?? 'beginner');
  const [workoutLocation, setWorkoutLocation] = useState<WorkoutLocation>(
    profile?.workoutLocation ?? 'home'
  );
  const [equipment, setEquipment] = useState<string[]>(profile?.equipment ?? ['Bodyweight Only']);
  const [weeklyDays, setWeeklyDays] = useState(profile?.weeklyDays ?? 3);
  const [sessionMinutes, setSessionMinutes] = useState(profile?.sessionMinutes ?? 40);
  const [goals, setGoals] = useState<string[]>(profile?.goals ?? []);
  const [dietaryPreferences, setDietaryPreferences] = useState<string[]>(
    profile?.dietaryPreferences ?? []
  );
  const [sleepGoalHours, setSleepGoalHours] = useState(String(profile?.sleepGoalHours ?? 8));
  const [hydrationTargetLiters, setHydrationTargetLiters] = useState(
    String(profile?.hydrationTargetLiters ?? 2.5)
  );
  const [recoveryHabits, setRecoveryHabits] = useState(profile?.recoveryHabits ?? '');
  const [healthLimitations, setHealthLimitations] = useState(profile?.healthLimitations ?? '');
  const [shareMeasurementsWithAI, setShareMeasurementsWithAI] = useState(
    profile?.shareMeasurementsWithAI ?? false
  );
  const [shareLimitationsWithAI, setShareLimitationsWithAI] = useState(
    profile?.shareLimitationsWithAI ?? false
  );

  // Isolated Private Measurements State
  const [heightCm, setHeightCm] = useState(
    measurements?.heightCm != null ? String(measurements.heightCm) : ''
  );
  const [weightKg, setWeightKg] = useState(
    measurements?.weightKg != null ? String(measurements.weightKg) : ''
  );
  const [maskOnScreen, setMaskOnScreen] = useState(measurements?.maskOnScreen ?? true);
  const [revealedNow, setRevealedNow] = useState(false);

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingMeas, setSavingMeas] = useState(false);
  const [formError, setFormError] = useState('');

  // Account Deletion Confirmation State
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePhrase, setDeletePhrase] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setName(profile.name);
    setAge(String(profile.age));
    setUnitSystem(profile.unitSystem);
    setExperience(profile.experience);
    setWorkoutLocation(profile.workoutLocation);
    setEquipment(profile.equipment);
    setWeeklyDays(profile.weeklyDays);
    setSessionMinutes(profile.sessionMinutes);
    setGoals(profile.goals);
    setDietaryPreferences(profile.dietaryPreferences);
    setSleepGoalHours(String(profile.sleepGoalHours));
    setHydrationTargetLiters(String(profile.hydrationTargetLiters));
    setRecoveryHabits(profile.recoveryHabits);
    setHealthLimitations(profile.healthLimitations);
    setShareMeasurementsWithAI(profile.shareMeasurementsWithAI);
    setShareLimitationsWithAI(profile.shareLimitationsWithAI);
  }, [profile]);

  useEffect(() => {
    if (!measurements) return;
    setHeightCm(measurements.heightCm != null ? String(measurements.heightCm) : '');
    setWeightKg(measurements.weightKg != null ? String(measurements.weightKg) : '');
    setMaskOnScreen(measurements.maskOnScreen);
  }, [measurements]);

  const toggleItem = (list: string[], value: string, max: number, setter: (v: string[]) => void) => {
    if (list.includes(value)) {
      setter(list.filter((i) => i !== value));
    } else if (list.length < max) {
      setter([...list, value]);
    }
  };

  const handleSaveProfile = async () => {
    setFormError('');
    const parsedAge = Number(age);
    const parsedSleep = Number(sleepGoalHours);
    const parsedHydration = Number(hydrationTargetLiters);
    if (!name.trim()) {
      setFormError('Name is required.');
      return;
    }
    if (!Number.isFinite(parsedAge) || parsedAge < 13 || parsedAge > 100) {
      setFormError('Age must be between 13 and 100.');
      return;
    }
    if (equipment.length === 0) {
      setFormError('Keep at least one equipment selection.');
      return;
    }

    setSavingProfile(true);
    try {
      await updateProfile({
        name: name.trim(),
        age: parsedAge,
        unitSystem,
        experience,
        workoutLocation,
        equipment,
        weeklyDays,
        sessionMinutes,
        goals,
        dietaryPreferences,
        sleepGoalHours: Number.isFinite(parsedSleep) ? parsedSleep : 8,
        hydrationTargetLiters: Number.isFinite(parsedHydration) ? parsedHydration : 2.5,
        recoveryHabits,
        healthLimitations,
        shareMeasurementsWithAI,
        shareLimitationsWithAI,
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save profile changes.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveMeasurements = async () => {
    setFormError('');
    const h = heightCm.trim() ? Number(heightCm) : null;
    const w = weightKg.trim() ? Number(weightKg) : null;
    if (h != null && (!Number.isFinite(h) || h < 100 || h > 250)) {
      setFormError('Height in cm must be between 100 and 250 (or leave blank).');
      return;
    }
    if (w != null && (!Number.isFinite(w) || w < 30 || w > 300)) {
      setFormError('Weight in kg must be between 30 and 300 (or leave blank).');
      return;
    }

    setSavingMeas(true);
    try {
      await updateMeasurements({ heightCm: h, weightKg: w, maskOnScreen });
    } finally {
      setSavingMeas(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deletePhrase.trim() !== 'DELETE') return;
    setDeletingAccount(true);
    try {
      await deleteAccountAndAllData();
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-4xl font-bold">Profile &amp; Privacy Controls</h2>
          <p className="text-xs font-mono-tabular text-[#949BA6]">
            Signed in as {user?.email || 'Verified Account'}
          </p>
        </div>

        <button
          type="button"
          onClick={signOutUser}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] border border-[#252932] text-sm text-[#949BA6] hover:text-[#F4F5F7] hover:border-[#4B5362] transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </section>

      {formError && (
        <div className="border border-red-900/70 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          {formError}
        </div>
      )}

      {/* Training Profile Form */}
      <section className="border border-[#252932] bg-[#121418] p-6 space-y-6">
        <div className="border-b border-[#252932] pb-4">
          <h3 className="font-display text-2xl font-bold">Training &amp; Lifestyle Settings</h3>
          <p className="text-xs text-[#949BA6]">Update any onboarding details anytime.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs text-[#949BA6] mb-1.5">
              Name
            </label>
            <input
              id="prof-name"
              type="text"
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#0D0F12] border border-[#252932] px-3.5 py-2.5 text-sm text-[#F4F5F7] focus:border-[#F4F5F7] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="prof-age" className="block text-xs text-[#949BA6] mb-1.5">
              Age (years)
            </label>
            <input
              id="prof-age"
              type="number"
              min={13}
              max={100}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full bg-[#0D0F12] border border-[#252932] px-3.5 py-2.5 text-sm font-mono-tabular text-[#F4F5F7] focus:border-[#F4F5F7] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="prof-units" className="block text-xs text-[#949BA6] mb-1.5">
              Unit System
            </label>
            <select
              id="prof-units"
              value={unitSystem}
              onChange={(e) => setUnitSystem(e.target.value as UnitSystem)}
              className="w-full bg-[#0D0F12] border border-[#252932] px-3.5 py-2.5 text-sm text-[#F4F5F7] focus:border-[#F4F5F7] focus:outline-none"
            >
              <option value="metric">Metric (kg, cm)</option>
              <option value="imperial">Imperial (lb, in)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="prof-exp" className="block text-xs text-[#949BA6] mb-1.5">
              Experience
            </label>
            <select
              id="prof-exp"
              value={experience}
              onChange={(e) => setExperience(e.target.value as ExperienceLevel)}
              className="w-full bg-[#0D0F12] border border-[#252932] px-3.5 py-2.5 text-sm text-[#F4F5F7]"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label htmlFor="prof-loc" className="block text-xs text-[#949BA6] mb-1.5">
              Location
            </label>
            <select
              id="prof-loc"
              value={workoutLocation}
              onChange={(e) => setWorkoutLocation(e.target.value as WorkoutLocation)}
              className="w-full bg-[#0D0F12] border border-[#252932] px-3.5 py-2.5 text-sm text-[#F4F5F7]"
            >
              <option value="home">Home</option>
              <option value="gym">Gym</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
          <div>
            <label htmlFor="prof-days" className="block text-xs text-[#949BA6] mb-1.5">
              Weekly Days ({weeklyDays})
            </label>
            <input
              id="prof-days"
              type="range"
              min={1}
              max={7}
              value={weeklyDays}
              onChange={(e) => setWeeklyDays(Number(e.target.value))}
              className="w-full mt-2.5 accent-[#F4F5F7]"
            />
          </div>
          <div>
            <label htmlFor="prof-min" className="block text-xs text-[#949BA6] mb-1.5">
              Session Length ({sessionMinutes} min)
            </label>
            <input
              id="prof-min"
              type="range"
              min={15}
              max={120}
              step={5}
              value={sessionMinutes}
              onChange={(e) => setSessionMinutes(Number(e.target.value))}
              className="w-full mt-2.5 accent-[#F4F5F7]"
            />
          </div>
        </div>

        {/* Equipment */}
        <div>
          <span className="block text-xs text-[#949BA6] mb-2">Available Equipment</span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {EQUIPMENT_OPTIONS.map((item) => {
              const active = equipment.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleItem(equipment, item, 20, setEquipment)}
                  className={`min-h-[40px] border px-3 py-2 text-left text-xs flex items-center justify-between gap-1.5 ${
                    active
                      ? 'border-[#F4F5F7] bg-[#181B21] text-[#F4F5F7]'
                      : 'border-[#252932] bg-[#0D0F12] text-[#949BA6]'
                  }`}
                >
                  <span className="truncate">{item}</span>
                  {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Goals & Dietary Preferences */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <span className="block text-xs text-[#949BA6] mb-2">Fitness Goals</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {GOAL_OPTIONS.map((g) => {
                const active = goals.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => toggleItem(goals, g, 8, setGoals)}
                    className={`min-h-[40px] border px-3 py-2 text-left text-xs flex items-center justify-between gap-1.5 ${
                      active
                        ? 'border-[#F4F5F7] bg-[#181B21] text-[#F4F5F7]'
                        : 'border-[#252932] bg-[#0D0F12] text-[#949BA6]'
                    }`}
                  >
                    <span className="truncate">{g}</span>
                    {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs text-[#949BA6] mb-2">Dietary Preferences</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {DIETARY_OPTIONS.map((d) => {
                const active = dietaryPreferences.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleItem(dietaryPreferences, d, 10, setDietaryPreferences)}
                    className={`min-h-[40px] border px-3 py-2 text-left text-xs flex items-center justify-between gap-1.5 ${
                      active
                        ? 'border-[#F4F5F7] bg-[#181B21] text-[#F4F5F7]'
                        : 'border-[#252932] bg-[#0D0F12] text-[#949BA6]'
                    }`}
                  >
                    <span className="truncate">{d}</span>
                    {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sleep, Hydration, Recovery & Limitations */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-sleep" className="block text-xs text-[#949BA6] mb-1.5">
              Sleep Goal (hours)
            </label>
            <input
              id="prof-sleep"
              type="number"
              step="0.5"
              min={4}
              max={12}
              value={sleepGoalHours}
              onChange={(e) => setSleepGoalHours(e.target.value)}
              className="w-full bg-[#0D0F12] border border-[#252932] px-3.5 py-2.5 text-sm font-mono-tabular text-[#F4F5F7]"
            />
          </div>
          <div>
            <label htmlFor="prof-hyd" className="block text-xs text-[#949BA6] mb-1.5">
              Daily Hydration Target (liters)
            </label>
            <input
              id="prof-hyd"
              type="number"
              step="0.25"
              min={1}
              max={6}
              value={hydrationTargetLiters}
              onChange={(e) => setHydrationTargetLiters(e.target.value)}
              className="w-full bg-[#0D0F12] border border-[#252932] px-3.5 py-2.5 text-sm font-mono-tabular text-[#F4F5F7]"
            />
          </div>
          <div>
            <label htmlFor="prof-rec" className="block text-xs text-[#949BA6] mb-1.5">
              Recovery Habits
            </label>
            <input
              id="prof-rec"
              type="text"
              maxLength={500}
              value={recoveryHabits}
              onChange={(e) => setRecoveryHabits(e.target.value)}
              className="w-full bg-[#0D0F12] border border-[#252932] px-3.5 py-2.5 text-sm text-[#F4F5F7]"
            />
          </div>
          <div>
            <label htmlFor="prof-lim" className="block text-xs text-[#949BA6] mb-1.5">
              Health or Joint Limitations (optional)
            </label>
            <input
              id="prof-lim"
              type="text"
              maxLength={500}
              value={healthLimitations}
              onChange={(e) => setHealthLimitations(e.target.value)}
              className="w-full bg-[#0D0F12] border border-[#252932] px-3.5 py-2.5 text-sm text-[#F4F5F7]"
            />
          </div>
        </div>

        {/* AI Context Privacy Toggles */}
        <div className="border-t border-[#252932] pt-5 space-y-3">
          <p className="text-xs font-semibold text-[#F4F5F7]">AI Coaching Privacy Controls</p>
          <label className="flex items-center gap-3 text-xs text-[#949BA6] cursor-pointer">
            <input
              type="checkbox"
              checked={shareLimitationsWithAI}
              onChange={(e) => setShareLimitationsWithAI(e.target.checked)}
              className="accent-[#F4F5F7]"
            />
            <span>Include my optional health/joint limitations when generating workouts or coaching advice</span>
          </label>
          <label className="flex items-center gap-3 text-xs text-[#949BA6] cursor-pointer">
            <input
              type="checkbox"
              checked={shareMeasurementsWithAI}
              onChange={(e) => setShareMeasurementsWithAI(e.target.checked)}
              className="accent-[#F4F5F7]"
            />
            <span>Include my optional height/weight measurements in AI coach context</span>
          </label>
        </div>

        <button
          type="button"
          onClick={handleSaveProfile}
          disabled={savingProfile}
          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] bg-[#F4F5F7] text-[#0A0B0D] text-sm font-semibold hover:bg-white transition-colors disabled:opacity-60"
        >
          <Check className="w-4 h-4" />
          <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
        </button>
      </section>

      {/* Isolated Private Measurements Section */}
      <section className="border border-[#252932] bg-[#121418] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252932] pb-4">
          <div className="space-y-1">
            <h3 className="font-display text-2xl font-bold flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#949BA6]" />
              <span>Optional Private Measurements</span>
            </h3>
            <p className="text-xs text-[#949BA6]">
              Isolated in your private sub-record. Stored strictly in metric internally and formatted to your preferred unit.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setRevealedNow((r) => !r)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] border border-[#252932] text-xs text-[#949BA6] hover:text-[#F4F5F7]"
          >
            {revealedNow ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{revealedNow ? 'Hide Values' : 'Reveal Values'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="border border-[#252932] bg-[#0D0F12] p-4 space-y-1">
            <p className="text-xs text-[#949BA6]">Current Saved Height</p>
            <p className="font-mono-tabular text-base text-[#F4F5F7]">
              {maskOnScreen && !revealedNow ? '••••' : formatHeight(measurements?.heightCm, unitSystem)}
            </p>
          </div>
          <div className="border border-[#252932] bg-[#0D0F12] p-4 space-y-1">
            <p className="text-xs text-[#949BA6]">Current Saved Weight</p>
            <p className="font-mono-tabular text-base text-[#F4F5F7]">
              {maskOnScreen && !revealedNow ? '••••' : formatWeight(measurements?.weightKg, unitSystem)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="meas-h" className="block text-xs text-[#949BA6] mb-1.5">
              Update Height (cm, optional)
            </label>
            <input
              id="meas-h"
              type={maskOnScreen && !revealedNow ? 'password' : 'number'}
              step="0.5"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              placeholder="Leave blank to clear"
              className="w-full bg-[#0D0F12] border border-[#252932] px-3.5 py-2.5 text-sm font-mono-tabular text-[#F4F5F7]"
            />
          </div>
          <div>
            <label htmlFor="meas-w" className="block text-xs text-[#949BA6] mb-1.5">
              Update Weight (kg, optional)
            </label>
            <input
              id="meas-w"
              type={maskOnScreen && !revealedNow ? 'password' : 'number'}
              step="0.5"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="Leave blank to clear"
              className="w-full bg-[#0D0F12] border border-[#252932] px-3.5 py-2.5 text-sm font-mono-tabular text-[#F4F5F7]"
            />
          </div>
        </div>

        <label className="flex items-center gap-3 text-xs text-[#949BA6] cursor-pointer">
          <input
            type="checkbox"
            checked={maskOnScreen}
            onChange={(e) => setMaskOnScreen(e.target.checked)}
            className="accent-[#F4F5F7]"
          />
          <span>Mask measurements on screen until I click Reveal</span>
        </label>

        <button
          type="button"
          onClick={handleSaveMeasurements}
          disabled={savingMeas}
          className="px-5 py-2.5 min-h-[44px] border border-[#F4F5F7] text-sm font-medium text-[#F4F5F7] hover:bg-[#181B21] transition-colors disabled:opacity-60"
        >
          {savingMeas ? 'Saving...' : 'Save Private Measurements'}
        </button>
      </section>

      {/* Data Ownership: Export, Clear History, Complete Account Deletion */}
      <section className="border border-[#252932] bg-[#121418] p-6 space-y-5">
        <div className="border-b border-[#252932] pb-4">
          <h3 className="font-display text-2xl font-bold">Data Ownership &amp; Account Deletion</h3>
          <p className="text-xs text-[#949BA6]">
            Export a full copy of your training records anytime, clear AI coaching history, or permanently erase your account.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={exportAllUserData}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] bg-[#F4F5F7] text-[#0A0B0D] text-sm font-semibold hover:bg-white transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Full Data (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => clearCoachHistory()}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] border border-[#252932] text-sm text-[#949BA6] hover:text-[#F4F5F7] hover:border-[#4B5362] transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear AI Chat History</span>
          </button>

          <button
            type="button"
            onClick={() => setShowDeleteConfirm((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] border border-red-900/70 text-sm text-red-200 hover:bg-red-950/40 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Account &amp; Data</span>
          </button>
        </div>

        {showDeleteConfirm && (
          <div className="border border-red-900/70 bg-red-950/20 p-5 space-y-4">
            <p className="text-sm text-red-100 font-medium">
              Permanent Account Deletion
            </p>
            <p className="text-xs text-red-200/80 leading-relaxed">
              This permanently removes your profile, private measurements, workout logs, saved adaptive workouts, daily check-ins, AI coaching history, and authentication account. Type <span className="font-mono-tabular font-semibold text-white">DELETE</span> below to confirm.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={deletePhrase}
                onChange={(e) => setDeletePhrase(e.target.value)}
                placeholder="Type DELETE to confirm"
                className="bg-[#0D0F12] border border-red-900/70 px-3.5 py-2.5 text-sm font-mono-tabular text-[#F4F5F7] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deletePhrase.trim() !== 'DELETE' || deletingAccount}
                className="px-5 py-2.5 min-h-[44px] bg-red-700 text-white text-sm font-semibold hover:bg-red-600 transition-colors disabled:opacity-40"
              >
                {deletingAccount ? 'Deleting Everything...' : 'Permanently Delete Account'}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
