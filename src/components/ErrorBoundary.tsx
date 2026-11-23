import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let readable = 'An unexpected issue occurred while loading your training workspace.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed.error && parsed.operationType) {
        readable = `Data access error during ${parsed.operationType}: ${parsed.error}`;
      }
    } catch {
      if (error.message && error.message.length < 220) {
        readable = error.message;
      }
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error) {
    console.error('TOJI FIT AI ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A0B0D] text-[#F4F5F7] flex items-center justify-center p-6">
          <div className="max-w-md w-full border border-[#252932] bg-[#121418] p-8 space-y-5">
            <p className="text-xs font-mono-tabular text-[#949BA6]">TOJI FIT AI</p>
            <h1 className="font-display text-3xl font-bold tracking-tight">Something went wrong</h1>
            <p className="text-sm text-[#949BA6] leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#F4F5F7] text-[#0A0B0D] text-sm font-semibold hover:bg-white transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
