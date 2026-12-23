import Link from "next/link";

function LayersMark({ className }: { className?: string }) {
  return (
    <svg viewBox="12 8 76 68" className={className} aria-hidden="true">
      <polygon points="16,58 50,44 84,58 50,72" fill="#0a63d1" />
      <polygon points="16,42 50,28 84,42 50,56" fill="#2b95ea" />
      <polygon points="16,26 50,12 84,26 50,40" fill="#6fcbf8" />
    </svg>
  );
}

export default function Logo({ className = "", onClick }: { className?: string; onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="Elevio AI, pagina principală"
      title="Elevio AI"
      className={`flex min-h-11 items-center gap-2 text-[1.2rem] font-semibold tracking-[-0.04em] ${className}`}
    >
      <LayersMark className="logo-mark h-6 w-7 shrink-0" />
      <span>Elevio</span>
    </Link>
  );
}
