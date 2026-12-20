"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";
import type { Condition } from "@/lib/types";
import { initials } from "@/lib/format";

/* ---------- Buttons ---------- */
type Variant = "primary" | "secondary" | "danger" | "ghost";
const variants: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-dark shadow-[0_10px_24px_rgba(61,44,141,0.25)] disabled:bg-[#8B80C2] disabled:shadow-none",
  secondary: "bg-white text-ink border border-line-strong hover:bg-cream font-semibold",
  danger: "bg-white text-danger border border-[#F0C4BF] hover:bg-[#FDF3F2] font-semibold",
  ghost: "bg-transparent text-brand hover:underline px-2",
};
const base =
  "inline-flex h-12 items-center justify-center gap-2 rounded-[10px] px-[22px] text-[15px] font-bold no-underline transition-colors disabled:cursor-not-allowed";

export function Button({
  variant = "primary",
  loading,
  className = "",
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button className={`${base} ${variants[variant]} ${className}`} disabled={loading || props.disabled} aria-busy={loading} {...props}>
      {loading && <Loader2 className="size-[18px] animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function ButtonLink({ href, variant = "primary", className = "", children }: { href: string; variant?: Variant; className?: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </Link>
  );
}

/* ---------- Condition badge (same 3 colours everywhere) ---------- */
const conditionStyle: Record<Condition, string> = {
  "Like New": "bg-success-tint text-success",
  Good: "bg-brand-tint text-brand",
  Fair: "bg-warn-tint text-warn",
};
export function ConditionBadge({ condition, className = "" }: { condition: Condition; className?: string }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${conditionStyle[condition]} ${className}`}>{condition}</span>;
}

/* ---------- Avatar: photo, or initials ---------- */
export function Avatar({ name, src, size = 34 }: { name: string; src?: string; size?: number }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
  }
  return (
    <span
      aria-hidden
      className="flex shrink-0 items-center justify-center rounded-full bg-[#F8E4EE] font-bold text-[#9E2A62]"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
    >
      {initials(name)}
    </span>
  );
}

/* ---------- Empty state ---------- */
export function EmptyState({ icon, title, text, action }: { icon: React.ReactNode; title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[18px] border border-dashed border-line-strong bg-white px-6 py-14 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-brand-tint text-brand">{icon}</span>
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      <p className="max-w-md text-[15px] text-muted">{text}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/* ---------- Account-page input: icon | text ---------- */
type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  icon: React.ReactNode;
  error?: string;
  hint?: string;
  right?: React.ReactNode; // e.g. the show/hide password button
};

export function Field({ id, label, icon, error, hint, right, className = "", ...input }: FieldProps) {
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6B6872]" aria-hidden>
          {icon}
        </span>
        <span className="absolute left-[43px] top-1/2 h-5 w-px -translate-y-1/2 bg-[#CFCBD8]" aria-hidden />
        <input
          id={id}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={`h-12 w-full rounded-[10px] border bg-field pl-14 ${right ? "pr-[52px]" : "pr-4"} text-[15px] text-ink outline-none transition focus:border-brand focus:bg-white focus:shadow-[0_0_0_4px_rgba(61,44,141,0.12)] ${error ? "border-danger" : "border-field-line"} ${className}`}
          {...input}
        />
        {right}
      </div>
      {error ? (
        <span id={`${id}-err`} role="alert" className="flex items-start gap-1.5 text-[13px] leading-snug text-danger">
          <AlertCircle className="mt-px size-4 shrink-0" aria-hidden />
          {error}
        </span>
      ) : hint ? (
        <span id={`${id}-hint`} className="text-[13px] text-muted">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export function PasswordField(props: Omit<FieldProps, "type" | "right">) {
  const [show, setShow] = useState(false);
  return (
    <Field
      {...props}
      type={show ? "text" : "password"}
      right={
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-0.5 top-0.5 flex size-11 items-center justify-center rounded-lg text-muted hover:text-ink"
        >
          {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
        </button>
      }
    />
  );
}
