import FAQ from "./FAQ";
import JsonLd from "./JsonLd";
import { FAQ_ITEMS } from "@/lib/faq";
import { faqPageJsonLd } from "@/lib/seo/schema";

export default function FAQSection() {
  return (
    <section className="section-y">
      {/* Schema FAQPage din același array pe care îl afișează <FAQ />. */}
      <JsonLd data={faqPageJsonLd(FAQ_ITEMS)} />
      <div className="container-elevio grid gap-10 lg:grid-cols-[1fr_1.9fr] lg:gap-16">
        <h2 className="t-section lg:sticky lg:top-28 lg:self-start">Întrebări frecvente</h2>
        <FAQ />
      </div>
    </section>
  );
}
