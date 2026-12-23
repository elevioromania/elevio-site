"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const REVEAL = ".t-section, .rise, .surface, .panel, .roll, [data-r]";
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Mișcarea comună a site-ului, într-un singur loc:
 * - elementele din REVEAL primesc data-in când intră în ecran (stilurile sunt în globals.css);
 * - [data-loop]: animațiile din interior merg doar cât elementul se vede (primește data-live);
 * - [data-fill]: cuvintele se aprind pe rând, odată cu derularea.
 */
export default function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    const main = document.querySelector<HTMLElement>(".site main");
    if (!main) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          io.unobserve(e.target);
          (e.target as HTMLElement).dataset.in = "";
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    const live = new IntersectionObserver((entries) => {
      for (const e of entries) e.target.toggleAttribute("data-live", e.isIntersecting);
    });
    const scan = () => {
      main.querySelectorAll<HTMLElement>(REVEAL).forEach((el) => {
        if (el.dataset.in === undefined) io.observe(el);
      });
      main.querySelectorAll("[data-loop]").forEach((el) => live.observe(el));
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(main, { childList: true, subtree: true });

    let frame = 0;
    const onScroll = () => {
      frame = 0;
      const vh = innerHeight;
      main.querySelectorAll<HTMLElement>("[data-fill]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return;
        const p = clamp((vh * 0.88 - r.top) / (vh * 0.5 + r.height * 0.6));
        const words = el.children;
        for (let i = 0; i < words.length; i++) {
          (words[i] as HTMLElement).style.opacity = String(0.16 + 0.84 * clamp(p * (words.length + 3) - i));
        }
      });
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(onScroll);
    };
    onScroll();
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    return () => {
      io.disconnect();
      live.disconnect();
      mo.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("scroll", request);
      removeEventListener("resize", request);
    };
  }, [pathname]);

  return null;
}
