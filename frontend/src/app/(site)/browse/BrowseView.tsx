"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SearchX, X } from "lucide-react";
import BookCard from "@/components/BookCard";
import { ButtonLink } from "@/components/ui";
import { api } from "@/lib/api";
import { price } from "@/lib/format";
import { CATEGORIES, type Book } from "@/lib/types";

type Result = { books: Book[]; total: number; page: number; pages: number };
const PER_PAGE = 12;

const pillOn = "h-10 shrink-0 rounded-full border border-brand bg-brand px-4 text-sm font-semibold text-white";
const pillOff = "h-10 shrink-0 rounded-full border border-line-strong bg-white px-4 text-sm font-medium text-body hover:border-brand";

export default function BrowseView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  // Everything lives in the address bar
  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const maxPrice = params.get("maxPrice") ?? "";
  const sort = params.get("sort") ?? "newest";
  const page = Number(params.get("page") ?? 1);

  const [text, setText] = useState(q);
  const [data, setData] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => setText(q), [q]);

  // Load books whenever the address changes
  useEffect(() => {
    const qs = new URLSearchParams({ limit: String(PER_PAGE), page: String(page), sort });
    if (q) qs.set("q", q);
    if (category) qs.set("category", category);
    if (maxPrice) qs.set("maxPrice", maxPrice);
    setLoading(true);
    setError("");
    api<Result>(`/books?${qs}`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [q, category, maxPrice, sort, page]);

  // Change some filters, keep the rest, go back to page 1
  const update = (changes: Record<string, string>, keepPage = false) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (!keepPage) next.delete("page");
    router.push(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: keepPage });
  };

  const filtered = !!(q || category || maxPrice);
  const where = category ? ` in ${category}` : "";
  const n = data?.total ?? 0;

  const heading = q ? `Results for “${q}”` : category || "Browse books";
  const subheading = q ? `Matching titles and authors${where}.` : "Pre-loved books from readers across Nepal.";

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-7 px-8 pb-[72px] pt-10">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-[44px] font-bold leading-[1.1]">{heading}</h1>
        <p className="text-base text-[#4A4658]">{subheading}</p>
      </div>

      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          update({ q: text.trim() });
        }}
        className="flex items-center gap-2 rounded-[14px] border border-[#E3DED4] bg-white py-2 pl-4 pr-2 shadow-[0_6px_20px_rgba(27,24,48,0.05)]"
      >
        <Search className="size-5 text-muted" aria-hidden />
        <label htmlFor="browse-q" className="sr-only">
          Search books by title or author
        </label>
        <input
          id="browse-q"
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search by title or author"
          className="h-11 min-w-0 flex-1 px-1.5 text-base text-ink outline-none"
        />
        <button type="submit" className="h-11 rounded-[10px] bg-brand px-[22px] text-[15px] font-semibold text-white hover:bg-brand-dark">
          Search
        </button>
      </form>

      <div role="group" aria-label="Filter by category" className="flex gap-2 overflow-x-auto pb-0.5">
        <button type="button" aria-pressed={!category} onClick={() => update({ category: "" })} className={!category ? pillOn : pillOff}>
          All
        </button>
        {CATEGORIES.map((c) => (
          <button key={c} type="button" aria-pressed={category === c} onClick={() => update({ category: c })} className={category === c ? pillOn : pillOff}>
            {c}
          </button>
        ))}
        {maxPrice && (
          <button type="button" onClick={() => update({ maxPrice: "" })} className={`${pillOn} flex items-center gap-1.5 bg-mustard text-ink`} aria-label={`Remove filter: under ${price(Number(maxPrice))}`}>
            Under {price(Number(maxPrice))}
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-1">
        <span role="status" className="pb-3 text-[15px] text-body">
          {loading ? (
            "Loading…"
          ) : (
            <>
              <strong className="text-ink">
                {n} {n === 1 ? "book" : "books"}
              </strong>{" "}
              {q ? `found${where}` : `available${where}`}
            </>
          )}
        </span>
        <div className="-mt-3 flex items-center gap-4">
          {filtered && (
            <button type="button" onClick={() => router.push(pathname)} className="min-h-11 px-1 text-sm font-semibold text-brand hover:underline">
              Clear filters
            </button>
          )}
          <label htmlFor="sort-by" className="text-sm font-semibold text-body">
            Sort by
          </label>
          <select
            id="sort-by"
            value={sort}
            onChange={(e) => update({ sort: e.target.value === "newest" ? "" : e.target.value })}
            className="h-11 cursor-pointer rounded-[10px] border border-line-strong bg-white pl-3 pr-9 text-sm font-medium text-ink"
          >
            <option value="newest">Newest first</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </div>
      </div>

      {error ? (
        <p role="alert" className="rounded-xl bg-[#FDF3F2] p-4 text-danger">{error}</p>
      ) : loading && !data ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-5" aria-hidden>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-[330px] animate-pulse rounded-[14px] border border-line bg-white" />
          ))}
        </div>
      ) : data && data.books.length > 0 ? (
        <>
          <div className={`grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-5 transition-opacity ${loading ? "opacity-60" : ""}`}>
            {data.books.map((b) => (
              <BookCard key={b._id} book={b} />
            ))}
          </div>

          {data.pages > 1 && (
            <nav aria-label="Pages" className="flex items-center justify-center gap-2 pt-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => update({ page: String(page - 1) }, true)}
                className="h-11 rounded-[10px] border border-[#E3DED4] bg-white px-4 text-sm font-semibold text-ink disabled:text-[#A8A3B3]"
              >
                ← Previous
              </button>
              {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-current={p === page ? "page" : undefined}
                  onClick={() => update({ page: String(p) }, true)}
                  className={`size-11 rounded-[10px] text-sm font-bold ${p === page ? "bg-brand text-white" : "border border-[#E3DED4] bg-white text-ink"}`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={page >= data.pages}
                onClick={() => update({ page: String(page + 1) }, true)}
                className="h-11 rounded-[10px] border border-[#E3DED4] bg-white px-4 text-sm font-semibold text-ink disabled:text-[#A8A3B3]"
              >
                Next →
              </button>
            </nav>
          )}
          <p className="text-center text-[13px] text-muted">
            Page {data.page} of {data.pages} · up to {PER_PAGE} books per page
          </p>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3.5 rounded-[20px] border border-dashed border-line-strong bg-white px-8 py-14 text-center">
          <span className="flex size-[72px] items-center justify-center rounded-full bg-brand-tint text-brand">
            <SearchX className="size-8" aria-hidden />
          </span>
          <h2 className="font-display text-[26px] font-bold">{q ? `No books match “${q}”` : `No ${category || ""} books yet`}</h2>
          <p className="max-w-[420px] text-[15px] leading-relaxed text-[#4A4658]">
            {q
              ? "Check the spelling, try the author’s name instead, or browse all books."
              : "Nobody has listed one here yet. Have one on your shelf? List it free in about two minutes."}
          </p>
          <div className="mt-1.5 flex flex-wrap justify-center gap-2.5">
            <button type="button" onClick={() => router.push(pathname)} className="h-[46px] rounded-[10px] border border-brand bg-white px-5 text-sm font-bold text-brand">
              See all books
            </button>
            <ButtonLink href="/sell" className="h-[46px] px-5 text-sm">
              List a book
            </ButtonLink>
          </div>
        </div>
      )}
    </div>
  );
}
