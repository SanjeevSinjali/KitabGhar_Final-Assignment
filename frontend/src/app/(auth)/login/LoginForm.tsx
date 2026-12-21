"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Lock, UserPlus, ArrowRight } from "lucide-react";
import AuthCard from "@/components/AuthCard";
import GoogleButton from "@/components/GoogleButton";
import { Button, Field, PasswordField } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { safeNext } from "@/lib/safeNext";
import type { User } from "@/lib/types";

export default function LoginForm() {
  const { user, loading: authLoading, setUser } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  // Already logged in? Go straight on.
  useEffect(() => {
    if (!authLoading && user) router.replace(next);
  }, [authLoading, user, next, router]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError("");
    setLoading(true);
    try {
      const data = await api<{ user: User }>("/auth/login", { method: "POST", json: { email, password, remember } });
      setUser(data.user);
      router.replace(next);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.errors).length) setErrors(err.errors);
      else setFormError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Welcome" accent="back">
      <form onSubmit={onSubmit} noValidate className="mt-2 flex flex-col gap-3.5">
        <Field
          id="login-email"
          label="Email"
          type="email"
          autoComplete="email"
          icon={<Mail className="size-[18px]" />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          required
        />

        <div className="relative">
          <Link href="/forgot-password" className="absolute right-0 top-0 z-10 text-sm font-semibold no-underline">
            Forgot password?
          </Link>
          <PasswordField
            id="login-password"
            label="Password"
            autoComplete="current-password"
            icon={<Lock className="size-[18px]" />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            required
          />
        </div>

        <label className="flex min-h-7 items-center gap-2.5 text-sm text-body">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-[18px] accent-brand" />
          Remember me
        </label>

        {formError && (
          <p role="alert" className="rounded-[10px] bg-[#FDF3F2] px-3 py-2 text-[13px] text-danger">
            {formError}
          </p>
        )}

        <Button type="submit" loading={loading} className="w-full">
          {loading ? "Logging in…" : "Log in"}
        </Button>
      </form>

      <div className="flex items-center gap-3.5 text-sm text-muted">
        <span className="h-px flex-1 bg-field-line" />
        or Login with
        <span className="h-px flex-1 bg-field-line" />
      </div>

      <GoogleButton onError={setFormError} />

      <div className="flex items-center gap-3 rounded-xl border border-[#ECE4F4] bg-gradient-to-r from-[#F4F0FB] to-[#FBEFF4] px-3 py-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-white text-brand shadow-[0_4px_10px_rgba(61,44,141,0.10)]">
          <UserPlus className="size-[18px]" aria-hidden />
        </span>
        <span className="flex flex-1 flex-col gap-0.5">
          <strong className="text-sm">New to KitabGhar?</strong>
          <span className="text-xs text-muted">Buy and sell books for free.</span>
        </span>
        <Link
          href={next !== "/" ? `/signup?next=${encodeURIComponent(next)}` : "/signup"}
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-[9px] bg-brand px-3.5 text-[13px] font-bold text-white no-underline hover:bg-brand-dark"
        >
          Sign up
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </AuthCard>
  );
}
