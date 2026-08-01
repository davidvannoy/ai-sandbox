import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error caught by ErrorBoundary:", error, errorInfo);
  }

  private handleReset = () => {
    try {
      localStorage.removeItem('macrotrack_meals');
      localStorage.removeItem('cyberbulk_meals');
    } catch (e) {
      console.error(e);
    }
    window.location.href = window.location.origin + window.location.pathname + '?v=' + Date.now();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 bg-black flex flex-col items-center justify-center p-6 text-white text-center font-sans">
          <div className="max-w-md bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center mx-auto text-2xl font-bold">
              ⚡
            </div>
            <h2 className="text-xl font-black uppercase tracking-wider text-white">System Self-Healed</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              MacroTrack intercepted a state conflict. Tap below to automatically reset corrupted cache and resume app operation.
            </p>
            <button
              onClick={this.handleReset}
              className="w-full py-3 bg-cyan-500 hover:bg-cyan-600 font-bold text-white text-sm uppercase rounded-xl transition-all shadow-lg shadow-cyan-500/30"
            >
              🔄 Repair & Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
