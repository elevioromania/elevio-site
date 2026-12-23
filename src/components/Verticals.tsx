"use client";

import Link from "next/link";
import { useRef, type CSSProperties } from "react";

/** Câte un apel tipic pe domeniu: ce spune clientul și ce rămâne notat pentru tine. */
const VERTICALS = [
  {
    pagina: "/industrii/restaurante",
    title: "Restaurante & cafenele",
    quote: "O masă pentru șase, vineri la opt. Se poate pe terasă?",
    notes: ["6 persoane", "Vineri, 20:00", "Pe terasă"],
    tone: "dark",
  },
  {
    pagina: "/industrii/cabinete-stomatologice",
    title: "Cabinete medicale & clinici",
    quote: "Mă doare o măsea. Aveți ceva liber mâine?",
    notes: ["Consultație", "Mâine, 10:30", "Andreea Pop"],
    tone: "blue",
  },
  {
    pagina: "/industrii/service-auto",
    title: "Service-uri auto",
    quote: "Îmi scârțâie frânele la Logan. Când pot veni?",
    notes: ["Dacia Logan", "Zgomot la frâne", "Joi, 8:00"],
    tone: "light",
  },
  {
    pagina: "/industrii/saloane-frizerii",
    title: "Saloane & studiouri beauty",
    quote: "Vreau la Ioana, sâmbătă, pentru vopsit.",
    notes: ["Vopsit", "La Ioana", "Sâmbătă, 12:00"],
    tone: "dark",
  },
  {
    pagina: "/industrii/magazine-online",
    title: "Magazine",
    quote: "Vreau două lenjerii gri, de pat dublu. Livrați în Brașov?",
    notes: ["2 lenjerii gri", "Pat dublu", "Livrare în Brașov"],
    tone: "light",
  },
  {
    pagina: "/industrii",
    title: "Orice afacere cu telefon",
    quote: "Pe tine ce te întreabă clienții cel mai des?",
    notes: ["Serviciile tale", "Programul tău", "Regulile tale"],
    tone: "blue",
  },
];

// Trei trepte de albastru, ca rândul să aibă ritm fără altă culoare.
const TONES: Record<string, { card: string; line: string; soft: string }> = {
  dark: { card: "on-dark bg-[#0049ad] text-white", line: "border-white/20", soft: "text-white/80" },
  blue: { card: "blue on-dark", line: "border-white/30", soft: "text-white/90" },
  light: { card: "bg-[#d9ebfd]", line: "border-elevio-dark/12", soft: "text-elevio-dark/70" },
};

export default function Verticals() {
  const rail = useRef<HTMLUListElement>(null);
  const move = (dir: number) => {
    const el = rail.current;
    const card = el?.firstElementChild;
    if (el && card) el.scrollBy({ left: dir * (card.clientWidth + 16), behavior: "smooth" });
  };

  return (
    <section className="section-y overflow-hidden !pt-0">
      <div className="container-elevio flex items-end justify-between gap-8">
        <div>
          <h2 className="t-section">Configurat pe afacerea ta.</h2>
          <p className="t-lead mt-4 max-w-md">Elevio învață serviciile, programul și regulile tale.</p>
        </div>
        <div className="hidden gap-2 md:flex">
          {[-1, 1].map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => move(dir)}
              aria-label={dir < 0 ? "Domeniile anterioare" : "Domeniile următoare"}
              className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl bg-[#e6f0fc] text-elevio-primary transition-colors hover:bg-[#d8e8fb]"
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={dir < 0 ? "m14 6-6 6 6 6" : "m10 6 6 6-6 6"} />
              </svg>
            </button>
          ))}
        </div>
      </div>

      <ul ref={rail} className="rail mt-10 flex gap-4 overflow-x-auto pb-4 sm:mt-14">
        {VERTICALS.map((v) => {
          const tone = TONES[v.tone];
          return (
            <li key={v.title} data-r="" className="w-[min(82vw,25rem)] shrink-0 snap-start">
              <Link
                href={v.pagina}
                className={`flex h-full min-h-[27rem] flex-col rounded-[1.75rem] p-7 transition-transform duration-500 hover:-translate-y-1.5 sm:p-8 ${tone.card}`}
              >
                <h3 className="font-semibold">{v.title}</h3>
                <p className="mt-6 text-balance text-[1.65rem] font-[560] leading-[1.16] tracking-[-0.036em] sm:text-[1.9rem]">
                  „{v.quote}”
                </p>
                <div className="mt-auto pt-10">
                  <p className={`mb-1 text-[0.95rem] ${tone.soft}`}>Notat de Elevio</p>
                  <ul className="seq">
                    {v.notes.map((n, i) => (
                      <li key={n} style={{ "--i": i } as CSSProperties} className={`flex items-center justify-between border-b py-2.5 text-lg font-medium ${tone.line}`}>
                        {n}
                        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="m5 12.5 4.5 4.500L19 7.5" />
                        </svg>
                      </li>
                    ))}
                  </ul>
                  <span className="arrow-link mt-5 block font-semibold">
                    {v.pagina === "/industrii" ? "Vezi toate domeniile" : "Vezi un apel întreg"}
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
