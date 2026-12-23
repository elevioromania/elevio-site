import type { CSSProperties } from "react";
import { tie } from "@/lib/tie";
import RichText from "./RichText";

/**
 * Tabel de comparație, cu linii fine. Pe telefon fiecare rând
 * devine un bloc, cu numele coloanei lângă valoare. Prima coloană e eticheta rândului;
 * `highlight` marchează coloana (index) pe care vrem s-o scoatem în evidență; pe telefon vine prima.
 * `short` sunt numele scurte ale coloanelor, pentru telefon.
 */
export default function CompareTable({
  head,
  short,
  rows,
  caption,
  highlight,
  minWidth = 560,
}: {
  head: string[];
  short?: string[];
  rows: string[][];
  caption?: string;
  highlight?: number;
  minWidth?: number;
}) {
  return (
    <div className="sm:overflow-x-auto">
      <table
        className="block w-full text-left sm:table sm:min-w-[var(--table-min)]"
        style={{ "--table-min": `${minWidth}px` } as CSSProperties}
      >
        {caption && (
          <caption className="t-muted block pb-4 text-left text-[0.9375rem] sm:table-caption">{caption}</caption>
        )}
        <thead className="hidden sm:table-header-group">
          <tr className="border-b border-elevio-dark/15">
            {head.map((h, i) => (
              <th
                key={h}
                scope="col"
                className={`px-5 py-4 align-bottom text-lg font-semibold tracking-[-0.02em] first:pl-0 ${
                  i === highlight ? "rounded-t-2xl bg-(--mark,var(--color-elevio-secondary)) text-elevio-primary" : ""
                }`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block sm:table-row-group">
          {rows.map((row) => (
            <tr
              key={row[0]}
              className="group flex flex-col border-b border-elevio-dark/10 py-5 align-top last:border-0 sm:table-row sm:py-0"
            >
              {row.map((cell, i) =>
                i === 0 ? (
                  <th
                    key={i}
                    scope="row"
                    className="-order-2 pb-2 text-lg font-semibold sm:table-cell sm:py-5 sm:pr-5 sm:text-base"
                  >
                    <RichText text={cell} />
                  </th>
                ) : (
                  <td
                    key={i}
                    className={`grid gap-3 rounded-xl px-3 py-2 text-base sm:table-cell sm:rounded-none sm:px-5 sm:py-5 ${
                      i === highlight
                        ? "bg-(--mark,var(--color-elevio-secondary)) font-medium max-sm:-order-1 max-sm:my-1 max-sm:py-3 sm:group-last:rounded-b-2xl"
                        : "t-muted"
                    } ${short ? "grid-cols-[5.5rem_minmax(0,1fr)]" : "grid-cols-[7.5rem_minmax(0,1fr)]"} ${cell ? "" : "max-sm:hidden"}`}
                  >
                    <span className={`sm:hidden ${i === highlight ? "font-semibold text-elevio-primary" : ""}`}>
                      {tie((short ?? head)[i])}
                    </span>
                    <span>
                      <RichText text={cell || "–"} />
                    </span>
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
