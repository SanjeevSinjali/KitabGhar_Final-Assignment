"use client";

import { useState } from "react";

const steps = {
  buy: [
    { n: "01", title: "Find your book", text: "Search by title or author, or browse a category." },
    { n: "02", title: "Save it or buy it", text: "Add it to your wishlist for later, or buy it now with Khalti." },
    { n: "03", title: "Keep track", text: "Your book appears in My purchases, and you get a notification." },
  ],
  sell: [
    { n: "01", title: "List in two minutes", text: "Add the title, author, price, condition and a photo. Listing is free." },
    { n: "02", title: "Get notified", text: "We send you a notification as soon as someone buys your book." },
    { n: "03", title: "Manage your listings", text: "Edit the price or remove a book any time from My listings." },
  ],
};

export default function HowItWorks() {
  const [mode, setMode] = useState<"buy" | "sell">("buy");
  const tab = (m: "buy" | "sell", label: string) => (
    <button
      type="button"
      aria-pressed={mode === m}
      onClick={() => setMode(m)}
      className={`h-10 rounded-full px-[18px] text-sm ${mode === m ? "bg-white font-semibold text-ink shadow-[0_1px_3px_rgba(27,24,48,0.12)]" : "font-medium text-muted"}`}
    >
      {label}
    </button>
  );

  return (
    <section id="how" className="scroll-mt-6 border-y border-line bg-white">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-7 px-8 py-[72px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-[34px] font-bold">How KitabGhar works</h2>
            <p className="text-[15px] text-muted">Three steps, whether you’re buying or selling.</p>
          </div>
          <div role="group" aria-label="Show steps for" className="flex rounded-full bg-[#F1EDE6] p-1">
            {tab("buy", "I’m buying")}
            {tab("sell", "I’m selling")}
          </div>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-5">
          {steps[mode].map((s) => (
            <div key={s.n} className="flex flex-col gap-2.5 rounded-2xl border border-line bg-[#FBFAF7] p-7">
              <span className="font-display text-[40px] font-bold leading-none text-[#6A5BC4]">{s.n}</span>
              <h3 className="mt-2 text-[19px] font-bold">{s.title}</h3>
              <p className="text-[15px] leading-relaxed text-[#4A4658]">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
