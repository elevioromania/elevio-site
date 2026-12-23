"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { PRICING_TIERS } from "@/lib/pricing";

const MAX = 1000;
const THUMB = 36;
const LAST = PRICING_TIERS[PRICING_TIERS.length - 1];

/** Poziția unei valori pe cursor, ținând cont de lățimea butonului. */
const at = (v: number) => `calc(${(v / MAX) * 100}% + ${(0.5 - v / MAX) * THUMB}px)`;

const Price = ({ value }: { value: string }) => (
  <>
    {value.replace("€", "")}
    <span className="euro">€</span>
  </>
);

/**
 * Vizitatorul alege câte apeluri primește, iar Elevio îi recomandă pachetul.
 * Regula e tabelul din ofertă: rămâi pe un pachet până la pragul lui fără cost.
 */
export default function PricingCards() {
  const [calls, setCalls] = useState(150);
  const before = useRef(150);
  const pick = PRICING_TIERS.findIndex((t) => calls <= t.freeUpTo);
  const tier = PRICING_TIERS[pick];
  const perDay = Math.max(1, Math.round(calls / 30));

  return (
    <div>
      <div data-in="" className="surface grid gap-10 p-6 sm:p-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16 lg:p-14">
        <div className="flex flex-col">
          <label htmlFor="apeluri" className="!text-balance text-[clamp(1.6rem,3vw,2.5rem)] font-[560] leading-[1.08] tracking-[-0.042em]">
            Câte apeluri primești pe lună?
          </label>
          <p className="mt-6">
            <span className="block text-[clamp(4.5rem,9vw,7.5rem)] font-[560] leading-[0.9] tracking-[-0.065em] tabular-nums">
              {calls === MAX ? "1.000+" : calls}
            </span>
            <span className="t-muted mt-3 block text-lg">cam {perDay} pe zi</span>
          </p>
          <input
            id="apeluri"
            type="range"
            min={10}
            max={MAX}
            step={10}
            value={calls}
            onChange={(e) => setCalls(Number(e.target.value))}
            // Dacă degetul derula de fapt pagina, valoarea revine la cea dinainte.
            onPointerDown={() => (before.current = calls)}
            onPointerCancel={() => setCalls(before.current)}
            aria-valuetext={`${calls} de apeluri pe lună`}
            style={{
              background: `linear-gradient(90deg, var(--color-elevio-primary) ${at(calls)}, #cfe1f5 ${at(calls)}) center / 100% 8px no-repeat`,
            }}
            className="mt-6 block h-12 w-full cursor-pointer touch-pan-y appearance-none rounded-full [&::-moz-range-thumb]:h-9 [&::-moz-range-thumb]:w-9 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-[0_2px_10px_rgb(11_20_36/0.28)] [&::-webkit-slider-thumb]:h-9 [&::-webkit-slider-thumb]:w-9 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_2px_10px_rgb(11_20_36/0.28)]"
          />
          <p className="t-muted mt-5 text-[0.975rem] lg:mt-auto lg:pt-8">
            Nu știi exact? Alege aproximativ. După prima lună de funcționare, ajustăm pachetul după apelurile reale.
          </p>
        </div>

        <div aria-live="polite" className="blue on-dark flex min-h-[23rem] flex-col rounded-[1.5rem] p-7 sm:p-9">
          <p className="text-white/90">{tier ? "Îți recomandăm" : "La volumul tău"}</p>
          {/* Cheia repornește animația de fiecare dată când se schimbă pachetul. */}
          <div key={tier?.id ?? "personalizat"} className="swap mt-3">
            <p
              className={`font-semibold leading-none ${
                tier ? "text-[clamp(3.25rem,6vw,4.75rem)] tracking-[-0.055em]" : "text-[2.25rem] tracking-[-0.045em]"
              }`}
            >
              {tier ? <Price value={tier.price} /> : "Pachet personalizat"}
            </p>
            {tier ? (
              <>
                <p className="mt-2 text-white/90">pe lună + TVA</p>
                <p className="mt-6 text-lg leading-snug">
                  {tier.included} de apeluri incluse. Până la {tier.freeUpTo} nu plătești nimic în plus.
                </p>
              </>
            ) : (
              <p className="mt-6 text-lg leading-snug">Peste {LAST.freeUpTo} de apeluri pe lună, stabilim prețul împreună.</p>
            )}
          </div>
          <div className="mt-auto pt-8">
            <Link href="/demo" className="btn btn-light w-full">
              Cere un demo gratuit
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {PRICING_TIERS.map((t, i) => {
          const on = i === pick;
          return (
            <article
              key={t.id}
              id={`plan-${t.id}`}
              data-r=""
              style={{ "--d": `${i * 0.08}s` } as CSSProperties}
              className={`scroll-mt-24 rounded-[1.5rem] p-5 !transition-[opacity,transform,background-color,box-shadow] sm:p-7 ${
                on ? "bg-white shadow-[inset_0_0_0_2px_#0066e6,0_26px_50px_-26px_rgb(0_80_200/0.6)]" : "bg-[var(--site-surface)]"
              }`}
            >
              <h3 className="font-semibold">{t.name}</h3>
              <p className="mt-4 text-[clamp(2.25rem,4.4vw,3.5rem)] font-[560] leading-none tracking-[-0.052em]"><Price value={t.price} /></p>
              <p className={`mt-2 text-[0.95rem] t-muted`}>pe lună + TVA</p>
              <div className={`mt-5 border-t pt-4 text-[0.95rem] border-elevio-border`}>
                <p className="font-semibold">{t.calls}</p>
                <p className="t-muted">{t.perDay}</p>
                {t.badge && <p className={"mt-3 font-semibold text-elevio-primary"}>{t.badge}</p>}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
