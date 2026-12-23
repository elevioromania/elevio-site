import { tieTalk } from "@/lib/tie";
import type { Replica } from "@/lib/industrii";

// Transcriptul unui apel-exemplu, randat pe server.
export default function ScenariuApel({
  eticheta,
  replici,
}: {
  eticheta: string;
  replici: Replica[];
}) {
  return (
    <figure className="panel w-full p-5 sm:p-8">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="font-semibold">Transcript · {eticheta}</span>
        <span className="t-muted shrink-0 text-[0.95rem]">Exemplu</span>
      </figcaption>

      <ol className="mt-6 space-y-4">
        {replici.map((r, i) => {
          if (r.cine === "sistem") {
            return (
              <li key={i} className="t-muted mx-auto max-w-[34ch] py-1 text-center text-[0.9rem] leading-snug">
                {tieTalk(r.text)}
              </li>
            );
          }
          const eElevio = r.cine === "elevio";
          return (
            <li key={i} className={`flex ${eElevio ? "justify-end" : "justify-start"}`}>
              <div className="max-w-[86%]">
                <span className={`t-muted mb-1 block px-1 text-[0.8125rem] ${eElevio ? "text-right" : ""}`}>
                  {eElevio ? "Elevio AI" : "Client"}
                </span>
                <p
                  className={`rounded-[1.35rem] px-4 py-2.5 text-base leading-snug ${
                    eElevio
                      ? "rounded-br-md bg-elevio-primary text-white"
                      : "rounded-bl-md bg-(--site-surface) text-elevio-dark"
                  }`}
                >
                  {tieTalk(r.text)}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
