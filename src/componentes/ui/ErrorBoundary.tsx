import { Component, type ErrorInfo, type ReactNode } from "react";

import { buttonStyles } from "./button-styles";

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * Without this, any render error in a page blanks the whole app — the user
 * sees a white screen with no way to recover.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Erreur non gérée dans l'interface :", error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div className="min-h-[100dvh] flex items-center justify-center px-6 bg-[var(--color-bg)]">
        <div className="max-w-md">
          <h1 className="text-3xl font-[800] tracking-[-0.02em] [font-stretch:110%] text-[var(--color-ink)] mb-3">
            La page n'a pas pu s'afficher
          </h1>
          <p className="text-[15px] text-[var(--color-ink-subtle)] mb-8 leading-relaxed">
            Une erreur inattendue a interrompu l'affichage. Vos données ne sont pas perdues :
            rechargez la page pour reprendre.
          </p>
          <button onClick={() => window.location.reload()} className={buttonStyles("primary")}>
            Recharger la page
          </button>
          {import.meta.env.DEV && (
            <pre className="mt-8 text-[12px] text-[var(--color-danger)] whitespace-pre-wrap break-words">
              {error.message}
            </pre>
          )}
        </div>
      </div>
    );
  }
}
