"use client";

import { useEffect, useRef, type ReactNode } from "react";
import VoiceWave from "./VoiceWave";

const TALK = [
  { who: "client", text: "Bună seara! Mă doare o măsea. Aveți ceva liber mâine?" },
  { who: "elevio", text: "Îmi pare rău să aud. Mâine la 10:30 este liber. Vă programez?" },
  { who: "client", text: "Da, vă rog. Andreea Pop." },
  { who: "elevio", text: "V-am programat mâine, la 10:30. Vă așteptăm!" },
];
/** Momentul din derulare în care apare fiecare replică. */
const TALK_AT = [0.33, 0.41, 0.5, 0.57];

const CAPTIONS = [
  { title: "21:47. Clinica e închisă.", text: "Telefonul sună oricum.", from: 0.14, to: 0.28 },
  { title: "Elevio răspunde.", text: "Înțelege ce vrea clientul și caută loc în calendar.", from: 0.3, to: 0.65 },
  { title: "Dimineață, programarea e deja în calendar.", text: "Fișa apelului te așteaptă pe email.", from: 0.7, to: 2, day: true },
];

const SLOTS = [
  ["09:00", "Control"],
  ["09:30", "Igienizare"],
  ["10:30", ""],
  ["11:30", "Consultație"],
  ["12:00", "Control"],
];

/** Povestea are textul în stânga: ecrane late sau telefon ținut pe lat. */
const WIDE = "(min-width: 900px), (orientation: landscape) and (max-height: 500px)";
/** Telefonul iese din ecran în jos: pe telefoane, ca textul din el să se citească. */
const BLEED = "(max-width: 599px), (orientation: landscape) and (max-height: 500px)";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2);
const seg = (p: number, a: number, b: number) => ease(clamp((p - a) / (b - a)));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Deschiderea: un apel întreg, de la sonerie la programare, condus de derulare.
 * Pagina începe albă. Soneria se întinde din telefon ca un val albastru, iar dimineața
 * (programarea făcută) aduce albul înapoi, tot din telefon.
 */
