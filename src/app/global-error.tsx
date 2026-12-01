"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="fr">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0, background: "#f5f0e8", color: "#1d1d1d" }}>
        <div style={{ textAlign: "center", padding: 24 }}>
          <h1>Une erreur est survenue</h1>
          <p>Merci de réessayer dans un instant ou d&apos;écrire à support@klyroia.com.</p>
          <button onClick={reset} style={{ marginTop: 16, padding: "10px 20px", borderRadius: 999, border: 0, background: "#1d1d1d", color: "#fff", cursor: "pointer" }}>
            Réessayer
          </button>
        </div>
      </body>
    </html>
  );
}
