// Outreach pe LinkedIn: tipuri, import din Connections.csv și reguli de text.
// Folosit și în browser, și în route handler-ul care cere drafturi de la Claude.

export const STATUSURI_LI = [
  "nou",
  "cercetat",
  "draft",
  "aprobat",
  "trimis",
  "a_raspuns",
  "intalnire",
  "neinteresat",
  "nu_contacta",
] as const;
export type StatusLi = (typeof STATUSURI_LI)[number];

export const ETICHETA_STATUS_LI: Record<StatusLi, string> = {
  nou: "Nou",
  cercetat: "Cercetat",
  draft: "Draft",
  aprobat: "Aprobat",
  trimis: "Trimis",
  a_raspuns: "A răspuns",
  intalnire: "Întâlnire",
  neinteresat: "Neinteresat",
  nu_contacta: "Nu contacta",
};

export type StatusMesaj = "draft" | "aprobat" | "trimis" | "sarit" | "anulat";
export type TipRaspuns = "pozitiv" | "neutru" | "negativ" | "opt_out";

export type LiLead = {
  id: string;
  first_name: string;
  last_name: string;
  profile_url: string;
  email: string | null;
  company: string | null;
  position: string | null;
  connected_on: string | null;
  segment: string | null;
  website: string | null;
  research_summary: string | null;
  hook: string | null;
  score: number | null;
  status: StatusLi;
  do_not_contact: boolean;
  note: string | null;
  creat_la: string;
};

export type LiMesaj = {
  id: string;
  lead_id: string;
  pas: 1 | 2 | 3 | 4;
  draft_text: string | null;
  final_text: string | null;
  prompt_version: string | null;
  status: StatusMesaj;
  programat_pentru: string | null;
  trimis_la: string | null;
  creat_la: string;
};

export type LiRaspuns = {
  id: string;
  lead_id: string;
  text: string | null;
  tip: TipRaspuns;
  intalnire_la: string | null;
  creat_la: string;
};

export type LiSetari = { plafon_zilnic: number; zile_follow_up: number[] };

export const COLOANE_LI_LEAD =
  "id, first_name, last_name, profile_url, email, company, position, connected_on, segment, website, research_summary, hook, score, status, do_not_contact, note, creat_la";
export const COLOANE_LI_MESAJ =
  "id, lead_id, pas, draft_text, final_text, prompt_version, status, programat_pentru, trimis_la, creat_la";

export const OPT_OUT = "Dacă nu e relevant, spuneți-mi și nu revin.";
export const PROMPT_VERSION = "v2";
export const DEMO_LI = "0373 816 111";
// Pașii: primul mesaj + 3 follow-up-uri (ultimul „schimbă foaia”).
export const PASI_LI = [1, 2, 3, 4] as const;
export const LIMITE_PAS: Record<number, [number, number]> = {
  1: [150, 300],
  2: [60, 200],
  3: [80, 220],
  4: [100, 250],
};
export const ZILE_FOLLOW_UP_IMPLICITE = [3, 8, 21];

export function numeLead(l: Pick<LiLead, "first_name" | "last_name">) {
  return `${l.first_name} ${l.last_name}`.trim() || "Fără nume";
}

// ---------------------------------------------------------------------------
// Date (în ora României)
// ---------------------------------------------------------------------------

export function aziRo(acum = new Date()) {
  return acum.toLocaleDateString("en-CA", { timeZone: "Europe/Bucharest" });
}

function ziDinSaptamana(iso: string) {
  return new Date(`${iso}T12:00:00Z`).getUTCDay(); // 0 = duminică
}

export function eZiLucratoare(iso: string) {
  const z = ziDinSaptamana(iso);
  return z !== 0 && z !== 6;
}

// Prima zi lucrătoare începând cu data dată.
export function ziLucratoare(iso: string) {
  const z = ziDinSaptamana(iso);
  if (z === 6) return adaugaZile(iso, 2);
  if (z === 0) return adaugaZile(iso, 1);
  return iso;
}

