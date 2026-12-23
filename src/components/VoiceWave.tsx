"use client";

import { useEffect, useRef, type RefObject } from "react";

const BLUE = [18, 122, 245];

/**
 * Vocea, desenată ca o pânză de linii. `energy` (0-1) vine din scenă: liniște, sonerie, vorbire.
 * `white` (0-1) spune cât de albe sunt liniile: 0 pe fundal alb, 1 pe albastru.
 */
export default function VoiceWave({
  energy,
  white,
  className = "",
}: {
  energy?: RefObject<number>;
  white?: RefObject<number>;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Pe ecrane mici: mai puține linii și jumătate din cadre, ca telefonul să rămână liber pentru derulare.
    const small = innerWidth < 900;
    const LINES = small ? 11 : 20;
    const FRAME = small ? 30 : 0;
    let w = 0;
    let h = 0;
    let raf = 0;
    let level = 0.5;
    let last = 0;

    let visible = false;
    let ready = calm;

    const paint = (ms: number) => {
      const t = ms / 1000;
      level += ((energy?.current ?? 0.5) - level) * (small ? 0.12 : 0.06);
      ctx.clearRect(0, 0, w, h);
      const m = white?.current ?? 1;
      const rgb = BLUE.map((c) => Math.round(c + (255 - c) * m)).join();
      // Marginile se topesc din culoarea liniei: o mască CSS ar fi refăcută la fiecare cadru.
      const ink = ctx.createLinearGradient(0, 0, w, 0);
      ink.addColorStop(0, `rgba(${rgb},0)`);
      ink.addColorStop(0.18, `rgba(${rgb},1)`);
      ink.addColorStop(0.82, `rgba(${rgb},1)`);
      ink.addColorStop(1, `rgba(${rgb},0)`);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.1;
      const step = Math.max(small ? 10 : 8, w / 120);
      // Vorbirea nu e constantă: amplitudinea respiră ca silabele.
      const speech = 0.72 + 0.28 * Math.sin(t * 5.1) * Math.sin(t * 2.3 + 1);
      for (let l = 0; l < LINES; l++) {
        const k = l / (LINES - 1);
        ctx.globalAlpha = (small ? 0.1 : 0.08) + (small ? 0.42 : 0.36) * (1 - Math.abs(k - 0.5) * 2);
        ctx.beginPath();
        for (let x = 0; x <= w + step; x += step) {
          const u = x / w;
          const env = Math.sin(Math.PI * Math.min(1, u)) ** 1.6;
          const y =
            Math.sin(u * 7.5 + t * 0.9 + k * 2.4) * 0.55 +
            Math.sin(u * 13 - t * 1.4 + k * 3.6) * 0.28 +
            Math.sin(u * 25 + t * 2.6 + k * 1.5) * 0.17 * level;
          const py = h / 2 + y * env * h * 0.44 * (0.06 + level * 0.94) * speech * (0.45 + k * 0.75);
          if (x) ctx.lineTo(x, py);
          else ctx.moveTo(x, py);
        }
        ctx.stroke();
      }
    };
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      if (energy?.current === 0 || ms - last < FRAME) return;
      last = ms;
      paint(ms);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (visible && ready && !calm) raf = requestAnimationFrame(loop);
    };

    const size = () => {
      const dpr = Math.min(small ? 1.25 : 1.5, devicePixelRatio || 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Prima imagine apare imediat; mișcarea pornește când pagina s-a încărcat.
      paint(calm ? 1200 : performance.now());
    };
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      run();
    });
    io.observe(canvas);
    const wake = setTimeout(() => {
      ready = true;
      run();
    }, performance.now() < 4000 ? 1600 : 0);
    return () => {
      clearTimeout(wake);
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [energy, white]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
