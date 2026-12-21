"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";

export function PageHead({ title, sub, action }: { title: string; sub?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-[32px] font-bold leading-[1.15]">{title}</h1>
        {sub && <p className="text-[15px] text-[#4A4658]">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function SearchBox({ id, value, onChange, placeholder }: { id: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="flex min-w-[260px] flex-1 items-center gap-2 rounded-[10px] border border-line-strong bg-white px-3.5 focus-within:border-brand">
      <Search className="size-[18px] text-muted" aria-hidden />
      <label htmlFor={id} className="sr-only">{placeholder}</label>
      <input id={id} type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="h-11 min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted" />
    </div>
  );
}

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  const btn = "flex size-10 cursor-pointer items-center justify-center rounded-[10px] border border-line-strong bg-white text-ink disabled:cursor-default disabled:opacity-40";
  return (
    <nav aria-label="Pages" className="mt-5 flex items-center justify-end gap-3 text-sm text-muted">
      <button type="button" className={btn} disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
        <ChevronLeft className="size-4" aria-hidden />
      </button>
      <span>Page {page} of {pages}</span>
      <button type="button" className={btn} disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page">
        <ChevronRight className="size-4" aria-hidden />
      </button>
    </nav>
  );
}

export const th = "border-b border-line px-4 py-3 text-left text-[12px] font-bold uppercase tracking-[0.5px] text-muted";
export const td = "border-b border-[#F0ECE4] px-4 py-3 align-middle text-sm";
export const tableWrap = "overflow-x-auto rounded-2xl border border-line bg-white";

export const month = (d?: string) => (d ? new Date(d).toLocaleDateString("en-GB", { month: "short", year: "numeric" }) : "");

export const tabBtn = (on: boolean) =>
  `h-10 cursor-pointer rounded-full border px-4 text-sm transition ${on ? "border-brand bg-brand font-semibold text-white" : "border-line-strong bg-white font-medium text-body hover:border-brand"}`;
