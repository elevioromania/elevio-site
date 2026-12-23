import type { CSSProperties, ReactNode } from "react";

/** Fiecare card are o scenă mică, în buclă (clasele l-* din globals.css). Scenele sunt decor: textul spune tot. */
function Tile({
  title,
  text,
  className = "",
  blue = false,
  children,
}: {
  title: string;
  text: string;
  className?: string;
  blue?: boolean;
  children: ReactNode;
}) {
  return (
    <article
      data-loop=""
      className={`rise flex flex-col overflow-hidden rounded-[1.75rem] p-6 sm:p-8 ${
        blue ? "blue on-dark" : "bg-[var(--site-surface)]"
      } ${className}`}
    >
      <div aria-hidden="true" className="flex min-h-48 flex-1 items-center justify-center pb-7 sm:min-h-64 sm:pb-8">
        {children}
      </div>
      <h3 className="t-card">{title}</h3>
      <p className={`mt-1.5 max-w-md sm:mt-2 lg:min-h-[3.2rem] ${blue ? "text-white/90" : "t-muted"}`}>{text}</p>
    </article>
  );
}

const at = (i: number) => ({ "--i": i }) as CSSProperties;

const SUMMARY = [
  ["Cine", "Andreea Pop"],
  ["Ce vrea", "Consultație, durere de măsea"],
  ["Când", "Mâine, 10:30"],
  ["Rezultat", "Programare făcută"],
];

const CHECKS = ["Programare făcută corect", "Datele clientului, complete", "Doar informații din script"];

const LINES = [
  ["Andreea", "vrea o programare"],
  ["Mihai", "întreabă de preț"],
  ["Elena", "își mută ora"],
];

function Tick({ i }: { i: number }) {
  return (
    <span style={at(i)} className="l-pop flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-elevio-primary text-white">
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="m5 12.5 4.5 4.500L19 7.5" />
      </svg>
    </span>
  );
}

/** Undele vocii: barele se mișcă fiecare în ritmul ei. */
function Bars({ heights, className }: { heights: number[]; className: string }) {
  return (
    <span className={`flex items-center ${className}`}>
      {heights.map((h, i) => (
        <i key={i} className="wave-bar w-[3px] rounded-full bg-elevio-primary" style={{ height: `${h}%`, animationDelay: `${-i * 0.23}s` }} />
      ))}
    </span>
  );
}

function Mark({ children, i }: { children: ReactNode; i: number }) {
  return (
    <span className="mark l-mark -mx-0.5 whitespace-nowrap px-1" style={at(i * 1.6)}>
      {children}
    </span>
  );
}

