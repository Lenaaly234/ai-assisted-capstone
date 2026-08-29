"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Route error:", error);
  }, [error]);

  return (
    <main className="route-error-page">
      <section className="route-error-card">
        <p className="error-kicker">Page error</p>

        <h1>Something went wrong loading this page.</h1>

        <p>
          Your work is safe. Try loading this route again.
        </p>

        <button type="button" onClick={reset}>
          Try again
        </button>
      </section>
    </main>
  );
}