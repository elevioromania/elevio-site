import Link from "next/link";
import SkyBand from "./SkyBand";

/** CTA final spre /demo, pe albastru. */
export default function DemoCta({
  title = "Ascultă-l tu însuți. Apoi decide.",
  text = "Cere un demo gratuit și primești pe email un apel real, ca să auzi cum vorbește Elevio AI cu un client. Fără obligații.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <SkyBand title={title}>
      <p className="t-lead mx-auto mt-5 max-w-xl !text-white/90">{text}</p>
      <div className="mt-9 flex flex-col items-center justify-center gap-x-6 gap-y-4 sm:flex-row">
        <Link href="/demo" className="btn btn-light">
          Programează un demo gratuit
        </Link>
        <Link href="/preturi" className="px-2 py-2.5 font-semibold text-white underline-offset-4 hover:underline">
          Vezi prețurile →
        </Link>
      </div>
    </SkyBand>
  );
}
