import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import Link from "next/link";
import { FillText, Words } from "@/components/Words";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo/schema";

export const metadata: Metadata = pageMetadata({
  title: "Despre noi: echipa din spatele recepționerului vocal AI",
  description:
    "Cine suntem și de ce construim în România un recepționer vocal AI pentru afaceri locale care trăiesc din telefon: răspunde 24/7 și nu improvizează niciodată.",
  path: "/despre",
});

const PASI = [
  {
    titlu: "Discutăm la un demo",
    text: "Cum sună telefonul la tine: cine sună, când și ce vrea.",
  },
  {
    titlu: "Configurăm asistentul",
    text: "Pe afacerea ta: programul, serviciile, întrebările frecvente, când vrei să primești mesaj și calendarul.",
  },
  {
    titlu: "Îl conectăm la numărul tău",
    text: "Cel pe care îl ai deja. Alegi dacă preia toate apelurile sau doar pe cele pierdute.",
  },
  {
    titlu: "Urmărim și ajustăm",
    text: "Urmărim apelurile și ajustăm răspunsurile, ca asistentul să sune tot mai bine pe domeniul tău.",
  },
];

const NU_FACE = [
  { titlu: "Nu se dă drept om", text: "Se prezintă de la început ca asistent virtual." },
  { titlu: "Nu inventează", text: "Nici prețuri, nici termene, nici informații despre afacerea ta." },
  { titlu: "Nu ia decizii în locul tău", text: "Situațiile neobișnuite ajung la tine." },
  { titlu: "Nu te ține captiv", text: "Numărul de telefon rămâne al tău." },
];

const PE_SCURT = [
  ["Ce facem", "Niciun apel ratat, niciun client pierdut: recepționer vocal AI în română, 24/7."],
  [
    "Pentru cine",
    "Afaceri locale care trăiesc din telefon: clinici stomatologice și medicale, kinetoterapie, restaurante, magazine online, meserii, service-uri auto.",
  ],
  ["Exemplu real", "ViralTwice."],
];

const CONTACT_ROW =
  "flex items-baseline justify-between gap-x-6 border-t border-elevio-dark/10 py-4";

