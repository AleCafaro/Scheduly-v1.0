import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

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
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-bg-primary text-center">
          <div className="w-20 h-20 bg-ios-red/10 text-ios-red rounded-3xl flex items-center justify-center mb-6">
            <AlertTriangle size={40} />
          </div>
          <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
          <p className="text-text-secondary mb-8 max-w-xs">
            The application encountered an unexpected error. We've been notified and are looking into it.
          </p>
          
          <div className="w-full max-w-sm bg-bg-secondary rounded-2xl p-4 mb-8 text-left overflow-auto max-h-40">
            <code className="text-xs text-ios-red font-mono">
              {this.state.error?.message || 'Unknown error'}
            </code>
          </div>

          <button
            onClick={this.handleReset}
            className="ios-btn-primary w-full max-w-xs"
          >
            <RefreshCw size={20} />
            Reload Application
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
