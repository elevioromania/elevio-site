import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import LeadForm from "@/components/LeadForm";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo/schema";

export const metadata: Metadata = pageMetadata({
  title: "Demo gratuit: recepționer vocal AI în română",
  description:
    "Cere un demo gratuit Elevio AI și primești pe email o mostră audio: auzi cum ar răspunde recepționerul vocal AI clienților afacerii tale. Fără obligații.",
  path: "/demo",
});

const VALID_TYPES = new Set([
  "restaurant",
  "magazin",
  "service_auto",
  "medical",
  "beauty",
  "altul",
]);

const PASI = [
  {
    titlu: "Primești mostra pe email",
    text: "Salvăm datele tale și îți trimitem imediat pe email o mostră audio Elevio.",
  },
  {
    titlu: "O asculți în ritmul tău",
    text: "E un apel real, preluat de unul dintre agenții noștri AI pentru clinici. Îl asculți direct din inbox.",
  },
  {
    titlu: "Te sună un coleg",
    text: "Un coleg din echipa Elevio te sună ca să stabiliți cum configurăm agentul pe afacerea ta. Așa am făcut și pentru ViralTwice, care a economisit deja peste 2.000€ cu Elevio.",
  },
];

export default async function DemoPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const tipRaw = Array.isArray(params.tip) ? params.tip[0] : params.tip;
  const defaultBusinessType = tipRaw && VALID_TYPES.has(tipRaw) ? tipRaw : "";

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Demo gratuit", path: "/demo" }])} />
      <section className="glow glow-top -mt-[var(--nav)] pt-[var(--nav)]">
        <div className="container-elevio grid gap-10 pb-20 pt-12 sm:pt-16 lg:grid-cols-[1fr_minmax(0,33rem)] lg:gap-16 lg:pb-28 lg:pt-20">
          <div className="lg:pt-6">
            <h1 className="t-display">
              <span className="whitespace-nowrap">Ascultă-l</span> tu însuți.{" "}
              <span className="block">Apoi decide.</span>
            </h1>
            <p className="t-lead mt-5 max-w-md !text-elevio-dark/80">
              Completează formularul și primești pe email un apel real, ca să auzi cum vorbește Elevio cu un
              client. Fără obligații.
            </p>
          </div>

          {/* data-in: formularul se vede din prima, fără să aștepte animația. */}
          <div data-in="" className="panel p-6 sm:p-9">
            <LeadForm defaultBusinessType={defaultBusinessType} />
          </div>
        </div>
      </section>

      <section className="section-y">
        <div className="container-elevio">
          <h2 className="t-section max-w-3xl">Ce se întâmplă după ce trimiți formularul?</h2>
          <ol className="mt-12 lg:mt-16">
            {PASI.map((pas, i) => (
              <li
                key={pas.titlu}
                className="grid gap-x-8 gap-y-2 border-t border-elevio-border py-8 md:grid-cols-[4rem_1fr_1.35fr] md:py-10"
              >
                <span aria-hidden="true" className="t-card text-elevio-primary">
                  {i + 1}
                </span>
                <h3 className="t-card">{pas.titlu}</h3>
                <p className="t-lead">{pas.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
