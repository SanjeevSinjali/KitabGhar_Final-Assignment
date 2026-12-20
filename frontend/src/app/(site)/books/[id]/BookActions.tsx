"use client";

import Link from "next/link";
import { Heart, Pencil } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useWishlist } from "@/lib/wishlist";
import type { Book } from "@/lib/types";

// Buy / Sold / Edit buttons, plus the heart. Needs to know who is logged in.
export default function BookActions({ book }: { book: Book }) {
  const { user } = useAuth();
  const wishlist = useWishlist();
  const saved = wishlist.has(book._id);
  const sold = book.status === "sold";
  const isMine = !!user && user._id === book.seller._id;
  const big = "flex h-[54px] flex-1 items-center justify-center gap-2.5 rounded-xl text-base font-bold no-underline";

  if (isMine) {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted">This is your listing.</p>
        {sold ? (
          <span className={`${big} cursor-not-allowed bg-[#E3DED4] text-[#6B6872]`}>Sold</span>
        ) : (
          <Link href={`/my-listings/${book._id}/edit`} className={`${big} border border-line-strong bg-white text-ink hover:bg-cream`}>
            <Pencil className="size-[18px]" aria-hidden />
            Edit listing
          </Link>
        )}
      </div>
    );
  }

  const buyHref = user ? `/checkout/${book._id}` : `/login?next=${encodeURIComponent(`/checkout/${book._id}`)}`;

  return (
    <div className="flex gap-3">
      {sold ? (
        <button type="button" disabled aria-disabled className={`${big} cursor-not-allowed border-0 bg-[#E3DED4] text-[#6B6872]`}>
          Sold — no longer available
        </button>
      ) : (
        <Link href={buyHref} className={`${big} bg-brand text-white hover:bg-brand-dark`}>
          Buy now with Khalti
        </Link>
      )}
      <button
        type="button"
        onClick={() => wishlist.toggle(book._id, book.title)}
        aria-pressed={saved}
        aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
        className="flex size-[54px] shrink-0 items-center justify-center rounded-xl border border-line-strong bg-white hover:bg-cream"
      >
        <Heart className={`size-[22px] ${saved ? "fill-accent text-accent" : "text-body"}`} />
      </button>
    </div>
  );
}
