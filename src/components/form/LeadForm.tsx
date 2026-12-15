"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFlow } from "@/components/flow/TestStateProvider";
import { CONSENT, SITE } from "@/config/site";
import type { RoutingResult } from "@/lib/routing";
import { track } from "@/lib/analytics";
import { IS_STATIC_PREVIEW, savePreviewLead } from "@/lib/preview";

/**
 * Lead form — brief kap. 10.
 *
 * Three fields and a consent box, nothing more (kap. 10.1). Success is
 * only shown once the server has accepted and stored the lead (kap. 10.3),
 * a second click while in flight is ignored, and a failure keeps every
 * value the visitor typed.
 */

type FieldErrors = Partial<Record<"name" | "phone" | "email" | "consent", string>>;

const PHONE_RE = /^(\+?\d{1,3}[\s.-]?)?(\d[\s.-]?){8,13}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function LeadForm({
  routing,
  variant = "panel",
}: {
  routing: RoutingResult | null;
  variant?: "panel" | "plain";
}) {
  const router = useRouter();
  const flow = useFlow();
  const ids = useId();
  const [values, setValues] = useState({ name: "", phone: "", email: "" });
  const [consent, setConsent] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const inFlight = useRef(false);
  // Honeypot — bots fill it, people never see it (kap. 13 spam handling).
  const [trap, setTrap] = useState("");

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!values.name.trim()) next.name = "Vyplňte prosím jméno a příjmení.";
    if (!values.phone.trim()) next.phone = "Vyplňte prosím telefon.";
    else if (!PHONE_RE.test(values.phone.trim())) next.phone = "Zkontrolujte prosím formát.";
    if (!values.email.trim()) next.email = "Vyplňte prosím e-mail.";
    else if (!EMAIL_RE.test(values.email.trim())) next.email = "Zkontrolujte prosím formát.";
    if (!consent) next.consent = "Bez souhlasu se zpracováním údajů nemůžeme poptávku přijmout.";
    return next;
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (inFlight.current) return;

    const found = validate();
    setErrors(found);
    setSubmitError(null);
    if (Object.keys(found).length > 0) {
      const first = document.getElementById(`${ids}-${Object.keys(found)[0]}`);
      first?.focus();
      return;
    }

    inFlight.current = true;
    setPending(true);

    // Static preview (GitHub Pages): no server to accept the lead. Walk the
    // same path the real form does, keep only the first name in this tab
    // for the greeting, and send nothing anywhere.
    if (IS_STATIC_PREVIEW) {
      savePreviewLead(values.name.trim().split(/\s+/)[0]);
      router.push("/dekujeme");
      return;
    }

    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact: { ...values, consent, marketing },
          answers: flow.answers,
          selection: flow.selection,
          campaign: flow.campaign,
          routing: routing
            ? { main: routing.main, alternative: routing.alternative, priority: routing.crmPriority }
            : null,
          trap,
        }),
      });

      if (!response.ok) throw new Error(`status ${response.status}`);
      const data = (await response.json()) as { token?: string };

      track("lead_submit", {
        path: routing?.main ?? null,
        has_project: flow.selection.projectSlug !== null,
        services: flow.selection.services.length,
      });

      // Only now is it safe to say it went through (kap. 10.3).
      router.push(data.token ? `/dekujeme?odkaz=${encodeURIComponent(data.token)}` : "/dekujeme");
    } catch {
      track("lead_error");
      setSubmitError("Odeslání se nepovedlo. Vaše údaje zůstaly, zkuste to prosím znovu.");
      inFlight.current = false;
      setPending(false);
    }
  };

  const wrapper =
    variant === "panel"
      ? "relative overflow-hidden rounded-panel bg-peach p-6 sm:p-9"
      : "relative overflow-hidden rounded-panel bg-peach p-6 sm:p-9";

  return (
    <section id="kontaktni-formular" className={wrapper} aria-labelledby={`${ids}-heading`}>
      <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-sun" />
      <p className="pill-tag relative bg-pure text-night">Nezávazný hovor</p>
      <h2 id={`${ids}-heading`} className="t-h3 relative mt-5 max-w-[18ch] text-night">
        Chcete to spočítat na skutečném bytě?
      </h2>
      <p className="mt-3 max-w-[48ch] text-[0.9375rem] leading-relaxed text-ink-muted">
        Projdeme s vámi nabídku, financování a co všechno zařídíme.
      </p>

      <form onSubmit={onSubmit} noValidate className="relative mt-7 flex flex-col gap-4">
        <Field
          id={`${ids}-name`}
          label="Jméno a příjmení"
          value={values.name}
          autoComplete="name"
          error={errors.name}
          onChange={(v) => { setValues((s) => ({ ...s, name: v })); setErrors((e) => ({ ...e, name: undefined })); }}
        />
        <Field
          id={`${ids}-phone`}
          label="Telefon"
          type="tel"
          placeholder="+420"
          autoComplete="tel"
          value={values.phone}
          error={errors.phone}
          onChange={(v) => { setValues((s) => ({ ...s, phone: v })); setErrors((e) => ({ ...e, phone: undefined })); }}
        />
        <Field
          id={`${ids}-email`}
          label="E-mail"
          type="email"
          autoComplete="email"
          value={values.email}
          error={errors.email}
          onChange={(v) => { setValues((s) => ({ ...s, email: v })); setErrors((e) => ({ ...e, email: undefined })); }}
        />

        <div className="hidden" aria-hidden="true">
          <label htmlFor={`${ids}-company`}>Nevyplňujte</label>
          <input
            id={`${ids}-company`}
            tabIndex={-1}
            autoComplete="off"
            value={trap}
            onChange={(e) => setTrap(e.target.value)}
          />
        </div>

        <Checkbox
          id={`${ids}-consent`}
          checked={consent}
          onChange={(v) => { setConsent(v); setErrors((e) => ({ ...e, consent: undefined })); }}
          error={errors.consent}
          label={
            <>
              {CONSENT.processing}{" "}
              <Link
                href={CONSENT.processingLinkHref}
                className="font-semibold text-night underline underline-offset-4"
              >
                {CONSENT.processingLinkLabel}
              </Link>
            </>
          }
        />

        {CONSENT.marketingEnabled ? (
          <Checkbox
            id={`${ids}-marketing`}
            checked={marketing}
            onChange={setMarketing}
            label={CONSENT.marketing}
          />
        ) : null}

        {submitError ? (
          <p role="alert" className="rounded-chip bg-pure px-4 py-3 text-[0.9375rem] font-bold text-notice ring-2 ring-notice">
            {submitError}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="mt-2 inline-flex min-h-[56px] items-center justify-center rounded-pill bg-coral px-7 text-[1.0625rem] font-bold text-night shadow-[0_10px_24px_-12px_rgba(242,100,63,0.8)] transition-[background-color,transform] duration-300 hover:bg-coral-deep active:scale-[0.98] disabled:opacity-60"
        >
          {pending ? "Odesíláme…" : "Ano, zavolejte mi"}
        </button>

        {/* kap. 10.1 — no specific callback deadline is shown. */}
        <p className="text-[0.875rem] text-ink-muted">Ozveme se vám co nejdříve.</p>

        {IS_STATIC_PREVIEW ? (
          <p className="rounded-chip bg-pure/70 px-4 py-3 text-[0.8125rem] leading-relaxed text-ink-muted">
            Náhled webu: formulář projde jako v ostrém provozu, ale nic se neodešle.
          </p>
        ) : null}

        <p className="text-[0.8125rem] leading-relaxed text-ink-muted">
          {CONSENT.footnote.replace(
            "Více v zásadách ochrany údajů.",
            SITE.operator ? `${CONSENT.controllerPrefix} ${SITE.operator}.` : ""
          )}{" "}
          <Link href={CONSENT.processingLinkHref} className="text-night underline decoration-line underline-offset-4 hover:decoration-night">
            Více v zásadách ochrany údajů
          </Link>
          .
        </p>
      </form>
    </section>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[0.875rem] font-bold text-night">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`mt-1.5 min-h-[52px] w-full rounded-chip border-0 bg-pure px-4 text-[1.0625rem] text-night outline-none ring-2 transition-shadow duration-300 placeholder:text-ink-faint/70 focus-visible:outline-none ${
          error ? "ring-notice" : "ring-transparent hover:ring-night/15 focus:ring-night"
        }`}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-[0.8125rem] font-semibold text-notice">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Checkbox({
  id,
  checked,
  onChange,
  label,
  error,
}: {
  id: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  label: React.ReactNode;
  error?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-chip bg-pure/70 p-3">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 h-6 w-6 shrink-0 cursor-pointer accent-[var(--night)]"
        />
        <span className="text-[0.875rem] leading-relaxed text-ink-muted">{label}</span>
      </label>
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-[0.8125rem] font-semibold text-notice">
          {error}
        </p>
      ) : null}
    </div>
  );
}
