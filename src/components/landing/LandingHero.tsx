import Link from "next/link";
import type { ReactNode } from "react";
import Breadcrumbs from "./Breadcrumbs";
import type { Crumb } from "./types";
import { Words } from "../Words";

/**
 * Hero-ul paginilor noi: breadcrumbs, singurul H1 al paginii și răspunsul
 * în primele două propoziții (lead). Stilul urmează PageIntro.
 */
export default function LandingHero({
  crumbs,
  eyebrow,
  title,
  lead,
  meta,
  secondary,
  aside,
}: {
  crumbs: Crumb[];
  eyebrow: string;
  title: string;
  lead: ReactNode;
  /** Linie mică sub lead, de ex. „Actualizat: 9 noiembrie 2026”. */
  meta?: ReactNode;
  secondary?: { href: string; label: string };
  aside?: ReactNode;
}) {
  return (
    <section className="glow glow-top -mt-[var(--nav)] pt-[var(--nav)]">
      <div
        className={`container-elevio pb-14 pt-8 sm:pb-20 sm:pt-12 ${
          aside ? "grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-center" : ""
        }`}
      >
        <div className={aside ? "" : "mx-auto max-w-[56rem] sm:text-center"}>
          <div className={aside ? "" : "sm:[&_ol]:justify-center"}>
            <Breadcrumbs crumbs={crumbs} />
          </div>
          <p className="mt-10 font-semibold text-elevio-primary">{eyebrow}</p>
          <h1 className="mt-2 text-balance text-[clamp(2.35rem,5.2vw,4.25rem)] font-[560] leading-[1.04] tracking-[-0.042em]">
            <Words text={title} />
          </h1>
          <div className={`t-lead mt-6 space-y-3 ${aside ? "max-w-xl" : "mx-auto max-w-2xl"}`}>
            {lead}
          </div>
          {meta && <p className="t-muted mt-4 text-[0.95rem]">{meta}</p>}
          <div
            className={`mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 ${aside ? "" : "sm:justify-center"}`}
          >
            <Link href="/demo" className="btn btn-primary">
              Programează un demo gratuit
            </Link>
            {secondary && (
              <Link href={secondary.href} className="t-link py-2.5">
                {secondary.label} →
              </Link>
            )}
          </div>
        </div>
        {aside && <div className="flex justify-center lg:justify-end">{aside}</div>}
      </div>
    </section>
  );
}
