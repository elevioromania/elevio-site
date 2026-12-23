import Link from "next/link";
import { IMPLEMENTATION_FEE, PRICING_TIERS } from "@/lib/pricing";

/** Rezumatul prețurilor, cu link spre /preturi. Citește din sursa unică (lib/pricing). */
export default function PricingTeaser() {
  return (
    <div>
      <div className="panel grid divide-y divide-elevio-dark/10 px-7 sm:px-10 lg:grid-cols-4 lg:divide-x lg:divide-y-0 lg:px-0 lg:py-10">
        {PRICING_TIERS.map((tier) => (
          <div key={tier.id} className="py-8 lg:px-8 lg:py-0">
            <p className={"font-semibold"}>{tier.name}</p>
            <p className="mt-3 text-[2.75rem] font-semibold leading-none tracking-[-0.045em]">
              {tier.price}
            </p>
            <p className="t-muted mt-1.5 text-[0.95rem]">pe lună + TVA</p>
            <p className="mt-4">
              {tier.calls}, <span className="t-muted whitespace-nowrap">{tier.perDay}</span>
            </p>
          </div>
        ))}
      </div>
      <p className="t-muted mt-6 max-w-3xl text-[0.95rem]">
        Prețurile nu includ TVA. Taxa de implementare e {IMPLEMENTATION_FEE}, plătită o singură dată. Fără contract
        pe termen lung. Fiecare pachet include agentul complet, cu programare directă în calendar.
      </p>
      <Link href="/preturi" className="t-link mt-2 inline-block py-2.5">
        Vezi toate prețurile →
      </Link>
    </div>
  );
}
