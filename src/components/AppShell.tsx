import { Activity, Dumbbell, Home, MessageSquare, User, X } from 'lucide-react';
import React from 'react';
import { useFitness } from '../context/FitnessContext';
import type { NavTab } from '../types/fitness';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'workouts', label: 'Workouts', icon: Dumbbell },
  { id: 'coach', label: 'AI Coach', icon: MessageSquare },
  { id: 'progress', label: 'Progress', icon: Activity },
  { id: 'profile', label: 'Profile', icon: User },
];

const TAB_TITLES: Record<NavTab, string> = {
  home: 'Home',
  workouts: 'Workouts',
  coach: 'AI Coach',
  progress: 'Progress',
  profile: 'Profile',
};

export function AppShell({ activeTab, onSelectTab, primaryAction, children }: AppShellProps) {
  const { profile, toast, dismissToast } = useFitness();

  return (
    <div className="min-h-screen bg-[#0A0B0D] text-[#F4F5F7] flex flex-col lg:flex-row">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-[#252932] bg-[#0D0F12] z-30">
        <div className="h-16 px-6 border-b border-[#252932] flex items-center">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="font-display text-2xl font-bold tracking-wider text-[#F4F5F7] whitespace-nowrap shrink-0"
          >
            TOJI FIT AI
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1" aria-label="Primary Navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`w-full min-h-[44px] px-3.5 flex items-center gap-3 text-sm transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#181B21] text-[#F4F5F7] font-semibold border border-[#2E3440]'
                    : 'text-[#949BA6] hover:text-[#F4F5F7] hover:bg-[#121418] border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="px-6 py-5 border-t border-[#252932] text-xs text-[#949BA6] space-y-1">
          <p className="text-[#F4F5F7] font-medium truncate">{profile?.name || 'Athlete'}</p>
          <p className="font-mono-tabular text-[#666E7A] capitalize">
            {profile?.experience || 'beginner'} · {profile?.weeklyDays ?? 3}d / wk
          </p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Top Bar (Compact 56px on mobile, 64px on desktop) */}
        <header className="sticky top-0 z-20 h-14 lg:h-16 border-b border-[#252932] bg-[#0A0B0D]/95 backdrop-blur-sm px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <span className="lg:hidden font-display text-xl font-bold tracking-wider whitespace-nowrap shrink-0">
              TOJI FIT AI
            </span>
            <span className="lg:hidden text-[#252932]" aria-hidden="true">
              /
            </span>
            <h1 className="text-sm lg:text-base font-semibold text-[#F4F5F7] truncate">
              {TAB_TITLES[activeTab]}
            </h1>
          </div>

          {primaryAction && (
            <button
              type="button"
              onClick={primaryAction.onClick}
              className="px-4 py-2 min-h-[40px] bg-[#F4F5F7] text-[#0A0B0D] text-xs sm:text-sm font-semibold hover:bg-white transition-colors whitespace-nowrap shrink-0"
            >
              {primaryAction.label}
            </button>
          )}
        </header>

        {/* Scrollable Viewport */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8 pb-24 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile Fixed 5-Tab Bottom Navigation (64px height; combined mobile sticky <= 120px) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 border-t border-[#252932] bg-[#0D0F12]/95 backdrop-blur-md grid grid-cols-5"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors ${
                isActive ? 'text-[#F4F5F7]' : 'text-[#666E7A] hover:text-[#949BA6]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-medium whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Non-intrusive Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 max-w-sm border px-4 py-3 text-sm flex items-center justify-between gap-4 shadow-lg ${
            toast.tone === 'error'
              ? 'bg-[#1F1215] border-red-800/80 text-red-100'
              : 'bg-[#181B21] border-[#363C4A] text-[#F4F5F7]'
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="text-[#949BA6] hover:text-[#F4F5F7] p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
