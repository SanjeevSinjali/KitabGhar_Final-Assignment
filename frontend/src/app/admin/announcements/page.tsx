"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Megaphone } from "lucide-react";
import { PageHead } from "../AdminParts";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Button } from "@/components/ui";
import { api, ApiError } from "@/lib/api";

const input = "w-full rounded-[10px] border bg-white px-3.5 text-[15px] text-ink outline-none focus:border-brand focus:shadow-[0_0_0_4px_rgba(61,44,141,0.12)]";

export default function AdminAnnouncements() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirm, setConfirm] = useState(false);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState("");

  useEffect(() => {
    document.title = "Announcements · Admin · KitabGhar";
  }, []);

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (title.trim().length < 3) errs.title = "Add a short title.";
    if (message.trim().length < 5) errs.message = "Write the message.";
    setErrors(errs);
    setResult("");
    if (!Object.keys(errs).length) setConfirm(true);
  };

  const send = async () => {
    setSending(true);
    try {
      const d = await api<{ message: string }>("/admin/announcements", { method: "POST", json: { title, message } });
      setResult(d.message);
      setTitle("");
      setMessage("");
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.errors).length) setErrors(err.errors);
      else setErrors({ form: err instanceof Error ? err.message : "Couldn’t send it." });
    } finally {
      setSending(false);
      setConfirm(false);
    }
  };

  return (
    <>
      <PageHead title="Announcements" sub="Send a message to every user’s 🔔 notifications." />

      {result && <p role="status" className="mb-5 rounded-[14px] border border-[#B9DFC9] bg-success-tint px-4 py-3 text-[15px] font-semibold text-success">✓ {result}</p>}

      <div className="flex flex-wrap items-start gap-6">
        <form onSubmit={check} noValidate className="flex min-w-0 flex-[1_1_420px] flex-col gap-4 rounded-2xl border border-line bg-white p-6">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="an-title" className="flex justify-between text-sm font-semibold"><span>Title</span><span className="font-normal text-muted">{title.length}/80</span></label>
            <input id="an-title" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Site maintenance on Sunday" aria-invalid={!!errors.title} className={`${input} h-11 ${errors.title ? "border-danger" : "border-line-strong"}`} />
            {errors.title && <span role="alert" className="flex gap-1.5 text-[13px] text-danger"><AlertCircle className="size-4" aria-hidden />{errors.title}</span>}
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="an-msg" className="flex justify-between text-sm font-semibold"><span>Message</span><span className="font-normal text-muted">{message.length}/300</span></label>
            <textarea id="an-msg" rows={5} maxLength={300} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="e.g. KitabGhar will be offline from 10 to 11 pm for updates." aria-invalid={!!errors.message} className={`${input} resize-y py-2.5 leading-normal ${errors.message ? "border-danger" : "border-line-strong"}`} />
            {errors.message && <span role="alert" className="flex gap-1.5 text-[13px] text-danger"><AlertCircle className="size-4" aria-hidden />{errors.message}</span>}
          </div>
          {errors.form && <p role="alert" className="rounded-xl bg-[#FDF3F2] p-3 text-sm text-danger">{errors.form}</p>}
          <div>
            <Button type="submit"><Megaphone className="size-4" aria-hidden /> Send to everyone</Button>
          </div>
        </form>

        <aside className="flex min-w-0 max-w-[380px] flex-[1_1_300px] flex-col gap-3">
          <span className="text-[13px] font-bold uppercase tracking-[0.6px] text-muted">Preview</span>
          <div className="flex items-start gap-3 rounded-2xl border border-[#D9D1F2] bg-[#F6F3FD] p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-warn-tint text-warn">
              <Megaphone className="size-5" aria-hidden />
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <strong className="text-[15px]">{title || "Your title"}</strong>
              <span className="break-words text-sm leading-normal text-body">{message || "Your message shows here."}</span>
              <span className="text-xs text-muted">Just now</span>
            </span>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirm}
        title="Send to everyone?"
        text={`“${title}” will appear in every user’s notifications. You can’t unsend it.`}
        confirmLabel="Send now"
        danger={false}
        loading={sending}
        onConfirm={send}
        onCancel={() => setConfirm(false)}
      />
    </>
  );
}
