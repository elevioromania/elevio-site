import RowLinks from "./RowLinks";
import type { LinkCard } from "./types";

/** Linkuri interne cu ancore descriptive. */
export default function RelatedLinks({
  title = "Citește și",
  links,
}: {
  title?: string;
  links: LinkCard[];
}) {
  return (
    <section className="pb-20 sm:pb-24">
      <div className="container-elevio">
        <h2 className="t-section">{title}</h2>
        <div className="mt-8 sm:mt-10">
          <RowLinks links={links.map((l) => ({ ...l, cta: "Citește →" }))} />
        </div>
      </div>
    </section>
  );
}
