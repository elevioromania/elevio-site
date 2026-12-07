"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Buton, Card, Gol, Mesaj } from "@/echipa/components/ui";
import { aziRo, eZiLucratoare, numeLead, verificaMesaj, type TipRaspuns } from "@/echipa/lib/linkedin";
import { copiaza, mesajEroareLi, type DateLi } from "@/echipa/lib/linkedin-client";
import { supabaseBrowser } from "@/echipa/lib/supabase-browser";
import { ETICHETA_PAS } from "./Drafturi";

type Mod = "normal" | "editare" | "raspuns";

const TASTE: [string, string][] = [
  ["Enter", "copiază mesajul și deschide profilul"],
  ["S", "trimis"],
  ["K", "sari"],
  ["E", "editează"],
  ["R", "a răspuns, apoi 1 / 2 / 3"],
  ["M", "întâlnire"],
  ["X", "opt-out"],
];

export default function CoadaAzi({ date, reincarca }: { date: DateLi; reincarca: () => Promise<void> }) {
  const azi = aziRo();
  const lucratoare = eZiLucratoare(azi);
  const leadDupaId = useMemo(() => new Map(date.leaduri.map((l) => [l.id, l])), [date.leaduri]);

  const trimiseAzi = date.mesaje.filter(
    (m) => m.status === "trimis" && m.trimis_la && aziRo(new Date(m.trimis_la)) === azi,
  ).length;
  const ramase = Math.max(0, date.setari.plafon_zilnic - trimiseAzi);
  const coada = useMemo(
    () =>
      date.mesaje
        .filter((m) => m.status === "aprobat" && m.programat_pentru && m.programat_pentru <= azi && !leadDupaId.get(m.lead_id)?.do_not_contact)
        .sort((a, b) => b.pas - a.pas || (a.programat_pentru ?? "").localeCompare(b.programat_pentru ?? "")),
    [date.mesaje, azi, leadDupaId],
  );
  const deAzi = coada.slice(0, ramase);
  const curent = deAzi[0];
  const lead = curent ? leadDupaId.get(curent.lead_id) : undefined;
  const text = curent?.final_text ?? curent?.draft_text ?? "";

  const [mod, setMod] = useState<Mod>("normal");
  const [editare, setEditare] = useState("");
  const [textRaspuns, setTextRaspuns] = useState("");
  const [copiat, setCopiat] = useState<string | null>(null);
  const [info, setInfo] = useState<{ tip: "eroare" | "succes" | "info"; text: string } | null>(null);
  const [lucreaza, setLucreaza] = useState(false);
  const zonaEditare = useRef<HTMLTextAreaElement>(null);

  const deschide = useCallback(async () => {
    if (!curent || !lead) return;
    // window.open trebuie chemat direct din apăsarea tastei, altfel browserul îl blochează.
    window.open(lead.profile_url, "_blank", "noopener,noreferrer");
    const ok = await copiaza(text);
    setCopiat(curent.id);
    setInfo(
      ok
        ? { tip: "info", text: "Mesajul e copiat. În LinkedIn apasă Message, lipește (Ctrl+V), trimite, apoi revino și apasă S." }
        : { tip: "eroare", text: "Nu am putut copia automat. Selectează textul și copiază-l manual." },
    );
  }, [curent, lead, text]);

  const actiune = useCallback(
    async (fn: () => PromiseLike<{ error: { message?: string } | null }>, succes: string) => {
      setLucreaza(true);
      const { error } = await fn();
      setLucreaza(false);
      if (error) {
        setInfo({ tip: "eroare", text: mesajEroareLi(error) });
        return;
      }
      setInfo({ tip: "succes", text: succes });
      setMod("normal");
      setTextRaspuns("");
      setCopiat(null);
      await reincarca();
    },
    [reincarca],
  );

  const trimis = useCallback(() => {
    if (!curent || !lead) return;
    void actiune(() => supabaseBrowser().rpc("li_marcheaza_trimis", { p_mesaj: curent.id }), `Trimis: ${numeLead(lead)}.`);
  }, [actiune, curent, lead]);

  const sari = useCallback(() => {
    if (!curent || !lead) return;
    void actiune(() => supabaseBrowser().from("li_mesaje").update({ status: "sarit" }).eq("id", curent.id), `Sărit: ${numeLead(lead)}.`);
  }, [actiune, curent, lead]);

  const raspuns = useCallback(
    (tip: TipRaspuns, intalnire = false) => {
      if (!lead) return;
      const eticheta = intalnire ? "întâlnire" : tip === "opt_out" ? "opt-out, nu mai e contactat" : `răspuns ${tip}`;
      void actiune(
        () =>
          supabaseBrowser().rpc("li_inregistreaza_raspuns", {
            p_lead: lead.id,
            p_tip: tip,
            p_text: textRaspuns || null,
            p_intalnire: intalnire,
          }),
        `${numeLead(lead)}: ${eticheta}. Follow-up-urile au fost anulate.`,
      );
    },
    [actiune, lead, textRaspuns],
  );

  const incepeEditare = useCallback(() => {
    setEditare(text);
    setMod("editare");
    setTimeout(() => zonaEditare.current?.focus(), 0);
  }, [text]);

  const salveazaEditare = useCallback(() => {
    if (!curent || !editare.trim()) return;
    void actiune(() => supabaseBrowser().from("li_mesaje").update({ final_text: editare.trim() }).eq("id", curent.id), "Mesaj salvat.");
  }, [actiune, curent, editare]);

  useEffect(() => {
    function tasta(e: KeyboardEvent) {
      if (!curent || lucreaza || e.altKey || e.metaKey) return;
      const tinta = e.target as HTMLElement | null;
      const inCamp = tinta && ["INPUT", "TEXTAREA", "SELECT"].includes(tinta.tagName);
      if (mod === "editare") {
        if (e.key === "Escape") setMod("normal");
        else if (e.key === "Enter" && e.ctrlKey) {
          e.preventDefault();
          salveazaEditare();
        }
        return;
      }
      if (e.key === "Escape") {
        setMod("normal");
        return;
      }
      if (inCamp || e.ctrlKey) return;
      const k = e.key.toLowerCase();
      if (mod === "raspuns") {
        if (k === "1") raspuns("pozitiv");
        else if (k === "2") raspuns("neutru");
        else if (k === "3") raspuns("negativ");
        else if (k === "m") raspuns("pozitiv", true);
        else if (k === "x") raspuns("opt_out");
        else return;
        e.preventDefault();
        return;
      }
      if (e.key === "Enter") void deschide();
      else if (k === "s") trimis();
      else if (k === "k") sari();
      else if (k === "e") incepeEditare();
      else if (k === "r") setMod("raspuns");
      else if (k === "m") raspuns("pozitiv", true);
      else if (k === "x") raspuns("opt_out");
      else return;
      e.preventDefault();
    }
    document.addEventListener("keydown", tasta);
    return () => document.removeEventListener("keydown", tasta);
  }, [curent, lucreaza, mod, deschide, trimis, sari, incepeEditare, raspuns, salveazaEditare]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 text-sm">
        <span className="rounded-xl border border-echipa-line px-3 py-1.5 text-echipa-muted">
          Trimise azi: <strong className="text-echipa-text">{trimiseAzi}</strong> din {date.setari.plafon_zilnic}
        </span>
        <span className="rounded-xl border border-echipa-line px-3 py-1.5 text-echipa-muted">
          În coadă azi: <strong className="text-echipa-text">{lucratoare ? deAzi.length : 0}</strong>
        </span>
        {coada.length > deAzi.length && lucratoare && (
          <span className="rounded-xl border border-echipa-line px-3 py-1.5 text-echipa-muted">
            Rămân pentru mâine: {coada.length - deAzi.length}
          </span>
        )}
      </div>

      {info && <Mesaj tip={info.tip}>{info.text}</Mesaj>}

      {!lucratoare ? (
        <Gol titlu="Azi e weekend">Coada merge doar de luni până vineri. Mesajele aprobate te așteaptă luni.</Gol>
      ) : ramase === 0 ? (
        <Gol titlu="Ai atins plafonul de azi">
          Ai trimis {trimiseAzi} mesaje. Restul rămân pentru mâine, ca să nu crească brusc volumul.
        </Gol>
      ) : !curent || !lead ? (
        <Gol titlu="Nimic de trimis azi">Aprobă drafturi ca să apară aici.</Gol>
      ) : (
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-lg font-semibold text-echipa-text">{numeLead(lead)}</p>
              <p className="text-sm text-echipa-muted">{[lead.position, lead.company].filter(Boolean).join(", ")}</p>
              <p className="mt-1 text-xs text-echipa-muted">
                {ETICHETA_PAS[curent.pas]}
                {lead.connected_on && ` · conectați din ${lead.connected_on}`}
              </p>
            </div>
            <a href={lead.profile_url} target="_blank" rel="noopener noreferrer" className="text-sm text-echipa-accent hover:underline">
              {lead.profile_url.replace("https://www.linkedin.com", "")}
            </a>
          </div>

          {(lead.research_summary || lead.hook) && (
            <div className="mt-3 rounded-xl bg-echipa-card-2 px-3 py-2 text-sm text-echipa-muted">
              {lead.hook && <p className="text-sky-200">Detaliu: {lead.hook}</p>}
              {lead.research_summary && <p className="mt-1">{lead.research_summary}</p>}
            </div>
          )}

          {mod === "editare" ? (
            <div className="mt-4">
              <textarea ref={zonaEditare} rows={5} className="camp" value={editare} onChange={(e) => setEditare(e.target.value)} aria-label="Editează mesajul" />
              <p className="mt-1 text-xs text-echipa-muted">
                {editare.trim().length} caractere. Ctrl+Enter salvează, Esc renunță.
              </p>
              {verificaMesaj(editare, curent.pas).map((p) => (
                <p key={p} className="text-xs text-amber-200">
                  {p}
                </p>
              ))}
              <div className="mt-2 flex gap-2">
                <Buton onClick={salveazaEditare} disabled={lucreaza}>
                  Salvează
                </Buton>
                <Buton varianta="fantoma" onClick={() => setMod("normal")}>
                  Renunță
                </Buton>
              </div>
            </div>
          ) : (
            <p className="mt-4 whitespace-pre-wrap rounded-xl border border-echipa-line/70 px-4 py-3 text-echipa-text">{text}</p>
          )}

          {mod === "raspuns" && (
            <div className="mt-4 rounded-xl border border-echipa-accent/40 p-3">
              <p className="text-sm font-medium text-echipa-text">Ce a răspuns?</p>
              <textarea
                rows={2}
                className="camp mt-2"
                placeholder="Lipește răspunsul (opțional), apoi click în afara câmpului și apasă tasta"
                value={textRaspuns}
                onChange={(e) => setTextRaspuns(e.target.value)}
                aria-label="Textul răspunsului"
              />
              <div className="mt-2 flex flex-wrap gap-2">
                <Buton varianta="succes" onClick={() => raspuns("pozitiv")} disabled={lucreaza}>
                  1 Pozitiv
                </Buton>
                <Buton varianta="secundar" onClick={() => raspuns("neutru")} disabled={lucreaza}>
                  2 Neutru
                </Buton>
                <Buton varianta="secundar" onClick={() => raspuns("negativ")} disabled={lucreaza}>
                  3 Negativ
                </Buton>
                <Buton varianta="principal" onClick={() => raspuns("pozitiv", true)} disabled={lucreaza}>
                  M Întâlnire
                </Buton>
                <Buton varianta="pericol" onClick={() => raspuns("opt_out")} disabled={lucreaza}>
                  X Opt-out
                </Buton>
                <Buton varianta="fantoma" onClick={() => setMod("normal")}>
                  Esc Renunță
                </Buton>
              </div>
            </div>
          )}

          {mod === "normal" && (
            <div className="mt-4 flex flex-wrap gap-2">
              <Buton onClick={() => void deschide()} disabled={lucreaza}>
                {copiat === curent.id ? "Copiat, deschide din nou" : "Copiază și deschide profilul"}
              </Buton>
              <Buton varianta="succes" onClick={trimis} disabled={lucreaza}>
                Trimis
              </Buton>
              <Buton varianta="fantoma" onClick={sari} disabled={lucreaza}>
                Sari
              </Buton>
              <Buton varianta="fantoma" onClick={incepeEditare} disabled={lucreaza}>
                Editează
              </Buton>
              <Buton varianta="secundar" onClick={() => setMod("raspuns")} disabled={lucreaza}>
                A răspuns
              </Buton>
            </div>
          )}
        </Card>
      )}

      <Card>
        <p className="text-sm font-medium text-echipa-text">Taste</p>
        <ul className="mt-2 grid gap-1 text-sm text-echipa-muted sm:grid-cols-2">
          {TASTE.map(([t, d]) => (
            <li key={t}>
              <kbd className="rounded border border-echipa-line bg-echipa-card-2 px-1.5 py-0.5 text-xs text-echipa-text">{t}</kbd> {d}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-echipa-muted">
          La orice avertisment de la LinkedIn, oprește trimiterile 7 zile. Nu trimite mesaje identice și nu crește brusc numărul pe zi.
        </p>
      </Card>
    </div>
  );
}
