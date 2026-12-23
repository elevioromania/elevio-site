"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";

const NAV_LINKS = [
  { href: "/", label: "Acasă" },
  { href: "/preturi", label: "Prețuri" },
  { href: "/despre", label: "Despre" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const pathname = usePathname();
  // Meniul mobil rămâne deschis doar pe pagina pe care a fost deschis:
  // la navigare se închide singur, fără setState într-un efect.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    // Doar pe <html>: și pe <body>, meniul lipit de sus ar sări din ecran.
    const root = document.documentElement;
    root.style.overflow = "hidden";
    // Cât meniul acoperă ecranul, tastatura și cititorul de ecran rămân în el.
    const behind = [...document.querySelectorAll<HTMLElement>(".site > :not(header)")].filter((n) => !n.inert);
    behind.forEach((n) => (n.inert = true));
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenOn(null);
      button.current?.focus();
    };
    // Telefonul întors pe orizontală: apare meniul mare, cel mobil se închide.
    const big = matchMedia("(min-width: 768px)");
    const onBig = () => big.matches && setOpenOn(null);
    addEventListener("keydown", onKey);
    big.addEventListener("change", onBig);
    return () => {
      root.style.overflow = "";
      behind.forEach((n) => (n.inert = false));
      removeEventListener("keydown", onKey);
      big.removeEventListener("change", onBig);
    };
  }, [open]);

  // Peste povestea din deschidere meniul e transparent; HeroStory pune data-on-blue pe fiecare element cât are albastru în spate.
  const [clear, setClear] = useState(pathname === "/");
  useEffect(() => {
    const check = () => {
      const stage = document.querySelector(".story > *");
      setClear(stage ? stage.getBoundingClientRect().top > -4 : scrollY < 8);
    };
    check();
    addEventListener("scroll", check, { passive: true });
    return () => removeEventListener("scroll", check);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      data-header=""
      data-open={open ? "" : undefined}
      className={`site-header sticky top-0 z-50 ${
        open ? "bg-white" : clear ? "" : "bg-white/80 shadow-[0_1px_0_rgb(10_60_140/0.07)] backdrop-blur-xl backdrop-saturate-150"
      }`}
    >
      <div className="container-elevio flex h-[var(--nav)] items-center justify-between">
        <Logo className="md:w-44" onClick={() => setOpenOn(null)} />

        <nav aria-label="Meniu principal" className="hidden items-center gap-9 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`py-2 text-[0.95rem] transition-opacity hover:opacity-100 ${
                isActive(link.href) ? "font-semibold" : "opacity-75"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden justify-end md:flex md:w-44">
          <Link href="/demo" className="btn btn-sm btn-primary">
            Cere un demo
          </Link>
        </div>

        <button
          ref={button}
          type="button"
          aria-label={open ? "Închide meniul" : "Deschide meniul"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpenOn(open ? null : pathname)}
          className="-mr-2 flex h-11 w-11 items-center justify-center md:hidden"
        >
          <span className="relative block h-3 w-5" aria-hidden="true">
            <span
              className={`absolute inset-x-0 top-0 h-[2px] rounded-full bg-current transition-transform duration-200 ${
                open ? "translate-y-[5px] rotate-45" : ""
              }`}
            />
            <span
              className={`absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-current transition-transform duration-200 ${
                open ? "-translate-y-[5px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </div>

      <div
        id="mobile-menu"
        className={`absolute inset-x-0 top-[var(--nav)] h-[calc(100dvh-var(--nav))] overflow-y-auto overscroll-contain bg-white md:hidden ${
          open ? "block" : "hidden"
        }`}
      >
        <nav aria-label="Meniu mobil" className="container-elevio flex min-h-full flex-col pb-[max(2rem,env(safe-area-inset-bottom))] pt-4">
          {NAV_LINKS.map((link, i) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpenOn(null)}
              aria-current={isActive(link.href) ? "page" : undefined}
              style={{ animationDelay: `${i * 0.05}s` }}
              className={`intro-fade py-3 text-[2rem] font-[560] leading-tight tracking-[-0.04em] ${
                isActive(link.href) ? "text-elevio-primary" : "text-elevio-dark"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link href="/demo" onClick={() => setOpenOn(null)} className="btn btn-primary mt-auto shrink-0">
            Cere un demo
          </Link>
        </nav>
      </div>
    </header>
  );
}
