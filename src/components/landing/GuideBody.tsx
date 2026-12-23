import CompareTable from "./CompareTable";
import RichText from "./RichText";
import type { Bloc, SectiuneGhid } from "./types";

const NOTA_STIL: Record<"info" | "exemplu" | "atentie", { box: string; label: string }> = {
  info: { box: "bg-elevio-secondary", label: "De reținut" },
  exemplu: { box: "bg-(--site-surface)", label: "Exemplu ilustrativ" },
  atentie: { box: "bg-[#d9ebfd]", label: "Atenție" },
};

const PROZA = "text-lg leading-[1.62] text-elevio-dark/85";

function BlocView({ bloc }: { bloc: Bloc }) {
  switch (bloc.tip) {
    case "p":
      return (
        <p className={PROZA}>
          <RichText text={bloc.text} />
        </p>
      );
    case "h3":
      return <h3 className="pt-5 text-[1.35rem] font-semibold leading-tight tracking-[-0.022em]">{bloc.text}</h3>;
    case "lista": {
      const Tag = bloc.numerotata ? "ol" : "ul";
      return (
        <Tag
          className={`space-y-2.5 pl-6 ${PROZA} marker:text-elevio-primary ${
            bloc.numerotata ? "list-decimal" : "list-disc"
          }`}
        >
          {bloc.items.map((item) => (
            <li key={item}>
              <RichText text={item} />
            </li>
          ))}
        </Tag>
      );
    }
    case "tabel":
      return (
        <figure className="space-y-3 py-3 lg:-mx-20">
          <CompareTable head={bloc.cap} rows={bloc.randuri} caption={bloc.legenda} />
          {bloc.nota && (
            <figcaption className="t-muted text-[0.95rem] lg:px-20">
              <RichText text={bloc.nota} />
            </figcaption>
          )}
        </figure>
      );
    case "nota": {
      const stil = NOTA_STIL[bloc.ton];
      return (
        <aside className={`rounded-[1.5rem] p-6 sm:p-7 ${stil.box}`}>
          <p className="font-semibold">
            {bloc.titlu ?? stil.label}
          </p>
          <p className="mt-1.5 text-elevio-dark/85">
            <RichText text={bloc.text} />
          </p>
        </aside>
      );
    }
  }
}

/** Conținutul unui ghid: cuprins + secțiuni cu H2. */
export default function GuideBody({ sectiuni }: { sectiuni: SectiuneGhid[] }) {
  return (
    <div className="container-elevio pb-10 pt-2">
      <div className="mx-auto max-w-[68ch]">
        <nav
          aria-label="Cuprins"
          className="surface p-6 sm:p-8"
        >
          <p className="font-semibold">Cuprins</p>
          <ol className="mt-2 list-decimal pl-6 text-base leading-snug marker:text-(--site-muted)">
            {sectiuni.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="block py-[0.72rem] hover:text-elevio-primary hover:underline sm:py-1">
                  {s.titlu}
                </a>
              </li>
            ))}
            <li>
              <a href="#intrebari-frecvente" className="block py-[0.72rem] hover:text-elevio-primary hover:underline sm:py-1">
                Întrebări frecvente
              </a>
            </li>
          </ol>
        </nav>

        {sectiuni.map((s) => (
          <section key={s.id} id={s.id} className="scroll-mt-10 pt-16">
            <h2 className="text-balance text-[1.75rem] font-semibold leading-[1.12] tracking-[-0.032em] sm:text-[2.25rem]">
              {s.titlu}
            </h2>
            <div className="mt-5 space-y-5">
              {s.blocuri.map((b, i) => (
                <BlocView key={i} bloc={b} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
