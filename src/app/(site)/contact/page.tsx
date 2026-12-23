import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import LeadForm from "@/components/LeadForm";
import { Words } from "@/components/Words";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo/schema";

export const metadata: Metadata = pageMetadata({
  title: "Contact Elevio AI: cere un demo de recepționer vocal AI",
  description:
    "Contactează Elevio AI: completezi formularul pentru un demo gratuit de recepționer vocal AI sau ne scrii pe email. Răspundem în aceeași zi lucrătoare.",
  path: "/contact",
  absoluteTitle: true,
});

const RASPUNS =
  "Răspundem în aceeași zi lucrătoare. Vrei să auzi cum sună Elevio? Completează formularul și te contactăm în cel mai scurt timp.";

export default function ContactPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Contact", path: "/contact" }])} />
      <section className="glow glow-top -mt-[var(--nav)] pt-[var(--nav)]">
        <div className="container-elevio grid gap-10 pb-20 pt-12 sm:pt-16 lg:grid-cols-[1fr_minmax(0,33rem)] lg:gap-16 lg:pb-28 lg:pt-20">
          <div className="lg:pt-6">
            <h1 className="t-display"><Words text="Hai să vorbim" /></h1>
            <p className="t-lead mt-5 max-w-md !text-elevio-dark/80">
              Completează formularul pentru un demo gratuit sau scrie‑ne direct pe email.
            </p>
            <p className="mt-6 lg:mt-12">
              <span className="block font-medium text-elevio-dark/80">Email</span>
              <a
                href="mailto:elevioromania@gmail.com"
                className="mt-0.5 inline-block py-1.5 text-[clamp(1.35rem,2.2vw,1.75rem)] font-semibold tracking-[-0.03em] underline decoration-elevio-dark/25 decoration-2 underline-offset-[0.25em] transition-colors hover:decoration-elevio-dark"
              >
                elevioromania@gmail.com
              </a>
            </p>
            <p className="mt-5 hidden max-w-sm text-elevio-dark/80 lg:block">{RASPUNS}</p>
          </div>

          {/* data-in: formularul se vede din prima, fără să aștepte animația. */}
          <div data-in="" className="panel p-6 sm:p-9">
            <LeadForm />
          </div>

          <p className="text-elevio-dark lg:hidden">{RASPUNS}</p>
        </div>
      </section>
    </>
  );
}
