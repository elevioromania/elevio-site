"use client";

import { useMemo, useState } from "react";
import { Buton, Card, Gol, Mesaj } from "@/echipa/components/ui";
import { aziRo, LIMITE_PAS, numeLead, verificaMesaj, ziLucratoare, type LiLead, type LiMesaj } from "@/echipa/lib/linkedin";
import { genereazaDraft, mesajEroareLi, type DateLi } from "@/echipa/lib/linkedin-client";
import { supabaseBrowser } from "@/echipa/lib/supabase-browser";

export const ETICHETA_PAS: Record<number, string> = {
  1: "Primul mesaj",
  2: "Follow-up 1: numărul de demo",
  3: "Follow-up 2: revenire scurtă",
  4: "Follow-up 3: alt subiect, ultimul",
};

export default function Drafturi({ date, reincarca }: { date: DateLi; reincarca: () => Promise<void> }) {
  const [aratSarite, setAratSarite] = useState(false);
  const leadDupaId = useMemo(() => new Map(date.leaduri.map((l) => [l.id, l])), [date.leaduri]);
  const drafturi = date.mesaje
    .filter((m) => m.status === "draft")
    .sort((a, b) => (a.programat_pentru ?? "").localeCompare(b.programat_pentru ?? "") || b.pas - a.pas);
  const sarite = date.mesaje.filter((m) => m.status === "sarit");

  return (
    <div className="space-y-4">
      <p className="text-sm text-echipa-muted">
        Citește fiecare mesaj, corectează-l dacă e nevoie și aprobă-l. Doar mesajele aprobate ajung în coada de azi.
      </p>
      {!drafturi.length ? (
        <Gol titlu="Niciun draft de verificat">În tabul Lead-uri bifezi lead-urile și apeși „Scrie primul mesaj”.</Gol>
      ) : (
        drafturi.map((m) => {
          const lead = leadDupaId.get(m.lead_id);
          return lead ? <CardDraft key={m.id} mesaj={m} lead={lead} reincarca={reincarca} /> : null;
        })
      )}

      {sarite.length > 0 && (
        <div>
          <Buton varianta="fantoma" onClick={() => setAratSarite(!aratSarite)}>
            {aratSarite ? "Ascunde" : "Arată"} mesajele sărite ({sarite.length})
          </Buton>
          {aratSarite && (
            <ul className="mt-2 space-y-2">
              {sarite.map((m) => {
                const lead = leadDupaId.get(m.lead_id);
                return (
                  <li key={m.id} className="flex items-center justify-between gap-3 rounded-xl border border-echipa-line/70 px-4 py-2 text-sm">
                    <span className="text-echipa-text">
                      {lead ? numeLead(lead) : "?"} <span className="text-echipa-muted">· {ETICHETA_PAS[m.pas]}</span>
                    </span>
                    <Buton
                      varianta="secundar"
                      disabled={lead?.do_not_contact}
                      onClick={async () => {
                        await supabaseBrowser().from("li_mesaje").update({ status: "draft" }).eq("id", m.id);
                        await reincarca();
                      }}
                    >
                      Readu în drafturi
                    </Buton>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function CardDraft({ mesaj, lead, reincarca }: { mesaj: LiMesaj; lead: LiLead; reincarca: () => Promise<void> }) {
  const [text, setText] = useState(mesaj.final_text ?? mesaj.draft_text ?? "");
  const [indicatie, setIndicatie] = useState("");
  const [lucreaza, setLucreaza] = useState<"" | "scrie" | "aproba" | "sari">("");
  const [eroare, setEroare] = useState("");
  const probleme = text.trim() ? verificaMesaj(text, mesaj.pas) : [];
  const azi = aziRo();
  const programat = mesaj.programat_pentru;

  async function scrie() {
    setLucreaza("scrie");
    setEroare("");
    const r = await genereazaDraft(lead.id, mesaj.pas, indicatie);
    setLucreaza("");
    if ("eroare" in r) {
      setEroare(r.eroare ?? "");
      return;
    }
    setText(r.mesaj.draft_text ?? "");
    setIndicatie("");
    await reincarca();
  }

  async function aproba() {
    setLucreaza("aproba");
    setEroare("");
    const supabase = supabaseBrowser();
    const { error } = await supabase
      .from("li_mesaje")
      .update({ final_text: text.trim(), status: "aprobat", programat_pentru: programat ?? ziLucratoare(azi) })
      .eq("id", mesaj.id);
    if (!error && (lead.status === "draft" || lead.status === "nou" || lead.status === "cercetat")) {
      await supabase.from("li_leads").update({ status: "aprobat" }).eq("id", lead.id);
    }
    setLucreaza("");
    if (error) {
      setEroare(mesajEroareLi(error));
      return;
    }
    await reincarca();
  }

  async function sari() {
    setLucreaza("sari");
    const { error } = await supabaseBrowser().from("li_mesaje").update({ status: "sarit" }).eq("id", mesaj.id);
    setLucreaza("");
    if (error) setEroare(mesajEroareLi(error));
    else await reincarca();
  }

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-echipa-text">
            {numeLead(lead)} <span className="text-sm font-normal text-echipa-muted">· {ETICHETA_PAS[mesaj.pas]}</span>
          </p>
          <p className="text-sm text-echipa-muted">{[lead.position, lead.company].filter(Boolean).join(", ")}</p>
          {(lead.hook || lead.research_summary) && (
            <p className="mt-1 text-xs text-sky-200">{lead.hook ? `Detaliu: ${lead.hook}` : lead.research_summary}</p>
          )}
        </div>
        <div className="text-right text-xs text-echipa-muted">
          {programat ? `Programat pentru ${programat}` : "Se programează la aprobare"}
          <br />
          <a href={lead.profile_url} target="_blank" rel="noopener noreferrer" className="text-echipa-accent hover:underline">
            Profil LinkedIn
          </a>
        </div>
      </div>

      <label className="mt-3 block">
        <span className="sr-only">Textul mesajului</span>
        <textarea
          rows={4}
          className="camp"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Încă nu e scris. Apasă „Scrie cu Claude” sau scrie-l tu."
        />
      </label>
      <p className={`mt-1 text-xs ${text.trim().length > (LIMITE_PAS[mesaj.pas]?.[1] ?? 250) ? "text-red-300" : "text-echipa-muted"}`}>{text.trim().length} caractere</p>
      {probleme.length > 0 && (
        <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-amber-200">
          {probleme.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input
          className="camp min-w-0 flex-1"
          placeholder="Indicație pentru Claude (opțional), de ex. mai scurt, alt detaliu"
          value={indicatie}
          onChange={(e) => setIndicatie(e.target.value)}
          aria-label="Indicație pentru Claude"
        />
        <Buton varianta="secundar" onClick={() => void scrie()} disabled={Boolean(lucreaza)}>
          {lucreaza === "scrie" ? "Se scrie..." : text.trim() ? "Regenerează" : "Scrie cu Claude"}
        </Buton>
      </div>
      {eroare && (
        <div className="mt-3">
          <Mesaj>{eroare}</Mesaj>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Buton varianta="succes" onClick={() => void aproba()} disabled={Boolean(lucreaza) || !text.trim()}>
          {lucreaza === "aproba" ? "Se aprobă..." : probleme.length ? "Aprobă oricum" : "Aprobă"}
        </Buton>
        <Buton varianta="fantoma" onClick={() => void sari()} disabled={Boolean(lucreaza)}>
          Sari peste
        </Buton>
      </div>
    </Card>
  );
}
