"use client";

import { useEffect, useState } from "react";
import { BookCheck, BookOpen, Loader2, Users, Wallet } from "lucide-react";
import { PageHead } from "./AdminParts";
import { api } from "@/lib/api";
import { price as rs } from "@/lib/format";

type Stats = {
  users: number;
  newUsers: number;
  activeBooks: number;
  soldBooks: number;
  sales: number;
  revenue: number;
  recentSales: {
    _id: string;
    amount: number;
    paidAt?: string;
    buyer?: { name: string } | null;
    seller?: { name: string } | null;
    bookSnapshot?: { title?: string };
  }[];
};

function ago(d?: string) {
  if (!d) return "";
  const mins = Math.floor((Date.now() - new Date(d).getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  if (mins < 1440) return `${Math.floor(mins / 60)} h ago`;
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export default function AdminOverview() {
  const [s, setS] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Overview · Admin · KitabGhar";
    api<Stats>("/admin/stats").then(setS).catch((e) => setError(e.message));
  }, []);

  if (error) return <p role="alert" className="rounded-xl bg-[#FDF3F2] p-4 text-danger">{error}</p>;
  if (!s) return <Loader2 className="mx-auto mt-10 size-7 animate-spin text-muted" aria-label="Loading" />;

  const cards = [
    { label: "Users", value: s.users, note: `${s.newUsers} new this week`, Icon: Users, bg: "#ECE8F8", fg: "#3D2C8D" },
    { label: "Books for sale", value: s.activeBooks, note: "Active listings", Icon: BookOpen, bg: "#E3F2EA", fg: "#17603C" },
    { label: "Books sold", value: s.soldBooks, note: "All time", Icon: BookCheck, bg: "#F8E4EE", fg: "#B0306E" },
    { label: "Sales", value: s.sales, note: `${rs(s.revenue)} through Khalti`, Icon: Wallet, bg: "#FBEFD9", fg: "#8A4F06" },
  ];

  return (
    <>
      <PageHead title="Overview" sub="What’s happening on KitabGhar." />
      <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
        {cards.map(({ label, value, note, Icon, bg, fg }) => (
          <div key={label} className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-5">
            <span className="flex items-center justify-between">
              <span className="text-sm font-semibold text-muted">{label}</span>
              <span className="flex size-9 items-center justify-center rounded-full" style={{ background: bg, color: fg }}>
                <Icon className="size-[18px]" aria-hidden />
              </span>
            </span>
            <strong className="font-display text-[32px] leading-none">{value.toLocaleString("en-IN")}</strong>
            <span className="text-[13px] text-muted">{note}</span>
          </div>
        ))}
      </div>

      <section className="mt-8 rounded-2xl border border-line bg-white p-6">
        <h2 className="mb-2 text-lg font-bold">Recent activity</h2>
        {s.recentSales.length === 0 ? (
          <p className="py-4 text-[15px] text-muted">No sales yet. Completed Khalti payments will show here.</p>
        ) : (
          s.recentSales.map((p) => (
            <div key={p._id} className="flex items-center justify-between gap-4 border-b border-[#F0ECE4] py-3 text-[15px] last:border-0">
              <span>
                <strong>{p.buyer?.name ?? "A deleted user"}</strong> bought “{p.bookSnapshot?.title ?? "a book"}” from{" "}
                <strong>{p.seller?.name ?? "a deleted user"}</strong> for {rs(p.amount)}
              </span>
              <span className="shrink-0 text-[13px] text-muted">{ago(p.paidAt)}</span>
            </div>
          ))
        )}
      </section>
    </>
  );
}
