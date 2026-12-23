import type { ReactNode } from "react";
import { tie } from "@/lib/tie";
import VoiceWave from "../VoiceWave";

/** Banda de final: aceeași voce din deschidere, pe albastru. */
export default function SkyBand({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div
        data-r=""
        className="blue on-dark relative isolate mx-auto max-w-[92rem] overflow-hidden rounded-[2rem] py-[clamp(6.5rem,14vw,11rem)] text-center sm:rounded-[2.75rem]"
      >
        <VoiceWave className="absolute inset-x-0 bottom-[-12%] -z-10 h-[70%] w-full opacity-45" />
        <div className="container-elevio">
          <h2 className="t-section mx-auto max-w-4xl">{tie(title)}</h2>
          {children}
        </div>
      </div>
    </section>
  );
}
