import type { CSSProperties } from "react";

/** Un număr mare ale cărui cifre se rostogolesc când intră în ecran (stilurile .roll din globals.css). */
export default function Roll({ value }: { value: string }) {
  return (
    <span className="roll" role="img" aria-label={value}>
      {[...value].map((c, i) =>
        /\d/.test(c) ? (
          <span key={i} className="roll-d" style={{ "--n": Number(c), "--i": i } as CSSProperties}>
            {c}
          </span>
        ) : (
          <span key={i} className={c === "€" ? "euro" : undefined}>
            {c}
          </span>
        ),
      )}
    </span>
  );
}
