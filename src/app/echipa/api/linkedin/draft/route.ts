import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { COLOANE_LI_LEAD, COLOANE_LI_MESAJ, PROMPT_VERSION, verificaMesaj, type LiLead, type LiMesaj } from "@/echipa/lib/linkedin";
import { SISTEM_LINKEDIN, promptLead } from "@/echipa/lib/linkedin-prompt";
import { supabaseServer } from "@/echipa/lib/supabase-server";

const MODEL = "claude-sonnet-5-5";

function eroare(mesaj: string, status: number) {
  return NextResponse.json({ eroare: mesaj }, { status });
}

// Scrie (sau rescrie) draftul unui mesaj de LinkedIn cu Claude. Doar pentru admin.
// Nu trimite nimic pe LinkedIn: draftul se salvează în li_mesaje și așteaptă aprobarea.
export async function POST(request: Request) {
  const supabase = await supabaseServer();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return eroare("Nu ești logat.", 401);
  const { data: profil } = await supabase.from("profiles").select("rol, activ").eq("id", userId).maybeSingle();
  if (!profil?.activ || profil.rol !== "admin") return eroare("Doar adminul poate genera mesaje.", 403);

  const cheie = process.env.ANTHROPIC_API_KEY;
  if (!cheie) {
    return eroare(
      "Lipsește cheia ANTHROPIC_API_KEY. Pune-o în Netlify (Site configuration, Environment variables) și în .env.local pe server, apoi repornește aplicația.",
      503,
    );
  }

  let corp: { lead_id?: unknown; pas?: unknown; indicatie?: unknown };
  try {
    corp = await request.json();
  } catch {
    return eroare("Cerere invalidă.", 400);
  }
  const leadId = typeof corp.lead_id === "string" ? corp.lead_id : "";
  const indicatie = typeof corp.indicatie === "string" ? corp.indicatie.slice(0, 500) : undefined;
  if (!/^[0-9a-f-]{36}$/i.test(leadId)) return eroare("Lead invalid.", 400);

  const [{ data: lead }, { data: mesaje }] = await Promise.all([
    supabase.from("li_leads").select(COLOANE_LI_LEAD).eq("id", leadId).maybeSingle<LiLead>(),
    supabase.from("li_mesaje").select(COLOANE_LI_MESAJ).eq("lead_id", leadId).order("pas").returns<LiMesaj[]>(),
  ]);
  if (!lead) return eroare("Lead-ul nu există.", 404);
  if (lead.do_not_contact) return eroare("Lead-ul e marcat „nu contacta”.", 409);

  const existente = mesaje ?? [];
  const trimise = existente.filter((m) => m.status === "trimis");
  let pas = typeof corp.pas === "number" ? corp.pas : trimise.length + 1;
  if (![1, 2, 3].includes(pas)) return eroare("Pasul trebuie să fie 1, 2 sau 3.", 400);
  pas = pas as 1 | 2 | 3;
  const actual = existente.find((m) => m.pas === pas);
  if (actual && (actual.status === "trimis" || actual.status === "anulat")) {
    return eroare(actual.status === "trimis" ? "Mesajul ăsta a fost deja trimis." : "Mesajul ăsta a fost anulat.", 409);
  }
  if (pas > 1 && !existente.some((m) => m.pas === pas - 1 && m.status === "trimis")) {
    return eroare(`Pasul ${pas} se scrie după ce pasul ${pas - 1} a fost trimis.`, 409);
  }
  const anterioare = trimise.filter((m) => m.pas < pas).map((m) => m.final_text ?? m.draft_text ?? "");

  const client = new Anthropic({ apiKey: cheie, timeout: 25_000, maxRetries: 1 });
  let text = "";
  try {
    const raspuns = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 2000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low" },
      system: SISTEM_LINKEDIN,
      messages: [{ role: "user", content: promptLead(lead, pas, anterioare, indicatie) }],
    });
    if (raspuns.stop_reason === "refusal") return eroare("Claude a refuzat să scrie mesajul. Încearcă din nou.", 502);
    text = raspuns.content
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("")
      .trim()
      .replace(/^["„“]+|["”“]+$/g, "")
      .trim();
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) return eroare("Cheia ANTHROPIC_API_KEY nu e validă.", 502);
    if (e instanceof Anthropic.RateLimitError) return eroare("Prea multe cereri la Claude. Încearcă peste un minut.", 429);
    if (e instanceof Anthropic.APIError) return eroare(`Eroare de la Claude (${e.status ?? "fără status"}).`, 502);
    return eroare("Nu am putut contacta Claude. Încearcă din nou.", 502);
  }
  if (!text) return eroare("Claude n-a întors niciun text. Încearcă din nou.", 502);

  const probleme = verificaMesaj(text, pas);
  const valori = { draft_text: text, final_text: null, prompt_version: PROMPT_VERSION, status: "draft" as const };
  const { data: salvat, error } = actual
    ? await supabase.from("li_mesaje").update(valori).eq("id", actual.id).select(COLOANE_LI_MESAJ).single<LiMesaj>()
    : await supabase.from("li_mesaje").insert({ lead_id: leadId, pas, ...valori }).select(COLOANE_LI_MESAJ).single<LiMesaj>();
  if (error || !salvat) return eroare("Draftul nu s-a putut salva.", 500);

  if (["nou", "cercetat", "aprobat"].includes(lead.status)) {
    await supabase.from("li_leads").update({ status: "draft" }).eq("id", leadId);
  }
  return NextResponse.json({ mesaj: salvat, probleme });
}
