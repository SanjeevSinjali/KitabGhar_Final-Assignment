"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";

// Wrap a page with this to make it "logged-in users only" (adminOnly for the admin panel)
export default function RequireAuth({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (adminOnly && user.role !== "admin") router.replace("/");
  }, [loading, user, adminOnly, router, pathname]);

  if (loading || !user || (adminOnly && user.role !== "admin")) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-muted" role="status">
        <Loader2 className="size-7 animate-spin" aria-label="Loading" />
      </div>
    );
  }
  return <>{children}</>;
}
