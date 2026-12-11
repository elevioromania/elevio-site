"use client";

import { useMemo, useState } from "react";
import { Buton, Camp, Card, Mesaj } from "@/echipa/components/ui";
import { ZILE_FOLLOW_UP_IMPLICITE } from "@/echipa/lib/linkedin";
import { mesajEroareLi, type DateLi } from "@/echipa/lib/linkedin-client";
import { supabaseBrowser } from "@/echipa/lib/supabase-browser";

const PRAG_OPT_OUT = 5;

function procent(a: number, b: number) {
  return b ? Math.round((a / b) * 1000) / 10 : 0;
}

export default function Cifre({ date, reincarca }: { date: DateLi; reincarca: () => Promise<void> }) {
  const c = useMemo(() => {
    const trimise = date.mesaje.filter((m) => m.status === "trimis");
    const contactati = new Set(trimise.map((m) => m.lead_id));
    const rasp = date.raspunsuri.filter((r) => contactati.has(r.lead_id));
    const auRaspuns = new Set(rasp.map((r) => r.lead_id));
    const pozitivi = new Set(rasp.filter((r) => r.tip === "pozitiv").map((r) => r.lead_id));
    const negativi = new Set(rasp.filter((r) => r.tip === "negativ").map((r) => r.lead_id));
    const optOut = new Set(rasp.filter((r) => r.tip === "opt_out").map((r) => r.lead_id));
    const intalniri = new Set([
      ...rasp.filter((r) => r.intalnire_la).map((r) => r.lead_id),
      ...date.leaduri.filter((l) => l.status === "intalnire").map((l) => l.id),
    ]);
    // Pe versiunea de prompt a primului mesaj.
    const peVersiune = new Map<string, { trimise: number; raspunsuri: number }>();
    for (const m of trimise.filter((x) => x.pas === 1)) {
      const v = m.prompt_version ?? "manual";
      const r = peVersiune.get(v) ?? { trimise: 0, raspunsuri: 0 };
      r.trimise++;
      if (auRaspuns.has(m.lead_id)) r.raspunsuri++;
      peVersiune.set(v, r);
    }
    return {
      trimise: trimise.length,
      contactati: contactati.size,
      auRaspuns: auRaspuns.size,
      pozitivi: pozitivi.size,
      negativi: negativi.size,
      optOut: optOut.size,
      intalniri: intalniri.size,
      peVersiune: [...peVersiune.entries()],
    };
  }, [date]);

  const pOptOut = procent(c.optOut, c.contactati);
  const pNegative = procent(c.optOut + c.negativi, c.contactati);
  const cifre: [string, string, string?][] = [
    ["Mesaje trimise", String(c.trimise), `${c.contactati} lead-uri contactate`],
    ["Rată de răspuns", `${procent(c.auRaspuns, c.contactati)}%`, `${c.auRaspuns} au răspuns`],
    ["Răspunsuri pozitive", String(c.pozitivi), `${procent(c.pozitivi, c.contactati)}% din contactați`],
    ["Întâlniri", String(c.intalniri)],
    ["Opt-out", `${pOptOut}%`, `${c.optOut} lead-uri`],
  ];

  return (
    <div className="space-y-4">
      {c.contactati >= 10 && (pOptOut > PRAG_OPT_OUT || pNegative > PRAG_OPT_OUT) && (
        <Mesaj>
          Atenție: {pOptOut > PRAG_OPT_OUT ? `${pOptOut}% opt-out` : `${pNegative}% opt-out și răspunsuri negative`}, peste {PRAG_OPT_OUT}%. Oprește
          trimiterile câteva zile și schimbă mesajele sau segmentul. Prea multe refuzuri duc la raportări și restricții pe LinkedIn.
        </Mesaj>
      )}
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cifre.map(([eticheta, valoare, detaliu]) => (
          <Card key={eticheta}>
            <p className="text-xs uppercase tracking-wide text-echipa-muted">{eticheta}</p>
            <p className="mt-1 text-2xl font-bold text-echipa-text">{valoare}</p>
            {detaliu && <p className="mt-0.5 text-xs text-echipa-muted">{detaliu}</p>}
          </Card>
        ))}
      </div>

      {c.peVersiune.length > 0 && (
        <Card>
          <p className="text-sm font-medium text-echipa-text">Primul mesaj, pe versiunea de prompt</p>
          <table className="mt-2 w-full text-left text-sm">
            <thead className="text-echipa-muted">
              <tr>
                <th className="py-1 font-medium">Versiune</th>
                <th className="py-1 font-medium">Trimise</th>
                <th className="py-1 font-medium">Au răspuns</th>
              </tr>
            </thead>
            <tbody>
              {c.peVersiune.map(([v, r]) => (
                <tr key={v} className="border-t border-echipa-line/50 text-echipa-text">
                  <td className="py-1">{v}</td>
                  <td className="py-1">{r.trimise}</td>
                  <td className="py-1">
                    {r.raspunsuri} ({procent(r.raspunsuri, r.trimise)}%)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Setari date={date} reincarca={reincarca} />
    </div>
  );
}

function Setari({ date, reincarca }: { date: DateLi; reincarca: () => Promise<void> }) {
  const [plafon, setPlafon] = useState(String(date.setari.plafon_zilnic));
  const [zile, setZile] = useState(ZILE_FOLLOW_UP_IMPLICITE.map((z, i) => String(date.setari.zile_follow_up[i] ?? z)));
  const [mesaj, setMesaj] = useState<{ tip: "eroare" | "succes"; text: string } | null>(null);

  async function salveaza() {
    const p = Number(plafon);
    const z = zile.map(Number);
    if (!Number.isInteger(p) || p < 1 || p > 50) return setMesaj({ tip: "eroare", text: "Plafonul trebuie să fie între 1 și 50." });
    if (z.some((x, i) => !Number.isInteger(x) || x < 1 || x > 60 || (i > 0 && x <= z[i - 1]))) {
      return setMesaj({ tip: "eroare", text: "Zilele de follow-up: fiecare mai mare decât cea dinainte, maxim 60." });
    }
    const { error } = await supabaseBrowser()
      .from("li_setari")
      .update({ plafon_zilnic: p, zile_follow_up: z, actualizat_la: new Date().toISOString() })
      .eq("id", 1);
    if (error) return setMesaj({ tip: "eroare", text: mesajEroareLi(error) });
    setMesaj({ tip: "succes", text: "Setările au fost salvate." });
    await reincarca();
  }

  return (
    <Card>
      <p className="font-semibold text-echipa-text">Setări</p>
      <p className="mt-1 text-sm text-echipa-muted">
        Începe cu 20 de mesaje pe zi și crește încet, cu câte 5 pe săptămână, doar dacă nu apar avertismente. Zilele de follow-up se numără de la primul mesaj.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-4">
        <Camp eticheta="Plafon zilnic" htmlFor="li-plafon">
          <input id="li-plafon" type="number" min={1} max={50} className="camp" value={plafon} onChange={(e) => setPlafon(e.target.value)} />
        </Camp>
        {["Follow-up 1 după (zile)", "Follow-up 2 după (zile)", "Follow-up 3, alt subiect, după (zile)"].map((eticheta, i) => (
          <Camp key={eticheta} eticheta={eticheta} htmlFor={`li-zi${i + 2}`}>
            <input
              id={`li-zi${i + 2}`}
              type="number"
              min={1}
              max={60}
              className="camp"
              value={zile[i]}
              onChange={(e) => setZile(zile.map((v, j) => (j === i ? e.target.value : v)))}
            />
          </Camp>
        ))}
      </div>
      {mesaj && (
        <div className="mt-3">
          <Mesaj tip={mesaj.tip}>{mesaj.text}</Mesaj>
        </div>
      )}
      <Buton className="mt-3" onClick={() => void salveaza()}>
        Salvează setările
      </Buton>
    </Card>
  );
}
