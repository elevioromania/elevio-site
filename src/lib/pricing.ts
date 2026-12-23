export type PricingTier = {
  id: string;
  name: string;
  price: string;
  period: string;
  /** Apeluri incluse pe lună. */
  included: number;
  /** Până la câte apeluri nu se plătește nimic în plus. */
  freeUpTo: number;
  calls: string;
  perDay: string;
  /** Ce se întâmplă dacă pragul e depășit constant. */
  over: string;
  badge?: string;
};

// Sursa unică pentru prețuri: aceleași cifre ca în „Elevio · Ofertă de preț”
// (decembrie 2026). Componentele citesc de aici; textele libere din ghiduri,
// industrii, FAQ și public/llms.txt se actualizează separat.
export const PRICING_TIERS: PricingTier[] = [
  {
    id: "75",
    name: "Pachet 75",
    price: "150€",
    period: "/lună + TVA",
    included: 75,
    freeUpTo: 112,
    calls: "75 de apeluri incluse",
    perDay: "cam 2-3 pe zi",
    over: "Trece la 250€",
  },
  {
    id: "150",
    name: "Pachet 150",
    price: "250€",
    period: "/lună + TVA",
    included: 150,
    freeUpTo: 225,
    calls: "150 de apeluri incluse",
    perDay: "cam 5 pe zi",
    over: "Trece la 350€",
  },
  {
    id: "300",
    name: "Pachet 300",
    price: "350€",
    period: "/lună + TVA",
    included: 300,
    freeUpTo: 500,
    calls: "300 de apeluri incluse",
    perDay: "cam 10 pe zi",
    over: "Trece la 600€",
  },
  {
    id: "750",
    name: "Pachet 750",
    price: "600€",
    period: "/lună + TVA",
    included: 750,
    freeUpTo: 900,
    calls: "750 de apeluri incluse",
    perDay: "cam 25 pe zi",
    over: "Personalizat",
    badge: "Cel mai avantajos",
  },
];

export const CHEAPEST_TIER = PRICING_TIERS[0];

export const IMPLEMENTATION_FEE = "200€";

/** Incluse în fiecare variantă de preț. */
export const INCLUDED_FEATURES: { title: string; text: string }[] = [
  { title: "Configurare personalizată", text: "Programul, serviciile, prețurile și întrebările frecvente ale clienților tăi." },
  { title: "Programări și rezervări", text: "Verifică locurile libere și programează direct în calendar." },
  { title: "Fișa fiecărui apel", text: "Primești pe email cine a sunat, ce a cerut și ce s-a stabilit." },
  { title: "Clienții care cer un om", text: "Elevio revine la tine pe loc, cu fișa clientului." },
  { title: "Română și engleză", text: "Vorbește natural și preia mai multe apeluri în același timp." },
  { title: "Control al calității", text: "Fiecare apel e verificat automat, iar agentul e corectat din timp." },
  { title: "Raport lunar", text: "Apeluri preluate, programări făcute și ce întreabă clienții cel mai des." },
  { title: "Suport și ajustări", text: "Actualizăm agentul oricând se schimbă ceva la tine." },
];
