"use client";

/** Last-resort boundary for errors in the root layout itself. No theme is available here, so it stays plain. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ background: "#0e1017", color: "#f4f1ed", fontFamily: "system-ui, sans-serif", padding: 48 }}>
        <h1>Personal OS hit an error</h1>
        <p>Reload the page. If it keeps happening, sign out and back in.</p>
        <button type="button" onClick={reset}>
          Try again
        </button>
      </body>
    </html>
  );
}
