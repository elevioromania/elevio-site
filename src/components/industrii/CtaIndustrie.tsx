import Link from "next/link";
import type { TipDemo } from "@/lib/industrii";
import SkyBand from "@/components/landing/SkyBand";

export default function CtaIndustrie({
  titlu,
  text,
  tipDemo,
}: {
  titlu: string;
  text: string;
  tipDemo?: TipDemo;
}) {
  const demoHref = tipDemo ? `/demo?tip=${tipDemo}` : "/demo";
  return (
    <SkyBand title={titlu}>
      <p className="t-lead mx-auto mt-5 max-w-xl !text-white/90">{text}</p>
      <div className="mt-9 flex flex-col items-center justify-center gap-x-6 gap-y-4 sm:flex-row">
        <Link href={demoHref} className="btn btn-light">
          Cere un demo gratuit
        </Link>
        <Link href="/preturi" className="px-2 py-2.5 font-semibold text-white underline-offset-4 hover:underline">
          Vezi prețurile
        </Link>
      </div>
      <p className="mx-auto mt-10 max-w-md text-[0.95rem] text-white/90 sm:max-w-none">
        De la 150€/lună + TVA · Configurare în câteva zile · Fără contract pe
        termen lung
      </p>
      <p className="mt-3 text-[0.95rem] text-white/90">
        Vrei să afli întâi cum funcționează?{" "}
        <Link
          href="/agent-vocal-ai"
          className="font-semibold text-white underline decoration-white/50 underline-offset-4 hover:decoration-white"
        >
          Ce este un agent vocal AI
        </Link>
      </p>
    </SkyBand>
  );
}
