import { Component, type ErrorInfo, type ReactNode } from 'react';
import { i18n } from '@/lib/i18n';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    // Singurul loc unde `console.error` este permis (vezi eslint.config.js).
    console.error('Eroare neașteptată în interfață:', error, info);
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main>
          <h1>{i18n.errors.boundaryTitle}</h1>
          <p>{i18n.errors.boundaryDescription}</p>
        </main>
      );
    }

    return this.props.children;
  }
}
