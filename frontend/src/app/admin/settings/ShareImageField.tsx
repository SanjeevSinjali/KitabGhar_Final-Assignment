"use client";

import { useState } from "react";
import { AlertCircle, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { api } from "@/lib/api";

// Admin picks a picture → it uploads → we keep its link in seo.shareImage
export default function ShareImageField({
  value,
  onChange,
  title,
  description,
}: {
  value: string;
  onChange: (url: string) => void;
  title: string;
  description: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const onPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return setError("Please choose a JPG, PNG or WebP image.");
    if (f.size > 5 * 1024 * 1024) return setError("That image is too big. Use one under 5 MB.");
    setError("");
    setUploading(true);
    const form = new FormData();
    form.set("image", f);
    try {
      const d = await api<{ url: string }>("/admin/settings/share-image", { method: "POST", form });
      onChange(d.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t upload the image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-semibold">Share image</span>
      <div className="flex flex-wrap items-center gap-4">
        <label
          htmlFor="seo-img"
          className={`relative flex h-[105px] w-[200px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed bg-[#FBFAF7] transition hover:border-brand focus-within:border-brand ${error ? "border-danger" : "border-[#CFC7B8]"}`}
        >
          {uploading ? (
            <Loader2 className="size-7 animate-spin text-brand" aria-label="Uploading" />
          ) : value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Current share image" className="size-full object-cover" />
          ) : (
            <span className="flex flex-col items-center gap-1 text-brand">
              <ImagePlus className="size-7" aria-hidden />
              <span className="text-[13px] font-semibold">Upload image</span>
            </span>
          )}
          <input id="seo-img" type="file" accept="image/png,image/jpeg,image/webp" onChange={onPick} disabled={uploading} className="sr-only" />
        </label>
        <div className="flex flex-col gap-2">
          <span className="text-[13px] leading-snug text-muted">
            Best size 1200 × 630 px. JPG, PNG or WebP, up to 5 MB.
            <br />
            Click <strong>Save changes</strong> after uploading to keep it.
          </span>
          {value && !uploading && (
            <span className="flex gap-4">
              <label htmlFor="seo-img" className="cursor-pointer text-sm font-semibold text-brand hover:underline">Change image</label>
              <button type="button" onClick={() => onChange("")} className="flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-sm font-semibold text-danger hover:underline">
                <Trash2 className="size-4" aria-hidden /> Remove
              </button>
            </span>
          )}
        </div>
      </div>
      {error && (
        <span role="alert" className="flex items-start gap-1.5 text-[13px] text-danger">
          <AlertCircle className="mt-px size-4 shrink-0" aria-hidden /> {error}
        </span>
      )}

      {/* What Facebook / WhatsApp / Messenger show when the link is shared */}
      <div className="flex flex-col gap-2">
        <span className="text-[12px] font-bold uppercase tracking-[0.5px] text-muted">How it looks when shared</span>
        <div className="max-w-[420px] overflow-hidden rounded-xl border border-[#DADDE1] bg-white">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="aspect-[1200/630] w-full object-cover" />
          ) : (
            <div className="flex aspect-[1200/630] w-full items-center justify-center bg-[#F0F2F5] text-sm text-[#65676B]">No image: apps show a plain link</div>
          )}
          <div className="flex flex-col gap-0.5 bg-[#F0F2F5] px-3 py-2.5">
            <span className="text-[12px] uppercase text-[#65676B]">kitabghar.com</span>
            <strong className="line-clamp-1 text-[15px] text-[#050505]">{title || "KitabGhar"}</strong>
            <span className="line-clamp-1 text-sm text-[#65676B]">{description || "Your description shows here."}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
