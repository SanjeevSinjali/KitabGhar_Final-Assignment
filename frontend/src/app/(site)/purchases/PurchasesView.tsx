"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CircleCheck, Clock, Loader2, ShoppingBag } from "lucide-react";
import { ConditionBadge } from "@/components/ui";
import { api } from "@/lib/api";
import { price as rs } from "@/lib/format";
import type { Condition } from "@/lib/types";

type Item = {
  _id: string;
  status: "pending" | "completed" | "failed" | "refund_needed";
  amount: number;
  paidAt?: string;
  createdAt?: string;
  book?: string | { _id: string };
  bookSnapshot?: { title?: string; author?: string; image?: string; condition?: string };
};

function bought(d?: string) {
  if (!d) return "";
  const date = new Date(d);
  if (date.toDateString() === new Date().toDateString()) return "Bought today";
  return `Bought on ${date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`;
}

export default function PurchasesView() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ purchases: Item[] }>("/purchases/mine")
      .then((d) => setItems(d.purchases.filter((p) => p.status === "completed" || p.status === "refund_needed")))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-[960px] flex-col gap-6 px-8 pb-[72px] pt-12">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-[40px] font-bold leading-[1.1]">My purchases</h1>
        <p className="text-base text-[#4A4658]">Books you’ve bought on KitabGhar.</p>
      </div>

      {error && <p role="alert" className="rounded-xl bg-[#FDF3F2] p-4 text-danger">{error}</p>}
      {!items && !error && <Loader2 className="mx-auto size-7 animate-spin text-muted" aria-label="Loading" />}

      {items?.length === 0 && (
        <div className="flex flex-col items-center gap-3.5 rounded-[18px] border border-dashed border-line bg-white px-8 py-14 text-center">
          <span className="flex size-[76px] items-center justify-center rounded-full bg-brand-tint text-brand">
            <ShoppingBag className="size-9" aria-hidden />
          </span>
          <h2 className="mt-1 font-display text-[26px] font-bold">No purchases yet</h2>
          <p className="max-w-[420px] text-[15px] leading-relaxed text-[#4A4658]">When you buy a book, it shows up here with its receipt from Khalti.</p>
          <Link href="/browse" className="mt-1.5 inline-flex h-12 items-center rounded-[10px] bg-brand px-[22px] text-[15px] font-bold text-white no-underline hover:bg-[#2F2170]">
            Browse books
          </Link>
        </div>
      )}

      {items?.map((p) => {
        const s = p.bookSnapshot ?? {};
        const title = s.title ?? "Book";
        const bookId = typeof p.book === "string" ? p.book : p.book?._id;
        const when = p.paidAt ?? p.createdAt;
        const isNew = !!when && Date.now() - new Date(when).getTime() < 86400000;
        return (
          <article key={p._id} className="flex flex-wrap items-center gap-[18px] rounded-[18px] border border-line bg-white px-5 py-[18px]">
            {s.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.image} alt={`Cover of ${title}`} className="aspect-[66/100] w-16 shrink-0 rounded-[3px] object-cover shadow-[0_4px_10px_rgba(27,24,48,0.18)]" />
            ) : (
              <span className="aspect-[66/100] w-16 shrink-0 rounded-[3px] bg-[#F1EDE6]" />
            )}
            <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-1">
              <span className="flex items-center gap-2">
                {isNew && <span className="rounded-full bg-brand px-[9px] py-[3px] text-[11px] font-bold text-white">New</span>}
                {s.condition && <ConditionBadge condition={s.condition as Condition} />}
              </span>
              <strong className="text-[17px]">{title}</strong>
              {s.author && <span className="text-sm text-muted">{s.author}</span>}
            </div>
            <div className="flex min-w-[150px] flex-col gap-1">
              <span className="text-[13px] text-muted">{bought(when)}</span>
              <strong className="text-lg text-brand">{rs(p.amount)}</strong>
              {p.status === "completed" ? (
                <span className="flex items-center gap-[5px] text-[13px] font-semibold text-success">
                  <CircleCheck className="size-4" aria-hidden />
                  Paid with Khalti
                </span>
              ) : (
                <span className="flex items-center gap-[5px] text-[13px] font-semibold text-warn">
                  <Clock className="size-4" aria-hidden />
                  Refund on the way
                </span>
              )}
            </div>
            {bookId && (
              <Link href={`/books/${bookId}`} className="text-sm font-bold no-underline">
                View book →
              </Link>
            )}
          </article>
        );
      })}
    </div>
  );
}
