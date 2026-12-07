"use client";

import { useMemo, useState } from "react";
import { Buton, Camp, Gol, Mesaj, Modal } from "@/echipa/components/ui";
import { ETICHETA_STATUS_LI, STATUSURI_LI, numeLead, type LiLead, type StatusLi } from "@/echipa/lib/linkedin";
import { genereazaDraft, mesajEroareLi, type DateLi } from "@/echipa/lib/linkedin-client";
import { supabaseBrowser } from "@/echipa/lib/supabase-browser";

const MAX_AFISATE = 200;
const MAX_DRAFTURI_ODATA = 20;

export default function LeaduriLi({ date, reincarca }: { date: DateLi; reincarca: () => Promise<void> }) {
  const [cauta, setCauta] = useState("");
  const [segment, setSegment] = useState("");
  const [status, setStatus] = useState<"" | StatusLi>("nou");
  const [alese, setAlese] = useState<Set<string>>(new Set());
  const [editat, setEditat] = useState<LiLead | null>(null);
  const [progres, setProgres] = useState<string | null>(null);
  const [mesaj, setMesaj] = useState<{ tip: "eroare" | "succes"; text: string } | null>(null);

  const segmente = useMemo(() => [...new Set(date.leaduri.map((l) => l.segment).filter(Boolean))] as string[], [date.leaduri]);
  const filtrate = useMemo(() => {
    const q = cauta.trim().toLowerCase();
    return date.leaduri.filter(
      (l) =>
        (!status || l.status === status) &&
        (!segment || (segment === "-" ? !l.segment : l.segment === segment)) &&
        (!q || `${l.first_name} ${l.last_name} ${l.company ?? ""} ${l.position ?? ""}`.toLowerCase().includes(q)),
    );
  }, [date.leaduri, cauta, segment, status]);
  const vizibile = filtrate.slice(0, MAX_AFISATE);

  function comuta(id: string) {
    const nou = new Set(alese);
    if (nou.has(id)) nou.delete(id);
    else nou.add(id);
    setAlese(nou);
  }

  async function genereaza() {
    const ids = vizibile.filter((l) => alese.has(l.id) && !l.do_not_contact).map((l) => l.id).slice(0, MAX_DRAFTURI_ODATA);
    if (!ids.length) return;
    setMesaj(null);
    let ok = 0;
    let ultimaEroare = "";
    for (let i = 0; i < ids.length; i++) {
      setProgres(`Scriu draftul ${i + 1} din ${ids.length}...`);
      const r = await genereazaDraft(ids[i], 1);
      if ("eroare" in r) {
        ultimaEroare = r.eroare ?? "";
        if (/ANTHROPIC_API_KEY/.test(ultimaEroare)) break;
      } else ok++;
    }
    setProgres(null);
    setAlese(new Set());
    setMesaj(
      ultimaEroare && !ok
        ? { tip: "eroare", text: ultimaEroare }
        : { tip: "succes", text: `Am scris ${ok} drafturi. Le găsești în tabul Drafturi.${ultimaEroare ? ` Unele n-au mers: ${ultimaEroare}` : ""}` },
    );
    await reincarca();
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <input className="camp" placeholder="Caută nume, funcție, companie" value={cauta} onChange={(e) => setCauta(e.target.value)} aria-label="Caută" />
        <select className="camp" value={segment} onChange={(e) => setSegment(e.target.value)} aria-label="Segment">
          <option value="">Toate segmentele</option>
          {segmente.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
          <option value="-">Fără segment</option>
        </select>
        <select className="camp" value={status} onChange={(e) => setStatus(e.target.value as "" | StatusLi)} aria-label="Status">
          <option value="">Toate statusurile</option>
          {STATUSURI_LI.map((s) => (
            <option key={s} value={s}>
              {ETICHETA_STATUS_LI[s]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm text-echipa-muted">
          {filtrate.length} lead-uri{filtrate.length > MAX_AFISATE && `, se văd primele ${MAX_AFISATE}`}. Bifate: {alese.size}.
        </p>
        <Buton onClick={() => void genereaza()} disabled={!alese.size || Boolean(progres)}>
          {progres ?? `Scrie primul mesaj (max ${MAX_DRAFTURI_ODATA})`}
        </Buton>
        {alese.size > 0 && (
          <Buton varianta="fantoma" onClick={() => setAlese(new Set())}>
            Debifează
          </Buton>
        )}
      </div>
      {mesaj && <Mesaj tip={mesaj.tip}>{mesaj.text}</Mesaj>}

      {!vizibile.length ? (
        <Gol titlu="Niciun lead aici">Importă conexiunile sau schimbă filtrele.</Gol>
      ) : (
        <ul className="divide-y divide-echipa-line/50 rounded-2xl border border-echipa-line/70 bg-echipa-card">
          {vizibile.map((l) => (
            <li key={l.id} className="flex items-start gap-3 px-4 py-3">
              <input
                type="checkbox"
                className="mt-1"
                checked={alese.has(l.id)}
                disabled={l.do_not_contact}
                onChange={() => comuta(l.id)}
                aria-label={`Bifează ${numeLead(l)}`}
              />
              <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setEditat(l)}>
                <p className="font-medium text-echipa-text">
                  {numeLead(l)}
                  <span className="ml-2 text-xs text-echipa-muted">{ETICHETA_STATUS_LI[l.status]}</span>
                  {l.do_not_contact && <span className="ml-2 text-xs text-red-300">nu contacta</span>}
                </p>
                <p className="truncate text-sm text-echipa-muted">
                  {[l.position, l.company].filter(Boolean).join(", ") || "Fără funcție"}
                  {l.segment && ` · ${l.segment}`}
                  {l.score != null && ` · scor ${l.score}`}
                </p>
                {l.hook && <p className="mt-0.5 truncate text-xs text-sky-200">Detaliu: {l.hook}</p>}
              </button>
              <a href={l.profile_url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-sm text-echipa-accent hover:underline">
                Profil
              </a>
            </li>
          ))}
        </ul>
      )}

      {editat && <EditareLead lead={editat} inchide={() => setEditat(null)} reincarca={reincarca} />}
    </div>
  );
}

function EditareLead({ lead, inchide, reincarca }: { lead: LiLead; inchide: () => void; reincarca: () => Promise<void> }) {
  const [v, setV] = useState({
    website: lead.website ?? "",
    research_summary: lead.research_summary ?? "",
    hook: lead.hook ?? "",
    note: lead.note ?? "",
    segment: lead.segment ?? "",
    score: lead.score == null ? "" : String(lead.score),
    do_not_contact: lead.do_not_contact,
  });
  const [eroare, setEroare] = useState("");
  const [salveaza, setSalveaza] = useState(false);

  async function salvare() {
    setSalveaza(true);
    setEroare("");
    const scor = v.score.trim() === "" ? null : Math.max(0, Math.min(100, Number(v.score) || 0));
    const areResearch = Boolean(v.research_summary.trim() || v.hook.trim());
    const { error } = await supabaseBrowser()
      .from("li_leads")
      .update({
        website: v.website.trim() || null,
        research_summary: v.research_summary.trim() || null,
        hook: v.hook.trim() || null,
        note: v.note.trim() || null,
        segment: v.segment.trim() || null,
        score: scor,
        do_not_contact: v.do_not_contact,
        ...(v.do_not_contact ? { status: "nu_contacta" } : lead.status === "nou" && areResearch ? { status: "cercetat" } : {}),
      })
      .eq("id", lead.id);
    setSalveaza(false);
    if (error) {
      setEroare(mesajEroareLi(error));
      return;
    }
    inchide();
    await reincarca();
  }

  return (
    <Modal deschis inchide={inchide} titlu={numeLead(lead)} lat>
      <p className="mb-4 text-sm text-echipa-muted">
        {[lead.position, lead.company].filter(Boolean).join(", ")}
        {lead.connected_on && ` · conectați din ${lead.connected_on}`}
        {lead.email && ` · ${lead.email}`}
      </p>
      <div className="space-y-3">
        <Camp eticheta="Site" htmlFor="li-site">
          <input id="li-site" className="camp" value={v.website} onChange={(e) => setV({ ...v, website: e.target.value })} />
        </Camp>
        <Camp eticheta="Research" htmlFor="li-research" ajutor="Ce știi despre clinică: oraș, de când e deschisă, recenzii, anunțuri de angajare, postări.">
          <textarea id="li-research" rows={3} className="camp" value={v.research_summary} onChange={(e) => setV({ ...v, research_summary: e.target.value })} />
        </Camp>
        <Camp eticheta="Detaliul concret pentru mesaj" htmlFor="li-hook" ajutor="Un singur lucru real și verificabil, de exemplu: a deschis al doilea cabinet în Cluj.">
          <input id="li-hook" className="camp" value={v.hook} onChange={(e) => setV({ ...v, hook: e.target.value })} />
        </Camp>
        <div className="grid gap-3 sm:grid-cols-2">
          <Camp eticheta="Segment" htmlFor="li-segment">
            <input id="li-segment" className="camp" value={v.segment} onChange={(e) => setV({ ...v, segment: e.target.value })} />
          </Camp>
          <Camp eticheta="Scor (0-100)" htmlFor="li-scor">
            <input id="li-scor" type="number" min={0} max={100} className="camp" value={v.score} onChange={(e) => setV({ ...v, score: e.target.value })} />
          </Camp>
        </div>
        <Camp eticheta="Notițe" htmlFor="li-note">
          <textarea id="li-note" rows={2} className="camp" value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} />
        </Camp>
        <label className="flex items-center gap-2 text-sm text-echipa-text">
          <input type="checkbox" checked={v.do_not_contact} onChange={(e) => setV({ ...v, do_not_contact: e.target.checked })} />
          Nu contacta (anulează toate mesajele netrimise)
        </label>
      </div>
      {eroare && (
        <div className="mt-3">
          <Mesaj>{eroare}</Mesaj>
        </div>
      )}
      <div className="mt-5 flex flex-wrap gap-2">
        <Buton onClick={() => void salvare()} disabled={salveaza}>
          {salveaza ? "Se salvează..." : "Salvează"}
        </Buton>
        <a href={lead.profile_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center px-3 text-sm text-echipa-accent hover:underline">
          Deschide profilul
        </a>
      </div>
    </Modal>
  );
}
