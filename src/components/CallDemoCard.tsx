const TURNS = [
  {
    who: "client",
    text: "Bună ziua! Aș vrea o masă pentru 4 persoane, diseară pe la 8.",
  },
  {
    who: "elevio",
    text: "Bună ziua! Verific imediat locurile disponibile… La 20:00 mai avem o masă liberă pentru 4 persoane. Vă rezerv?",
  },
  { who: "client", text: "Da, perfect, vă rog." },
  {
    who: "elevio",
    text: "Gata, rezervare confirmată, diseară la 20:00, 4 persoane. Vă așteptăm!",
  },
];

export default function CallDemoCard() {
  return (
    <div className="panel w-full max-w-md p-5 sm:p-7">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-elevio-accent opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-elevio-primary" />
          </span>
          <span className="font-semibold">
            Apel live · Restaurant Demo
          </span>
        </div>
        <span className="t-muted text-[0.95rem]">17:42</span>
      </div>

      <div className="mt-6 space-y-3">
        {TURNS.map((turn, i) => (
          <div
            key={i}
            className={`flex ${turn.who === "elevio" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-[1.35rem] px-4 py-2.5 text-base leading-snug ${
                turn.who === "elevio"
                  ? "rounded-br-md bg-elevio-primary text-white"
                  : "rounded-bl-md bg-(--site-surface) text-elevio-dark"
              }`}
            >
              {turn.text}
            </div>
          </div>
        ))}
      </div>

      <div className="t-muted mt-6 flex items-center gap-2 text-[0.95rem]">
        <span className="text-elevio-primary">●</span>
        Rezervare salvată automat, fără intervenție umană
      </div>
    </div>
  );
}
