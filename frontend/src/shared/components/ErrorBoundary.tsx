import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  label?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Erreur de rendu frontend.', {
      error,
      componentStack: errorInfo.componentStack,
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-[50vh] flex-col items-center justify-center gap-3 p-8 text-center">
          <h1 className="text-xl font-bold text-slate-900">
            Cette page a rencontré une erreur
          </h1>
          <p className="max-w-lg text-sm text-slate-600">
            {this.props.label
              ? `La page « ${this.props.label} » n’a pas pu être affichée.`
              : 'Une erreur inattendue empêche l’affichage de l’application.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Recharger la page
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}
