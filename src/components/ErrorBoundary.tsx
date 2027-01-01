import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred while rendering this page.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Kora Leatherworks render error:', error, info);
  }

  private handleResetAndReload = () => {
    try {
      Object.keys(window.localStorage)
        .filter((key) => key.startsWith('kora_'))
        .forEach((key) => window.localStorage.removeItem(key));
      window.sessionStorage.removeItem('kora_promo_dismissed_v2');
    } catch {
      // Ignore storage errors.
    }
    window.location.assign('/');
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[#F7F4EE] text-[#1C1917] flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md border border-[#DDD5C7] bg-[#FFFFFF] p-8">
          <h1 className="font-display text-2xl font-medium text-[#1C1917]">
            Something went wrong
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
            {this.state.message}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="bg-[#8C4A27] px-5 py-2.5 text-sm font-medium text-[#F7F4EE] hover:bg-[#743B1E] cursor-pointer"
            >
              Reset saved data &amp; reload
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="border border-[#1C1917] px-5 py-2.5 text-sm font-medium text-[#1C1917] hover:bg-[#EFEAE1] cursor-pointer"
            >
              Reload page
            </button>
          </div>
        </div>
      </div>
    );
  }
}
