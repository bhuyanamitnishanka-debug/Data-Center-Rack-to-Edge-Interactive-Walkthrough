import { Component, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  error: Error | null;
}

class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application render error:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-[#071A16] text-[#ECF3EE] flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-xl bg-[#0E2E26] border border-[#EF4444]/50 p-6 space-y-2">
            <h1 className="text-base font-semibold text-white">Unable to render walkthrough</h1>
            <p className="text-xs font-mono text-[#FCA5A5] break-words">
              {this.state.error.message || String(this.state.error)}
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootEl = document.getElementById('root');

if (!rootEl) {
  throw new Error('Root container #root was not found.');
}

const container: HTMLElement = rootEl;

function showFatalError(message: string) {
  if (container.childElementCount > 0) return;
  const box = document.createElement('div');
  box.style.cssText =
    'min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#071A16;color:#ECF3EE;font-family:ui-monospace,monospace;font-size:13px;';
  box.textContent = `Walkthrough failed to load: ${message}`;
  container.appendChild(box);
}

window.addEventListener('error', (event) => {
  showFatalError(event.message || 'Unknown script error');
});
window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason instanceof Error ? event.reason.message : String(event.reason);
  showFatalError(reason);
});

try {
  createRoot(container).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
} catch (err) {
  showFatalError(err instanceof Error ? err.message : String(err));
}
