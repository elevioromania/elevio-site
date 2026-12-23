import type { ReactNode } from "react";
import { tie } from "@/lib/tie";

/** Secțiune standard cu H2. Fără `children`, titlul și textul stau pe două coloane. */
export default function Section({
  id,
  eyebrow,
  title,
  intro,
  tinted = false,
  children,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
  tinted?: boolean;
  children?: ReactNode;
}) {
  const split = Boolean(intro) && !children;
  return (
    <section
      id={id}
      className={`scroll-mt-20 py-16 sm:py-24 ${tinted ? "bg-(--site-surface) [--mark:#fff]" : ""}`}
    >
      <div className="container-elevio">
        <div className={split ? "grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.1fr]" : "max-w-3xl"}>
          <div>
            {eyebrow && <p className="mb-2 font-semibold text-elevio-primary">{eyebrow}</p>}
            <h2 className="t-section">{tie(title)}</h2>
          </div>
          {intro && (
            <div
              className={`t-lead space-y-4 [&_strong]:font-semibold [&_strong]:text-elevio-dark ${
                split ? "lg:pt-1.5" : "mt-5"
              }`}
            >
              {intro}
            </div>
          )}
        </div>
        {children && <div className="mt-10 sm:mt-14">{children}</div>}
      </div>
    </section>
  );
}
