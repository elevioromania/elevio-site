import type { Metadata } from "next";
import Link from "next/link";
import { INDUSTRII, industriiPeCategorii } from "@/lib/industrii";
import Breadcrumbs from "@/components/industrii/Breadcrumbs";
import CtaIndustrie from "@/components/industrii/CtaIndustrie";
import RowLinks from "@/components/landing/RowLinks";
import JsonLd, { SITE_URL, breadcrumbLd } from "@/components/industrii/JsonLd";
import { pageMetadata } from "@/lib/seo/metadata";
import { tie } from "@/lib/tie";

const TITLU = "Agent vocal AI pe industrii: magazine, meserii, clinici";
const DESCRIERE =
  "Elevio AI, recepționer vocal AI în română, 24/7, configurat pe domeniul tău: magazine online, meserii, clinici, saloane, service-uri auto și altele.";

export const metadata: Metadata = pageMetadata({
  title: TITLU,
  description: DESCRIERE,
  path: "/industrii",
  absoluteTitle: true,
});

const LA_FEL_PESTE_TOT = [
  "Răspunde 24/7, în română, cu o voce naturală, pe numărul pe care îl ai deja.",
  "Preia programări, comenzi și cereri cu nume, dată, oră și cerințe speciale și ți le transmite structurat.",
  "Verifică disponibilitatea în timp real și programează în calendar (Cal.com, Calendly).",
  "Confirmă clientului, la telefon, ce s-a stabilit.",
  "Îți lasă transcriptul și rezumatul fiecărui apel.",
  "Nu improvizează: când nu e sigur sau e o urgență, revine la tine pe loc, cu datele clientului.",
];

export default function IndustriiPage() {
  const grupuri = industriiPeCategorii();

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { nume: "Acasă", cale: "/" },
            { nume: "Industrii", cale: "/industrii" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Elevio AI pe industrii",
            itemListElement: INDUSTRII.map((ind, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: ind.nume,
              url: `${SITE_URL}/industrii/${ind.slug}`,
            })),
          },
        ]}
      />

      <section className="glow glow-top -mt-[var(--nav)] pt-[var(--nav)]">
        <div className="container-elevio pb-16 pt-8 sm:pb-24 sm:pt-12 sm:[&_nav_ol]:justify-center">
          <Breadcrumbs
            items={[{ nume: "Acasă", cale: "/" }, { nume: "Industrii" }]}
          />
          <div className="mt-10 sm:text-center">
            <span className="font-semibold text-elevio-primary">
              Elevio AI · Recepționer vocal AI
            </span>
            <h1 className="mx-auto mt-3 max-w-3xl text-balance text-[clamp(2.35rem,5.2vw,4.25rem)] font-[560] leading-[1.04] tracking-[-0.042em]">
              {tie("Agent vocal AI pe industrii")}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl t-lead">
              Elevio AI răspunde la telefon în locul tău, 24/7, în română, pe
              numărul pe care îl ai deja. Ce întreabă, ce programează și când
              îți trimite mesaj pe loc depinde de domeniu: o țeavă spartă la 23:00
              nu se tratează ca o programare la tuns.
            </p>
            <p className="mx-auto mt-3 max-w-2xl t-muted">
              Alege-ți domeniul și vezi ce întreabă clienții, cum sună un apel
              și ce face Elevio AI cu el.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-20 sm:pb-28">
        <div className="container-elevio space-y-20 sm:space-y-28">
          {grupuri.map(({ categorie, industrii }) => (
            <div key={categorie.nume}>
              <div className="mb-8 max-w-3xl">
                <h2 className="t-section">
                  {categorie.nume}
                </h2>
                <p className="t-lead mt-3">
                  {categorie.descriere}
                </p>
              </div>
              <RowLinks
                as="h3"
                links={industrii.map((ind) => ({
                  href: `/industrii/${ind.slug}`,
                  title: ind.nume,
                  text: ind.scurt,
                  cta: "Vezi cum funcționează →",
                }))}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="pb-8 sm:pb-12">
        <div className="container-elevio grid gap-x-16 gap-y-16 lg:grid-cols-[1.35fr_1fr]">
          <div>
            <h2 className="t-section">
              Ce e la fel în toate domeniile
            </h2>
            <ul className="mt-8 border-b border-elevio-dark/12">
              {LA_FEL_PESTE_TOT.map((text) => (
                <li
                  key={text}
                  className="border-t border-elevio-dark/12 py-4"
                >
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="t-section">
              Nu-ți găsești domeniul?
            </h2>
            <p className="t-lead mt-5">
              Lista e deschisă. Dacă afacerea ta primește apeluri de la
              clienți, Elevio AI se configurează pe serviciile, programul și
              regulile tale în câteva zile, fără contract pe termen lung.
              Planurile pornesc de la 150€ pe lună + TVA.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link
                href="/demo"
                className="btn btn-primary"
              >
                Cere un demo gratuit →
              </Link>
              <Link
                href="/preturi"
                className="t-link py-2.5"
              >
                Vezi prețurile →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CtaIndustrie
        titlu="Ascultă cum ar răspunde Elevio AI pentru afacerea ta"
        text="Cere un demo gratuit și primești pe email o mostră audio. Fără obligații."
      />
    </>
  );
}
