"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { submitContact, type ContactState } from "./actions";
import { useI18n } from "@/i18n/client";

const initial: ContactState = { status: "idle" };

const NETWORK_ERROR =
  "Une erreur technique est survenue. Merci de réessayer ou de nous contacter par e-mail ou WhatsApp.";

/**
 * Envoi protégé : une coupure réseau ou une mise à jour du site pendant la saisie
 * affiche un message dans le formulaire, jamais la page d'erreur.
 */
async function safeSubmit(prev: ContactState, formData: FormData): Promise<ContactState> {
  try {
    return await submitContact(prev, formData);
  } catch (err) {
    console.error("[contact] envoi impossible", err);
    const values = Object.fromEntries(["name", "email", "phone", "company", "service", "message"].map((k) => [k, String(formData.get(k) ?? "")]));
    return { status: "error", values, message: NETWORK_ERROR };
  }
}

export function ContactForm({ services, defaultService }: { services: string[]; defaultService?: string }) {
  const [state, action, pending] = useActionState(safeSubmit, initial);
  const [startedAt, setStartedAt] = useState(0);
  const { locale } = useI18n();
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => setStartedAt(Date.now()), []);
  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
    if (state.status !== "idle") statusRef.current?.focus();
  }, [state]);

  const v = state.values ?? {};
  const err = state.errors ?? {};
  const options = defaultService && !services.includes(defaultService) ? [defaultService, ...services] : services;

  if (state.status === "success") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="card flex flex-col items-center px-6 py-16 text-center outline-none">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="h-8 w-8" aria-hidden />
        </span>
        <h2 className="mt-6 text-2xl font-bold">Demande envoyée</h2>
        <p className="mt-3 max-w-md text-muted">{state.message}</p>
      </div>
    );
  }

  const field = (name: keyof NonNullable<ContactState["errors"]>) => ({
    id: `f-${name}`,
    name,
    "aria-invalid": err[name] ? true : undefined,
    "aria-describedby": err[name] ? `e-${name}` : undefined,
  });
  const Err = ({ name }: { name: keyof NonNullable<ContactState["errors"]> }) =>
    err[name] ? <p id={`e-${name}`} className="mt-1.5 text-sm text-danger">{err[name]}</p> : null;

  return (
    <form ref={formRef} action={action} className="card space-y-5 p-6 sm:p-9" noValidate>
      {state.status === "error" && state.message && (
        <div ref={statusRef} tabIndex={-1} role="alert" className="flex gap-3 rounded-xl border border-danger/30 bg-danger/5 p-4 text-sm text-danger outline-none">
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden /> {state.message}
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="f-name" className="field-label">Nom complet <span className="text-danger">*</span></label>
          <input {...field("name")} className="field" autoComplete="name" required maxLength={120} defaultValue={v.name} />
          <Err name="name" />
        </div>
        <div>
          <label htmlFor="f-email" className="field-label">Adresse e-mail <span className="text-danger">*</span></label>
          <input {...field("email")} type="email" className="field" autoComplete="email" required maxLength={160} defaultValue={v.email} />
          <Err name="email" />
        </div>
        <div>
          <label htmlFor="f-phone" className="field-label">Téléphone / WhatsApp</label>
          <input {...field("phone")} type="tel" className="field" autoComplete="tel" placeholder="+243 …" maxLength={40} defaultValue={v.phone} />
          <Err name="phone" />
        </div>
        <div>
          <label htmlFor="f-company" className="field-label">Nom de l&apos;entreprise</label>
          <input {...field("company")} className="field" autoComplete="organization" maxLength={160} defaultValue={v.company} />
          <Err name="company" />
        </div>
      </div>
      <div>
        <label htmlFor="f-service" className="field-label">Type de service recherché <span className="text-danger">*</span></label>
        <select {...field("service")} className="field appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2220%22 height=%2220%22 fill=%22none%22 stroke=%22%235b6684%22 stroke-width=%222%22><path d=%22m6 8 4 4 4-4%22/></svg>')] bg-[right_1rem_center] bg-no-repeat pr-10" required defaultValue={v.service ?? defaultService ?? ""}>
          <option value="" disabled>Sélectionnez un service</option>
          {options.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <Err name="service" />
      </div>
      <div>
        <label htmlFor="f-message" className="field-label">Description du projet <span className="text-danger">*</span></label>
        <textarea {...field("message")} rows={6} className="field resize-y" required maxLength={5000} placeholder="Présentez votre activité, vos objectifs et le besoin que vous souhaitez couvrir." defaultValue={v.message} />
        <Err name="message" />
      </div>

      {/* Champ piège anti-robots : invisible pour les humains */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="f-website">Site web</label>
        <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="startedAt" value={startedAt} />
      <input type="hidden" name="locale" value={locale} />

      <div>
        <label className="flex items-start gap-3 text-sm text-muted">
          <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4 rounded border-line-strong accent-brand-500" aria-invalid={err.consent ? true : undefined} aria-describedby={err.consent ? "e-consent" : undefined} />
          <span>
            J&apos;accepte que KlyroIA utilise ces informations pour répondre à ma demande, conformément à la{" "}
            <a href="/confidentialite" className="font-medium text-brand-600 underline underline-offset-2">politique de confidentialité</a>. <span className="text-danger">*</span>
          </span>
        </label>
        <Err name="consent" />
      </div>

      <button type="submit" disabled={pending || !startedAt} className={buttonClass("primary", "lg", "w-full sm:w-auto")}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
        {pending ? "Envoi en cours…" : "Envoyer ma demande"}
      </button>
    </form>
  );
}