export function adaugaZile(iso: string, zile: number) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + zile);
  return d.toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// Import din Connections.csv
// ---------------------------------------------------------------------------

// Exportul LinkedIn are câteva rânduri de „Notes” înainte de capul de tabel: le sar.
export function taieInainteDeCap(text: string) {
  const linii = text.replace(/^﻿/, "").split(/\r?\n/);
  const i = linii.findIndex((l) => /^\s*"?First Name"?\s*,/i.test(l));
  return i >= 0 ? linii.slice(i).join("\n") : text;
}

const LUNI: Record<string, number> = {
  jan: 1, ian: 1, feb: 2, mar: 3, apr: 4, may: 5, mai: 5, jun: 6, iun: 6, jul: 7, iul: 7,
  aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

// „07 Dec 2026”, „7-Dec-26”, „12/07/2026”, „2026-12-07” etc. Întoarce AAAA-LL-ZZ sau null.
export function parseazaData(brut: string | null | undefined): string | null {
  const s = (brut ?? "").trim();
  if (!s) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  const an = (a: string) => (a.length === 2 ? 2000 + Number(a) : Number(a));
  const valid = (y: number, m: number, d: number) => {
    if (!y || m < 1 || m > 12 || d < 1 || d > 31) return null;
    const iso = `${y}-${pad(m)}-${pad(d)}`;
    return new Date(`${iso}T12:00:00Z`).toISOString().slice(0, 10) === iso ? iso : null;
  };
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return valid(Number(m[1]), Number(m[2]), Number(m[3]));
  m = s.match(/^(\d{1,2})[\s\-./]+([A-Za-zăî]{3,})\.?[\s\-./,]+(\d{2,4})$/);
  if (m) {
    const luna = LUNI[m[2].slice(0, 3).toLowerCase()];
    return luna ? valid(an(m[3]), luna, Number(m[1])) : null;
  }
  m = s.match(/^([A-Za-z]{3,})\.?\s+(\d{1,2}),?\s+(\d{4})$/);
  if (m) {
    const luna = LUNI[m[1].slice(0, 3).toLowerCase()];
    return luna ? valid(Number(m[3]), luna, Number(m[2])) : null;
  }
  m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})$/);
  if (m) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    // Cu „/” LinkedIn scrie în format american (LL/ZZ/AAAA); cu „.” e format românesc (ZZ.LL.AAAA).
    if (s.includes("/") && a <= 12) return valid(an(m[3]), a, b);
    return valid(an(m[3]), b, a);
  }
  return null;
}

// Forma canonică a unui profil: https://www.linkedin.com/in/slug
export function normalizeazaProfil(brut: string | null | undefined): string | null {
  const s = (brut ?? "").trim();
  if (!s) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    if (!/(^|\.)linkedin\.com$/i.test(u.hostname)) return null;
    const cale = decodeURIComponent(u.pathname).replace(/\/+$/, "");
    if (!cale || cale === "") return null;
    return `https://www.linkedin.com${encodeURI(cale.toLowerCase())}`;
  } catch {
    return null;
  }
}

export const CUVINTE_SEGMENT_IMPLICIT = ["stomatolog", "dentist", "dental", "dentar", "clinic", "medic", "dr."];

export function potrivesteSegment(rand: { company?: string | null; position?: string | null }, cuvinte: string[]) {
  const text = `${rand.position ?? ""} ${rand.company ?? ""}`.toLowerCase();
  return cuvinte.some((c) => c.trim() && text.includes(c.trim().toLowerCase()));
}

export type RandImport = {
  first_name: string;
  last_name: string;
  profile_url: string;
  email: string | null;
  company: string | null;
  position: string | null;
  connected_on: string | null;
};

