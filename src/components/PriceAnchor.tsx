import Link from "next/link";
import { CHEAPEST_TIER } from "@/lib/pricing";

const HUMAN_COST = 800;
const HOURS_WEEK = 24 * 7;
const HUMAN_HOURS = 8 * 5;

const SIDES = [
  {
    who: "Angajat la recepție",
    price: `${HUMAN_COST}€+`,
    note: "pe lună: salariu, taxe, training",
    hours: HUMAN_HOURS,
    rows: ["Un singur apel pe rând", "Concedii și pauze, inevitabil", "Notițe ocazionale"],
  },
  {
    who: "Elevio",
    price: `de la ${CHEAPEST_TIER.price}`,
    note: `pe lună + TVA, cu ${CHEAPEST_TIER.calls}`,
    hours: HOURS_WEEK,
    rows: ["Mai multe apeluri deodată", "Fără concedii și fără pauze", "Transcript și rezumat la fiecare apel"],
    elevio: true,
  },
];

export default function PriceAnchor({ showPricingLink = false }: { showPricingLink?: boolean }) {
  return (
    <section className="section-y">
      <div className="container-elevio">
        <h2 className="t-section mx-auto max-w-4xl text-center">
          Un angajat la recepție costă {HUMAN_COST}€+ pe lună. Elevio pornește de la {CHEAPEST_TIER.price} + TVA.
        </h2>

        <div className="mx-auto mt-12 grid max-w-5xl gap-4 sm:mt-16 md:grid-cols-2">
          {SIDES.map((s) => (
            <article
              key={s.who}
              data-r=""
              className={`rounded-[1.75rem] p-7 sm:p-10 ${s.elevio ? "blue on-dark" : "bg-[var(--site-surface)]"}`}
            >
              <h3 className="text-lg font-semibold">{s.who}</h3>
              <p className="mt-5 text-[clamp(2.75rem,5.4vw,4.25rem)] font-[560] leading-none tracking-[-0.055em]">{s.price}</p>
              <p className={`mt-3 ${s.elevio ? "text-white/90" : "t-muted"}`}>{s.note}</p>

              <p className="mt-9 font-semibold">{s.hours} de ore pe săptămână</p>
              <div aria-hidden="true" className={`mt-3 h-3 rounded-full ${s.elevio ? "bg-white/25" : "bg-[#d3e4f7]"}`}>
                <div
                  className={`grow h-full rounded-full ${s.elevio ? "bg-white" : "bg-[#7fa6d3]"}`}
                  style={{ width: `${(s.hours / HOURS_WEEK) * 100}%` }}
                />
              </div>

              <ul className="mt-7">
                {s.rows.map((r) => (
                  <li key={r} className={`border-t py-3.5 ${s.elevio ? "border-white/25 font-semibold" : "border-elevio-border"}`}>
                    {r}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center gap-4 text-center">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/demo" className="btn btn-primary">
              Programează un demo gratuit
            </Link>
            {showPricingLink && (
              <Link href="/preturi" className="btn btn-quiet">
                Vezi ce pachet ți se potrivește
              </Link>
            )}
          </div>
          <p className="t-muted text-[0.9375rem]">Fără obligații. Îl asculți, apoi decizi.</p>
        </div>
      </div>
    </section>
  );
}
