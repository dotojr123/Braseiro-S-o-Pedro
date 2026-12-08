import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Ocorreu um erro inesperado.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0a0b0e] text-[#f5efe6] flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-2xl border border-[#d4a359]/30 bg-[#14161c] p-8 text-center">
            <h2 className="font-serif text-3xl text-[#eed4a3] mb-3">
              Algo interrompeu a experiência
            </h2>
            <p className="text-sm text-[#b7bac4] mb-6 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center rounded-full bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] px-6 py-3 text-sm font-semibold text-[#14110b] transition-transform hover:-translate-y-0.5"
            >
              Recarregar Página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
