"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, Loader2 } from "lucide-react";
import { ConditionBadge } from "@/components/ui";
import { api } from "@/lib/api";
import { price as rs } from "@/lib/format";
import { useWishlist } from "@/lib/wishlist";
import type { Book } from "@/lib/types";

// The backend may send books directly, or as { book } rows. This handles both.
function toBooks(data: unknown): Book[] {
  const list = Array.isArray(data) ? data : Object.values(data as object).find(Array.isArray) ?? [];
  return (list as Array<Book | { book: Book }>)
    .map((x) => ("book" in x && x.book && typeof x.book === "object" ? x.book : (x as Book)))
    .filter((b) => b && b._id);
}

export default function WishlistView() {
  const wishlist = useWishlist();
  const [books, setBooks] = useState<Book[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<unknown>("/wishlist")
      .then((d) => setBooks(toBooks(d)))
      .catch((e) => setError(e.message));
  }, []);

  // Keep the loaded list, but only show books that are still hearted (so Undo brings them back)
  const shown = (books ?? []).filter((b) => wishlist.has(b._id));
  const n = shown.length;

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-8 pb-[72px] pt-12">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-[40px] font-bold leading-[1.1]">Wishlist</h1>
        {books && (
          <p role="status" className="text-base text-[#4A4658]">
            {n === 0 ? "Nothing saved yet." : `${n} saved ${n === 1 ? "book" : "books"}. Tap the heart to remove one.`}
          </p>
        )}
      </div>

      {error && <p role="alert" className="rounded-xl bg-[#FDF3F2] p-4 text-danger">{error}</p>}
      {!books && !error && <Loader2 className="mx-auto size-7 animate-spin text-muted" aria-label="Loading" />}

      {books && n === 0 && (
        <div className="flex flex-col items-center gap-3.5 rounded-[20px] border border-dashed border-line-strong bg-white px-8 py-14 text-center">
          <span className="flex size-[72px] items-center justify-center rounded-full bg-[#F8E4EE] text-accent">
            <Heart className="size-8" aria-hidden />
          </span>
          <h2 className="font-display text-[26px] font-bold">Your wishlist is empty</h2>
          <p className="max-w-[400px] text-[15px] leading-relaxed text-[#4A4658]">Tap the heart on any book to save it here for later.</p>
          <Link href="/browse" className="mt-1.5 flex h-[50px] items-center rounded-xl bg-brand px-6 text-[15px] font-bold text-white no-underline hover:bg-[#2F2170]">
            Browse books
          </Link>
        </div>
      )}

      {n > 0 && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
          {shown.map((b) => {
            const sold = b.status === "sold";
            return (
              <article key={b._id} className="flex flex-col overflow-hidden rounded-[14px] border border-line bg-white">
                <div className="relative flex h-[220px] items-center justify-center bg-[#F1EDE6]">
                  {sold ? (
                    <span className="absolute left-3 top-3 rounded-full bg-ink px-[9px] py-1 text-[11px] font-bold text-white">Sold</span>
                  ) : (
                    <ConditionBadge condition={b.condition} className="absolute left-3 top-3" />
                  )}
                  <button
                    type="button"
                    onClick={() => wishlist.toggle(b._id, b.title)}
                    aria-label={`Remove ${b.title} from wishlist`}
                    className="absolute right-2 top-2 flex size-11 cursor-pointer items-center justify-center border-0 bg-transparent"
                  >
                    <span className="flex size-8 items-center justify-center rounded-full bg-white shadow-[0_1px_4px_rgba(27,24,48,0.15)]">
                      <Heart className="size-[18px] fill-accent text-accent" aria-hidden />
                    </span>
                  </button>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={b.image}
                    alt={`Cover of ${b.title}`}
                    className={`h-[172px] w-auto max-w-[136px] rounded-[2px] object-cover shadow-[0_8px_18px_rgba(27,24,48,0.22)] ${sold ? "opacity-60 grayscale" : ""}`}
                  />
                </div>
                <div className="flex flex-1 flex-col gap-1 px-4 pb-4 pt-3.5">
                  <strong className="text-[15px] leading-tight">{b.title}</strong>
                  <span className="text-[13px] text-muted">{b.author}</span>
                  <strong className="mt-1.5 text-lg">{rs(b.price)}</strong>
                  <Link
                    href={`/books/${b._id}`}
                    className={`mt-auto flex h-11 items-center justify-center rounded-[10px] text-sm font-bold no-underline ${sold ? "border border-line-strong bg-white text-ink" : "bg-brand text-white hover:bg-[#2F2170]"}`}
                    style={{ marginTop: 10 }}
                  >
                    {sold ? "View book" : "View and buy"}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