export default function HeroStory({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const energy = useRef(0.55);
  const white = useRef(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const $ = (k: string) => el.querySelector<HTMLElement>(`[data-k="${k}"]`)!;
    // Logo-ul, linkurile și butoanele din meniu: fiecare își schimbă culoarea când trece valul peste el.
    const items = [...document.querySelectorAll<HTMLElement>("[data-header] > div:first-child :is(a, button)")];
    let spots: { n: HTMLElement; x: number; y: number }[] = [];
    let barBlue = false;
    const bar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const stage = $("stage");
    const intro = $("intro");
    const blue = $("blue");
    const morning = $("morning");
    const fade = $("fade");
    const phone = $("phone");
    const ring = $("ring");
    const call = $("call");
    const cal = $("cal");
    const talk = $("talk");
    const booking = $("booking");
    const captions = [...el.querySelectorAll<HTMLElement>("[data-caption]")];
    const lines = [...talk.children] as HTMLElement[];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let p = -1;
    let raf = 0;
    let last = 0;

    // Toate măsurătorile se fac aici, nu la fiecare cadru. `vh` e ecranul cu bara browserului
    // vizibilă, `full` e ecranul întreg: așa nimic nu sare când bara se ascunde la derulare.
    let vw = 0, vh = 0, full = 0, tall = 0, travel = 1;
    let wide = false, bleed = false;
    let size = 1, k0 = 1, c0 = 0, c1 = 0, base = 0, talkRoom = 0;
    let lineH: number[] = [];
    const measure = () => {
      wide = matchMedia(WIDE).matches;
      bleed = matchMedia(BLEED).matches;
      vw = el.clientWidth;
      vh = intro.offsetHeight;
      full = stage.offsetHeight;
      travel = Math.max(1, el.offsetHeight - full);
      tall = phone.offsetHeight;
      const top = phone.offsetTop;
      base = top + tall / 2;
      if (bleed) {
        // Pe telefon, aparatul e la mărime reală și iese din ecran în jos.
        size = k0 = 1;
        // Nu urcă peste butoane, nici pe ecrane foarte mici sau cu text mărit.
        const text = (intro.firstElementChild as HTMLElement).offsetHeight + 8;
        c0 = (wide ? vh * 1.02 : Math.max(vh * 0.76, text)) + tall / 2;
        c1 = base;
      } else {
        k0 = wide ? 1.12 : 1.25;
        size = Math.min(k0, (vh - (wide ? 150 : 270)) / tall);
        c0 = vh * (wide ? 0.665 : 0.76) + (tall / 2) * k0;
        c1 = wide ? vh / 2 + 24 : vh - (tall / 2) * size - 18;
      }
      spots = items.map((n) => {
        const a = (n.firstElementChild ?? n).getBoundingClientRect();
        const b = (n.lastElementChild ?? n).getBoundingClientRect();
        return { n, x: (a.left + b.right) / 2, y: (a.top + a.bottom) / 2 };
      });
      lineH = lines.map((l) => l.offsetHeight + 16);
      talkRoom = talk.parentElement!.clientHeight;
    };

    const show = (n: HTMLElement, o: number, y = 0) => {
      n.style.opacity = o.toFixed(3);
      n.style.visibility = o < 0.01 ? "hidden" : "visible";
      n.style.transform = calm ? "" : `translate3d(0,${y.toFixed(1)}px,0)`;
    };
    const circle = (t: number, far: number, x: number, y: number) =>
      t >= 1 ? "none" : `circle(${(t * far).toFixed(0)}px at ${x.toFixed(0)}px ${y.toFixed(0)}px)`;

    const paint = (bottom: number) => {
      const out = seg(p, 0.02, 0.14);
      show(intro, p < 0.135 ? 1 : 0, -70 * out);

      // Telefonul: întâi stă culcat, sub titlu, apoi se ridică și vine în față.
      const up = seg(p, 0.01, 0.2);
      const x = wide ? vw * 0.2 * up : 0;
      const cy = mix(c0, c1, up);
      const float = seg(p, 0.2, 1);
      phone.style.transform =
        `translate(-50%,0) translate3d(${x.toFixed(1)}px,${(cy - base).toFixed(1)}px,0) scale(${mix(k0, size, up).toFixed(3)}) ` +
        (calm ? "" : `rotateX(${mix(34, 0, up).toFixed(2)}deg) rotateY(${mix(0, wide ? mix(-17, 13, float) : 0, up).toFixed(2)}deg)`);

      // Valurile pornesc din centrul telefonului și acoperă tot ecranul.
      const cx = vw / 2 + x;
      const far = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, full - cy)) + 40;
      const spread = seg(p, 0.025, 0.15);
      const dawn = seg(p, 0.63, 0.74);
      if (calm) {
        blue.style.opacity = String(spread);
        morning.style.opacity = String(dawn);
        blue.style.clipPath = morning.style.clipPath = "none";
      } else {
        blue.style.clipPath = circle(spread, far, cx, cy);
        morning.style.clipPath = circle(dawn, far, cx, cy);
      }
      fade.style.opacity = bleed ? seg(p, 0.7, 0.8).toFixed(3) : "0";
      const isBlue = (x: number, y: number) => {
        const d = Math.hypot(cx - x, cy - y);
        return bottom > 60 && spread * far > d && dawn * far < d;
      };
      for (const s of spots) s.n.toggleAttribute("data-on-blue", isBlue(s.x, s.y));
      // Bara browserului de pe telefon ia culoarea scenei.
      const top = isBlue(vw / 2, 0);
      if (bar && top !== barBlue) {
        barBlue = top;
        bar.content = top ? "#0057cf" : "#ffffff";
      }
      white.current = Math.min(seg(p, 0.05, 0.12), 1 - dawn);

      const answered = seg(p, 0.27, 0.31);
      const booked = seg(p, 0.65, 0.72);
      show(ring, 1 - answered);
      ring.toggleAttribute("data-ringing", p < 0.29);
      show(call, answered);
      // Calendarul urcă peste conversație, ca o fereastră nouă.
      show(cal, booked > 0 ? 1 : 0, (1 - booked) * tall);

      // Pornim de la spațiul de sus al listei, ca ultima replică să nu fie tăiată.
      let shift = 14;
      lines.forEach((line, i) => {
        const t = seg(p, TALK_AT[i], TALK_AT[i] + 0.05);
        line.style.opacity = String(t * (TALK_AT[i + 1] ? mix(1, 0.45, seg(p, TALK_AT[i + 1], TALK_AT[i + 1] + 0.05)) : 1));
        line.style.transform = calm ? "" : `translateY(${(1 - t) * 26}px)`;
        shift += t * lineH[i];
      });
      talk.style.transform = `translateY(${Math.min(0, talkRoom - shift).toFixed(1)}px)`;

      const drop = seg(p, 0.75, 0.84);
      booking.style.opacity = String(drop);
      booking.style.transform = calm ? "" : `translateY(${(1 - drop) * -70}px) scale(${mix(1.18, 1, drop)})`;

      captions.forEach((c, i) => {
        const { from, to } = CAPTIONS[i];
        const a = seg(p, from, from + 0.05);
        const b = seg(p, to - 0.03, to);
        show(c, a * (1 - b), (1 - a) * 60 - b * 60);
      });

      // Zero oprește desenul undelor: dimineața sunt oricum acoperite.
      energy.current = p < 0.12 ? 0.55 : p < 0.29 ? 0.3 : p < 0.66 ? 1 : dawn < 1 ? 0.1 : 0;
    };

    const tick = (now: number) => {
      const r = el.getBoundingClientRect();
      const goal = clamp(-r.top / travel);
      // Aceeași viteză și pe ecranele de 120 Hz.
      const step = 1 - 0.86 ** (Math.min(50, now - last) / 16.7);
      last = now;
      p = p < 0 || calm ? goal : p + (goal - p) * step;
      if (Math.abs(goal - p) < 0.0004) p = goal;
      paint(r.bottom);
      raf = p === goal ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (raf) return;
      last = performance.now() - 16;
      raf = requestAnimationFrame(tick);
    };
    measure();
    tick(performance.now());
    const ro = new ResizeObserver(() => {
      measure();
      wake();
    });
    ro.observe(el);
    ro.observe(talk);
    addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("scroll", wake);
      items.forEach((n) => n.removeAttribute("data-on-blue"));
      if (bar) bar.content = "#ffffff";
    };
  }, []);

  return (
    <section ref={root} className="story relative -mt-[var(--nav)]">
      <div data-k="stage" className="sticky top-0 h-[var(--l)] overflow-hidden [perspective:1500px]">
        <div className="story-day absolute inset-0" />
        <div data-k="intro" className="absolute inset-x-0 top-0 h-[var(--s)]">
          {children}
        </div>
        <div data-k="blue" aria-hidden="true" className="story-blue pointer-events-none absolute inset-0 [clip-path:circle(0px)]" />
        <VoiceWave energy={energy} white={white} className="pointer-events-none absolute inset-x-0 top-[calc(var(--s)*var(--wave))] h-[calc(var(--s)*0.58)] w-full" />
        <div data-k="morning" aria-hidden="true" className="story-morning pointer-events-none absolute inset-0 [clip-path:circle(0px)]" />

        {CAPTIONS.map((c) => (
          <div
            key={c.title}
            data-caption=""
            className={`story-hidden container-elevio pointer-events-none absolute inset-x-0 top-[calc(var(--nav)+0.75rem)] text-center wide:top-1/2 wide:text-left ${
              c.day ? "" : "text-white"
            }`}
          >
            <div className="wide:w-[47%] wide:-translate-y-1/2">
              <p className="text-balance text-[clamp(min(1.9rem,8vw),4.6vw,4.1rem)] font-[560] leading-[1.05] tracking-[-0.042em]">{c.title}</p>
              <p className={`mt-2.5 text-balance text-[clamp(1.0625rem,1.6vw,1.4rem)] leading-snug min-[900px]:mt-6 ${c.day ? "t-muted" : "text-white/85"}`}>
                {c.text}
              </p>
            </div>
          </div>
        ))}

        <div data-k="phone" data-loop="" className="phone pointer-events-none absolute left-1/2 will-change-transform">
          <div className="h-full rounded-[3.5rem] bg-[#0a1d3a] p-[10px] shadow-[inset_0_0_0_2px_#8fc4ff,inset_0_0_0_4px_#12407f,0_34px_60px_-26px_rgb(0_50_140/0.6)]">
            <div className="relative h-full overflow-hidden rounded-[2.9rem] bg-white">
              <span className="absolute left-1/2 top-3 z-20 h-[28px] w-[92px] -translate-x-1/2 rounded-full bg-[#0a1d3a]" />

              {/* 1. Sună */}
              <div data-k="ring" data-ringing="" className="ringing absolute inset-0 flex flex-col items-center bg-[radial-gradient(120%_70%_at_50%_0%,#5cb8ff_0%,#0a6cf0_52%,#0050c4_100%)] pb-[calc(var(--bleed)+3rem)] pt-[var(--ring-top)] text-white">
                <p className="text-[1.05rem] text-white/85">Clinica ta</p>
                <p className="mt-1 text-[2rem] font-semibold tracking-[-0.03em]">Apel nou</p>
                <p className="mt-1 text-white/85">în afara programului</p>
                <div className="relative mt-auto flex h-24 w-24 items-center justify-center">
                  <i className="ring-pulse" />
                  <i className="ring-pulse [animation-delay:.7s]" />
                  <span className="ring-key relative flex h-[76px] w-[76px] items-center justify-center rounded-full bg-white text-[#0066e6]">
                    <svg viewBox="0 0 24 24" className="h-9 w-9" fill="currentColor" aria-hidden="true">
                      <path d="M6.6 3h2.2c.5 0 .9.3 1 .8l.8 3.300c.1.4 0 .8-.3 1.100L8.5 9.900a13 13 0 0 0 5.6 5.600l1.7-1.800c.3-.3.7-.4 1.1-.3l3.3.8c.5.1.8.5.8 1v2.200c0 2-1.6 3.6-3.6 3.600C9.5 21 3 14.5 3 6.6 3 4.6 4.6 3 6.6 3z" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* 2. Vorbește */}
              <div data-k="call" className="story-hidden absolute inset-0 flex flex-col px-6 pb-[calc(var(--bleed)+2rem)] pt-14 sm:pt-16">
                <div className="flex items-center justify-between text-[0.95rem]">
                  <span className="font-semibold">Elevio</span>
                  <span className="flex h-6 items-center gap-[3px]" aria-hidden="true">
                    {[40, 75, 100, 60, 90, 50, 30].map((h, i) => (
                      <i key={i} className="wave-bar w-[3px] rounded-full bg-elevio-primary" style={{ height: `${h}%`, animationDelay: `${-i * 0.19}s` }} />
                    ))}
                  </span>
                </div>
                <div className="relative mt-5 min-h-0 flex-1 overflow-hidden [mask-image:linear-gradient(180deg,transparent,#000_14%)]">
                  <div data-k="talk" className="absolute inset-x-0 top-0 space-y-4 pt-6">
                    {TALK.map((t) => (
                      <p key={t.text} className="text-[1.3rem] font-semibold leading-[1.25] tracking-[-0.02em]">
                        <span className={`mb-1 block text-[0.8rem] font-semibold tracking-normal ${t.who === "elevio" ? "text-elevio-primary" : "text-elevio-dark/60"}`}>
                          {t.who === "elevio" ? "Elevio" : "Client"}
                        </span>
                        {t.text}
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3. Programarea */}
              <div data-k="cal" className="story-hidden absolute inset-0 rounded-t-[1.75rem] bg-white px-5 pt-14 shadow-[0_-18px_44px_-10px_rgb(0_60_160/0.3)] sm:pt-16">
                <p className="text-[0.95rem] font-semibold text-elevio-primary">Mâine</p>
                <p className="text-[1.75rem] font-semibold tracking-[-0.035em]">Calendar</p>
                <dl className="mt-3 sm:mt-4">
                  {SLOTS.map(([hour, name]) => (
                    <div key={hour} className="flex h-[var(--slot)] gap-3 border-t border-elevio-border pt-2 text-[0.9rem]">
                      <dt className="w-11 shrink-0 tabular-nums text-elevio-dark/60">{hour}</dt>
                      {name ? (
                        <dd className="h-[calc(var(--slot)-1.35rem)] flex-1 rounded-lg bg-elevio-secondary px-3 py-2 text-elevio-dark/70">{name}</dd>
                      ) : (
                        <dd data-k="booking" className="h-[calc(var(--slot)-0.6rem)] max-h-[60px] flex-1 rounded-lg bg-elevio-primary px-3 py-1.5 leading-tight sm:py-2 text-white shadow-[0_14px_30px_-8px_rgb(0_100_255/0.6)]">
                          <span className="block text-[1rem] font-semibold">Andreea Pop</span>
                          <span className="mt-0.5 block text-white/85">Durere de măsea</span>
                        </dd>
                      )}
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Pe telefon, aparatul iese din ecran: la final se topește în pagina albă. */}
        <div data-k="fade" aria-hidden="true" className="story-fade pointer-events-none absolute inset-x-0 bottom-0 opacity-0" />
      </div>
    </section>
  );
}
