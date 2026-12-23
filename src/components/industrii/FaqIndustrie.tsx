import { tie, tieTalk } from "@/lib/tie";

// FAQ vizibil integral (întrebare + răspuns în HTML).
// Aceleași întrebări alimentează schema FAQPage de pe pagină.
export default function FaqIndustrie({
  items,
}: {
  items: { q: string; a: string }[];
}) {
  return (
    <div className="border-b border-elevio-dark/12">
      {items.map((item) => (
        <div key={item.q} className="border-t border-elevio-dark/12 py-6">
          <h3 className="text-balance text-lg font-semibold leading-snug tracking-[-0.018em] sm:text-xl">{tie(item.q)}</h3>
          <p className="t-muted mt-2 max-w-[62ch]">{tieTalk(item.a)}</p>
        </div>
      ))}
    </div>
  );
}
