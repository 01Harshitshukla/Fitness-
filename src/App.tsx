import { useState } from 'react';
import { ActiveWorkoutTracker } from './components/ActiveWorkoutTracker';
import { AppShell } from './components/AppShell';
import { AuthGate } from './components/AuthGate';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OnboardingWizard } from './components/OnboardingWizard';
import { FitnessProvider, useFitness } from './context/FitnessContext';
import type { NavTab, WorkoutTemplate } from './types/fitness';
import { CoachView } from './views/CoachView';
import { HomeView } from './views/HomeView';
import { ProfileView } from './views/ProfileView';
import { ProgressView } from './views/ProgressView';
import { WorkoutsView } from './views/WorkoutsView';

function TojiWorkspace() {
  const { user, authReady, loadingData, profile } = useFitness();
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeWorkout, setActiveWorkout] = useState<WorkoutTemplate | null>(null);
  const [pendingCoachPrompt, setPendingCoachPrompt] = useState<string | null>(null);

  if (!authReady || (user && loadingData)) {
    return (
      <div className="min-h-screen bg-[#0A0B0D] text-[#F4F5F7] flex items-center justify-center p-6">
        <div className="space-y-3 text-center">
          <p className="font-display text-3xl font-bold tracking-wider">TOJI FIT AI</p>
          <p className="text-xs font-mono-tabular text-[#949BA6]">Loading your training workspace...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthGate />;
  }

  if (!profile || !profile.onboardingCompleted) {
    return <OnboardingWizard />;
  }

  const handleStartWorkout = (workout: WorkoutTemplate) => {
    setActiveWorkout(workout);
    setActiveTab('workouts');
  };

  const handleAskCoachPrompt = (prompt: string) => {
    setActiveWorkout(null);
    setPendingCoachPrompt(prompt);
    setActiveTab('coach');
  };

  const primaryAction =
    activeTab === 'home'
      ? { label: 'Start Workout', onClick: () => setActiveTab('workouts') }
      : activeTab === 'progress'
        ? { label: 'Log Check-In', onClick: () => setActiveTab('home') }
        : undefined;

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveWorkout(null);
        setActiveTab(tab);
      }}
      primaryAction={activeWorkout ? undefined : primaryAction}
    >
      {activeWorkout ? (
        <ActiveWorkoutTracker
          workout={activeWorkout}
          onClose={() => setActiveWorkout(null)}
          onCompleted={() => {
            setActiveWorkout(null);
            setActiveTab('progress');
          }}
        />
      ) : (
        <>
          {activeTab === 'home' && (
            <HomeView
              onNavigate={setActiveTab}
              onStartWorkout={handleStartWorkout}
              onAskCoachPrompt={handleAskCoachPrompt}
            />
          )}
          {activeTab === 'workouts' && (
            <WorkoutsView
              onStartWorkout={handleStartWorkout}
              onAskCoachPrompt={handleAskCoachPrompt}
            />
          )}
          {activeTab === 'coach' && (
            <CoachView
              pendingPrompt={pendingCoachPrompt}
              onConsumePendingPrompt={() => setPendingCoachPrompt(null)}
            />
          )}
          {activeTab === 'progress' && <ProgressView onNavigate={setActiveTab} />}
          {activeTab === 'profile' && <ProfileView />}
        </>
      )}
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FitnessProvider>
        <TojiWorkspace />
      </FitnessProvider>
    </ErrorBoundary>
  );
}
