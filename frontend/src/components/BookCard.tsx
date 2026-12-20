"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import type { Book } from "@/lib/types";
import { price, timeAgo } from "@/lib/format";
import { useAuth } from "@/lib/auth";
import { useWishlist } from "@/lib/wishlist";
import { ConditionBadge } from "./ui";

export default function BookCard({ book }: { book: Book }) {
  const { user } = useAuth();
  const wishlist = useWishlist();
  const saved = wishlist.has(book._id);
  const isMine = user && book.seller && user._id === book.seller._id;
  const sold = book.status === "sold";

  return (
    <article className={`group relative flex flex-col overflow-hidden rounded-[14px] border border-line bg-white transition hover:shadow-[0_12px_28px_rgba(27,24,48,0.1)] ${sold ? "opacity-75" : ""}`}>
      <div className="relative flex h-[210px] items-center justify-center bg-[#F1EDE6]">
        {sold ? (
          <span className="absolute left-3 top-3 rounded-full bg-[#ECE7DE] px-2.5 py-1 text-xs font-bold text-[#4A4658]">Sold</span>
        ) : (
          <ConditionBadge condition={book.condition} className="absolute left-3 top-3" />
        )}

        {!isMine && !sold && (
          <button
            type="button"
            onClick={() => wishlist.toggle(book._id, book.title)}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${book.title} from wishlist` : `Save ${book.title} to wishlist`}
            className="absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-full bg-white shadow-[0_1px_4px_rgba(27,24,48,0.15)] transition hover:scale-105"
          >
            <Heart className={`size-[17px] ${saved ? "fill-accent text-accent" : "text-body"}`} />
          </button>
        )}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={book.image}
          alt={`Cover of ${book.title}`}
          loading="lazy"
          className="h-[168px] w-auto max-w-[132px] rounded-[2px] object-cover shadow-[0_8px_18px_rgba(27,24,48,0.22)] transition group-hover:-translate-y-1"
        />
      </div>

      <div className="flex flex-col gap-1 px-4 pb-4 pt-3.5">
        {/* The whole card is clickable through this link */}
        <Link href={`/books/${book._id}`} className="text-[15px] font-semibold text-ink no-underline after:absolute after:inset-0">
          <span className="line-clamp-1">{book.title}</span>
        </Link>
        <span className="line-clamp-1 text-[13px] text-muted">{book.author}</span>
        <strong className="mt-1.5 text-lg">{price(book.price)}</strong>
        <span className="mt-1 text-xs text-muted">Listed {timeAgo(book.createdAt).toLowerCase()}</span>
      </div>
    </article>
  );
}
