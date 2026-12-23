"use client";

import { useState } from "react";
import { FAQ_ITEMS } from "@/lib/faq";

export default function FAQ() {
  // Pot sta deschise mai multe: altfel întrebarea atinsă sare de sub deget când se închide cea de sus.
  const [open, setOpen] = useState<number[]>([0]);

  return (
    <div className="space-y-2.5">
      {FAQ_ITEMS.map((item, i) => {
        const isOpen = open.includes(i);
        return (
          <div key={item.q} className={`rounded-[1.25rem] transition-colors duration-300 ${isOpen ? "bg-[#e6f1fd]" : "bg-[var(--site-surface)]"}`}>
            <h3>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? open.filter((n) => n !== i) : [...open, i])}
                aria-expanded={isOpen}
                aria-controls={`raspuns-${i}`}
                className="flex w-full cursor-pointer items-center justify-between gap-6 px-5 py-5 text-left text-[1.125rem] sm:px-7 sm:text-[1.2rem] font-semibold leading-snug tracking-[-0.02em]"
              >
                <span className="text-balance">{item.q}</span>
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className={`h-6 w-6 shrink-0 text-elevio-primary transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            </h3>
            {/* Răspunsul e mereu în HTML (Google îl citește, la fel ca FAQPage din schema); doar se ascunde vizual. */}
            <div id={`raspuns-${i}`} data-open={isOpen ? "" : undefined} className="fold">
              <div>
                <p className="max-w-2xl px-5 pb-6 text-elevio-dark/80 sm:px-7">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
