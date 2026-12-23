import Image from "next/image";
import Roll from "./Roll";
import { FillText } from "./Words";

const NUMBER = "font-[560] leading-[0.9] tracking-[-0.065em] text-[clamp(4.5rem,11vw,9rem)]";

/** Problema într-o frază, apoi dovezile: rezultatul unui client și câți antreprenori folosesc Elevio. */
export default function SocialProof() {
  return (
    <section className="glow overflow-hidden">
      <div className="container-elevio section-y">
        <FillText
          className="mx-auto max-w-4xl text-balance text-center text-[clamp(1.9rem,4.6vw,3.75rem)] font-[560] leading-[1.12] tracking-[-0.042em]"
          text="Clienții sună seara, la prânz și în weekend. Cine nu primește răspuns sună mai departe. Elevio ridică de fiecare dată."
        />

        <div className="mt-[clamp(4.5rem,10vw,8.5rem)] grid gap-14 md:grid-cols-[1.35fr_1fr] md:gap-16">
          <div className="rise">
            <h2>
              <span className="block text-lg font-semibold">Au economisit peste</span>
              <span className={`mt-2 block ${NUMBER}`}>
                <Roll value="2.000" />
                <span className="euro text-elevio-primary">€</span>
              </span>
              <span className="mt-4 block text-xl font-semibold tracking-[-0.02em]">cu un singur agent AI.</span>
            </h2>
            <p className="t-lead mt-2 max-w-md">Fără personal suplimentar la recepție și fără ore pierdute la telefon.</p>
            <div className="mt-7">
              <Image src="/images/viraltwice-logo.svg" alt="ViralTwice" width={180} height={32} />
            </div>
          </div>

          <div className="rise" style={{ "--d": "0.12s" } as React.CSSProperties}>
            <p className="text-lg font-semibold">Folosesc deja Elevio</p>
            <p className={`mt-2 ${NUMBER}`}>
              <span className="text-elevio-primary">+</span>
              <Roll value="10" />
            </p>
            <p className="mt-4 max-w-xs text-xl font-semibold leading-snug tracking-[-0.02em]">
              antreprenori români, care nu mai pierd clienți din cauza unui telefon nepreluat.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
