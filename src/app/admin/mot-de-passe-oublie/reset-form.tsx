"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Loader2, Mail } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { confirmPasswordReset, requestPasswordReset, type ResetState } from "../password-reset-actions";

const start: ResetState = { step: "email" };

/** Mot de passe oublié : 1) e-mail du compte → 2) code reçu + nouveau mot de passe → 3) terminé. */
export function ResetForm() {
  const [requested, requestAction, requesting] = useActionState(requestPasswordReset, start);
  const [confirmed, confirmAction, confirming] = useActionState(confirmPasswordReset, start);
  const [restart, setRestart] = useState(0);

  const done = confirmed.step === "done";
  const codeStep = !done && restart === 0 && (requested.step === "code" || confirmed.step === "code");
  const email = confirmed.email || requested.email || "";
  const error = codeStep ? (confirmed.step === "code" ? confirmed.error : undefined) : requested.error;

  if (done) {
    return (
      <div className="text-center" role="status">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="h-7 w-7" aria-hidden />
        </span>
        <h1 className="mt-5 text-2xl font-bold">Mot de passe modifié</h1>
        <p className="mt-2 text-sm text-muted">Votre nouveau mot de passe est enregistré. Par sécurité, les autres sessions ouvertes ont été fermées.</p>
        <Link href="/admin/login" className={buttonClass("primary", "lg", "mt-7 w-full")}>Se connecter</Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Mot de passe oublié</h1>
      <p className="mt-2 text-sm text-muted">
        {codeStep
          ? "Saisissez le code reçu par e-mail, puis choisissez votre nouveau mot de passe."
          : "Indiquez l'adresse e-mail de votre compte : nous y enverrons un code de confirmation à 6 chiffres."}
      </p>

      {error && (
        <p role="alert" className="mt-6 flex gap-2 rounded-xl border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden /> {error}
        </p>
      )}

      {!codeStep ? (
        <form action={(fd) => { setRestart(0); requestAction(fd); }} className="mt-7 space-y-5">
          <div>
            <label htmlFor="reset-email" className="field-label">Adresse e-mail du compte</label>
            <input id="reset-email" name="email" type="email" autoComplete="username" required className="field" defaultValue={email} />
          </div>
          <button type="submit" disabled={requesting} className={buttonClass("primary", "lg", "w-full")}>
            {requesting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Mail className="h-4 w-4" aria-hidden />} Recevoir le code
          </button>
        </form>
      ) : (
        <form action={confirmAction} className="mt-7 space-y-5">
          {requested.info && !confirmed.error && (
            <p className="rounded-xl border border-success/30 bg-success/5 p-3 text-sm text-ink" role="status">{requested.info}</p>
          )}
          <input type="hidden" name="email" value={email} />
          <div>
            <label htmlFor="reset-code" className="field-label">Code de confirmation (6 chiffres)</label>
            <input
              id="reset-code"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9 ]{6,7}"
              maxLength={7}
              required
              className="field text-center text-2xl font-semibold tracking-[0.4em]"
              placeholder="••••••"
            />
          </div>
          <div>
            <label htmlFor="reset-pw" className="field-label">Nouveau mot de passe (12 caractères min.)</label>
            <input id="reset-pw" name="password" type="password" minLength={12} required autoComplete="new-password" className="field" />
          </div>
          <div>
            <label htmlFor="reset-cf" className="field-label">Confirmation du nouveau mot de passe</label>
            <input id="reset-cf" name="confirm" type="password" minLength={12} required autoComplete="new-password" className="field" />
          </div>
          <button type="submit" disabled={confirming} className={buttonClass("primary", "lg", "w-full")}>
            {confirming ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <KeyRound className="h-4 w-4" aria-hidden />} Changer le mot de passe
          </button>
          <button type="button" onClick={() => setRestart((n) => n + 1)} className="w-full text-sm font-medium text-brand-600 hover:underline">
            Je n&apos;ai pas reçu de code : recommencer
          </button>
        </form>
      )}

      <Link href="/admin/login" className="mt-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Retour à la connexion
      </Link>
    </>
  );
}
