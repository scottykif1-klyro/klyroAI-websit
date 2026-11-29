"use client";

import { useEffect } from "react";
import { RefreshCw } from "lucide-react";
import { buttonClass } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-surface px-4 text-center">
      <h1 className="text-3xl font-bold">Une erreur est survenue</h1>
      <p className="mt-4 max-w-md text-muted">
        Un incident technique empêche l&apos;affichage de cette page. Merci de réessayer dans un instant ou de nous écrire à support@klyroia.com.
      </p>
      {error.digest && <p className="mt-2 text-xs text-subtle">Référence : {error.digest}</p>}
      <div className="mt-8 flex gap-3">
        <button onClick={reset} className={buttonClass("primary", "md")}><RefreshCw className="h-4 w-4" aria-hidden /> Réessayer</button>
        <a href="/" className={buttonClass("secondary", "md")}>Accueil</a>
      </div>
    </main>
  );
}
