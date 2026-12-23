import Image from "next/image";
import Link from "next/link";

const LEGAL_LINKS = [
  { href: "/confidentialitate", label: "Confidențialitate" },
  { href: "/cookies", label: "Cookie-uri" },
  { href: "/termeni", label: "Termeni și condiții" },
];

function AnpcSalBadge() {
  return (
    <a
      href="https://anpc.ro/ce-este-sal/"
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="inline-block shrink-0 transition-opacity hover:opacity-85"
    >
      {/* Pictograma SAL cerută de ANPC, la mărimea ei: 250 x 62. */}
      <Image
        src="/images/anpc-sal.webp"
        alt="ANPC: Soluționarea alternativă a litigiilor"
        width={250}
        height={62}
        unoptimized
      />
    </a>
  );
}

export default function LegalFooterLinks({
  hoverClass = "hover:text-elevio-accent",
  tone = "dark",
}: {
  hoverClass?: string;
  /** "light" pe footerul deschis al site-ului; /marketing rămâne pe fundal închis. */
  tone?: "dark" | "light";
}) {
  return (
    <div className="flex flex-col items-center gap-4 md:flex-row md:justify-between">
      <nav 
        className={`flex flex-wrap justify-center gap-x-5 gap-y-2 ${
          tone === "light" ? "!gap-y-0 text-[0.9rem] text-elevio-dark/70" : "text-xs text-white/50"
        }`}
      >
        {LEGAL_LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={tone === "light" ? "py-3 hover:text-elevio-primary md:py-1" : hoverClass}>
            {l.label}
          </Link>
        ))}
      </nav>
      <AnpcSalBadge />
    </div>
  );
}
