import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { INDUSTRII, getIndustrie, type Categorie } from "@/lib/industrii";
import { getGhid } from "@/lib/ghiduri";
import Breadcrumbs from "@/components/industrii/Breadcrumbs";
import CtaIndustrie from "@/components/industrii/CtaIndustrie";
import FaqIndustrie from "@/components/industrii/FaqIndustrie";
import ScenariuApel from "@/components/industrii/ScenariuApel";
import RowLinks from "@/components/landing/RowLinks";
import JsonLd, { SITE_URL, breadcrumbLd } from "@/components/industrii/JsonLd";
import { pageMetadata } from "@/lib/seo/metadata";
import { tie, tieTalk } from "@/lib/tie";

type Props = { params: Promise<{ slug: string }> };

// Doar cele 24 de pagini generate la build; orice alt slug dă 404.

// Ghidurile cele mai utile pentru fiecare categorie (linkuri interne spre /ghid).
const GHIDURI_PE_CATEGORIE: Record<Categorie, string[]> = {
  "Comerț": ["agent-vocal-ai-ecommerce", "mesaj-automat-apel-ratat", "apeluri-pierdute-firma"],
  "Meserii & casă": ["redirectionare-apeluri", "apeluri-pierdute-firma", "mesaj-automat-apel-ratat"],
  "Sănătate": ["receptioner-ai-cal-com-calendly", "ai-act-gdpr-receptioner-ai", "apeluri-pierdute-firma"],
  "Beauty & wellness": ["receptioner-ai-cal-com-calendly", "apeluri-pierdute-firma", "mesaj-automat-apel-ratat"],
  "Auto": ["receptioner-ai-cal-com-calendly", "redirectionare-apeluri", "apeluri-pierdute-firma"],
  "HoReCa & turism": ["apeluri-pierdute-firma", "centrala-telefonica-virtuala-vs-receptioner-ai", "mesaj-automat-apel-ratat"],
  "Servicii profesionale": ["secretariat-telefonic", "receptioner-ai-cal-com-calendly", "apeluri-pierdute-firma"],
};

export const dynamicParams = false;

