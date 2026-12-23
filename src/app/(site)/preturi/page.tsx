import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo/metadata";
import PageIntro from "@/components/PageIntro";
import PricingCards from "@/components/PricingCards";
import PriceAnchor from "@/components/PriceAnchor";
import FAQSection from "@/components/FAQSection";
import Roll from "@/components/Roll";
import JsonLd from "@/components/JsonLd";
import RelatedLinks from "@/components/landing/RelatedLinks";
import { IMPLEMENTATION_FEE, INCLUDED_FEATURES, PRICING_TIERS } from "@/lib/pricing";
import { breadcrumbJsonLd, receptionistServiceJsonLd } from "@/lib/seo/schema";

export const metadata: Metadata = pageMetadata({
  title: "Prețuri recepționer AI și agent vocal AI",
  description:
    "Prețuri Elevio AI: pachete de la 150 €/lună + TVA, după câte apeluri primești. Recepționer vocal AI în română și engleză, 24/7. Prima lună rambursabilă.",
  path: "/preturi",
});

export default function PreturiPage() {
  return (
    <>
      <JsonLd
        data={[
          // Ofertele vin din aceleași planuri pe care le afișează PricingCards.
          receptionistServiceJsonLd(PRICING_TIERS),
          breadcrumbJsonLd([{ name: "Prețuri", path: "/preturi" }]),
        ]}
      />
      <PageIntro
        title={"Prețuri recepționer\u00a0AI: de\u00a0la\u00a0150€ pe\u00a0lună\u00a0+\u00a0TVA"}
        text="Alege câte apeluri primești și vezi ce pachet ți se potrivește. Agentul complet e inclus în fiecare."
      />

      <section>
        <h2 className="sr-only">Pachetele lunare Elevio</h2>
        <div className="container-elevio">
          <PricingCards />
          <p className="t-muted mx-auto mt-8 max-w-2xl text-balance text-center text-[0.9375rem]">
            Toate prețurile sunt fără TVA. Vrei o estimare mai bună? Vezi{" "}
            <Link className="t-link" href="/ghid/apeluri-pierdute-firma">
              cum îți numeri apelurile
            </Link>
            .
          </p>
        </div>
      </section>

      <section id="ce-include" className="section-y scroll-mt-16">
        <div className="container-elevio grid gap-x-20 gap-y-10 lg:grid-cols-[1fr_1.5fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="t-section">Totul e inclus, la orice preț.</h2>
            <p className="t-lead mt-5">Pachetele diferă doar prin numărul de apeluri.</p>
          </div>
          <dl className="border-b border-elevio-border">
            {INCLUDED_FEATURES.map((f) => (
              <div key={f.title} className="grid gap-x-8 gap-y-1 border-t border-elevio-border py-6 sm:grid-cols-2">
                <dt className="text-xl font-semibold tracking-[-0.02em]">{f.title}</dt>
                <dd className="t-muted">{f.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="depasiri" className="section-y scroll-mt-16 !pt-0">
        <div className="container-elevio">
          <h2 className="t-section">Depășirile mici nu se plătesc.</h2>
          <p className="t-lead mt-5 max-w-2xl">
            Câteva apeluri în plus nu te costă nimic. Dacă depășești constant pragul, discutăm împreună trecerea la
            pachetul potrivit.
          </p>
          <ul className="mt-12 space-y-8">
            {PRICING_TIERS.map((t) => (
              <li key={t.id} className="grid gap-x-10 gap-y-3 md:grid-cols-[7rem_1fr_9rem] md:items-center">
                <p className="text-2xl font-semibold tracking-[-0.03em]">{t.price}</p>
                <div>
                  <div aria-hidden="true" className="flex h-4" style={{ width: `${Math.max(14, (t.freeUpTo / 900) * 100)}%` }}>
                    <span className="rounded-l-full bg-elevio-primary" style={{ width: `${(t.included / t.freeUpTo) * 100}%` }} />
                    <span className="flex-1 rounded-r-full bg-[#9fd0fb]" />
                  </div>
                  <p className="mt-2">
                    {t.included} incluse, <strong className="font-semibold">fără cost până la {t.freeUpTo}</strong>
                  </p>
                </div>
                <p className="t-muted md:text-right">
                  <span className="md:hidden">Peste prag: </span>
                  {t.over}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="ce-platesti" className="scroll-mt-16">
        <div className="px-3 sm:px-5">
        <div data-r="" className="blue on-dark mx-auto max-w-[92rem] rounded-[2rem] py-[clamp(4rem,9vw,8rem)] sm:rounded-[2.75rem]">
          <div className="container-elevio grid gap-x-20 gap-y-14 lg:grid-cols-2">
            <div>
              <h2 className="t-section">Dacă nu te ajută, îți dăm banii înapoi.</h2>
              <p className="mt-5 max-w-md text-lg text-white/90">
                Prima lună de funcționare e rambursabilă integral. O plătești la finalul lunii, după ce ai văzut
                rezultatele.
              </p>
            </div>
            <div className="lg:pt-2">
              <p className="text-[clamp(3.5rem,7vw,5.5rem)] font-[560] leading-none tracking-[-0.055em]">
                <Roll value={IMPLEMENTATION_FEE} />
              </p>
              <p className="mt-4 text-balance text-xl font-semibold">Taxă de implementare, o singură dată</p>
              <p className="mt-3 max-w-md text-white/90">
                Acoperă configurarea agentului, conectarea la calendar și redirecționarea apelurilor. Agentul e activ
                în cel mult 7 zile, pe numărul tău existent. Taxa nu se returnează.
              </p>
            </div>
          </div>
        </div>
        </div>
      </section>

      <PriceAnchor />

      <FAQSection />

      <RelatedLinks
        links={[
          {
            href: "/ghid/cat-costa-receptioner-ai-2027",
            title: "Cât costă un recepționer AI în 2027",
            text: "Recepționer AI față de un angajat la recepție, cu un exemplu de calcul.",
          },
          {
            href: "/ghid/cei-mai-buni-agenti-vocali-ai-romania-2027",
            title: "Agenți vocali AI din România: prețuri publice",
            text: "Comparație între furnizori, cu sursă și dată pentru fiecare preț.",
          },
          {
            href: "/ghid/centrala-telefonica-virtuala-vs-receptioner-ai",
            title: "Centrală telefonică virtuală sau recepționer AI",
            text: "Ce face fiecare și când merită să le folosești împreună.",
          },
        ]}
      />
    </>
  );
}
