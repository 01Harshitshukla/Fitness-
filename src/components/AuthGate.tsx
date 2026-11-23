import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useFitness } from '../context/FitnessContext';
import { TrainingVisual } from './TrainingVisual';

export function AuthGate() {
  const { signInWithGoogle } = useFitness();
  const [signingIn, setSigningIn] = useState(false);

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0B0D] text-[#F4F5F7] flex flex-col">
      <header className="border-b border-[#252932] px-6 md:px-10 h-16 flex items-center justify-between gap-8">
        <span className="font-display text-2xl font-bold tracking-wider whitespace-nowrap shrink-0">
          TOJI FIT AI
        </span>
        <nav className="hidden md:flex items-center gap-6 text-sm text-[#949BA6]">
          <a href="#pillars" className="hover:text-[#F4F5F7] transition-colors whitespace-nowrap shrink-0">
            Methodology
          </a>
          <a href="#privacy" className="hover:text-[#F4F5F7] transition-colors whitespace-nowrap shrink-0">
            Privacy
          </a>
        </nav>
        <button
          type="button"
          onClick={handleSignIn}
          disabled={signingIn}
          className="px-4 py-2 min-h-[40px] bg-[#F4F5F7] text-[#0A0B0D] text-sm font-semibold hover:bg-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          {signingIn ? 'Signing in...' : 'Continue with Google'}
        </button>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 md:px-10 py-12 md:py-20 space-y-16">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <p className="text-xs font-mono-tabular text-[#949BA6] tracking-wider">
                PERSONAL STRENGTH, RECOVERY &amp; NUTRITION COACH
              </p>
              <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-tight leading-[1.02]">
                Build strength. Master consistency.
              </h1>
              <p className="text-base text-[#949BA6] leading-relaxed max-w-xl">
                Train intelligently with structured movement libraries, readiness-adapted sessions, daily recovery and hydration logs, and an evidence-based AI coach calibrated to your real history.
              </p>
            </div>

            <div className="space-y-4">
              <button
                type="button"
                onClick={handleSignIn}
                disabled={signingIn}
                className="inline-flex items-center justify-center gap-3 px-6 py-3.5 min-h-[48px] bg-[#F4F5F7] text-[#0A0B0D] text-sm font-semibold hover:bg-white transition-colors disabled:opacity-60"
              >
                <span>{signingIn ? 'Connecting your account...' : 'Sign in with Google'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-xs text-[#666E7A] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#949BA6] shrink-0" />
                <span>Private owner-isolated records. Optional body measurements stay strictly hidden until you choose to share.</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 border border-[#252932] bg-[#121418] flex flex-col">
            <TrainingVisual motif="barbell" label="TOJI FIT AI architectural strength visual" className="h-64 lg:h-full min-h-[260px]" />
            <div className="p-5 flex items-center justify-between text-xs text-[#949BA6] font-mono-tabular">
              <span>8 Training Disciplines</span>
              <span>·</span>
              <span>Adaptive Readiness</span>
              <span>·</span>
              <span>Zero Mock Data</span>
            </div>
          </div>
        </section>

        <section id="pillars" className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[#252932] pt-12">
          <div className="space-y-2.5">
            <p className="text-xs font-mono-tabular text-[#949BA6]">01. Structured Training</p>
            <h2 className="font-display text-2xl font-bold">Form-First Workouts</h2>
            <p className="text-sm text-[#949BA6] leading-relaxed">
              Full Body, Upper, Lower, Push/Pull/Legs, Core, Mobility, Cardio, and Recovery—each exercise detailed with target muscles, technique steps, common mistakes, and beginner alternatives.
            </p>
          </div>
          <div className="space-y-2.5">
            <p className="text-xs font-mono-tabular text-[#949BA6]">02. Readiness &amp; Recovery</p>
            <h2 className="font-display text-2xl font-bold">Train to Your Capacity</h2>
            <p className="text-sm text-[#949BA6] leading-relaxed">
              Track sleep, hydration, energy, fatigue, muscle soreness, and mobility daily so your adaptive AI coach adjusts volume and intensity rather than pushing burnout.
            </p>
          </div>
          <div id="privacy" className="space-y-2.5">
            <p className="text-xs font-mono-tabular text-[#949BA6]">03. Evidence &amp; Privacy</p>
            <h2 className="font-display text-2xl font-bold">Honest, Safe Guidance</h2>
            <p className="text-sm text-[#949BA6] leading-relaxed">
              Age-appropriate guidance free of restrictive dieting or fabricated metrics, backed by owner-only Firestore security, full JSON export, and one-click account deletion.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
