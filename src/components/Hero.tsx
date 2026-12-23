import Link from "next/link";
import HeroStory from "./HeroStory";
import { Words } from "./Words";

export default function Hero() {
  return (
    <HeroStory>
      <div className="container-elevio pt-[calc(var(--nav)+clamp(0.75rem,6.5svh,4.5rem))] text-center">
        {/* H1-ul paginii e cuvântul cheie (SEO); vizual, titlul mare e fraza de sub el. */}
        <h1 className="intro-fade text-balance text-[min(0.95rem,3.9vw)] font-semibold text-elevio-primary sm:text-lg">
          Elevio AI: recepționer vocal AI în limba română
        </h1>
        <p className="mt-3 text-[clamp(2.6rem,min(6.6vw,11.5svh),5.75rem)] font-[560] leading-[1] tracking-[-0.05em] max-sm:text-[9.6vw] sm:mt-4">
          <span className="block">
            <Words text="Niciun apel ratat." delay={0.1} />
          </span>
          <span className="block">
            <Words text="Niciun client pierdut." delay={0.35} />
          </span>
        </p>
        <div className="intro-fade [animation-delay:.75s]">
          <p className="t-lead mx-auto mt-5 max-w-[35rem] !text-balance sm:mt-6">
            Răspunde clienților tăi la telefon, zi și noapte. Face programări, dă informații și te anunță când e nevoie
            de tine.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
            <Link href="/demo" className="btn btn-primary">
              Programează un demo gratuit
            </Link>
            <Link href="/preturi" className="btn btn-quiet max-sm:hidden">
              Vezi prețurile
            </Link>
            <Link href="/preturi" className="arrow-link t-link px-2 py-2.5 sm:hidden">
              Vezi prețurile
            </Link>
          </div>
        </div>
      </div>
    </HeroStory>
  );
}
