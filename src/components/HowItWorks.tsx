import Link from "next/link";
import type { CSSProperties } from "react";
import { IMPLEMENTATION_FEE } from "@/lib/pricing";

const STEPS = [
  { title: "Discutăm la un demo", text: "Ne spui cine sună la tine, când și ce vrea." },
  { title: "Configurăm asistentul", text: "Programul, serviciile, întrebările frecvente și calendarul tău." },
  { title: "Îl conectăm la numărul tău", text: "Cel pe care îl ai deja. Clienții sună exact ca până acum." },
  { title: "Urmărim și ajustăm", text: "Verificăm apelurile și corectăm răspunsurile din timp." },
];

export default function HowItWorks() {
  return (
    <section className="section-y !pt-0">
      <div className="container-elevio">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="t-section">Configurarea o facem noi, cap-coadă.</h2>
          <p className="t-lead mx-auto mt-4 max-w-xl !text-balance">
            Agentul e activ în cel mult 7 zile, pe numărul tău existent.
          </p>
        </div>

        <ol data-r="" className="track relative mt-12 grid gap-y-9 sm:mt-16 sm:max-lg:mx-auto sm:max-lg:w-fit lg:grid-cols-4 lg:gap-x-8">
          {STEPS.map((step, i) => (
            <li key={step.title} style={{ "--i": i } as CSSProperties} className="relative grid grid-cols-[3.5rem_1fr] gap-x-4 lg:block">
              <span className="track-dot relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-elevio-primary text-2xl font-semibold tracking-[-0.03em] text-white">
                {i + 1}
              </span>
              <div className="lg:mt-6">
                <h3 className="t-card">{step.title}</h3>
                <p className="t-muted mt-2 max-w-xs">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <p className="t-muted mt-12 text-center">
          Taxa de implementare e {IMPLEMENTATION_FEE} + TVA, o singură dată.{" "}
          <Link href="/preturi" className="t-link whitespace-nowrap">
            Vezi ce include
          </Link>
        </p>
      </div>
    </section>
  );
}
