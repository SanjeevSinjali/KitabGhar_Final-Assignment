"use client";

import { useEffect, useRef } from "react";
import { Button } from "./ui";

// "Are you sure?" box. Uses the browser's built-in <dialog>, so Esc and focus work properly.
export default function ConfirmDialog({
  open,
  title,
  text,
  confirmLabel,
  danger = true,
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  text: string;
  confirmLabel: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      aria-labelledby="confirm-title"
      className="m-auto w-[min(440px,calc(100%-48px))] rounded-[20px] border-0 bg-white p-7 text-ink shadow-[0_30px_70px_rgba(27,24,48,0.3)] backdrop:bg-ink/45"
    >
      <h2 id="confirm-title" className="font-display text-[22px] font-bold">{title}</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-body">{text}</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={onConfirm} loading={loading} className={danger ? "!bg-danger hover:!bg-[#8E1E17] !shadow-none" : ""}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
