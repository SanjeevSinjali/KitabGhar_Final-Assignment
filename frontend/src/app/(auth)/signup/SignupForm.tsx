"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { UserRound, Mail, Lock } from "lucide-react";
import AuthCard from "@/components/AuthCard";
import GoogleButton from "@/components/GoogleButton";
import { Button, Field, PasswordField } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { safeNext } from "@/lib/safeNext";
import type { User } from "@/lib/types";

export default function SignupForm() {
  const { user, loading: authLoading, setUser } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) router.replace(next);
  }, [authLoading, user, next, router]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError("");
    setLoading(true);
    try {
      const data = await api<{ user: User }>("/auth/register", { method: "POST", json: { name, email, password } });
      setUser(data.user);
      router.replace(next);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.errors).length) setErrors(err.errors);
      else setFormError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Create your" accent="account">
      <form onSubmit={onSubmit} noValidate className="mt-2 flex flex-col gap-3.5">
        <Field
          id="su-name"
          label="Full name"
          autoComplete="name"
          icon={<UserRound className="size-[18px]" />}
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
          required
        />
        <Field
          id="su-email"
          label="Email"
          type="email"
          autoComplete="email"
          icon={<Mail className="size-[18px]" />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          required
        />
        <PasswordField
          id="su-password"
          label="Password"
          autoComplete="new-password"
          icon={<Lock className="size-[18px]" />}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          hint="At least 6 characters"
          required
        />

        {formError && (
          <p role="alert" className="rounded-[10px] bg-[#FDF3F2] px-3 py-2 text-[13px] text-danger">
            {formError}
          </p>
        )}

        <Button type="submit" loading={loading} className="w-full">
          {loading ? "Creating account…" : "Create account"}
        </Button>

        <p className="whitespace-nowrap text-center text-[12.5px] leading-normal text-muted">
          By signing up, you agree to our{" "}
          <Link href="/terms" className="font-semibold">Terms</Link> and{" "}
          <Link href="/privacy" className="font-semibold">Privacy policy</Link>.
        </p>
      </form>

      <div className="flex items-center gap-3.5 text-sm text-muted">
        <span className="h-px flex-1 bg-field-line" />
        or sign up with
        <span className="h-px flex-1 bg-field-line" />
      </div>

      <GoogleButton onError={setFormError} />

      <p className="text-center text-sm text-muted">
        Have an account?{" "}
        <Link href={next !== "/" ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-bold no-underline">
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}
