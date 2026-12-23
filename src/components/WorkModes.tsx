"use client";

import { useState } from "react";

const DAYS = ["Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă", "Duminică"];
const OPEN = 9;
const CLOSE = 18;

const MODES = [
  {
    title: "Recepție completă",
    text: "Elevio preia toate apelurile, tot timpul. Recepția e 100% automatizată, non-stop, fără nicio pauză.",
  },
  {
    title: "Recepție de rezervă",
    text: "Elevio intervine doar când echipa ta nu poate răspunde: în afara programului, în weekend sau în pauză. Linia rămâne mereu acoperită, fără să înlocuiești pe nimeni.",
  },
];

export default function WorkModes() {
  const [mode, setMode] = useState(1);

  return (
    <section className="section-y !pt-0">
      <div className="container-elevio">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="t-section">Alegi cum lucrează Elevio pentru tine.</h2>
          <div role="group" aria-label="Modul de lucru" className="tabs mt-8">
            {MODES.map((m, i) => (
              <button key={m.title} type="button" aria-pressed={i === mode} onClick={() => setMode(i)}>
                <span className="hidden sm:inline">{m.title}</span>
                <span className="sm:hidden">{i ? "De rezervă" : "Completă"}</span>
              </button>
            ))}
            <i
              aria-hidden="true"
              className="tabs-line w-1/2"
              style={{ transform: `translateX(${mode * 100}%)` }}
            />
          </div>
          {/* Ambele texte ocupă aceeași celulă, ca pagina să nu sară la schimbare. */}
          <div className="mt-6 grid">
            {MODES.map((m, i) => (
              <p
                key={m.title}
                aria-hidden={i !== mode}
                className={`t-lead col-start-1 row-start-1 transition-opacity duration-300 ${i === mode ? "" : "opacity-0"}`}
              >
                {m.text}
              </p>
            ))}
          </div>
        </div>

        <figure data-r="" className="surface mx-auto mt-12 max-w-5xl px-4 py-7 sm:px-10 sm:py-10">
          <div className="grid grid-cols-[2.2rem_1fr] items-center gap-x-3 gap-y-2 sm:grid-cols-[6rem_1fr] sm:gap-y-2.5">
            {DAYS.map((day, d) => (
              <div key={day} className="contents">
                <span className="text-[0.95rem] font-medium">
                  <span className="hidden sm:inline">{day}</span>
                  <span className="sm:hidden">{day.slice(0, 2)}</span>
                </span>
                <span className="flex h-7 gap-[2px] sm:h-9 sm:gap-1" aria-hidden="true">
                  {Array.from({ length: 24 }, (_, h) => {
                    const team = mode === 1 && d < 5 && h >= OPEN && h < CLOSE;
                    return (
                      <i
                        key={h}
                        className={`cell flex-1 rounded-[3px] transition-[background-color,transform] duration-500 sm:rounded-md ${
                          team ? "bg-[#c4dcf7]" : "bg-elevio-primary"
                        }`}
                        style={{ transitionDelay: `${h * 16 + d * 40}ms` }}
                      />
                    );
                  })}
                </span>
              </div>
            ))}
            <span />
            <span className="t-muted flex justify-between text-[0.9rem] tabular-nums" aria-hidden="true">
              <span>00</span>
              <span>06</span>
              <span>12</span>
              <span>18</span>
              <span>24</span>
            </span>
          </div>
          <figcaption className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.95rem]">
            <span className="flex items-center gap-2">
              <i className="h-3.5 w-3.5 rounded bg-elevio-primary" /> Răspunde Elevio
            </span>
            <span className={`flex items-center gap-2 transition-opacity ${mode === 1 ? "" : "opacity-0"}`}>
              <i className="h-3.5 w-3.5 rounded bg-[#c4dcf7]" /> Răspunde echipa ta
            </span>
            <span className="t-muted sm:ml-auto">Exemplu: program de luni până vineri, <span className="whitespace-nowrap">9:00 - 18:00</span></span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
