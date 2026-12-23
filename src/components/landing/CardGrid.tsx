import RichText from "./RichText";

/** Listă titlu + text pe coloane, separate doar de o linie fină. */
export default function CardGrid({
  items,
  columns = 3,
}: {
  items: { title: string; text: string }[];
  columns?: 2 | 3;
}) {
  return (
    <div
      className={`grid gap-x-10 gap-y-10 sm:grid-cols-2 ${columns === 3 ? "lg:grid-cols-3" : ""}`}
    >
      {items.map((item) => (
        <div key={item.title} className="border-t border-elevio-dark/15 pt-5">
          <h3 className="t-card">{item.title}</h3>
          <p className="t-muted mt-2.5">
            <RichText text={item.text} />
          </p>
        </div>
      ))}
    </div>
  );
}
