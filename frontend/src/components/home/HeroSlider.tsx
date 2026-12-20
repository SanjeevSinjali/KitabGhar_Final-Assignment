"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Settings } from "@/lib/types";

export default function HeroSlider({ slides, covers }: { slides: Settings["hero"]; covers: string[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = slides[i] ?? slides[0];

  // Change slide every 7 seconds (stops while the mouse is over it)
  useEffect(() => {
    if (paused || slides.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 7000);
    return () => clearInterval(t);
  }, [paused, slides.length]);

  if (!slide) return null;
  const [back, front, small] = [covers[(i + 1) % covers.length], covers[i % covers.length], covers[(i + 2) % covers.length]];

  return (
    <section id="top" className="relative overflow-hidden bg-[#F4F0E8]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="relative mx-auto flex max-w-[1200px] flex-wrap items-center gap-10 px-8 pb-10 pt-16">
        <div className="flex min-w-0 flex-[1_1_480px] flex-col items-center gap-[22px] text-center" aria-live="polite">
          <h1 className="max-w-[560px] font-display text-[62px] font-bold leading-[1.12] tracking-[-0.5px]">
            {slide.pre}{" "}
            <span className="text-accent underline decoration-[3px] underline-offset-[10px]">{slide.accent}</span>
          </h1>
          <p className="max-w-[460px] text-[17px] leading-relaxed text-[#4A4658]">{slide.sub}</p>
          <Link href={slide.link || "/browse"} className="flex h-12 items-center gap-2 rounded-md bg-accent px-6 text-[15px] font-bold text-white no-underline hover:bg-[#962A5E]">
            {slide.cta} →
          </Link>
        </div>

        {covers.length > 0 && (
          <div className="flex min-w-0 flex-[1_1_420px] justify-center" aria-hidden>
            <div className="relative aspect-[360/332] w-full max-w-[440px]">
              {/* eslint-disable @next/next/no-img-element */}
              <img src={back} alt="" className="absolute left-0 top-[13.3%] aspect-[65/100] w-[33%] object-cover shadow-[0_4px_12px_rgba(27,24,48,0.10)]" />
              <img src={small} alt="" className="absolute right-0 top-[57.5%] aspect-[65/100] w-[25.6%] object-cover shadow-[0_8px_18px_rgba(27,24,48,0.20)]" />
              <img src={front} alt="" className="absolute left-[26.7%] top-0 aspect-[66/100] w-[56.9%] object-cover shadow-[0_14px_30px_rgba(27,24,48,0.22)]" />
              {/* eslint-enable @next/next/no-img-element */}
            </div>
          </div>
        )}
      </div>

      {slides.length > 1 && (
        <div role="group" aria-label="Choose slide" className="relative flex justify-center gap-1 pb-6">
          {slides.map((_, n) => (
            <button key={n} type="button" aria-label={`Show slide ${n + 1}`} aria-pressed={n === i} onClick={() => setI(n)} className="flex size-11 items-center justify-center">
              <span className={`block h-1 rounded-sm transition-all ${n === i ? "w-6 bg-ink" : "w-3.5 bg-[#CFC7B8]"}`} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
