'use client';

import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Something went wrong loading your Checkrite data.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh bg-[#072654] text-white flex items-center justify-center p-6">
          <div className="max-w-sm w-full rounded-3xl bg-white text-slate-900 p-6 shadow-2xl space-y-3 text-center border-2 border-[#8CC63F]">
            <h2 className="text-lg font-extrabold text-[#0B3878]">
              Unable to sync Checkrite
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed break-words">
              {this.state.message.slice(0, 180)}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="min-h-[42px] px-5 rounded-xl bg-[#0B3878] hover:bg-[#072654] text-white text-xs font-bold cursor-pointer"
            >
              Try again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
