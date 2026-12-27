import { Component, type ReactNode } from 'react';
import { ErrorState } from '@/components/ui/ErrorState';

interface ErrorBoundaryProps {
  readonly children: ReactNode;
  readonly resetKey?: string;
  readonly onReset?: () => void;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
}

/**
 * Catches unexpected rendering errors without exposing internal stack traces
 * and offers a clean recovery action inside the workspace layout.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public override componentDidCatch(): void {
    // Error details are intentionally withheld from the rendered UI.
  }

  public override componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  private handleRecover = () => {
    this.setState({ hasError: false });
    this.props.onReset?.();
  };

  public override render() {
    if (this.state.hasError) {
      return (
        <ErrorState
          title="Unable to display this view"
          message="An unexpected error interrupted this page. Try reloading the view or returning to another workspace section."
          onRetry={this.handleRecover}
        />
      );
    }

    return this.props.children;
  }
}
