import Link from "next/link";
import type { Crumb } from "./types";

/** Breadcrumbs vizibile. Același array se dă și la breadcrumbSchema(). */
export default function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-(--site-muted)">
      <ol className="flex items-center gap-x-2 gap-y-1 sm:flex-wrap">
        {crumbs.map((c, i) => {
          const isLast = i === crumbs.length - 1;
          return (
            <li key={c.path} className={`flex items-center gap-2 ${isLast ? "min-w-0" : "shrink-0"}`}>
              {isLast ? (
                <span aria-current="page" className="truncate text-elevio-dark">
                  {c.name}
                </span>
              ) : (
                <>
                  <Link href={c.path} className="-my-3 py-3 hover:text-elevio-primary">
                    {c.name}
                  </Link>
                  <span aria-hidden="true">›</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
