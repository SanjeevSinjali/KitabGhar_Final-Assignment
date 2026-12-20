"use client";

import { useEffect, useState } from "react";
import { api } from "./api";

export type Faq = { group: string; q: string; a: string };
export type PublicSettings = { supportEmail: string; faq: Faq[] };

let cache: PublicSettings | null = null;

// Reads the admin's Site settings once and shares them
export function useSettings() {
  const [data, setData] = useState<PublicSettings | null>(cache);
  useEffect(() => {
    if (cache) return;
    api<Record<string, unknown>>("/settings")
      .then((d) => {
        const s = ((d.settings as Record<string, unknown>) ?? d) as Record<string, unknown>;
        const faq = ((s.faq as Record<string, string>[]) ?? []).map((f) => ({
          group: f.group ?? f.g ?? "General",
          q: f.question ?? f.q ?? "",
          a: f.answer ?? f.a ?? "",
        }));
        cache = { supportEmail: (s.supportEmail as string) || "support@kitabghar.com", faq };
        setData(cache);
      })
      .catch(() => setData({ supportEmail: "support@kitabghar.com", faq: [] }));
  }, []);
  return data;
}

// After the admin saves settings, forget the old copy
export function resetSettingsCache() {
  cache = null;
}
