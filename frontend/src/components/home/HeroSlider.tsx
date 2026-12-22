"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Settings } from "@/lib/types";

const SECONDS = 4; // how long each slide stays on screen
const FADE_MS = 500; // how long the old slide takes to fade out

// A cover inside a fixed book-shaped frame, so every cover has the same shape
function Cover({ src, className, delay, shown }: { src?: string; className: string; delay: number; shown: boolean }) {
  return (
    <div
      className={`absolute overflow-hidden rounded-[2px] bg-[#E9E3D8] transition-all duration-700 ease-out motion-reduce:transition-none ${
        shown ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      } ${className}`}
      style={{ transitionDelay: shown ? `${delay}ms` : "0ms" }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt="" className="h-full w-full object-cover" />}
    </div>
  );
}

export default function HeroSlider({
  slides,
  covers,
  coverSets,
}: {
  slides: Settings["hero"];
  covers: string[];
  coverSets?: string[][]; // covers chosen for each slide (falls back to `covers`)
}) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(true); // false while the old slide fades out
  const [paused, setPaused] = useState(false);
  const busy = useRef(false);

  // Fade out → switch → fade in
  const go = useCallback(
    (next: number) => {
      if (busy.current) return;
      const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return setI(next);
      busy.current = true;
      setShown(false);
      setTimeout(() => {
        setI(next);
        setShown(true);
        busy.current = false;
      }, FADE_MS);
    },
    [],
  );

  // 1 → 2 → 3 → back to 1, forever (pauses while the mouse is over it)
  useEffect(() => {
    if (paused || slides.length < 2) return;
    const t = setInterval(() => go((i + 1) % slides.length), SECONDS * 1000);
    return () => clearInterval(t);
  }, [paused, slides.length, i, go]);

  // Load every cover in advance so they never flash in late
  useEffect(() => {
    const all = new Set([...(coverSets ?? []).flat(), ...covers]);
    all.forEach((src) => {
      if (src) new Image().src = src;
    });
  }, [coverSets, covers]);

  const slide = slides[i] ?? slides[0];
  if (!slide) return null;

  const own = coverSets?.[i]?.filter(Boolean) ?? [];
  const pool = own.length ? own : covers;
  const offset = own.length ? 0 : i * 3;
  const at = (k: number) => (pool.length ? pool[(offset + k) % pool.length] : undefined);
  const [front, back, small] = [at(0), at(1), at(2)];

  return (
    <section id="top" className="relative overflow-hidden bg-[#F4F0E8]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="relative mx-auto flex max-w-[1200px] flex-wrap items-center gap-10 px-8 pb-10 pt-16">
        <div
          className={`flex min-w-0 flex-[1_1_480px] flex-col items-center gap-[22px] text-center transition-all duration-500 ease-out motion-reduce:transition-none ${
            shown ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
          }`}
          aria-live="polite"
        >
          <h1 className="max-w-[560px] font-display text-[62px] font-bold leading-[1.12] tracking-[-0.5px]">
            {slide.pre}{" "}
            <span className="text-accent underline decoration-[3px] underline-offset-[10px]">{slide.accent}</span>
          </h1>
          <p className="max-w-[460px] text-[17px] leading-relaxed text-[#4A4658]">{slide.sub}</p>
          <Link href={slide.link || "/browse"} className="flex h-12 items-center gap-2 rounded-md bg-accent px-6 text-[15px] font-bold text-white no-underline hover:bg-[#962A5E]">
            {slide.cta} →
          </Link>
        </div>

        {pool.length > 0 && (
          <div className="flex min-w-0 flex-[1_1_420px] justify-center" aria-hidden>
            <div className="relative aspect-[360/332] w-full max-w-[440px]">
              <Cover src={back} shown={shown} delay={0} className="left-0 top-[13.3%] aspect-[65/100] w-[33%] shadow-[0_4px_12px_rgba(27,24,48,0.10)]" />
              <Cover src={front} shown={shown} delay={120} className="left-[26.7%] top-0 aspect-[66/100] w-[56.9%] shadow-[0_14px_30px_rgba(27,24,48,0.22)]" />
              <Cover src={small} shown={shown} delay={240} className="right-0 top-[57.5%] z-[1] aspect-[65/100] w-[25.6%] shadow-[0_8px_18px_rgba(27,24,48,0.20)]" />
            </div>
          </div>
        )}
      </div>

      {slides.length > 1 && (
        <div role="group" aria-label="Choose slide" className="relative flex justify-center gap-1 pb-6">
          {slides.map((_, n) => (
            <button
              key={n}
              type="button"
              aria-label={`Show slide ${n + 1}`}
              aria-pressed={n === i}
              onClick={() => n !== i && go(n)}
              className="flex size-11 cursor-pointer items-center justify-center"
            >
              <span className={`block h-1 rounded-sm transition-all duration-500 ${n === i ? "w-6 bg-ink" : "w-3.5 bg-[#CFC7B8]"}`} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
