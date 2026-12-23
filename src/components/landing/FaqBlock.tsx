import { tie } from "@/lib/tie";
import JsonLd from "./JsonLd";
import RichText from "./RichText";
import { faqPageSchema } from "./schema";
import type { FaqItem } from "./types";

/**
 * FAQ vizibil + FAQPage JSON-LD, construite din ACELAȘI array.
 * Server component: răspunsurile sunt în HTML-ul randat (<details>), fără JS.
 */
export default function FaqBlock({
  items,
  title = "Întrebări frecvente",
  id = "intrebari-frecvente",
}: {
  items: FaqItem[];
  title?: string;
  id?: string;
}) {
  return (
    <section id={id} className="scroll-mt-20 py-16 sm:py-24">
      <JsonLd data={faqPageSchema(items)} />
      <div className="container-elevio grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.9fr]">
        <h2 className="t-section">{title}</h2>
        <div className="border-b border-elevio-dark/12">
          {items.map((item, i) => (
            <details key={item.q} className="group border-t border-elevio-dark/12" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-left sm:py-6 [&::-webkit-details-marker]:hidden">
                <h3 className="text-balance text-lg font-semibold leading-snug tracking-[-0.018em] sm:text-xl">{tie(item.q)}</h3>
                <svg
                  viewBox="0 0 24 24"
                  className="mt-0.5 h-6 w-6 shrink-0 text-elevio-primary transition-transform duration-200 group-open:rotate-180"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 9.5l6 6 6-6" />
                </svg>
              </summary>
              <p className="t-muted max-w-[62ch] pb-7">
                <RichText text={item.a} />
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
