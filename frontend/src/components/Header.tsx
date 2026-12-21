"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, Heart, Bell, ChevronDown } from "lucide-react";
import Logo from "./Logo";
import { Avatar } from "./ui";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import { notificationStyle } from "@/lib/notificationStyle";
import type { Notification } from "@/lib/types";

// Closes a dropdown when you click outside it or press Escape
function useDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return { open, setOpen, ref };
}

const iconBtn = "flex size-11 items-center justify-center rounded-[10px] text-body hover:bg-cream";

export default function Header() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");

  const bell = useDropdown();
  const menu = useDropdown();
  const [notes, setNotes] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);

  // Close menus when the page changes
  useEffect(() => {
    bell.setOpen(false);
    menu.setOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Load notifications for the bell
  useEffect(() => {
    if (!user) return;
    api<{ notifications: Notification[]; unread: number }>("/notifications")
      .then((d) => {
        setNotes(d.notifications.slice(0, 4));
        setUnread(d.unread);
      })
      .catch(() => {});
  }, [user, pathname]);

  const markAllRead = async () => {
    await api("/notifications/read-all", { method: "PATCH" }).catch(() => {});
    setUnread(0);
    setNotes((n) => n.map((x) => ({ ...x, read: true })));
  };

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/browse?q=${encodeURIComponent(q.trim())}` : "/browse");
  };

  const firstName = user?.name.split(" ")[0];
  const menuLink = "block rounded-lg px-3 py-[11px] text-sm font-medium text-ink no-underline hover:bg-cream";

  return (
    <header className="border-b border-line bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <div className="mx-auto flex max-w-[1200px] flex-nowrap items-center gap-x-6 px-8 py-3.5 [&>*]:shrink-0">
        <Logo />

        <form role="search" onSubmit={onSearch} className="flex h-11 min-w-[180px] max-w-[400px] flex-[1_1_400px] shrink! items-center gap-2.5 rounded-full border border-[#E3DED4] bg-[#F4F1EB] px-4">
          <Search className="size-[18px] text-muted" aria-hidden />
          <label htmlFor="hdr-search" className="sr-only">
            Search books
          </label>
          <input
            id="hdr-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title or author"
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
          />
        </form>

        <nav aria-label="Main" className="hidden shrink-0 gap-6 whitespace-nowrap text-sm font-medium lg:flex">
          <Link href="/browse" className="text-body no-underline hover:text-brand">Browse</Link>
          <Link href="/#categories" className="text-body no-underline hover:text-brand">Categories</Link>
          <Link href="/#how" className="text-body no-underline hover:text-brand">How it works</Link>
        </nav>

        <div className="ml-auto flex shrink-0 flex-nowrap items-center gap-2">
          {loading ? (
            <span className="h-11 w-48" aria-hidden /> // keeps the space while checking who is logged in
          ) : !user ? (
            <>
              <Link href="/login?next=/wishlist" aria-label="Wishlist (log in first)" className={iconBtn}>
                <Heart className="size-5" />
              </Link>
              <Link href="/login" className="flex h-11 items-center whitespace-nowrap px-3 text-sm font-semibold text-ink no-underline">
                Log in
              </Link>
              <Link href="/login?next=/sell" className="flex h-11 shrink-0 items-center whitespace-nowrap rounded-[10px] bg-brand px-[18px] text-sm font-semibold text-white no-underline hover:bg-brand-dark">
                Sell a book
              </Link>
            </>
          ) : (
            <>
              <Link href="/wishlist" aria-label="Wishlist" className={iconBtn}>
                <Heart className="size-5" />
              </Link>

              {/* Bell */}
              <div ref={bell.ref} className="relative">
                <button
                  type="button"
                  onClick={() => bell.setOpen(!bell.open)}
                  aria-expanded={bell.open}
                  aria-label={`Notifications, ${unread} unread`}
                  className={`${iconBtn} relative`}
                >
                  <Bell className="size-5" />
                  {unread > 0 && (
                    <span aria-hidden className="absolute right-[3px] top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-accent px-1 text-[10px] font-bold text-white">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}
                </button>
                {bell.open && (
                  <div className="absolute right-[-60px] top-[52px] z-30 flex w-[380px] flex-col gap-0.5 rounded-2xl border border-line bg-white p-2 shadow-[0_16px_36px_rgba(27,24,48,0.16)]">
                    <div className="flex items-center justify-between px-2.5 pb-2.5 pt-2">
                      <strong className="text-base">Notifications</strong>
                      {unread > 0 && (
                        <button type="button" onClick={markAllRead} className="text-[13px] font-semibold text-brand hover:underline">
                          Mark all as read
                        </button>
                      )}
                    </div>
                    {notes.length === 0 ? (
                      <p className="px-2.5 py-6 text-center text-sm text-muted">You’re all caught up.</p>
                    ) : (
                      notes.map((n) => {
                        const s = notificationStyle[n.type];
                        return (
                          <Link key={n._id} href={n.link || "/notifications"} className="flex items-start gap-3 rounded-[10px] p-2.5 text-ink no-underline hover:bg-cream">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ background: s.bg, color: s.fg }}>
                              <s.Icon className="size-[18px]" aria-hidden />
                            </span>
                            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                              <strong className="text-[13px]">{n.title}</strong>
                              <span className={`text-[13px] leading-snug text-body ${n.read ? "" : "font-semibold"}`}>{n.message}</span>
                              <span className="text-xs text-[#6B6872]">{timeAgo(n.createdAt)}</span>
                            </span>
                            {!n.read && <span aria-label="Unread" className="mt-1.5 size-2 shrink-0 rounded-full bg-accent" />}
                          </Link>
                        );
                      })
                    )}
                    <Link href="/notifications" className="mt-1 border-t border-[#ECE7DE] px-2.5 pb-1.5 pt-3 text-center text-sm font-bold no-underline">
                      See all notifications
                    </Link>
                  </div>
                )}
              </div>

              {/* Account menu */}
              <div ref={menu.ref} className="relative">
                <button
                  type="button"
                  onClick={() => menu.setOpen(!menu.open)}
                  aria-expanded={menu.open}
                  aria-label={`Account menu for ${user.name}`}
                  className="flex h-11 items-center gap-2 rounded-full border border-[#E3DED4] bg-white pl-1 pr-2.5"
                >
                  <Avatar name={user.name} src={user.avatar} />
                  <span className="max-w-[110px] truncate whitespace-nowrap text-sm font-semibold text-ink">{firstName}</span>
                  <ChevronDown className="size-4 text-muted" aria-hidden />
                </button>
                {menu.open && (
                  <div className="absolute right-0 top-[52px] z-30 flex w-60 flex-col rounded-[14px] border border-line bg-white p-2 shadow-[0_16px_36px_rgba(27,24,48,0.16)]">
                    <div className="mb-1.5 flex flex-col gap-0.5 border-b border-[#ECE7DE] px-3 pb-3 pt-2">
                      <strong className="text-[15px]">{user.name}</strong>
                      <span className="truncate text-[13px] text-muted">{user.email}</span>
                    </div>
                    <Link href="/purchases" className={menuLink}>My purchases</Link>
                    <Link href="/my-listings" className={menuLink}>My listings</Link>
                    <Link href="/notifications" className={menuLink}>Notifications</Link>
                    <Link href="/wishlist" className={menuLink}>Wishlist</Link>
                    <Link href="/profile" className={menuLink}>Account settings</Link>
                    {user.role === "admin" && <Link href="/admin" className={menuLink}>Admin panel</Link>}
                    <div className="my-1.5 h-px bg-[#ECE7DE]" />
                    <button type="button" onClick={logout} className={`${menuLink} text-left text-danger`}>
                      Log out
                    </button>
                  </div>
                )}
              </div>

              <Link href="/sell" className="flex h-11 shrink-0 items-center whitespace-nowrap rounded-[10px] bg-brand px-[18px] text-sm font-semibold text-white no-underline hover:bg-brand-dark">
                Sell a book
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
