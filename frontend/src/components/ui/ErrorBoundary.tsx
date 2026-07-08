import { Component, type ReactNode, type ErrorInfo } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Button } from './Button';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({ error, errorInfo });
    // In production, send to error tracking (Sentry etc.)
    console.error('[ErrorBoundary] Caught error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  handleHome = () => {
    window.location.href = '/dashboard';
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="min-h-screen bg-brand-primary flex items-center justify-center p-6">
          <div className="max-w-md w-full text-center">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-8 h-8 text-red-400" />
            </div>

            <p className="label-mono text-red-400 mb-3">Unexpected Error</p>
            <h1 className="font-heading font-bold text-white text-2xl mb-3">
              Something went wrong
            </h1>
            <p className="font-body text-white/50 text-sm mb-6 leading-relaxed">
              The application encountered an unexpected error. This has been
              logged automatically.
            </p>

            {import.meta.env.DEV && this.state.error && (
              <div className="mb-6 p-4 rounded-xl bg-red-500/5 border border-red-500/15 text-left overflow-auto">
                <p className="font-mono text-xs text-red-400 mb-2">
                  {this.state.error.name}: {this.state.error.message}
                </p>
                <p className="font-mono text-2xs text-white/30 whitespace-pre-wrap">
                  {this.state.errorInfo?.componentStack?.slice(0, 500)}
                </p>
              </div>
            )}

            <div className="flex items-center justify-center gap-3">
              <Button
                variant="secondary"
                leftIcon={<RefreshCw className="w-4 h-4" />}
                onClick={this.handleRetry}
              >
                Try Again
              </Button>
              <Button
                leftIcon={<Home className="w-4 h-4" />}
                onClick={this.handleHome}
              >
                Back to Dashboard
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// ── Inline error state for smaller components ─────────────────────────────────

interface InlineErrorProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function InlineError({
  title = 'Failed to load',
  message = 'Something went wrong. Please try again.',
  onRetry,
}: InlineErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4">
        <AlertTriangle className="w-5 h-5 text-red-400" />
      </div>
      <p className="font-heading font-semibold text-white/70 text-sm mb-1">{title}</p>
      <p className="font-body text-xs text-white/30 max-w-xs mb-4">{message}</p>
      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          onClick={onRetry}
        >
          Retry
        </Button>
      )}
    </div>
  );
}