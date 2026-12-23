import Link from "next/link";

export type RowLink = { href: string; title: string; text: string; cta?: string; meta?: string };

/** Linkuri interne ca rânduri mari: titlul în stânga, descrierea în dreapta. */
export default function RowLinks({ links, as: Title = "span" }: { links: RowLink[]; as?: "h3" | "span" }) {
  return (
    <ul className="border-b border-elevio-dark/12">
      {links.map((l) => (
        <li key={l.href} className="border-t border-elevio-dark/12">
          <Link
            href={l.href}
            className="group grid gap-x-10 gap-y-2 py-6 md:grid-cols-[1fr_1.15fr] md:py-7"
          >
            <span className="block">
              <Title className="t-card block transition-colors group-hover:text-elevio-primary">{l.title}</Title>
              {l.meta && <span className="t-muted mt-1.5 block text-[0.95rem]">{l.meta}</span>}
            </span>
            <span className="block">
              <span className="t-muted block">{l.text}</span>
              {l.cta && <span className="t-link mt-2 inline-block">{l.cta}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
