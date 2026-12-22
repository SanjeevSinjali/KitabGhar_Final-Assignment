"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Settings } from "@/lib/types";

const SECONDS = 3; // how long each slide stays

// A cover inside a fixed book-shaped frame, so every cover has the same shape
function Cover({ src, className }: { src?: string; className: string }) {
  return (
    <div className={`absolute overflow-hidden rounded-[2px] bg-[#E9E3D8] ${className}`}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={src} src={src} alt="" className="h-full w-full animate-[kgfade_.6s_ease] object-cover" />
      )}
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
  const [paused, setPaused] = useState(false);
  const slide = slides[i] ?? slides[0];

  // Next slide every 3 seconds, back to the first after the last (pauses while the mouse is over it)
  useEffect(() => {
    if (paused || slides.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), SECONDS * 1000);
    return () => clearInterval(t);
  }, [paused, slides.length]);

  if (!slide) return null;
  const own = coverSets?.[i]?.filter(Boolean) ?? [];
  const pool = own.length ? own : covers;
  const offset = own.length ? 0 : i * 3;
  const at = (k: number) => (pool.length ? pool[(offset + k) % pool.length] : undefined);
  const [front, back, small] = [at(0), at(1), at(2)];

  return (
    <section id="top" className="relative overflow-hidden bg-[#F4F0E8]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <style>{`@keyframes kgfade{from{opacity:0}to{opacity:1}}`}</style>
      <div className="relative mx-auto flex max-w-[1200px] flex-wrap items-center gap-10 px-8 pb-10 pt-16">
        <div key={i} className="flex min-w-0 flex-[1_1_480px] animate-[kgfade_.6s_ease] flex-col items-center gap-[22px] text-center" aria-live="polite">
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
              <Cover src={back} className="left-0 top-[13.3%] aspect-[65/100] w-[33%] shadow-[0_4px_12px_rgba(27,24,48,0.10)]" />
              <Cover src={small} className="right-0 top-[57.5%] z-[1] aspect-[65/100] w-[25.6%] shadow-[0_8px_18px_rgba(27,24,48,0.20)]" />
              <Cover src={front} className="left-[26.7%] top-0 aspect-[66/100] w-[56.9%] shadow-[0_14px_30px_rgba(27,24,48,0.22)]" />
            </div>
          </div>
        )}
      </div>

      {slides.length > 1 && (
        <div role="group" aria-label="Choose slide" className="relative flex justify-center gap-1 pb-6">
          {slides.map((_, n) => (
            <button key={n} type="button" aria-label={`Show slide ${n + 1}`} aria-pressed={n === i} onClick={() => setI(n)} className="flex size-11 cursor-pointer items-center justify-center">
              <span className={`block h-1 rounded-sm transition-all ${n === i ? "w-6 bg-ink" : "w-3.5 bg-[#CFC7B8]"}`} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
