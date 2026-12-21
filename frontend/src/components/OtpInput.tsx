"use client";

import { useRef } from "react";

// 6 boxes for a 6-digit code: auto-advance, Backspace goes back, paste fills all
export default function OtpInput({
  value,
  onChange,
  error = false,
  describedBy,
  autoFocus = false,
}: {
  value: string;
  onChange: (v: string) => void;
  error?: boolean;
  describedBy?: string;
  autoFocus?: boolean;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.padEnd(6, " ").slice(0, 6).split("");

  const setAt = (i: number, d: string) => {
    const arr = value.padEnd(6, " ").slice(0, 6).split("");
    arr[i] = d;
    onChange(arr.join("").trimEnd().replace(/ /g, ""));
  };

  return (
    <div role="group" aria-label="6-digit code" className="flex justify-between gap-2">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          autoFocus={autoFocus && i === 0}
          aria-label={`Digit ${i + 1} of 6`}
          aria-invalid={error}
          aria-describedby={describedBy}
          value={d.trim()}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "").slice(-1);
            setAt(i, v || " ");
            if (v && i < 5) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !d.trim() && i > 0) refs.current[i - 1]?.focus();
            if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
            if (e.key === "ArrowRight" && i < 5) refs.current[i + 1]?.focus();
          }}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
            if (!pasted) return;
            e.preventDefault();
            onChange(pasted);
            refs.current[Math.min(pasted.length, 5)]?.focus();
          }}
          className={`h-[58px] w-[52px] rounded-xl border-[1.5px] text-center font-display text-2xl font-semibold text-ink outline-none transition focus:border-brand focus:bg-white focus:shadow-[0_0_0_4px_rgba(61,44,141,0.12)] ${
            error ? "border-danger bg-white" : d.trim() ? "border-field-line bg-white" : "border-field-line bg-field"
          }`}
        />
      ))}
    </div>
  );
}
