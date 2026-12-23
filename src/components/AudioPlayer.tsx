"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

// Forma de undă reală a înregistrării agent-call-sample.mp3 (RMS pe 120 de segmente).
// Dacă schimbi fișierul audio, recalculează valorile și durata.
const PEAKS = [92, 81, 93, 92, 90, 92, 91, 89, 86, 93, 75, 81, 85, 90, 93, 83, 23, 11, 90, 87, 91, 84, 86, 76, 91, 27, 11, 90, 86, 91, 94, 87, 89, 90, 91, 82, 92, 74, 11, 81, 89, 92, 86, 59, 91, 87, 81, 98, 88, 66, 11, 11, 92, 84, 89, 89, 93, 87, 91, 82, 90, 91, 84, 81, 87, 11, 11, 89, 88, 91, 87, 88, 86, 81, 11, 12, 90, 91, 92, 89, 42, 89, 12, 11, 89, 90, 89, 90, 89, 90, 80, 89, 92, 89, 91, 85, 92, 92, 84, 84, 90, 79, 11, 11, 92, 88, 88, 88, 88, 95, 87, 91, 82, 41, 11, 87, 84, 91, 75, 91];
const SAMPLE_DURATION = 78.27;

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function AudioPlayer({ src }: { src: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const before = useRef(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(SAMPLE_DURATION);
  const progress = time / duration;

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) audio.pause();
    else
      audio.play().catch((e: DOMException) => {
        // Pauză apăsată cât se încărca: nu e o eroare.
        if (e.name !== "AbortError") setFailed(true);
      });
  }

  function seek(to: number) {
    const audio = audioRef.current;
    if (!audio) return;
    const next = Math.max(0, Math.min(duration, to));
    audio.currentTime = next;
    setTime(next);
  }

  function onPointer(e: PointerEvent<HTMLDivElement>) {
    if (e.type === "pointerdown") before.current = time;
    // Degetul derula pagina: ne întoarcem unde era înregistrarea.
    if (e.type === "pointercancel") return seek(before.current);
    if (e.type === "pointermove" && e.buttons !== 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    seek(((e.clientX - rect.left) / rect.width) * duration);
  }

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
    if (!step) return;
    e.preventDefault();
    seek(time + step);
  }

  return (
    <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-10">
      <audio
        ref={audioRef}
        src={src}
        preload="none"
        onPlay={() => {
          setIsPlaying(true);
          setFailed(false);
        }}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onError={() => setFailed(true)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || SAMPLE_DURATION)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
      />

      <button
        type="button"
        onClick={toggle}
        aria-label={isPlaying ? "Pauză" : "Ascultă apelul"}
        className="order-2 flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center self-center rounded-full bg-white text-elevio-primary shadow-[0_18px_40px_-12px_rgb(0_30_100/0.6)] transition-transform duration-300 hover:scale-105 active:scale-95 sm:order-none"
      >
        <svg viewBox="0 0 24 24" className="h-8 w-8" fill="currentColor" aria-hidden="true">
          {isPlaying ? (
            <path d="M7 4.500h3.200v15H7zM13.800 4.500H17v15h-3.200z" />
          ) : (
            <path d="M8 4.800c0-.8.9-1.300 1.600-.9l10.600 7.200c.6.400.6 1.300 0 1.700L9.600 20c-.7.500-1.600 0-1.600-.9z" />
          )}
        </svg>
      </button>

      <div className="min-w-0 flex-1">
        <div
          role="slider"
          tabIndex={0}
          aria-label="Poziția în înregistrare"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${formatTime(time)} din ${formatTime(duration)}`}
          onPointerDown={onPointer}
          onPointerMove={onPointer}
          onPointerCancel={onPointer}
          onKeyDown={onKey}
          className="flex h-28 cursor-pointer touch-pan-y items-center justify-between gap-[2px] rounded-lg sm:h-36 sm:gap-[3px]"
        >
          {PEAKS.map((h, i) => (
            <span
              key={i}
              className={`grow-y min-w-0 max-w-[5px] flex-1 rounded-full ${i % 2 ? "hidden sm:block" : ""} ${
                i / PEAKS.length < progress ? "bg-white" : "bg-white/35"
              }`}
              style={{ height: `${h}%`, "--i": i } as CSSProperties}
            />
          ))}
        </div>
        <div className="mt-4 flex justify-between text-base tabular-nums text-white/90">
          <span>{formatTime(time)}</span>
          <span>{formatTime(duration)}</span>
        </div>
        {failed && (
          <p role="alert" className="mt-3 text-base">
            Înregistrarea nu s-a încărcat. Reîncarcă pagina și încearcă din nou.
          </p>
        )}
      </div>
    </div>
  );
}