export default function DesprePage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Despre noi", path: "/despre" }])} />

      <section className="glow glow-top -mt-[var(--nav)] pt-[var(--nav)]">
        <div className="container-elevio pb-[clamp(3rem,7vw,5.5rem)] pt-[clamp(3rem,8vw,6.5rem)]">
        <p className="text-lg font-semibold text-elevio-primary">Despre noi</p>
        <h1 className="t-display mt-3 max-w-5xl">
          <Words text="Construim Elevio pentru afaceri care nu-și pot permite să piardă un apel" />
        </h1>
        <p className="t-lead mt-8 max-w-2xl">
          Aceasta e povestea echipei. Ce face produsul, concret, găsești pe pagina principală{" "}
          <Link href="/" className="t-link">
            Elevio AI: recepționer vocal AI în limba română
          </Link>
          .
        </p>
        </div>
      </section>

      {/* Ideea de la care am pornit: singura frază de pe ecran. */}
      <section className="px-3 sm:px-5">
        <div data-r="" className="blue on-dark mx-auto max-w-[92rem] rounded-[2rem] px-5 py-[clamp(5.5rem,13vw,11rem)] sm:rounded-[2.75rem] sm:px-12">
          <FillText
            className="t-display mx-auto max-w-5xl text-center"
            text="Am pornit de la o idee simplă: AI-ul nu ar trebui doar să răspundă, ci să lucreze."
          />
        </div>
      </section>

      <section className="section-y">
        <div className="container-elevio grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.1fr]">
          <h2 className="t-section">Un adevărat angajat digital, disponibil 24/7</h2>
          <div className="t-lead space-y-6">
            <p>
              Suntem o agenție formată pe baza unei viziuni: să ajutăm companiile să lucreze mai inteligent, mai
              eficient și fără limite.
            </p>
            <p>
              De aici, misiunea noastră: un AI creat și configurat special pentru fiecare companie, capabil să poarte
              conversații naturale cu clienții, să răspundă la întrebări, să facă programări, să gestioneze solicitări
              și să execute acțiuni.
            </p>
            <p>
              Iar atunci când o situație necesită experiența unui om, să anunțe imediat un angajat real.
            </p>
          </div>
        </div>
      </section>

      <section className="container-elevio">
        <div className="surface px-6 py-14 sm:px-12 lg:px-16 lg:py-24">
          <h2 className="t-section max-w-4xl">
            Nu credem că tehnologia trebuie să înlocuiască oamenii. Credem că trebuie să îi ajute să fie mai buni.
          </h2>
          <p className="t-lead mt-8 max-w-2xl">
            De aceea, construim soluții care preiau munca repetitivă, reduc timpul pierdut și permit echipelor să se
            concentreze pe ceea ce contează cu adevărat: clienții, dezvoltarea și creșterea companiei.
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-elevio">
          <h2 className="t-section">Cum lucrăm</h2>
          <ol className="mt-10 lg:mt-14">
            {PASI.map((pas, i) => (
              <li
                key={pas.titlu}
                className="grid gap-x-8 gap-y-2 border-t border-elevio-border py-7 md:grid-cols-[4rem_1fr_1.35fr] md:py-9"
              >
                <span aria-hidden="true" className="t-card text-elevio-primary">
                  {i + 1}
                </span>
                <h3 className="t-card">{pas.titlu}</h3>
                <p className="t-lead">{pas.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-3 sm:px-5">
        <div data-r="" className="blue on-dark mx-auto max-w-[92rem] rounded-[2rem] sm:rounded-[2.75rem]">
        <div className="container-elevio section-y grid gap-x-16 gap-y-14 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="text-lg font-semibold text-white/90">Regula noastră de încredere</p>
            <h2 className="t-section mt-3">Elevio nu improvizează niciodată.</h2>
            <p className="t-lead mt-6 max-w-lg !text-white/90">
              Când nu are un răspuns sigur la o întrebare, revine la tine pe loc, cu datele clientului. Nu inventează informații despre afacerea ta.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white/90">Ce nu face asistentul</h3>
            <ul className="mt-4">
              {NU_FACE.map((item) => (
                <li key={item.titlu} className="border-t border-white/25 py-5">
                  <strong className="t-card block">{item.titlu}</strong>
                  <span className="mt-1 block text-white/90">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        </div>
      </section>

      <section className="section-y">
        <div className="container-elevio grid gap-x-16 gap-y-12 lg:grid-cols-[1.35fr_1fr]">
          <div>
            <h2 className="text-lg font-semibold text-elevio-primary">Cine e în spatele Elevio AI</h2>
            <p className="t-section mt-3 !text-[clamp(1.8rem,3.4vw,2.75rem)] !leading-[1.12]">
              Elevio AI e construit în București de{" "}
              <a
                href="https://www.linkedin.com/in/david-morega/"
                className="text-elevio-primary underline decoration-2 underline-offset-[0.14em]"
                rel="noopener"
                target="_blank"
              >
                David Morega
              </a>
              , fondator.
            </p>
            <p className="t-lead mt-6 max-w-xl">
              Fiecare asistent e configurat de echipa noastră pe afacerea clientului, nu lăsat să se descurce singur.
            </p>
            <p className="t-lead mt-5 max-w-xl">
              Lucrăm deja cu clinici stomatologice, un centru de kinetoterapie și restaurante, plus magazine online și
              echipe de vânzări. Clinicile cu care lucrăm au recuperat multe programări cu asistentul, deși aveau deja
              pe cineva la recepție.
            </p>
          </div>

          <dl className="self-end">
            {PE_SCURT.map(([termen, text]) => (
              <div key={termen} className="border-t border-elevio-border py-5">
                <dt className="font-semibold">{termen}</dt>
                <dd className="t-muted mt-1">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="glow overflow-hidden">
        <div className="container-elevio section-y grid gap-x-16 gap-y-14 lg:grid-cols-[1.35fr_1fr]">
          <div>
            <h2 className="t-section">Ceea ce construim astăzi este doar începutul.</h2>
            <p className="t-lead mt-6 max-w-xl">
              Suntem la începutul drumului, dar avem o ambiție mare: să facem AI-ul accesibil, util și indispensabil
              pentru cât mai multe companii.
            </p>
            <Link href="/demo" className="btn btn-primary mt-9">
              Programează un demo
            </Link>
          </div>

          <div>
            <h2 className="text-lg font-semibold">Unde ne găsești</h2>
            <ul className="mt-3">
              <li className={CONTACT_ROW}>
                <span>Email</span>
                <a href="mailto:elevioromania@gmail.com" className="t-link -my-2.5 shrink-0 py-2.5 text-right">
                  elevioromania@gmail.com
                </a>
              </li>
              <li className={CONTACT_ROW}>
                <span>LinkedIn</span>
                <a
                  href="https://www.linkedin.com/company/144838334"
                  className="t-link -my-2.5 shrink-0 py-2.5 text-right"
                  rel="noopener"
                  target="_blank"
                >
                  Elevio AI
                </a>
              </li>
              <li className={CONTACT_ROW}>
                <span>Prețuri și planuri</span>
                <Link href="/preturi" className="t-link -my-2.5 shrink-0 py-2.5 text-right">
                  pagina de prețuri
                </Link>
              </li>
              <li className={CONTACT_ROW}>
                <span>Ghiduri despre recepția telefonică</span>
                <Link href="/ghid" className="t-link -my-2.5 shrink-0 py-2.5 text-right">
                  toate ghidurile
                </Link>
              </li>
              <li className={CONTACT_ROW}>
                <span>Divizia de marketing pentru afaceri locale</span>
                <Link href="/marketing" className="t-link -my-2.5 shrink-0 py-2.5 text-right">
                  Elevio Marketing
                </Link>
              </li>
            </ul>
            <Link
              href="/echipa"
              prefetch={false}
              rel="nofollow"
              className="mt-3 inline-block py-3 text-sm t-muted hover:text-elevio-dark"
            >
              Echipa
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
