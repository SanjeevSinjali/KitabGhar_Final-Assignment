"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X, Loader2 } from "lucide-react";
import { api } from "@/lib/api";

type Hit = {
  _id: string;
  title: string;
  author: string;
  price: number;
  images?: string[];
  image?: string;
  cover?: string;
};

const coverOf = (b: Hit) => b.images?.[0] ?? b.image ?? b.cover ?? "";
const price = (n: number) => `Rs. ${Number(n).toLocaleString("en-IN")}`;

// Makes the typed letters bold inside the title
function Highlight({ text, q }: { text: string; q: string }) {
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (!q || i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent font-bold text-brand">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

export default function SearchBox() {
  const router = useRouter();
  const params = useSearchParams();
  const listId = useId();
  const boxRef = useRef<HTMLDivElement>(null);

  const [q, setQ] = useState(params.get("q") ?? "");
  const [hits, setHits] = useState<Hit[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(-1);

  // Look up books 250 ms after the user stops typing
  useEffect(() => {
    const term = q.trim();
    if (!term) {
      setHits([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    let stale = false;
    const t = setTimeout(async () => {
      try {
        const data = await api<{ books: Hit[] }>(`/books?q=${encodeURIComponent(term)}&limit=8`);
        if (stale) return;
        const low = term.toLowerCase();
        // Titles that START with the typed letters come first
        const sorted = [...data.books].sort(
          (a, b) => Number(b.title.toLowerCase().startsWith(low)) - Number(a.title.toLowerCase().startsWith(low)),
        );
        setHits(sorted.slice(0, 6));
        setActive(-1);
      } catch {
        if (!stale) setHits([]);
      } finally {
        if (!stale) setLoading(false);
      }
    }, 250);
    return () => {
      stale = true;
      clearTimeout(t);
    };
  }, [q]);

  // Close when clicking outside
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const goBrowse = () => {
    setOpen(false);
    router.push(q.trim() ? `/browse?q=${encodeURIComponent(q.trim())}` : "/browse");
  };

  const goBook = (id: string) => {
    setOpen(false);
    router.push(`/books/${id}`);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, hits.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, -1));
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (open && active >= 0 && hits[active]) goBook(hits[active]._id);
    else goBrowse();
  };

  const term = q.trim();
  const showList = open && term.length > 0;

  return (
    <div ref={boxRef} className="relative flex h-11 min-w-[180px] max-w-[400px] flex-[1_1_400px] shrink!">
      <form
        role="search"
        onSubmit={onSubmit}
        className="flex w-full items-center gap-2.5 rounded-full border border-[#E3DED4] bg-[#F4F1EB] px-4 focus-within:border-brand focus-within:bg-white"
      >
        <Search className="size-[18px] shrink-0 text-muted" aria-hidden />
        <label htmlFor="hdr-search" className="sr-only">Search books</label>
        <input
          id="hdr-search"
          type="text"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search by title or author"
          className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
        />
        {loading && <Loader2 className="size-4 shrink-0 animate-spin text-muted" aria-hidden />}
        {q && !loading && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setHits([]);
            }}
            aria-label="Clear search"
            className="grid size-6 shrink-0 place-items-center rounded-full text-muted hover:bg-cream hover:text-ink"
          >
            <X className="size-4" />
          </button>
        )}
      </form>

      {showList && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_16px_40px_rgba(27,24,48,0.14)]">
          <ul id={listId} role="listbox" aria-label="Matching books" className="max-h-[420px] overflow-y-auto py-1.5">
            {hits.map((b, i) => (
              <li key={b._id} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => goBook(b._id)}
                  className={`flex w-full items-center gap-3 px-3 py-2 text-left ${i === active ? "bg-cream" : ""}`}
                >
                  {coverOf(b) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={coverOf(b)} alt="" className="h-14 w-10 shrink-0 rounded object-cover shadow-sm" />
                  ) : (
                    <span className="h-14 w-10 shrink-0 rounded bg-cream" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">
                      <Highlight text={b.title} q={term} />
                    </span>
                    <span className="block truncate text-xs text-muted">{b.author}</span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold text-ink">{price(b.price)}</span>
                </button>
              </li>
            ))}

            {!loading && hits.length === 0 && (
              <li className="px-4 py-5 text-center text-sm text-muted">
                No books found for “{term}”. Try another title or author.
              </li>
            )}
          </ul>

          <Link
            href={`/browse?q=${encodeURIComponent(term)}`}
            onClick={() => setOpen(false)}
            className="block border-t border-line px-4 py-3 text-sm font-semibold text-brand no-underline hover:bg-cream"
          >
            See all results for “{term}” →
          </Link>
        </div>
      )}
    </div>
  );
}
