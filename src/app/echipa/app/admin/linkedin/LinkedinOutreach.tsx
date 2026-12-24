"use client";

import { useCallback, useState } from "react";
import { Incarcare, Mesaj, TitluPagina } from "@/echipa/components/ui";
import { useIncarca, usePreferinta } from "@/echipa/lib/hooks";
import { incarcaTot, type DateLi } from "@/echipa/lib/linkedin-client";
import Cifre from "./Cifre";
import CoadaAzi from "./CoadaAzi";
import Drafturi from "./Drafturi";
import ImportConexiuni from "./ImportConexiuni";
import LeaduriLi from "./LeaduriLi";

const TABURI = [
  { id: "coada", eticheta: "Coada de azi" },
  { id: "drafturi", eticheta: "Drafturi" },
  { id: "leaduri", eticheta: "Lead-uri" },
  { id: "import", eticheta: "Import conexiuni" },
  { id: "cifre", eticheta: "Cifre și setări" },
] as const;
type Tab = (typeof TABURI)[number]["id"];
const IDURI = TABURI.map((t) => t.id);

export default function LinkedinOutreach() {
  const [tab, setTab] = usePreferinta<Tab>("li-tab", "coada", IDURI);
  const [date, setDate] = useState<DateLi | null>(null);

  const reincarca = useCallback(async () => {
    setDate(await incarcaTot());
  }, []);
  useIncarca(reincarca);

  const nrDrafturi = date?.mesaje.filter((m) => m.status === "draft").length ?? 0;

  return (
    <div>
      <TitluPagina
        titlu="Outreach pe LinkedIn"
        subtitlu="Aplicația pregătește mesajul, tu îl lipești și apeși Send în LinkedIn. Nimic nu se trimite automat."
      />
      <div role="tablist" aria-label="Secțiuni LinkedIn" className="mb-5 flex flex-wrap gap-2">
        {TABURI.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-xl border px-3.5 py-2 text-sm font-medium ${
              tab === t.id
                ? "border-echipa-accent bg-echipa-accent/15 text-echipa-text"
                : "border-echipa-line text-echipa-muted hover:text-echipa-text"
            }`}
          >
            {t.eticheta}
            {t.id === "drafturi" && nrDrafturi > 0 && <span className="ml-1.5 text-echipa-accent">{nrDrafturi}</span>}
          </button>
        ))}
      </div>

      {!date ? (
        <Incarcare />
      ) : date.eroare ? (
        <Mesaj>{date.eroare}</Mesaj>
      ) : tab === "coada" ? (
        <CoadaAzi date={date} reincarca={reincarca} />
      ) : tab === "drafturi" ? (
        <Drafturi date={date} reincarca={reincarca} />
      ) : tab === "leaduri" ? (
        <LeaduriLi date={date} reincarca={reincarca} />
      ) : tab === "import" ? (
        <ImportConexiuni reincarca={reincarca} />
      ) : (
        <Cifre date={date} reincarca={reincarca} />
      )}
    </div>
  );
}