// Transformă rândurile CSV în lead-uri curate; elimină duplicatele din fișier și rândurile fără URL valid.
export function randuriConexiuni(randuri: Record<string, string>[]) {
  const vazute = new Set<string>();
  const bune: RandImport[] = [];
  let faraUrl = 0;
  let duplicateInFisier = 0;
  const camp = (r: Record<string, string>, ...nume: string[]) => {
    for (const n of nume) {
      const cheie = Object.keys(r).find((k) => k.trim().toLowerCase() === n.toLowerCase());
      if (cheie && r[cheie]?.trim()) return r[cheie].trim();
    }
    return "";
  };
  for (const r of randuri) {
    const url = normalizeazaProfil(camp(r, "URL", "Profile URL"));
    if (!url) {
      faraUrl++;
      continue;
    }
    if (vazute.has(url)) {
      duplicateInFisier++;
      continue;
    }
    vazute.add(url);
    bune.push({
      first_name: camp(r, "First Name"),
      last_name: camp(r, "Last Name"),
      profile_url: url,
      email: camp(r, "Email Address", "Email") || null,
      company: camp(r, "Company") || null,
      position: camp(r, "Position") || null,
      connected_on: parseazaData(camp(r, "Connected On")),
    });
  }
  return { bune, faraUrl, duplicateInFisier };
}

// Scor simplu pentru ordonare: cât de probabil e să fie persoana de contact dintr-o clinică.
export function scorInitial(r: { company?: string | null; position?: string | null }) {
  const pos = (r.position ?? "").toLowerCase();
  const com = (r.company ?? "").toLowerCase();
  let s = 30;
  if (/(stomatolog|dentist|dental|dentar|ortodont|implant)/.test(`${pos} ${com}`)) s += 30;
  if (/(owner|founder|proprietar|fondator|ceo|director|manager|administrator|asociat|partner)/.test(pos)) s += 30;
  if (/(clinic|cabinet|medical|medic)/.test(`${pos} ${com}`)) s += 10;
  return Math.min(100, s);
}

// ---------------------------------------------------------------------------
// Reguli de text pentru mesaje (din research)
// ---------------------------------------------------------------------------

export function verificaMesaj(text: string, pas: number): string[] {
  const t = text.trim();
  const probleme: string[] = [];
  const [min, max] = LIMITE_PAS[pas] ?? [80, 250];
  if (t.length < min) probleme.push(`Prea scurt (${t.length} caractere, minim ${min}).`);
  if (t.length > max) probleme.push(`Prea lung (${t.length} caractere, maxim ${max}).`);
  if (/[—–]/.test(t)) probleme.push("Conține liniuță lungă. Folosește virgulă sau punct.");
  if (/\p{Extended_Pictographic}/u.test(t)) probleme.push("Conține emoji.");
  if (/(https?:\/\/|www\.|\.ro\b|\.com\b)/i.test(t)) probleme.push("Conține un link.");
  if (/(€|\beur(o)?\b|\blei\b|\bron\b|\bpreț|\bcost[aă]?\b)/i.test(t)) probleme.push("Pomenește prețul.");
  if (/\bAI\b|inteligen[țt][ăa] artificial/i.test(t)) probleme.push("Nu pomenim „AI”.");
  if (/sper că (sunte[țt]i|e[șs]ti) bine/i.test(t)) probleme.push("Fără „Sper că sunteți bine”.");
  const intrebari = (t.match(/\?/g) ?? []).length;
  if (intrebari > 1) probleme.push(`Are ${intrebari} întrebări, cel mult una.`);
  if (pas === 1 && !t.includes(OPT_OUT)) probleme.push(`Lipsește opt-out-ul: „${OPT_OUT}”`);
  if (pas === 2 && !t.replace(/\s/g, "").includes(DEMO_LI.replace(/\s/g, ""))) probleme.push(`Lipsește numărul de demo ${DEMO_LI}.`);
  if (pas === 4 && t.replace(/\s/g, "").includes(DEMO_LI.replace(/\s/g, ""))) probleme.push("Ultimul mesaj nu mai pomenește numărul de demo.");
  if (/\btu\b|\bai fost\b|\beşti\b|\bești\b/i.test(t)) probleme.push("Tutuiește. Folosește „dumneavoastră”.");
  return probleme;
}
