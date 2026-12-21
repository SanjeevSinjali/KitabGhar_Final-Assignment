"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { PageHead, Pager, SearchBox, tabBtn, tableWrap, td, th } from "../AdminParts";
import ConfirmDialog from "@/components/ConfirmDialog";
import { api } from "@/lib/api";
import { price as rs } from "@/lib/format";
import { useToast } from "@/lib/toast";

type Row = {
  _id: string;
  title: string;
  author: string;
  image: string;
  condition: string;
  price: number;
  status: "active" | "sold";
  seller?: { _id: string; name: string; email: string } | null;
};

export default function AdminBooks() {
  const toast = useToast();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"" | "active" | "sold">("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ books: Row[]; total: number; pages: number } | null>(null);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    document.title = "Books · Admin · KitabGhar";
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      const p = new URLSearchParams({ page: String(page) });
      if (q.trim()) p.set("q", q.trim());
      if (status) p.set("status", status);
      api<{ books: Row[]; total: number; pages: number }>(`/admin/books?${p}`)
        .then((d) => {
          setData(d);
          setError("");
        })
        .catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [q, status, page, reload]);

  const remove = async () => {
    if (!removing) return;
    setBusy(true);
    try {
      await api(`/books/${removing._id}`, { method: "DELETE" });
      toast({ message: `“${removing.title}” was removed.` });
      setRemoving(null);
      setReload((r) => r + 1);
    } catch (e) {
      toast({ message: e instanceof Error ? e.message : "Couldn’t remove it." });
      setRemoving(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHead
        title="Books"
        sub={data ? `${data.total} ${data.total === 1 ? "book" : "books"}` : " "}
        action={
          <Link href="/sell" className="flex h-11 items-center rounded-[10px] bg-brand px-5 text-sm font-bold text-white no-underline hover:bg-[#2F2170]">
            + Add book
          </Link>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchBox id="adm-books-q" value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search by title or author" />
        <div role="group" aria-label="Status" className="flex gap-2">
          {([["", "All"], ["active", "Active"], ["sold", "Sold"]] as const).map(([v, label]) => (
            <button key={label} type="button" aria-pressed={status === v} onClick={() => { setStatus(v); setPage(1); }} className={tabBtn(status === v)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && <p role="alert" className="mb-4 rounded-xl bg-[#FDF3F2] p-4 text-danger">{error}</p>}
      {!data && !error && <Loader2 className="mx-auto mt-10 size-7 animate-spin text-muted" aria-label="Loading" />}

      {data && (
        <div className={tableWrap}>
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th scope="col" className={th}>Book</th>
                <th scope="col" className={th}>Seller</th>
                <th scope="col" className={th}>Condition</th>
                <th scope="col" className={th}>Price</th>
                <th scope="col" className={th}>Status</th>
                <th scope="col" className={th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {data.books.map((b) => (
                <tr key={b._id}>
                  <td className={td}>
                    <span className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={b.image} alt="" className="aspect-[66/100] w-10 shrink-0 rounded-[2px] object-cover" />
                      <span className="flex min-w-0 flex-col">
                        <Link href={`/books/${b._id}`} className="font-semibold text-ink no-underline hover:underline">{b.title}</Link>
                        <span className="text-[13px] text-muted">{b.author}</span>
                      </span>
                    </span>
                  </td>
                  <td className={td}>
                    {b.seller ? (
                      <span className="flex flex-col">
                        <span>{b.seller.name}</span>
                        <span className="text-[13px] text-muted">{b.seller.email}</span>
                      </span>
                    ) : (
                      <span className="text-muted">Deleted user</span>
                    )}
                  </td>
                  <td className={td}>{b.condition}</td>
                  <td className={`${td} font-semibold`}>{rs(b.price)}</td>
                  <td className={td}>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${b.status === "active" ? "bg-success-tint text-success" : "bg-[#ECE7DE] text-[#4A4658]"}`}>
                      {b.status === "active" ? "Active" : "Sold"}
                    </span>
                  </td>
                  <td className={`${td} whitespace-nowrap text-right`}>
                    {b.status === "active" && (
                      <>
                        <Link href={`/my-listings/${b._id}/edit`} className="mr-3 text-sm font-semibold no-underline">Edit</Link>
                        <button type="button" onClick={() => setRemoving(b)} aria-label={`Remove ${b.title}`} className="cursor-pointer border-0 bg-transparent text-sm font-semibold text-danger hover:underline">
                          Remove
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.books.length === 0 && <p className="p-8 text-center text-[15px] text-muted">No books match your search.</p>}
        </div>
      )}
      {data && <Pager page={page} pages={data.pages} onPage={setPage} />}

      <ConfirmDialog
        open={!!removing}
        title={`Remove “${removing?.title ?? ""}”?`}
        text="It will disappear from KitabGhar for everyone. This can’t be undone."
        confirmLabel="Remove book"
        loading={busy}
        onConfirm={remove}
        onCancel={() => setRemoving(null)}
      />
    </>
  );
}
