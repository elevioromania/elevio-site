import { Words } from "./Words";

/** Deschiderea paginilor din meniu: un titlu mare, centrat, care apare cuvânt cu cuvânt. */
export default function PageIntro({
  eyebrow,
  title,
  text,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
}) {
  return (
    <section className="glow glow-top -mt-[var(--nav)] pt-[var(--nav)]">
      <div className="container-elevio pb-[clamp(2.5rem,5vw,4rem)] pt-[clamp(3.5rem,8vw,6.5rem)] text-center">
        {eyebrow && <p className="text-lg font-semibold text-elevio-primary">{eyebrow}</p>}
        <h1 className="t-display mx-auto mt-3 max-w-4xl"><Words text={title} /></h1>
        {text && <p className="intro-fade t-lead !text-balance mx-auto mt-6 [animation-delay:.5s] max-w-2xl">{text}</p>}
      </div>
    </section>
  );
}
