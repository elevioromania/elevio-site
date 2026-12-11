"use client";

import { useMemo, useState } from "react";
import { Buton, Card, Mesaj } from "@/echipa/components/ui";
import { citesteCsvText } from "@/echipa/lib/csv";
import {
  CUVINTE_SEGMENT_IMPLICIT,
  potrivesteSegment,
  randuriConexiuni,
  scorInitial,
  taieInainteDeCap,
  type RandImport,
} from "@/echipa/lib/linkedin";
import { mesajEroareLi } from "@/echipa/lib/linkedin-client";
import { supabaseBrowser } from "@/echipa/lib/supabase-browser";

type Citit = { nume: string; bune: RandImport[]; faraUrl: number; duplicateInFisier: number };

export default function ImportConexiuni({ reincarca }: { reincarca: () => Promise<void> }) {
  const [citit, setCitit] = useState<Citit | null>(null);
  const [doarSegment, setDoarSegment] = useState(true);
  const [cuvinte, setCuvinte] = useState(CUVINTE_SEGMENT_IMPLICIT.join(", "));
  const [segment, setSegment] = useState("stomatologie");
  const [mesaj, setMesaj] = useState<{ tip: "eroare" | "succes" | "info"; text: string } | null>(null);
  const [lucreaza, setLucreaza] = useState(false);

  const listaCuvinte = useMemo(() => cuvinte.split(",").map((c) => c.trim()).filter(Boolean), [cuvinte]);
  const deImportat = useMemo(
    () => (citit ? citit.bune.filter((r) => !doarSegment || potrivesteSegment(r, listaCuvinte)) : []),
    [citit, doarSegment, listaCuvinte],
  );

  async function alegeFisier(f: File | undefined) {
    setMesaj(null);
    setCitit(null);
    if (!f) return;
    try {
      const text = taieInainteDeCap(await f.text());
      const { coloane, randuri } = citesteCsvText(text);
      if (!coloane.some((c) => /^url$/i.test(c))) {
        setMesaj({ tip: "eroare", text: "Fișierul nu pare să fie Connections.csv din exportul LinkedIn (lipsește coloana URL)." });
        return;
      }
      setCitit({ nume: f.name, ...randuriConexiuni(randuri) });
    } catch {
      setMesaj({ tip: "eroare", text: "Fișierul nu s-a putut citi." });
    }
  }

  async function importa() {
    if (!deImportat.length) return;
    setLucreaza(true);
    setMesaj(null);
    const supabase = supabaseBrowser();
    // Dedupe pe profile_url: cine e deja în bază nu se atinge (își păstrează statusul și notițele).
    const existente = new Set<string>();
    const urluri = deImportat.map((r) => r.profile_url);
    for (let i = 0; i < urluri.length; i += 200) {
      const { data, error } = await supabase.from("li_leads").select("profile_url").in("profile_url", urluri.slice(i, i + 200));
      if (error) {
        setMesaj({ tip: "eroare", text: mesajEroareLi(error) });
        setLucreaza(false);
        return;
      }
      for (const d of data ?? []) existente.add(d.profile_url as string);
    }
    const noi = deImportat
      .filter((r) => !existente.has(r.profile_url))
      .map((r) => ({
        ...r,
        segment: potrivesteSegment(r, listaCuvinte) ? segment.trim() || null : null,
        score: scorInitial(r),
      }));
    let adaugate = 0;
    for (let i = 0; i < noi.length; i += 500) {
      const { error } = await supabase
        .from("li_leads")
        .upsert(noi.slice(i, i + 500), { onConflict: "profile_url", ignoreDuplicates: true });
      if (error) {
        setMesaj({ tip: "eroare", text: `${mesajEroareLi(error)} Au intrat ${adaugate} lead-uri înainte de eroare.` });
        setLucreaza(false);
        await reincarca();
        return;
      }
      adaugate += Math.min(500, noi.length - i);
    }
    setLucreaza(false);
    setMesaj({
      tip: "succes",
      text: `Am adăugat ${adaugate} lead-uri noi. ${existente.size} erau deja în listă și au rămas neatinse.`,
    });
    setCitit(null);
    await reincarca();
  }

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="font-semibold text-echipa-text">Exportul conexiunilor din LinkedIn</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-echipa-muted">
          <li>În LinkedIn: Settings, Data privacy, Get a copy of your data, bifezi Connections.</li>
          <li>Linkul vine pe email în câteva minute și expiră în 72 de ore.</li>
          <li>Din arhivă tragi aici fișierul Connections.csv.</li>
        </ol>
        <p className="mt-3 text-sm text-amber-200">
          Cere exportul înainte de 20 decembrie 2026. După această dată LinkedIn scoate emailul, compania și funcția din fișier.
        </p>
        <p className="mt-2 text-sm text-echipa-muted">
          Emailurile din export se păstrează doar ca informație. Nu le folosim pentru cold email fără aviz juridic (Legea 506/2004).
        </p>
        <label className="mt-4 block">
          <span className="sr-only">Alege fișierul Connections.csv</span>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => void alegeFisier(e.target.files?.[0])}
            className="block w-full text-sm text-echipa-muted file:mr-3 file:rounded-xl file:border-0 file:bg-echipa-accent file:px-4 file:py-2 file:font-semibold file:text-echipa-bg"
          />
        </label>
      </Card>

      {mesaj && <Mesaj tip={mesaj.tip}>{mesaj.text}</Mesaj>}

      {citit && (
        <Card>
          <p className="text-sm text-echipa-text">
            <strong>{citit.nume}</strong>: {citit.bune.length} conexiuni valide
            {citit.duplicateInFisier > 0 && `, ${citit.duplicateInFisier} duplicate în fișier`}
            {citit.faraUrl > 0 && `, ${citit.faraUrl} fără profil valid`}.
          </p>

          <label className="mt-4 flex items-center gap-2 text-sm text-echipa-text">
            <input type="checkbox" checked={doarSegment} onChange={(e) => setDoarSegment(e.target.checked)} />
            Importă doar conexiunile care se potrivesc cu segmentul
          </label>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-echipa-text">Funcția sau compania conține (separate prin virgulă)</span>
              <input className="camp" value={cuvinte} onChange={(e) => setCuvinte(e.target.value)} />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-echipa-text">Numele segmentului</span>
              <input className="camp" value={segment} onChange={(e) => setSegment(e.target.value)} />
            </label>
          </div>

          <p className="mt-4 text-sm text-echipa-muted">
            Se vor importa <strong className="text-echipa-text">{deImportat.length}</strong> lead-uri. Cei deja în listă nu se dublează.
          </p>
          <div className="mt-3 max-h-72 overflow-auto rounded-xl border border-echipa-line/70">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-echipa-card-2 text-echipa-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">Nume</th>
                  <th className="px-3 py-2 font-medium">Funcție</th>
                  <th className="px-3 py-2 font-medium">Companie</th>
                  <th className="px-3 py-2 font-medium">Conectați din</th>
                </tr>
              </thead>
              <tbody>
                {deImportat.slice(0, 50).map((r) => (
                  <tr key={r.profile_url} className="border-t border-echipa-line/50">
                    <td className="px-3 py-2 text-echipa-text">
                      {r.first_name} {r.last_name}
                    </td>
                    <td className="px-3 py-2 text-echipa-muted">{r.position}</td>
                    <td className="px-3 py-2 text-echipa-muted">{r.company}</td>
                    <td className="px-3 py-2 text-echipa-muted">{r.connected_on ?? "?"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {deImportat.length > 50 && <p className="mt-2 text-xs text-echipa-muted">Se văd primele 50.</p>}
          <Buton className="mt-4" onClick={() => void importa()} disabled={lucreaza || !deImportat.length}>
            {lucreaza ? "Se importă..." : `Importă ${deImportat.length} lead-uri`}
          </Buton>
        </Card>
      )}
    </div>
  );
}
