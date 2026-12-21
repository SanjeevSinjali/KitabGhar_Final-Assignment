"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCheck, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { notificationStyle } from "@/lib/notificationStyle";
import type { Notification } from "@/lib/types";

type Extra = { title?: string; message?: string; text?: string; createdAt?: string; link?: string };

const titles: Record<string, string> = {
  payment_completed: "Payment completed",
  book_sold: "Your book sold",
  wishlist_add: "Someone saved your book",
  book_listed: "Listing published",
  profile_update: "Profile updated",
  refund_needed: "Refund needed",
  announcement: "Announcement from KitabGhar",
};

const isToday = (d?: string) => !!d && new Date(d).toDateString() === new Date().toDateString();

function when(d?: string) {
  if (!d) return "";
  const mins = Math.floor((Date.now() - new Date(d).getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  if (isToday(d)) return `${Math.floor(mins / 60)} hour${mins < 120 ? "" : "s"} ago`;
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export default function NotificationsView() {
  const [items, setItems] = useState<Notification[] | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"All" | "Unread">("All");

  useEffect(() => {
    api<{ notifications: Notification[]; unread: number }>("/notifications")
      .then((d) => setItems(d.notifications))
      .catch((e) => setError(e.message));
  }, []);

  const unread = (items ?? []).filter((n) => !n.read).length;

  const markOne = (id: string) => {
    setItems((list) => (list ?? []).map((n) => (n._id === id ? { ...n, read: true } : n)));
    api(`/notifications/${id}/read`, { method: "PATCH" }).catch(() => {});
  };
  const markAll = () => {
    setItems((list) => (list ?? []).map((n) => ({ ...n, read: true })));
    api("/notifications/read-all", { method: "PATCH" }).catch(() => {});
  };

  const shown = (items ?? []).filter((n) => tab === "All" || !n.read);
  const groups = [
    { label: "Today", list: shown.filter((n) => isToday((n as Extra).createdAt)) },
    { label: "Earlier", list: shown.filter((n) => !isToday((n as Extra).createdAt)) },
  ].filter((g) => g.list.length);

  return (
    <div className="mx-auto flex w-full max-w-[860px] flex-col gap-6 px-8 pb-[72px] pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-[40px] font-bold leading-[1.1]">Notifications</h1>
          {items && (
            <p role="status" className="text-base text-[#4A4658]">
              {unread === 0 ? "You’ve read everything." : <>You have <strong>{unread} unread</strong> notification{unread === 1 ? "" : "s"}.</>}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={markAll}
          disabled={unread === 0}
          className="flex h-11 cursor-pointer items-center gap-2 rounded-[10px] border border-line-strong bg-white px-4 text-sm font-semibold text-ink hover:border-brand disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCheck className="size-4" aria-hidden />
          Mark all as read
        </button>
      </div>

      <div role="group" aria-label="Show" className="flex gap-2">
        {(["All", "Unread"] as const).map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => setTab(t)}
            className={`h-11 cursor-pointer rounded-full border px-[18px] text-sm transition ${tab === t ? "border-brand bg-brand font-semibold text-white" : "border-line-strong bg-white font-medium text-body hover:border-brand"}`}
          >
            {t === "All" ? `All (${items?.length ?? 0})` : `Unread (${unread})`}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="rounded-xl bg-[#FDF3F2] p-4 text-danger">{error}</p>}
      {!items && !error && <Loader2 className="mx-auto size-7 animate-spin text-muted" aria-label="Loading" />}

      {groups.map((g) => (
        <section key={g.label} className="flex flex-col gap-2.5">
          <h2 className="text-[13px] font-bold uppercase tracking-[0.6px] text-muted">{g.label}</h2>
          {g.list.map((n) => {
            const x = n as Notification & Extra;
            const style = notificationStyle[n.type];
            const Icon = style?.Icon;
            return (
              <article
                key={n._id}
                className={`flex items-start gap-4 rounded-2xl border px-5 py-[18px] ${n.read ? "border-line bg-white" : "border-[#D9D1F2] bg-[#F6F3FD]"}`}
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full" style={{ background: style?.bg, color: style?.fg }}>
                  {Icon && <Icon className="size-5" aria-hidden />}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                  <strong className="text-[15px]">{x.title || titles[n.type] || "Notification"}</strong>
                  <span className="text-[15px] leading-normal text-body">{x.message ?? x.text ?? ""}</span>
                  <span className="text-[13px] text-[#6B6872]">{when(x.createdAt)}</span>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  {x.link && (
                    <Link href={x.link} onClick={() => !n.read && markOne(n._id)} className="text-sm font-bold no-underline">
                      View
                    </Link>
                  )}
                  {!n.read && (
                    <button type="button" onClick={() => markOne(n._id)} className="flex min-h-11 cursor-pointer items-center gap-1.5 border-0 bg-transparent px-0.5 text-[13px] font-medium text-muted hover:text-ink">
                      <span aria-hidden className="size-2 rounded-full bg-accent" />
                      Mark as read
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      ))}

      {items && shown.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-[20px] border border-dashed border-line-strong bg-white px-8 py-12 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-success-tint text-success">
            <CheckCheck className="size-7" aria-hidden />
          </span>
          <h2 className="font-display text-2xl font-bold">You’re all caught up</h2>
          <p className="text-[15px] text-[#4A4658]">{items.length === 0 ? "No notifications yet." : "No unread notifications."}</p>
        </div>
      )}
    </div>
  );
}
