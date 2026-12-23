"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";

const BUSINESS_TYPES = [
  { value: "restaurant", label: "Restaurant / cafenea" },
  { value: "magazin", label: "Magazin" },
  { value: "service_auto", label: "Service auto" },
  { value: "medical", label: "Cabinet medical / clinică" },
  { value: "beauty", label: "Salon / beauty" },
  { value: "altul", label: "Alt domeniu" },
];

type Status = "idle" | "loading" | "success-audio" | "success-saved" | "error";

const LABEL = "block text-[0.975rem] font-semibold text-elevio-dark";
const HINT = "mt-2 text-sm leading-snug t-muted";
// Minimum 16px, ca iOS să nu mărească pagina la focus.
const FIELD =
  "mt-2 min-h-[3.25rem] w-full rounded-2xl border border-[#8a96a6] bg-white px-4 py-3 text-base text-elevio-dark transition-[border-color,box-shadow] placeholder:text-[#6b7688] focus:border-elevio-primary focus:outline-none focus:ring-4 focus:ring-elevio-primary/15";

// Formularul dispare la succes: mutăm focusul pe mesaj, ca să fie și anunțat.
const focusOnMount = (el: HTMLDivElement | null) => el?.focus();

function SuccessMessage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div ref={focusOnMount} role="status" tabIndex={-1} className="py-12 text-center !outline-none sm:py-20">
      <svg viewBox="0 0 64 64" aria-hidden="true" className="mx-auto h-16 w-16">
        <circle cx="32" cy="32" r="32" className="fill-elevio-primary" />
        <path
          d="m20 33 8.5 8.5L45 25"
          fill="none"
          stroke="#fff"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <p className="t-section mt-7 !text-[2.25rem]">{title}</p>
      <p className="t-lead mx-auto mt-4 max-w-sm">{children}</p>
    </div>
  );
}

export default function LeadForm({
  defaultBusinessType = "",
}: {
  defaultBusinessType?: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    const form = e.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") || ""),
      phone: String(data.get("phone") || ""),
      email: String(data.get("email") || ""),
      businessType: String(data.get("businessType") || ""),
      businessDescription: String(data.get("businessDescription") || ""),
    };

    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();

      if (!res.ok) {
        setStatus("error");
        setErrorMessage(result.error || "A apărut o eroare. Încearcă din nou.");
        return;
      }

      setStatus(result.audioEmailSent ? "success-audio" : "success-saved");
      form.reset();
    } catch {
      setStatus("error");
      setErrorMessage("Nu am putut trimite formularul. Verifică conexiunea și încearcă din nou.");
    }
  }

  if (status === "success-audio") {
    return (
      <SuccessMessage title="Verifică-ți emailul!">
        Ți-am trimis o mostră audio Elevio, ca să auzi cum sună o demonstrație. Un coleg din echipa Elevio te
        contactează în cel mai scurt timp cu detalii pentru afacerea ta.
      </SuccessMessage>
    );
  }

  if (status === "success-saved") {
    return (
      <SuccessMessage title="Am primit cererea ta!">
        Un coleg din echipa Elevio te contactează în cel mai scurt timp cu o mostră audio și toate detaliile pentru
        afacerea ta.
      </SuccessMessage>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={LABEL}>
            Nume
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            minLength={2}
            autoComplete="name"
            placeholder="Numele tău"
            className={FIELD}
          />
        </div>

        <div>
          <label htmlFor="phone" className={LABEL}>
            Telefon
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            aria-describedby="phone-hint"
            placeholder="07xx xxx xxx"
            className={FIELD}
          />
        </div>
      </div>
      <p id="phone-hint" className={`${HINT} !mt-2`}>
        Un coleg din echipa Elevio te poate suna pentru detalii.
      </p>

      <div>
        <label htmlFor="email" className={LABEL}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="tu@afacerea-ta.ro"
          className={FIELD}
        />
      </div>

      <div>
        <label htmlFor="businessType" className={LABEL}>
          Tipul afacerii
        </label>
        <div className="relative">
          <select
            id="businessType"
            name="businessType"
            required
            defaultValue={defaultBusinessType}
            className={`${FIELD} appearance-none pr-11`}
          >
            <option value="" disabled>
              Alege tipul afacerii
            </option>
            {BUSINESS_TYPES.map((bt) => (
              <option key={bt.value} value={bt.value}>
                {bt.label}
              </option>
            ))}
          </select>
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[1.1rem] right-4 h-4 w-4 text-elevio-dark/60"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m3.5 6 4.5 4.5L12.5 6" />
          </svg>
        </div>
      </div>

      <div>
        <label htmlFor="businessDescription" className={LABEL}>
          Spune-ne pe scurt despre afacerea ta <span className="t-muted font-normal">(opțional)</span>
        </label>
        <textarea
          id="businessDescription"
          name="businessDescription"
          rows={3}
          aria-describedby="description-hint"
          placeholder="Ex: Restaurant cu specific italian, 40 de locuri, program 12-23..."
          className={`${FIELD} resize-y leading-normal`}
        />
        <p id="description-hint" className={HINT}>
          Ne ajută să configurăm agentul potrivit pentru tine.
        </p>
      </div>

      {status === "error" && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-base font-medium text-red-800">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="btn btn-primary w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "loading" ? "Se trimite…" : "Vreau demo"}
      </button>

      <p className={`${HINT} text-center text-pretty`}>
        Te contactăm doar pentru demo. Zero spam, zero newslettere. Datele tale sunt prelucrate conform{" "}
        <Link href="/confidentialitate" className="underline underline-offset-2 hover:text-elevio-primary">
          Politicii de confidențialitate
        </Link>
        .
      </p>
    </form>
  );
}
