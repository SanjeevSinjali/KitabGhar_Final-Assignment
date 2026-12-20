"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Mail, Lock, Clock, Check, AlertCircle, ArrowLeft } from "lucide-react";
import AuthCard from "@/components/AuthCard";
import OtpInput from "@/components/OtpInput";
import { Button, ButtonLink, Field, PasswordField } from "@/components/ui";
import { api, ApiError } from "@/lib/api";

type Step = 1 | 2 | 3 | 4;
const CODE_SECONDS = 10 * 60; // code works for 10 minutes
const RESEND_SECONDS = 30;

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function StepBar({ step }: { step: Step }) {
  return (
    <div aria-label={`Step ${Math.min(step, 3)} of 3`} className="-my-1 flex gap-1.5">
      {[1, 2, 3].map((n) => (
        <span key={n} className={`h-1 flex-1 rounded-sm ${n <= step ? "bg-brand" : "bg-field-line"}`} />
      ))}
    </div>
  );
}

const sub = "-mt-3 text-center text-[15px] leading-relaxed text-muted";

export default function ForgotFlow() {
  const [step, setStep] = useState<Step>(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [expires, setExpires] = useState(0);
  const [resendIn, setResendIn] = useState(0);

  // One clock for both countdowns
  useEffect(() => {
    if (step !== 2) return;
    const t = setInterval(() => {
      setExpires((s) => Math.max(0, s - 1));
      setResendIn((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [step]);

  const fail = (err: unknown) => {
    if (err instanceof ApiError && Object.keys(err.errors).length) setErrors(err.errors);
    else setErrors({ form: err instanceof Error ? err.message : "Something went wrong." });
  };

  const sendCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      await api("/auth/forgot-password", { method: "POST", json: { email } });
      setCode("");
      setExpires(CODE_SECONDS);
      setResendIn(RESEND_SECONDS);
      setStep(2);
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    if (code.length !== 6) return setErrors({ code: "Enter all 6 digits." });
    setLoading(true);
    try {
      await api("/auth/verify-reset-code", { method: "POST", json: { email, code } });
      setStep(3);
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      await api("/auth/reset-password", { method: "POST", json: { email, code, password, confirmPassword: confirm } });
      setStep(4);
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  };

  const formError = errors.form && (
    <p role="alert" className="rounded-[10px] bg-[#FDF3F2] px-3 py-2 text-[13px] text-danger">
      {errors.form}
    </p>
  );

  /* ---------- Step 1: email ---------- */
  if (step === 1)
    return (
      <AuthCard title="Forgot" accent="password?" wide>
        <StepBar step={1} />
        <p className={sub}>We’ll email you a 6-digit code.</p>
        <form onSubmit={sendCode} noValidate className="flex flex-col gap-6">
          <Field
            id="fp-email"
            label="Email"
            type="email"
            autoComplete="email"
            icon={<Mail className="size-[18px]" />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            className="h-[50px]"
            required
          />
          {formError}
          <Button type="submit" loading={loading} className="w-full">
            Send code
          </Button>
        </form>
        <Link href="/login" className="flex items-center justify-center gap-1.5 text-sm font-bold no-underline">
          <ArrowLeft className="size-4" aria-hidden />
          Back to log in
        </Link>
      </AuthCard>
    );

  /* ---------- Step 2: code ---------- */
  if (step === 2)
    return (
      <AuthCard title="Check your" accent="email" wide>
        <StepBar step={2} />
        <p className={sub}>
          Enter the code we sent to
          <br />
          <strong className="text-ink">{email}</strong>
        </p>
        <form onSubmit={verifyCode} noValidate className="flex flex-col gap-6">
          <div className="flex flex-col gap-2.5">
            <OtpInput value={code} onChange={setCode} error={!!errors.code} describedBy={errors.code ? "fp-code-err" : undefined} autoFocus />
            {errors.code && (
              <span id="fp-code-err" role="alert" className="flex items-start gap-1.5 text-[13px] text-danger">
                <AlertCircle className="mt-px size-[14px] shrink-0" aria-hidden />
                {errors.code}
              </span>
            )}
          </div>

          <div className="flex min-h-8 items-center justify-between text-sm">
            <span className={`flex items-center gap-1.5 ${expires === 0 ? "font-semibold text-danger" : "text-muted"}`}>
              <Clock className="size-[15px]" aria-hidden />
              {expires > 0 ? `Expires in ${mmss(expires)}` : "Code expired"}
            </span>
            {resendIn > 0 ? (
              <span className="font-semibold text-[#8A8697]">Resend in {mmss(resendIn)}</span>
            ) : (
              <button type="button" onClick={() => sendCode()} className="min-h-8 font-bold text-brand hover:underline">
                Resend code
              </button>
            )}
          </div>

          {formError}
          <Button type="submit" loading={loading} className="w-full">
            Verify code
          </Button>
        </form>
        <p className="text-center text-sm text-muted">
          Wrong email?{" "}
          <button type="button" onClick={() => setStep(1)} className="font-bold text-brand hover:underline">
            Change it
          </button>
        </p>
      </AuthCard>
    );

  /* ---------- Step 3: new password ---------- */
  if (step === 3)
    return (
      <AuthCard title="New" accent="password" wide>
        <StepBar step={3} />
        <p className={sub}>Pick one you haven’t used before.</p>
        <form onSubmit={savePassword} noValidate className="flex flex-col gap-6">
          <PasswordField
            id="fp-new"
            label="New password"
            autoComplete="new-password"
            icon={<Lock className="size-[18px]" />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            hint="At least 6 characters"
            className="h-[50px]"
          />
          <PasswordField
            id="fp-confirm"
            label="Confirm password"
            autoComplete="new-password"
            icon={<Lock className="size-[18px]" />}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={errors.confirmPassword || errors.code}
            className="h-[50px]"
          />
          {formError}
          <Button type="submit" loading={loading} className="w-full">
            Save password
          </Button>
        </form>
      </AuthCard>
    );

  /* ---------- Step 4: done ---------- */
  return (
    <AuthCard title="All" accent="set!" wide>
      <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-success-tint text-success">
        <Check className="size-8" strokeWidth={2.5} aria-hidden />
      </span>
      <p className="-mt-2 text-center text-[15px] leading-relaxed text-muted">Your password has been changed. Log in with your new password.</p>
      <ButtonLink href="/login" className="w-full">
        Log in
      </ButtonLink>
    </AuthCard>
  );
}
