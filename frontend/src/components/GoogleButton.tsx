"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { safeNext } from "@/lib/safeNext";
import type { User } from "@/lib/types";

type GoogleId = {
  initialize: (o: { client_id: string; callback: (r: { credential: string }) => void }) => void;
  renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
};
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

const SRC = "https://accounts.google.com/gsi/client";

// Google's official sign-in button. Google gives us an ID token; our backend checks it.
export default function GoogleButton({ onError }: { onError: (message: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { setUser } = useAuth();
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId || !ref.current) return;

    const init = () => {
      const g = window.google?.accounts.id;
      if (!g || !ref.current) return;
      g.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          try {
            const data = await api<{ user: User }>("/auth/google", { method: "POST", json: { credential } });
            setUser(data.user);
            router.replace(safeNext(params.get("next")));
          } catch (e) {
            onError(e instanceof ApiError ? e.message : "Google sign-in failed. Please try again.");
          }
        },
      });
      g.renderButton(ref.current, { theme: "outline", size: "large", width: 348, text: "continue_with", shape: "rectangular", logo_alignment: "center" });
    };

    if (window.google?.accounts?.id) {
      init();
      return;
    }
    let script = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = SRC;
      script.async = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", init);
    return () => script?.removeEventListener("load", init);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={ref} className="flex min-h-11 justify-center" />;
}
