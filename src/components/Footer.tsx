import Link from "next/link";
import Logo from "./Logo";
import LegalFooterLinks from "./LegalFooterLinks";

const COLUMNS: { title: string; links: [string, string][] }[] = [
  {
    title: "Produs",
    links: [
      ["/", "Acasă"],
      ["/preturi", "Prețuri"],
      ["/demo", "Demo gratuit"],
    ],
  },
  {
    title: "Soluții",
    links: [
      ["/agent-vocal-ai", "Agent vocal AI"],
      ["/receptioner-virtual", "Recepționer virtual"],
      ["/robot-telefonic-ai", "Robot telefonic AI"],
      ["/industrii", "Pe industrii"],
      ["/ghid", "Ghiduri"],
    ],
  },
  {
    title: "Companie",
    links: [
      ["/despre", "Despre Elevio"],
      ["/contact", "Contact"],
    ],
  },
];

const COMPANY = [
  "MOREGA DAVID-IOAN PFA",
  "CUI 55912349",
  "Nr. ORC F2026052379006",
  "Șos. Iancului nr. 9, Sector 2, București",
];

export default function Footer() {
  return (
    <footer className="glow glow-bottom overflow-hidden text-[0.975rem]">
      <div className="container-elevio">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 py-12 md:grid-cols-[1.8fr_1fr_1fr_1fr] md:gap-y-10 md:py-20">
          <div className="col-span-2 md:col-span-1">
            <Logo />
            <p className="t-muted mt-2 max-w-xs">Recepționerul vocal AI care răspunde clienților tăi în română, 24/7.</p>
            <a href="mailto:elevioromania@gmail.com" className="t-link mt-1 inline-block py-2.5">
              elevioromania@gmail.com
            </a>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title} className={col.title === "Soluții" ? "row-span-2 md:row-span-1" : ""}>
              <h3 className="font-semibold">{col.title}</h3>
              <ul className="mt-1.5 md:mt-3">
                {col.links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="t-muted block py-2.5 md:inline-block md:py-1.5 transition-colors hover:text-elevio-primary">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-elevio-dark/10 pb-[max(2rem,env(safe-area-inset-bottom))] pt-5 md:pt-8">
          <LegalFooterLinks tone="light" />
          <div className="t-muted mt-6 flex flex-col gap-2 text-center text-[0.9rem] md:flex-row md:justify-between md:text-left">
            <p>© {new Date().getFullYear()} Elevio AI. Toate drepturile rezervate. Făcut cu grijă, în România.</p>
            <p>
              Citești ghidurile noastre?{" "}
              <a
                href="https://google.com/preferences/source?q=elevio-agency.ro"
                target="_blank"
                rel="noopener"
                className="underline underline-offset-4 hover:text-elevio-primary"
              >
                Adaugă Elevio AI ca sursă preferată pe Google
              </a>
            </p>
          </div>
          {/* Datele firmei, cerute de Legea 365/2002. Discret, dar pe fiecare pagină. */}
          <p className="t-muted mt-5 flex flex-wrap justify-center gap-x-4 text-[0.8rem] leading-relaxed md:justify-start md:gap-x-0">
            {COMPANY.map((d, i) => (
              <span key={d} className="whitespace-nowrap">
                {i > 0 && <span className="max-md:hidden">&nbsp;·&nbsp;</span>}
                {d}
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