export function generateStaticParams() {
  return INDUSTRII.map((ind) => ({ slug: ind.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const ind = getIndustrie(slug);
  if (!ind) return {};
  return pageMetadata({
    title: ind.titluSEO,
    description: ind.descriere,
    path: `/industrii/${ind.slug}`,
    absoluteTitle: true,
  });
}

const DE_BAZA = [
  "Pe numărul tău existent",
  "Voce naturală, în română și engleză",
  "Transcript + rezumat la fiecare apel",
  "Configurare în câteva zile, fără contract pe termen lung",
];

export default async function IndustriePage({ params }: Props) {
  const { slug } = await params;
  const ind = getIndustrie(slug);
  if (!ind) notFound();

  const cale = `/industrii/${ind.slug}`;
  const inrudite = ind.industriiInrudite
    .map((s) => getIndustrie(s))
    .filter((i) => i !== undefined);
  const ghiduri = GHIDURI_PE_CATEGORIE[ind.categorie]
    .map((slug) => getGhid(slug))
    .filter((g) => g !== undefined);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: ind.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    breadcrumbLd([
      { nume: "Acasă", cale: "/" },
      { nume: "Industrii", cale: "/industrii" },
      { nume: ind.nume, cale },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: ind.h1,
      serviceType: `Recepționer vocal AI pentru ${ind.pentru}`,
      description: ind.descriere,
      url: `${SITE_URL}${cale}`,
      areaServed: "RO",
      availableLanguage: ["ro", "en"],
      provider: {
        "@type": "Organization",
        name: "Elevio AI",
        alternateName: ["Elevio", "Elevio Agency"],
        url: SITE_URL,
      },
      offers: {
        "@type": "Offer",
        url: `${SITE_URL}/preturi`,
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: 150,
          priceCurrency: "EUR",
          unitText: "lună",
          valueAddedTaxIncluded: false,
        },
      },
    },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />

      {/* H1 + intro */}
      <section className="glow glow-top -mt-[var(--nav)] pt-[var(--nav)]">
        <div className="container-elevio pb-14 pt-8 sm:pb-20 sm:pt-12">
          <Breadcrumbs
            items={[
              { nume: "Acasă", cale: "/" },
              { nume: "Industrii", cale: "/industrii" },
              { nume: ind.nume },
            ]}
          />
          <div className="mt-10 max-w-4xl">
            <span className="font-semibold text-elevio-primary">
              {ind.categorie} · Elevio AI
            </span>
            <h1 className="mt-2 text-balance text-[clamp(2.35rem,5.2vw,4.25rem)] font-[560] leading-[1.04] tracking-[-0.042em]">
              {tie(ind.h1)}
            </h1>
            <p className="t-lead mt-6 max-w-2xl">
              {tieTalk(ind.intro)}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/demo?tip=${ind.tipDemo}`}
                className="btn btn-primary"
              >
                Cere un demo gratuit
              </Link>
              <Link
                href="/preturi"
                className="btn btn-quiet"
              >
                De la 150€/lună + TVA
              </Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 t-muted text-[0.95rem]">
              <li>24/7</li>
              <li>În română și engleză</li>
              <li>Pe numărul tău</li>
              <li>Mesaj imediat când clientul cere un om</li>
            </ul>
          </div>
        </div>
      </section>

      {/* De ce sună clienții */}
      <section className="py-16 sm:py-24">
        <div className="container-elevio">
          <div className="max-w-2xl">
            <span className="font-semibold text-elevio-primary">
              {ind.nume}
            </span>
            <h2 className="t-section mt-2">
              De ce sună clienții
            </h2>
          </div>
          <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            {ind.deCeSunaClientii.map((m) => (
              <div
                key={m.titlu}
                className="border-t border-elevio-dark/15 pt-5"
              >
                <h3 className="t-card">
                  {m.titlu}
                </h3>
                <p className="t-muted mt-2.5">
                  {tieTalk(m.text)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scenariul de conversație */}
      <section className="bg-(--site-surface) py-16 sm:py-24">
        <div className="container-elevio grid items-start gap-12 lg:grid-cols-2">
          <div>
            <span className="font-semibold text-elevio-primary">
              Exemplu de apel
            </span>
            <h2 className="t-section mt-2">
              Cum arată un apel preluat de Elevio&nbsp;AI
            </h2>
            <p className="t-lead mt-5">
              {ind.scenariu.context}
            </p>
            <div className="mt-8 border-t border-elevio-dark/15 pt-6">
              <h3 className="t-card">
                După apel
              </h3>
              <p className="t-muted mt-2.5">
                {tieTalk(ind.scenariu.dupaApel)}
              </p>
            </div>
            <p className="t-muted mt-6 max-w-3xl text-[0.95rem]">
              Conversația e un exemplu. Numele, adresele și prețurile sunt
              ilustrative: Elevio AI răspunde doar din informațiile și regulile
              pe care le stabilești tu la configurare.
            </p>
          </div>
          <ScenariuApel eticheta={ind.nume} replici={ind.scenariu.replici} />
        </div>
      </section>

      {/* Ce face Elevio AI */}
      <section className="py-16 sm:py-24">
        <div className="container-elevio grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          <div>
            <h2 className="t-section">
              Ce face Elevio&nbsp;AI pentru {ind.pentru}
            </h2>
            <ul className="mt-8 border-b border-elevio-dark/12">
              {ind.ceFaceElevio.map((text) => (
                <li
                  key={text}
                  className="border-t border-elevio-dark/12 py-4"
                >
                  <span>{tieTalk(text)}</span>
                </li>
              ))}
            </ul>
          </div>
          <aside className="surface p-7 sm:p-8">
            <h3 className="t-card">
              Valabil în orice domeniu
            </h3>
            <ul className="mt-4 list-disc space-y-2.5 pl-5 marker:text-elevio-primary">
              {DE_BAZA.map((t) => (
                <li key={t}>{tie(t)}</li>
              ))}
            </ul>
            <p className="t-muted mt-6">
              Câte apeluri intră în fiecare pachet vezi pe{" "}
              <Link
                href="/preturi"
                className="t-link"
              >
                pagina de prețuri
              </Link>
              .
            </p>
          </aside>
        </div>
      </section>

      {/* Exemplul de calcul */}
      <section className="pb-16 sm:pb-24">
        <div className="container-elevio">
          <div className="rounded-[1.75rem] bg-elevio-secondary p-7 sm:p-14">
            <span className="font-semibold text-elevio-primary">
              Exemplu ilustrativ
            </span>
            <h2 className="t-section mt-2">
              Cât te pot costa apelurile ratate
            </h2>
            <ul className="mt-6 max-w-3xl list-disc space-y-2 pl-5 marker:text-elevio-primary">
              {ind.exempluCalcul.ipoteze.map((t) => (
                <li key={t}>{tie(t)}</li>
              ))}
            </ul>
            <p className="mt-8 max-w-4xl text-[clamp(1.35rem,2.4vw,1.9rem)] font-semibold leading-snug tracking-[-0.025em]">
              {tie(ind.exempluCalcul.rezultat)}
            </p>
            <p className="t-muted mt-6 max-w-3xl text-[0.95rem]">
              Cifrele de mai sus sunt un exemplu, nu o medie a pieței și nici o
              promisiune. Pune în calcul numerele tale. Planurile Elevio AI
              pornesc de la 150€/lună + TVA:{" "}
              <Link
                href="/preturi"
                className="t-link"
              >
                vezi prețurile
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="pb-16 sm:pb-24">
        <div className="container-elevio grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.5fr]">
          <h2 className="t-section">
            Întrebări frecvente despre Elevio&nbsp;AI pentru {ind.pentru}
          </h2>
          <FaqIndustrie items={ind.faq} />
        </div>
      </section>

      {/* Industrii înrudite */}
      <section className="pb-16 sm:pb-24">
        <div className="container-elevio">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="t-section">
              Domenii înrudite
            </h2>
            <Link
              href="/industrii"
              className="t-link py-2.5"
            >
              Toate industriile →
            </Link>
          </div>
          <div className="mt-8">
            <RowLinks
              links={inrudite.map((r) => ({
                href: `/industrii/${r.slug}`,
                title: r.nume,
                text: r.scurt,
                cta: "Vezi pagina →",
              }))}
            />
          </div>
        </div>
      </section>

      {/* Ghiduri utile */}
      <section className="pb-16 sm:pb-24">
        <div className="container-elevio">
          <h2 className="t-section">
            Ghiduri utile
          </h2>
          <div className="mt-8">
            <RowLinks
              links={ghiduri.map((g) => ({
                href: `/ghid/${g.slug}`,
                title: g.titlu,
                text: g.descriereCard,
                cta: "Citește ghidul →",
              }))}
            />
          </div>
        </div>
      </section>

      <CtaIndustrie
        titlu={`Ascultă cum ar răspunde Elevio AI pentru ${ind.pentru}`}
        text="Cere un demo gratuit și primești pe email o mostră audio. Fără obligații."
        tipDemo={ind.tipDemo}
      />
    </>
  );
}
