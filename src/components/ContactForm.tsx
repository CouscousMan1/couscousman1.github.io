"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { site } from "@/lib/site";

type Status = { kind: "idle" | "sending" | "sent" | "mail" | "error"; text?: string };
type Errors = Partial<Record<"name" | "email" | "message", string>>;

const subjects = [
  "Recrutement",
  "Projet ou commande",
  "Information",
  "Juste pour taper la discute (j'ai pas d'amis)",
  "Dire bonjour à Ati (il aime les caresses)",
  "Me donner ta meilleure recette de couscous",
  "Débat urgent : pain au chocolat ou chocolatine ?",
  "Me demander si les fantômes ont des orteils",
  "Autre",
];

export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<Errors>({});
  const hasEndpoint = Boolean(site.formEndpoint);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const subject = String(data.get("subject") || "Autre");
    const message = String(data.get("message") || "").trim();

    const next: Errors = {};
    if (!name) next.name = "Indiquez votre nom.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Indiquez une adresse e-mail valide, par exemple nom@studio.com.";
    if (message.length < 10) next.message = "Écrivez un message d'au moins 10 caractères.";
    setErrors(next);
    if (Object.keys(next).length) {
      form.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus();
      return;
    }

    if (hasEndpoint) {
      setStatus({ kind: "sending" });
      try {
        const res = await fetch(site.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name, email, subject, message }),
        });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        setStatus({ kind: "sent" });
      } catch {
        setStatus({ kind: "error", text: `L'envoi a échoué. Écrivez directement à ${site.email}.` });
      }
      return;
    }

    const body = `${message}\n\n${name}\n${email}`;
    const href = `mailto:${site.email}?subject=${encodeURIComponent(`[Portfolio] ${subject}`)}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
    setStatus({ kind: "mail" });
  }

  const field = "mt-2 w-full border-2 border-ink bg-paper px-3 py-2.5 text-base shadow-[inset_2px_2px_0_var(--color-chrome)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-titre";

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="display text-xs">
            Nom
          </label>
          <input id="name" name="name" autoComplete="name" className={field} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-err" : undefined} />
          {errors.name && <p id="name-err" className="mt-1.5 text-sm text-[#b3261e]">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="email" className="display text-xs">
            E-mail
          </label>
          <input id="email" name="email" type="email" autoComplete="email" className={field} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-err" : undefined} />
          {errors.email && <p id="email-err" className="mt-1.5 text-sm text-[#b3261e]">{errors.email}</p>}
        </div>
      </div>
      <div>
        <label htmlFor="subject" className="display text-xs">
          Objet
        </label>
        <select id="subject" name="subject" className={field} defaultValue={subjects[0]}>
          {subjects.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="message" className="display text-xs">
          Message
        </label>
        <textarea id="message" name="message" rows={7} className={field} aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-err" : undefined} />
        {errors.message && <p id="message-err" className="mt-1.5 text-sm text-[#b3261e]">{errors.message}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="cta" disabled={status.kind === "sending"}>
          {hasEndpoint ? (status.kind === "sending" ? "Envoi en cours" : "Envoyer le message") : "Ouvrir dans ma messagerie"}
        </button>
        {!hasEndpoint && <p className="text-sm text-muted">Votre message s&apos;ouvre prérempli dans votre logiciel de messagerie.</p>}
      </div>

      <div aria-live="polite" className="text-[0.95rem]">
        {status.kind === "sent" && <p className="win-bar !inline-flex !border-2 !bg-paper">Message envoyé. Je vous réponds rapidement.</p>}
        {status.kind === "mail" && (
          <p>
            Votre messagerie s&apos;est ouverte avec le message prérempli. Rien ne s&apos;est ouvert ? Écrivez à{" "}
            <a className="link" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            .
          </p>
        )}
        {status.kind === "error" && <p className="text-[#b3261e]">{status.text}</p>}
      </div>
    </form>
  );
}

export function CopyEmail() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="bevel flex h-8 items-center gap-1.5 px-2.5"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(site.email);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
      <span aria-live="polite">{copied ? "Copiée" : "Copier l'adresse"}</span>
    </button>
  );
}
