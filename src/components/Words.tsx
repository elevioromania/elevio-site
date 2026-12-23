import { Fragment } from "react";
import { tie } from "@/lib/tie";

/** Împarte un text în cuvinte, ca să poată fi animate pe rând. Cititoarele de ecran primesc fraza întreagă. */
export function Words({ text, delay = 0 }: { text: string; delay?: number }) {
  return tie(text).split(" ").map((w, i) => (
    <span key={i} className="word" style={{ animationDelay: `${delay + i * 0.07}s` }}>
      {w}{" "}
    </span>
  ));
}

export function FillText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <p data-fill="" className={className}>
      {tie(text).split(" ").map((w, i) => (
        <Fragment key={i}>
          <span className="whitespace-nowrap">{w}</span>{" "}
        </Fragment>
      ))}
    </p>
  );
}
