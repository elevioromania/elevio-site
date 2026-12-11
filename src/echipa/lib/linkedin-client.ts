"use client";

import { COLOANE_LI_LEAD, COLOANE_LI_MESAJ, type LiLead, type LiMesaj, type LiRaspuns, type LiSetari, ZILE_FOLLOW_UP_IMPLICITE } from "./linkedin";
import { toatePaginile } from "./leaduri";
import { supabaseBrowser } from "./supabase-browser";

export type DateLi = {
  leaduri: LiLead[];
  mesaje: LiMesaj[];
  raspunsuri: LiRaspuns[];
  setari: LiSetari;
  eroare: string | null;
};

const SETARI_IMPLICITE: LiSetari = { plafon_zilnic: 20, zile_follow_up: ZILE_FOLLOW_UP_IMPLICITE };

export async function incarcaTot(): Promise<DateLi> {
  const supabase = supabaseBrowser();
  const [l, m, r, s] = await Promise.all([
    toatePaginile<LiLead>((de, pana) =>
      supabase.from("li_leads").select(COLOANE_LI_LEAD).order("score", { ascending: false, nullsFirst: false }).order("id").range(de, pana),
    ),
    toatePaginile<LiMesaj>((de, pana) => supabase.from("li_mesaje").select(COLOANE_LI_MESAJ).order("creat_la").order("id").range(de, pana)),
    toatePaginile<LiRaspuns>((de, pana) =>
      supabase.from("li_raspunsuri").select("id, lead_id, text, tip, intalnire_la, creat_la").order("creat_la").order("id").range(de, pana),
    ),
    supabase.from("li_setari").select("plafon_zilnic, zile_follow_up").eq("id", 1).maybeSingle<LiSetari>(),
  ]);
  const eroare = l.error ?? m.error ?? r.error ?? s.error;
  return {
    leaduri: l.data,
    mesaje: m.data,
    raspunsuri: r.data,
    setari: s.data ?? SETARI_IMPLICITE,
    eroare: eroare ? mesajEroareLi(eroare) : null,
  };
}

export function mesajEroareLi(e: { message?: string; code?: string } | null | undefined) {
  if (!e) return "";
  const m = e.message ?? "";
  if (/li_leads|li_mesaje|li_setari|li_raspunsuri/.test(m) && /does not exist|schema cache|Could not find/i.test(m)) {
    return "Tabelele pentru LinkedIn nu există încă în baza de date. Trebuie aplicată migrația 20261207000013_linkedin_outreach.sql.";
  }
  if (m.includes("NU_CONTACTA")) return "Lead-ul e marcat „nu contacta”.";
  if (m.includes("MESAJ_INDISPONIBIL")) return "Mesajul nu mai e aprobat (poate a fost deja marcat).";
  if (/row-level security|permission|Acces interzis/i.test(m)) return "Nu ai acces la această acțiune.";
  return "A apărut o eroare. Încearcă din nou.";
}

export async function genereazaDraft(leadId: string, pas?: number, indicatie?: string) {
  const r = await fetch("/echipa/api/linkedin/draft", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lead_id: leadId, pas, indicatie }),
  });
  const date = (await r.json().catch(() => ({}))) as { mesaj?: LiMesaj; probleme?: string[]; eroare?: string };
  if (!r.ok || !date.mesaj) return { eroare: date.eroare ?? "Draftul nu s-a putut genera." };
  return { mesaj: date.mesaj, probleme: date.probleme ?? [] };
}

export async function copiaza(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}
