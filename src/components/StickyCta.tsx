"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const OFF = ["/demo", "/contact", "/termeni", "/confidentialitate", "/cookies"];

/** Pe telefon, butonul de demo rămâne la îndemână după deschidere și dispare lângă final sau formular. */
export default function StickyCta() {
  const pathname = usePathname();
  const [on, setOn] = useState(false);
  // Alt buton de demo e deja pe ecran: nu arătăm două la fel.
  const [twin, setTwin] = useState(false);
  // Pe paginile de industrii, butonul din pagină alege deja domeniul în formular.
  const [href, setHref] = useState("/demo");
  const off = OFF.includes(pathname);

  useEffect(() => {
    if (off) return;
    const twins = document.querySelectorAll('main a.btn[href^="/demo"]');
    const check = () => {
      setHref(twins[0]?.getAttribute("href") ?? "/demo");
      const story = document.querySelector(".story");
      const start = story ? story.getBoundingClientRect().bottom < innerHeight * 0.6 : scrollY > innerHeight * 0.9;
      const footer = document.querySelector("footer");
      setOn(start && (!footer || footer.getBoundingClientRect().top > innerHeight * 1.7));
    };
    check();
    addEventListener("scroll", check, { passive: true });
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen[e.isIntersecting ? "add" : "delete"](e.target);
      setTwin(seen.size > 0);
    });
    twins.forEach((a) => io.observe(a));
    return () => {
      removeEventListener("scroll", check);
      io.disconnect();
    };
  }, [pathname, off]);

  if (off) return null;
  const visible = on && !twin;
  return (
    <div
      inert={!visible}
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 bg-linear-to-t from-white from-35% to-transparent px-4 pt-8 pb-[max(1rem,env(safe-area-inset-bottom))] transition-[transform,opacity] duration-500 ease-[var(--out)] md:hidden ${
        visible ? "" : "translate-y-full opacity-0"
      }`}
    >
      <Link href={href} className="btn btn-primary pointer-events-auto w-full">
        Cere un demo gratuit
      </Link>
    </div>
  );
}