export default function Features() {
  return (
    <section className="section-y">
      <div className="container-elevio">
        <h2 className="t-section mx-auto max-w-[17ch] text-center">Tot ce face o recepție bună. Fără pauze.</h2>

        <div className="mt-10 grid gap-3 sm:mt-16 sm:gap-4 md:grid-cols-2 lg:grid-cols-12">
          <Tile
            className="lg:col-span-7"
            title="Știi exact ce s-a discutat"
            text="Transcript și rezumat pentru fiecare apel, fără să asculți ore de înregistrări."
          >
            <div className="panel w-full max-w-md p-5 sm:p-6">
              <p className="flex items-center justify-between">
                <strong className="font-semibold">Rezumatul apelului</strong>
                <span className="t-muted text-[0.95rem] tabular-nums">21:47</span>
              </p>
              <dl className="mt-3 divide-y divide-elevio-border">
                {SUMMARY.map(([k, v], i) => (
                  <div key={k} style={at(i)} className="l-in flex gap-4 py-2.5 text-[0.975rem]">
                    <dt className="t-muted w-20 shrink-0">{k}</dt>
                    <dd className="font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Tile>

          <Tile
            blue
            className="lg:col-span-5"
            title="Nu improvizează niciodată"
            text="Când nu știe sigur, revine la tine: afli pe loc cine a sunat și ce vrea."
          >
            <div className="w-full max-w-[19rem] space-y-3">
              <p style={at(0)} className="l-in ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-white/20 px-4 py-2.5 leading-snug">
                Lucrați și pe 24 decembrie?
              </p>
              <div style={at(3)} className="l-drop rounded-2xl bg-white p-4 text-elevio-dark shadow-[0_24px_50px_-18px_rgb(0_25_90/0.7)]">
                <p className="flex items-center justify-between text-[0.9rem]">
                  <span className="font-semibold text-elevio-primary">Mesaj de la Elevio</span>
                  <span className="t-muted">acum</span>
                </p>
                <p className="mt-1.5 text-lg font-semibold leading-snug tracking-[-0.02em]">Andreea Pop te întreabă ceva</p>
                <p className="t-muted mt-1 text-[0.95rem] leading-snug">Dacă lucrați și pe 24 decembrie.</p>
              </div>
            </div>
          </Tile>

          <Tile
            className="lg:col-span-4"
            title="Preia rezervări și comenzi"
            text="Notează numele, data, ora și cerințele speciale și le trimite echipei tale gata ordonate."
          >
            <p className="text-center text-[1.55rem] font-[560] leading-[1.55] tracking-[-0.03em]">
              „O masă <Mark i={0}>pentru 4</Mark>, <Mark i={1}>vineri</Mark> <Mark i={2}>la 20:00</Mark>, <Mark i={3}>pe terasă</Mark>.”
            </p>
          </Tile>

          <Tile className="lg:col-span-4 lg:[&>p]:min-h-[4.95rem]" title="Non-stop, 24/7" text="Răspunde în weekend, de sărbători și în orele de vârf.">
            <div className="relative h-48 w-48">
              <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
                <circle cx="100" cy="100" r="88" fill="none" stroke="#d3e6fa" strokeWidth="14" />
                <circle
                  cx="100"
                  cy="100"
                  r="88"
                  fill="none"
                  stroke="#0066e6"
                  strokeWidth="14"
                  strokeLinecap="round"
                  pathLength="1"
                  strokeDasharray="1"
                  className="l-arc"
                />
              </svg>
              <span className="l-turn absolute inset-0">
                <i className="absolute left-1/2 top-[-1px] h-7 w-7 -translate-x-1/2 rounded-full border-[5px] border-elevio-primary bg-white" />
              </span>
              <span className="absolute inset-0 flex items-center justify-center text-[3.25rem] font-[560] tracking-[-0.06em]">24/7</span>
            </div>
          </Tile>

          <Tile
            className="lg:col-span-4"
            title="Apeluri verificate automat"
            text="Vedem imediat dacă o întrebare a rămas fără răspuns și ajustăm agentul."
          >
            <ul className="w-full max-w-[19rem] space-y-2.5">
              {CHECKS.map((c, i) => (
                <li key={c} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-[0.975rem] font-semibold">
                  <Tick i={i * 1.5} />
                  {c}
                </li>
              ))}
            </ul>
          </Tile>

          <Tile
            className="lg:col-span-5"
            title="Mai multe apeluri deodată"
            text="Când sună trei clienți în același timp, răspunde la toți trei."
          >
            <ul className="w-full max-w-sm space-y-2.5">
              {LINES.map(([name, wants], i) => (
                <li key={name} style={at(i)} className="l-in flex items-center justify-between gap-4 rounded-2xl bg-white px-5 py-3">
                  <span>
                    <strong className="block font-semibold leading-tight">{name}</strong>
                    <span className="t-muted text-[0.95rem]">{wants}</span>
                  </span>
                  <Bars heights={[40, 80, 55, 100, 65, 35]} className="h-7 gap-[3px]" />
                </li>
              ))}
            </ul>
          </Tile>

          <Tile
            className="md:col-span-2 lg:col-span-7"
            title="Română naturală"
            text="Vorbește fluent, cu intonație firească și ton cald, profesionist. Nu sună ca un robot care citește un script."
          >
            <div className="flex w-full flex-col items-center gap-8 text-center">
              <Bars heights={[20, 35, 60, 40, 75, 55, 90, 70, 100, 60, 85, 45, 95, 65, 80, 50, 70, 35, 55, 25, 40, 18]} className="h-20 gap-1.5" />
              <p className="text-[clamp(1.6rem,3vw,2.35rem)] font-[560] leading-[1.15] tracking-[-0.036em]">
                „Bună ziua! Cu ce vă pot ajuta?”
              </p>
            </div>
          </Tile>
        </div>
      </div>
    </section>
  );
}
