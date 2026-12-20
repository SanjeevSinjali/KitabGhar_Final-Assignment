"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Info, Loader2 } from "lucide-react";
import BookCard from "@/components/BookCard";
import { shortName } from "@/components/OrderBookCard";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { initials, price as rs } from "@/lib/format";
import type { Book } from "@/lib/types";

type Seller = { _id: string; name: string; avatar?: string; createdAt?: string };

export default function SellerView({ id }: { id: string }) {
  const router = useRouter();
  const { user } = useAuth();
  const [seller, setSeller] = useState<Seller | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"active" | "sold">("active");

  useEffect(() => {
    api<{ seller: Seller; books: Book[]; soldCount: number }>(`/sellers/${id}`)
      .then((d) => {
        setSeller(d.seller);
        setBooks(d.books);
        document.title = `${shortName(d.seller.name)} · KitabGhar`;
      })
      .catch((e) => setError(e.message));
  }, [id]);

  const wrap = "mx-auto flex w-full max-w-[1200px] flex-col gap-7 px-8 pb-[72px] pt-8";
  const back = (
    <button type="button" onClick={() => router.back()} className="self-start cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-brand hover:underline">
      ← Back
    </button>
  );

  if (error)
    return (
      <div className={wrap}>
        {back}
        <p role="alert" className="rounded-xl bg-[#FDF3F2] p-4 text-danger">{error}</p>
      </div>
    );
  if (!seller) return <div className={wrap}><Loader2 className="mx-auto size-7 animate-spin text-muted" aria-label="Loading" /></div>;

  const active = books.filter((b) => b.status === "active");
  const sold = books.filter((b) => b.status === "sold");
  const shown = tab === "active" ? active : sold;
  const since = seller.createdAt ? new Date(seller.createdAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" }) : "";
  const mine = user?._id === seller._id;

  return (
    <div className={wrap}>
      {back}

      <section className="flex flex-wrap items-center gap-6 rounded-[18px] border border-line bg-white p-7">
        {seller.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={seller.avatar} alt="" className="size-24 shrink-0 rounded-full object-cover" />
        ) : (
          <span aria-hidden className="flex size-24 shrink-0 items-center justify-center rounded-full bg-[#F8E4EE] text-[32px] font-bold text-[#9E2A62]">
            {initials(seller.name)}
          </span>
        )}
        <div className="flex min-w-[220px] flex-1 flex-col gap-1.5">
          <h1 className="font-display text-[36px] font-bold leading-[1.1]">{shortName(seller.name)}</h1>
          {since && <span className="text-[15px] text-muted">Selling on KitabGhar since {since}</span>}
        </div>
        <dl className="flex gap-8">
          <div className="flex flex-col-reverse gap-0.5">
            <dt className="text-[13px] text-muted">For sale</dt>
            <dd className="text-[28px] font-bold text-success">{active.length}</dd>
          </div>
          <div className="flex flex-col-reverse gap-0.5">
            <dt className="text-[13px] text-muted">Sold</dt>
            <dd className="text-[28px] font-bold text-brand">{sold.length}</dd>
          </div>
        </dl>
      </section>

      {mine && (
        <p className="flex items-center gap-2.5 rounded-[14px] bg-brand-tint px-[18px] py-3.5 text-sm text-body">
          <Info className="size-5 shrink-0 text-brand" aria-hidden />
          <span>
            This is how buyers see you. To edit or remove books, go to <Link href="/my-listings">My listings</Link>.
          </span>
        </p>
      )}

      <div role="group" aria-label="Show" className="flex gap-2">
        {([
          ["active", `For sale (${active.length})`],
          ["sold", `Sold (${sold.length})`],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
            className={`h-11 cursor-pointer rounded-full border px-[18px] text-sm transition ${tab === key ? "border-brand bg-brand font-semibold text-white" : "border-line-strong bg-white font-medium text-body hover:border-brand"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line-strong p-8 text-center text-[15px] text-muted">
          {tab === "active" ? "No books for sale right now." : "No books sold yet."}
        </p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-5">
          {tab === "active"
            ? shown.map((b) => <BookCard key={b._id} book={b} />)
            : shown.map((b) => (
                <article key={b._id} className="flex flex-col overflow-hidden rounded-[14px] border border-line bg-white">
                  <div className="relative flex h-[220px] items-center justify-center bg-[#F1EDE6]">
                    <span className="absolute left-3 top-3 rounded-full bg-[#ECE7DE] px-[9px] py-1 text-[11px] font-bold text-[#4A4658]">Sold</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={b.image} alt={`Cover of ${b.title}`} className="h-[172px] w-auto max-w-[136px] rounded-[2px] object-cover opacity-60 shadow-[0_8px_18px_rgba(27,24,48,0.22)]" />
                  </div>
                  <div className="flex flex-col gap-1 px-4 pb-4 pt-3.5">
                    <h2 className="text-[15px] font-semibold leading-tight">
                      <Link href={`/books/${b._id}`} className="text-ink no-underline hover:underline">{b.title}</Link>
                    </h2>
                    <span className="text-[13px] text-muted">{b.author}</span>
                    <strong className="mt-1.5 text-lg text-muted">{rs(b.price)}</strong>
                  </div>
                </article>
              ))}
        </div>
      )}
    </div>
  );
}
