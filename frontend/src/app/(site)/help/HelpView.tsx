"use client";

import { useState } from "react";
import { Loader2, Plus, Search } from "lucide-react";
import { useSettings } from "@/lib/useSettings";

const TOPICS = ["All", "Buying", "Selling", "Payments", "Account"];

export default function HelpView() {
  const settings = useSettings();
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState("All");

  const term = q.trim().toLowerCase();
  const items = (settings?.faq ?? []).filter(
    (f) => (topic === "All" || f.group === topic) && (!term || `${f.q} ${f.a}`.toLowerCase().includes(term)),
  );

  return (
    <div className="mx-auto flex w-full max-w-[860px] flex-col gap-7 px-8 pb-[88px] pt-14">
      <div className="flex flex-col gap-2.5">
        <h1 className="font-display text-[40px] font-bold leading-[1.1]">
          Help &amp; <span className="text-accent underline decoration-[3px] underline-offset-8">FAQ</span>
        </h1>
        <p className="text-base text-[#4A4658]">Quick answers about buying, selling and paying on KitabGhar.</p>
      </div>

      <div className="flex items-center gap-2 rounded-[14px] border border-[#E3DED4] bg-white px-4 shadow-[0_6px_20px_rgba(27,24,48,0.05)] focus-within:border-brand">
        <Search className="size-5 text-muted" aria-hidden />
        <label htmlFor="help-q" className="sr-only">Search help</label>
        <input
          id="help-q"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search help, e.g. “payment”"
          className="h-[52px] min-w-0 flex-1 bg-transparent px-1.5 text-base text-ink outline-none placeholder:text-muted"
        />
      </div>

      <div role="group" aria-label="Topics" className="flex flex-wrap gap-2">
        {TOPICS.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={topic === t}
            onClick={() => setTopic(t)}
            className={`h-11 cursor-pointer rounded-full border px-[18px] text-sm transition ${topic === t ? "border-brand bg-brand font-semibold text-white" : "border-line-strong bg-white font-medium text-body hover:border-brand"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {!settings && <Loader2 className="mx-auto size-7 animate-spin text-muted" aria-label="Loading" />}

      {settings && items.length > 0 && (
        <div className="flex flex-col gap-2.5">
          {items.map((f, i) => (
            <details key={`${f.q}-${i}`} className="group rounded-[14px] border border-line bg-white open:border-[#D9D1F2]">
              <summary className="flex min-h-[60px] cursor-pointer list-none items-center gap-3 px-5 text-base font-semibold [&::-webkit-details-marker]:hidden">
                <span className="shrink-0 rounded-full bg-brand-tint px-[9px] py-[3px] text-[11px] font-bold text-brand">{f.group}</span>
                <span className="flex-1 py-3">{f.q}</span>
                <Plus className="size-5 shrink-0 text-brand transition group-open:rotate-45" aria-hidden />
              </summary>
              <p className="px-5 pb-[18px] text-[15px] leading-relaxed text-body">{f.a}</p>
            </details>
          ))}
        </div>
      )}

      {settings && items.length === 0 && (
        <p role="status" className="rounded-[14px] border border-dashed border-line-strong bg-white p-6 text-[15px] text-[#4A4658]">
          No answers match that search. Try a shorter word, like “sell” or “Khalti”.
        </p>
      )}

      <div id="support" className="flex flex-wrap items-center gap-4 rounded-2xl bg-[#3A2A7A] px-6 py-5 text-white">
        <span className="flex flex-[1_1_280px] flex-col gap-1">
          <strong className="text-[17px]">Still stuck?</strong>
          <span className="text-sm text-[#D9D3F0]">Write to us and we’ll reply within a day.</span>
        </span>
        <a
          href={`mailto:${settings?.supportEmail ?? "support@kitabghar.com"}`}
          className="flex h-12 items-center rounded-[10px] bg-white px-5 text-[15px] font-bold text-[#3A2A7A] no-underline hover:bg-brand-tint"
        >
          Contact support
        </a>
      </div>
    </div>
  );
}
