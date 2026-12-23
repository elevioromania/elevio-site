import PageIntro from "./PageIntro";
import JsonLd from "./JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo/schema";

export const LEGAL_CONTACT_EMAIL = "elevioromania@gmail.com";

export function LegalDoc({
  title,
  path,
  updated,
  children,
}: {
  title: string;
  /** Calea paginii ("/termeni"), pentru BreadcrumbList. */
  path: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: title, path }])} />
      <PageIntro eyebrow="Informații legale" title={title} text={`Ultima actualizare: ${updated}`} />
      <section className="pb-24 pt-12 sm:pt-16">
        <div className="container-elevio">
          <div className="mx-auto max-w-[68ch] space-y-4 leading-[1.65] text-elevio-dark/80 [&_a]:font-medium [&_a]:text-elevio-primary [&_a]:underline [&_a]:underline-offset-2 [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-elevio-dark [&_ul]:space-y-2">
            {children}
          </div>
        </div>
      </section>
    </>
  );
}

export function LegalHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="text-balance pt-8 text-[1.6rem] font-semibold leading-tight tracking-[-0.025em] text-elevio-dark">{children}</h2>;
}
