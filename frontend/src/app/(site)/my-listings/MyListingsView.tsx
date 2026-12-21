"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookPlus, Loader2 } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { api } from "@/lib/api";
import { price as rs } from "@/lib/format";
import { useToast } from "@/lib/toast";
import type { Book } from "@/lib/types";

type Row = Book & { createdAt?: string; soldAt?: string };
type Tab = "All" | "Active" | "Sold";

function ago(date?: string) {
  if (!date) return "";
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  return `on ${new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`;
}

const day = (date?: string) =>
  date ? new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

export default function MyListingsView() {
  const toast = useToast();
  const [books, setBooks] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("All");
  const [removing, setRemoving] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ books: Row[] } | Row[]>("/books/mine")
      .then((d) => setBooks(Array.isArray(d) ? d : d.books))
      .catch((e) => setError(e.message));
  }, []);

  const doRemove = async () => {
    if (!removing) return;
    setBusy(true);
    try {
      await api(`/books/${removing._id}`, { method: "DELETE" });
      setBooks((b) => (b ?? []).filter((x) => x._id !== removing._id));
      toast({ message: `“${removing.title}” was removed.` });
      setRemoving(null);
    } catch (e) {
      toast({ message: e instanceof Error ? e.message : "Couldn’t remove it." });
    } finally {
      setBusy(false);
    }
  };

  const header = (withButton: boolean) => (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-[40px] font-bold leading-[1.1]">My listings</h1>
        <p className="text-base text-[#4A4658]">Books you’re selling, and books you’ve sold.</p>
      </div>
      {withButton && (
        <Link href="/sell" className="flex h-[50px] items-center rounded-xl bg-brand px-6 text-[15px] font-bold text-white no-underline hover:bg-[#2F2170]">
          + List a book
        </Link>
      )}
    </div>
  );

  const wrap = "mx-auto flex w-full max-w-[960px] flex-col gap-6 px-8 pb-[72px] pt-12";

  if (error) return <div className={wrap}>{header(true)}<p role="alert" className="rounded-xl bg-[#FDF3F2] p-4 text-danger">{error}</p></div>;
  if (!books) return <div className={wrap}>{header(true)}<Loader2 className="mx-auto size-7 animate-spin text-muted" aria-label="Loading" /></div>;

  if (books.length === 0)
    return (
      <div className={wrap}>
        {header(false)}
        <div className="flex flex-col items-center gap-3.5 rounded-[18px] border border-dashed border-line bg-white px-8 py-14 text-center">
          <span className="flex size-[76px] items-center justify-center rounded-full bg-[#F8E4EE] text-accent">
            <BookPlus className="size-9" aria-hidden />
          </span>
          <h2 className="mt-1 font-display text-[26px] font-bold">You haven’t listed any books yet</h2>
          <p className="max-w-[420px] text-[15px] leading-relaxed text-[#4A4658]">Turn the books on your shelf into cash. Listing is free and takes about two minutes.</p>
          <Link href="/sell" className="mt-1.5 inline-flex h-12 items-center rounded-[10px] bg-brand px-[22px] text-[15px] font-bold text-white no-underline hover:bg-[#2F2170]">
            List your first book
          </Link>
        </div>
      </div>
    );

  const count = (t: Tab) => (t === "All" ? books.length : books.filter((b) => (t === "Active" ? b.status === "active" : b.status === "sold")).length);
  const rows = books.filter((b) => tab === "All" || (tab === "Active" ? b.status === "active" : b.status === "sold"));

  return (
    <div className={wrap}>
      {header(true)}

      <div role="group" aria-label="Show listings" className="flex gap-2">
        {(["All", "Active", "Sold"] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => setTab(t)}
            className={`h-11 cursor-pointer rounded-full border px-[18px] text-sm transition ${tab === t ? "border-brand bg-brand font-semibold text-white" : "border-line-strong bg-white font-medium text-body hover:border-brand"}`}
          >
            {t} ({count(t)})
          </button>
        ))}
      </div>

      {rows.length === 0 && (
        <p className="rounded-2xl border border-dashed border-line-strong p-8 text-center text-[15px] text-muted">Nothing here yet.</p>
      )}

      {rows.map((b) => {
        const active = b.status === "active";
        return (
          <article key={b._id} className="flex flex-wrap items-center gap-[18px] rounded-[18px] border border-line bg-white px-5 py-[18px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={b.image} alt={`Cover of ${b.title}`} className="aspect-[66/100] w-16 shrink-0 rounded-[3px] object-cover shadow-[0_4px_10px_rgba(27,24,48,0.18)]" />
            <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-1">
              <span className="flex items-center gap-2">
                <span className={`rounded-full px-[9px] py-[3px] text-[11px] font-bold ${active ? "bg-success-tint text-success" : "bg-[#ECE7DE] text-[#4A4658]"}`}>
                  {active ? "Active" : "Sold"}
                </span>
                <span className="text-[13px] text-muted">
                  {b.condition} · {active ? `Listed ${ago(b.createdAt)}` : `Sold on ${day(b.soldAt)}`}
                </span>
              </span>
              <Link href={`/books/${b._id}`} className="text-[17px] font-bold text-ink no-underline hover:underline">{b.title}</Link>
              <span className="text-sm text-muted">{b.author}</span>
            </div>
            <strong className="min-w-[90px] text-lg text-brand">{rs(b.price)}</strong>
            {active ? (
              <div className="flex gap-2">
                <Link href={`/my-listings/${b._id}/edit`} className="flex h-11 items-center rounded-[10px] border border-line-strong bg-white px-4 text-sm font-semibold text-ink no-underline hover:border-brand">
                  Edit
                </Link>
                <button type="button" onClick={() => setRemoving(b)} className="h-11 cursor-pointer rounded-[10px] border border-[#F0C4BF] bg-white px-4 text-sm font-semibold text-danger hover:bg-[#FDF3F2]">
                  Remove
                </button>
              </div>
            ) : (
              <span className="text-sm text-muted">Paid to you via Khalti</span>
            )}
          </article>
        );
      })}

      <ConfirmDialog
        open={!!removing}
        title={`Remove “${removing?.title ?? ""}”?`}
        text="Buyers won’t be able to find or buy this book any more. This can’t be undone."
        confirmLabel="Remove listing"
        loading={busy}
        onConfirm={doRemove}
        onCancel={() => setRemoving(null)}
      />
    </div>
  );
}
