"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, LayoutDashboard, Megaphone, Settings, Users } from "lucide-react";
import RequireAuth from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth";
import { initials } from "@/lib/format";

const NAV = [
  { href: "/admin", label: "Overview", Icon: LayoutDashboard },
  { href: "/admin/books", label: "Books", Icon: BookOpen },
  { href: "/admin/users", label: "Users", Icon: Users },
  { href: "/admin/settings", label: "Site settings", Icon: Settings },
  { href: "/admin/announcements", label: "Announcements", Icon: Megaphone },
];

function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1280px] items-center gap-4 px-8 py-3.5">
          <Link href="/" className="flex shrink-0 items-center gap-2.5 no-underline">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="" className="h-[22px] w-auto" />
            <span className="font-display text-xl font-bold text-ink">KitabGhar</span>
          </Link>
          <span className="rounded-full bg-warn-tint px-2.5 py-1 text-xs font-bold text-warn">Admin</span>
          <div className="ml-auto flex shrink-0 items-center gap-4">
            <Link href="/" className="whitespace-nowrap text-sm font-semibold no-underline">View site ↗</Link>
            <span aria-hidden className="flex size-9 items-center justify-center rounded-full bg-[#F8E4EE] text-[13px] font-bold text-[#9E2A62]">
              {initials(user?.name ?? "")}
            </span>
            <button type="button" onClick={logout} className="cursor-pointer border-0 bg-transparent text-sm font-semibold text-danger hover:underline">
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1280px] flex-1 gap-8 px-8 py-8">
        <nav aria-label="Admin" className="flex w-[220px] shrink-0 flex-col gap-1">
          {NAV.map(({ href, label, Icon }) => {
            const current = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                className={`flex h-11 items-center gap-2.5 rounded-[10px] px-3.5 text-[15px] no-underline ${current ? "bg-brand-tint font-bold text-brand" : "font-medium text-body hover:bg-[#F4F1EB]"}`}
              >
                <Icon className="size-[18px]" aria-hidden />
                {label}
              </Link>
            );
          })}
        </nav>
        <main id="main" className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth adminOnly>
      <Shell>{children}</Shell>
    </RequireAuth>
  );
}
