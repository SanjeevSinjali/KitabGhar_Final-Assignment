"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "./api";
import { useAuth } from "./auth";
import { useToast } from "./toast";

type WishlistState = { has: (id: string) => boolean; toggle: (id: string, title?: string) => Promise<void> };
const WishlistContext = createContext<WishlistState | null>(null);

// Knows which books are saved, so every heart on every page is right
export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [ids, setIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) return setIds(new Set());
    api<{ ids: string[] }>("/wishlist/ids").then((d) => setIds(new Set(d.ids))).catch(() => {});
  }, [user]);

  const setOne = (id: string, on: boolean) =>
    setIds((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const toggle = useCallback(
    async (id: string, title = "Book") => {
      if (!user) {
        router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      const wasSaved = ids.has(id);
      setOne(id, !wasSaved); // show the change straight away
      try {
        await api(`/wishlist/${id}`, { method: wasSaved ? "DELETE" : "POST" });
        if (wasSaved) {
          toast({
            message: `Removed “${title}” from your wishlist.`,
            actionLabel: "Undo",
            onAction: async () => {
              setOne(id, true);
              await api(`/wishlist/${id}`, { method: "POST" }).catch(() => setOne(id, false));
            },
          });
        } else {
          toast({ message: `Saved “${title}” to your wishlist.` });
        }
      } catch (e) {
        setOne(id, wasSaved); // undo the visual change
        toast({ message: e instanceof Error ? e.message : "Couldn't update your wishlist." });
      }
    },
    [user, ids, router, toast]
  );

  return <WishlistContext.Provider value={{ has: (id) => ids.has(id), toggle }}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}
