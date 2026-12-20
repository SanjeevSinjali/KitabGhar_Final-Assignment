import Link from "next/link";
import { BookX } from "lucide-react";

// The 404 message itself (used by both 404 files)
export default function NotFoundContent() {
  return (
    <div className="mx-auto flex max-w-[720px] flex-col items-center gap-[18px] px-8 pb-[120px] pt-24 text-center">
      <span className="flex size-24 items-center justify-center rounded-full bg-[#F8E4EE] text-accent" aria-hidden>
        <BookX className="size-11" />
      </span>
      <span className="text-sm font-bold tracking-[1px] text-[#9E2A62]">ERROR 404</span>
      <h1 className="font-display text-[44px] font-bold leading-[1.1]">This page is missing from the shelf</h1>
      <p className="max-w-[460px] text-[17px] leading-relaxed text-[#4A4658]">
        The link may be broken, or the book may have been sold and removed. Try searching, or head back home.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Link href="/" className="inline-flex h-12 items-center rounded-[10px] bg-brand px-[22px] text-[15px] font-bold text-white no-underline hover:bg-[#2F2170]">
          Go to the home page
        </Link>
        <Link href="/browse" className="inline-flex h-12 items-center rounded-[10px] border border-line-strong bg-white px-[22px] text-[15px] font-semibold text-ink no-underline hover:border-brand">
          Browse books
        </Link>
      </div>
    </div>
  );
}
