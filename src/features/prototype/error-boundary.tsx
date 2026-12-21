import { Component, useEffect, useRef, type ErrorInfo, type ReactNode } from "react";
import posthog from "posthog-js";
import { Button } from "@/components/ui/button";
import { STORAGE_KEY } from "./storage";

// Read the raw save without parsing it: the parser or the state itself may be what failed.
function rawSave() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function download(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "doroboty-kopia-awaryjna.json";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Recovery screen rendered outside the router, store and shell, which may be the failing part. */
export function ErrorFallback() {
  const heading = useRef<HTMLHeadingElement>(null);
  const saved = rawSave();
  useEffect(() => heading.current?.focus(), []);
  return (
    <main className="prototype-section max-w-4xl">
      <section className="prototype-panel" aria-labelledby="app-error-title">
        <h1 id="app-error-title" ref={heading} tabIndex={-1}>
          Coś poszło nie tak
        </h1>
        <p className="my-5">
          Aplikacja napotkała nieoczekiwany błąd i nie może wyświetlić tej strony. Dane scenariusza
          zapisane w tej przeglądarce nie zostały usunięte.
          {saved
            ? " Zanim spróbujesz ponownie, możesz pobrać ich kopię."
            : " W tej przeglądarce nie ma jeszcze zapisanych zmian."}
        </p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => window.location.reload()}>Odśwież stronę</Button>
          <Button
            variant="outline"
            onClick={() => {
              window.location.hash = "#/";
              window.location.reload();
            }}
          >
            Wróć na stronę główną
          </Button>
          {saved && (
            <Button variant="outline" onClick={() => download(saved)}>
              Pobierz kopię danych
            </Button>
          )}
        </div>
      </section>
    </main>
  );
}

export class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  // This boundary sits inside PostHogErrorBoundary and swallows render errors, so report them here.
  componentDidCatch(error: unknown, info: ErrorInfo) {
    if (posthog.__loaded) {
      posthog.captureException(error, { componentStack: info.componentStack });
    }
  }
  render() {
    return this.state.failed ? <ErrorFallback /> : this.props.children;
  }
}
