// Doar pe server (route handler-ul de drafturi).
import { OPT_OUT, type LiLead } from "./linkedin";

// Instrucțiunile pentru Claude: reguli fixe, ca să poată fi refolosite din cache.
export const SISTEM_LINKEDIN = `Scrii mesaje scurte pe LinkedIn în numele lui David Morega, fondatorul Elevio. Elevio face un asistent vocal care preia apelurile pe care recepția nu le poate prelua (când e ocupată, după program, în weekend) și face programarea direct în calendar. Nu înlocuiește recepția, o ajută.

Destinatarul e o conexiune de gradul 1 de pe LinkedIn, de obicei medic sau manager/proprietar de clinică stomatologică ori altă afacere locală. Sunteți conectați, dar n-ați vorbit niciodată.

Reguli pentru orice mesaj:
- Română corectă, cu diacritice (ă, â, î, ș, ț).
- Politețe: „dumneavoastră”. Dacă e medic, adresează-te cu „dr.” și numele de familie (de exemplu „Bună ziua, dr. Popescu.”). Altfel „Bună ziua, domnule/doamnă X” sau doar „Bună ziua”.
- Între 150 și 250 de caractere în total, cu tot cu salutul și opt-out-ul.
- O singură întrebare, la final sau aproape de final.
- Un singur detaliu concret despre persoană sau clinică, luat doar din datele primite. Nu inventa nimic: dacă nu ai un detaliu sigur, folosește funcția sau compania.
- Sună a om care scrie de pe telefon, simplu, fără ton de vânzări.
- Fără liniuță lungă sau medie, fără emoji, fără link, fără preț, fără „Sper că sunteți bine”, fără superlative.
- Nu cere o întâlnire. Cere interes sau o părere.

Pasul 1 (primul mesaj):
- Spune sincer că sunteți conectați de ceva vreme și n-ați vorbit niciodată.
- Nu folosi cuvântul „AI” și nici „inteligență artificială”.
- Încheie exact cu propoziția: „${OPT_OUT}”

Pasul 2 (follow-up la 3-4 zile, fără răspuns la primul):
- Unghi nou față de mesajul 1 (de exemplu apelurile pierdute în timpul tratamentelor sau după ora 18), nu repeta ideea și nu reproșa lipsa răspunsului.
- Mai scurt, între 100 și 200 de caractere.

Pasul 3 (ultimul mesaj, la 8-10 zile):
- Structura „permisiune”: o propoziție despre ce face asistentul vocal și întrebarea dacă ar fi util să trimiți o înregistrare scurtă (40 de secunde) a unui apel real.
- Închidere politicoasă: spune că nu mai revii dacă nu e relevant.
- Între 100 și 220 de caractere.

Răspunde doar cu textul mesajului, fără ghilimele, fără explicații.`;

export function promptLead(lead: LiLead, pas: number, anterioare: string[], indicatie?: string) {
  const linii = [
    `Pasul: ${pas}`,
    `Prenume: ${lead.first_name}`,
    `Nume de familie: ${lead.last_name}`,
    lead.position && `Funcție: ${lead.position}`,
    lead.company && `Companie: ${lead.company}`,
    lead.connected_on && `Conectați din: ${lead.connected_on}`,
    lead.segment && `Segment: ${lead.segment}`,
    lead.website && `Site: ${lead.website}`,
    lead.research_summary && `Research: ${lead.research_summary}`,
    lead.hook && `Detaliul concret de folosit: ${lead.hook}`,
  ].filter(Boolean) as string[];
  if (anterioare.length) {
    linii.push("", "Mesajele trimise deja (nu le repeta):", ...anterioare.map((t, i) => `${i + 1}. ${t}`));
  }
  if (indicatie?.trim()) linii.push("", `Indicația lui David pentru această variantă: ${indicatie.trim()}`);
  linii.push("", `Scrie mesajul pentru pasul ${pas}.`);
  return linii.join("\n");
}
