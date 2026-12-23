import Link from "next/link";

export default function Breadcrumbs({
  items,
}: {
  items: { nume: string; cale?: string }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-(--site-muted)">
      <ol className="flex items-center gap-1.5 sm:flex-wrap">
        {items.map((item, i) => (
          <li key={item.nume} className={`flex items-center gap-1.5 ${item.cale ? "shrink-0" : "min-w-0"}`}>
            {i > 0 && <span aria-hidden="true">›</span>}
            {item.cale ? (
              <Link
                href={item.cale}
                className="-my-3 py-3 hover:text-elevio-primary"
              >
                {item.nume}
              </Link>
            ) : (
              <span aria-current="page" className="truncate text-elevio-dark">
                {item.nume}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
