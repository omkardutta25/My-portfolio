import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error handled gracefully by fallback UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#09090B] px-6 text-center text-white">
          <h1 className="text-2xl font-bold tracking-tight">Something interrupted the display</h1>
          <p className="mt-2 max-w-md text-sm text-[#A1A1AA]">
            Please refresh the page to reload the portfolio safely.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 cursor-pointer rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#09090B] hover:bg-[#E4E4E7]"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
