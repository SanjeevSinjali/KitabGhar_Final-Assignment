"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Lightbulb, AlertCircle, Trash2 } from "lucide-react";
import { Button, ConditionBadge } from "./ui";
import ConfirmDialog from "./ConfirmDialog";
import { api, ApiError } from "@/lib/api";
import { price as rs } from "@/lib/format";
import { useToast } from "@/lib/toast";
import { CATEGORIES, CONDITIONS, type Book, type Condition } from "@/lib/types";

const condText: Record<Condition, string> = {
  "Like New": "No marks. Looks unread.",
  Good: "Light wear or a few notes.",
  Fair: "Visible wear, but complete.",
};

const input =
  "h-12 w-full rounded-[10px] border bg-white px-3.5 text-[15px] text-ink outline-none transition focus:border-brand focus:shadow-[0_0_0_4px_rgba(61,44,141,0.12)]";

function Err({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <span id={id} role="alert" className="flex items-start gap-1.5 text-[13px] text-danger">
      <AlertCircle className="mt-px size-4 shrink-0" aria-hidden />
      {msg}
    </span>
  );
}

function Step({ n, title, hint }: { n: number; title: string; hint?: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-tint text-[13px] font-bold text-brand">{n}</span>
      <span className="flex flex-col gap-0.5">
        <h2 className="text-lg font-bold">{title}</h2>
        {hint && <span className="text-[13px] leading-snug text-muted">{hint}</span>}
      </span>
    </div>
  );
}

const card = "flex flex-col gap-5 rounded-[18px] border border-line bg-white p-7";

export default function BookForm({ book }: { book?: Book }) {
  const editing = !!book;
  const router = useRouter();
  const toast = useToast();

  const [title, setTitle] = useState(book?.title ?? "");
  const [author, setAuthor] = useState(book?.author ?? "");
  const [category, setCategory] = useState<string>(book?.category ?? "");
  const [condition, setCondition] = useState<Condition | "">(book?.condition ?? "");
  const [priceText, setPriceText] = useState(book ? String(book.price) : "");
  const [description, setDescription] = useState(book?.description ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(book?.image ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Free the temporary preview link when the photo changes
  useEffect(() => () => (preview.startsWith("blob:") ? URL.revokeObjectURL(preview) : undefined), [preview]);

  const onPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return setErrors((x) => ({ ...x, image: "Please choose a JPG, PNG or WebP photo." }));
    if (f.size > 5 * 1024 * 1024) return setErrors((x) => ({ ...x, image: "That photo is too big. Use one under 5 MB." }));
    setErrors((x) => ({ ...x, image: "" }));
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError("");
    setSaving(true);

    const form = new FormData();
    form.set("title", title);
    form.set("author", author);
    if (category) form.set("category", category);
    if (condition) form.set("condition", condition);
    form.set("price", priceText);
    form.set("description", description);
    if (file) form.set("image", file);

    try {
      const data = await api<{ book: Book }>(editing ? `/books/${book!._id}` : "/books", {
        method: editing ? "PATCH" : "POST",
        form,
      });
      toast({ message: editing ? "Changes saved." : "Your book is listed!" });
      router.push(editing ? "/my-listings" : `/books/${data.book._id}`);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.errors).length) {
        setErrors(err.errors);
        document.getElementById(`sell-${Object.keys(err.errors)[0]}`)?.focus();
      } else setFormError(err instanceof Error ? err.message : "Something went wrong.");
      setSaving(false);
    }
  };

  const onDelete = async () => {
    setDeleting(true);
    try {
      await api(`/books/${book!._id}`, { method: "DELETE" });
      toast({ message: `“${book!.title}” was deleted.` });
      router.push("/my-listings");
      router.refresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Couldn’t delete it.");
      setConfirmDelete(false);
      setDeleting(false);
    }
  };

  const border = (k: string) => (errors[k] ? "border-danger" : "border-line-strong");
  const p = Number(priceText);

  return (
    <div className="flex flex-wrap items-start gap-8">
      <form onSubmit={onSubmit} noValidate className="flex min-w-0 flex-[1_1_580px] flex-col gap-5">
        {/* 1. Photo */}
        <section className={card}>
          <Step n={1} title="Cover photo *" hint="A clear, well-lit photo of the front cover. JPG or PNG." />
          <label
            htmlFor="sell-image"
            className={`relative flex cursor-pointer items-center gap-5 rounded-[14px] border-2 border-dashed bg-[#FBFAF7] p-5 transition hover:border-brand focus-within:border-brand ${errors.image ? "border-danger" : "border-[#CFC7B8]"}`}
          >
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Your cover photo" className="h-[104px] w-[72px] shrink-0 rounded object-cover shadow-[0_6px_14px_rgba(27,24,48,0.2)]" />
            ) : (
              <span className="flex h-[104px] w-[72px] shrink-0 items-center justify-center rounded-lg bg-brand-tint text-brand">
                <ImagePlus className="size-7" aria-hidden />
              </span>
            )}
            <span className="flex flex-col gap-1">
              <strong className="text-[15px] text-brand">{preview ? "Change photo" : "Add a cover photo"}</strong>
              <span className="text-[13px] leading-snug text-muted">{file ? file.name : preview ? "Current photo" : "Click to choose a photo from your computer."}</span>
            </span>
            <input id="sell-image" type="file" accept="image/png,image/jpeg,image/webp" onChange={onPhoto} className="sr-only" aria-describedby={errors.image ? "err-image" : undefined} />
          </label>
          <Err id="err-image" msg={errors.image} />
        </section>

        {/* 2. About */}
        <section className={card}>
          <Step n={2} title="About the book" />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="sell-title" className="text-sm font-semibold">Title *</label>
            <input id="sell-title" value={title} onChange={(e) => setTitle(e.target.value)} className={`${input} ${border("title")}`} aria-invalid={!!errors.title} aria-describedby={errors.title ? "err-title" : undefined} />
            <Err id="err-title" msg={errors.title} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="sell-author" className="text-sm font-semibold">Author *</label>
            <input id="sell-author" value={author} onChange={(e) => setAuthor(e.target.value)} className={`${input} ${border("author")}`} aria-invalid={!!errors.author} aria-describedby={errors.author ? "err-author" : undefined} />
            <Err id="err-author" msg={errors.author} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="sell-category" className="text-sm font-semibold">Category *</label>
            <select id="sell-category" value={category} onChange={(e) => setCategory(e.target.value)} className={`${input} ${border("category")}`} aria-invalid={!!errors.category} aria-describedby={errors.category ? "err-category" : undefined}>
              <option value="">Choose a category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <Err id="err-category" msg={errors.category} />
          </div>
        </section>

        {/* 3. Condition and price */}
        <section className={card}>
          <Step n={3} title="Condition and price" />
          <fieldset className="flex flex-col gap-2.5" aria-describedby={errors.condition ? "err-condition" : undefined}>
            <legend className="mb-2.5 text-sm font-semibold">Condition *</legend>
            <div className="grid grid-cols-3 gap-3">
              {CONDITIONS.map((c) => (
                <label
                  key={c}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border-2 p-3.5 transition ${condition === c ? "border-brand bg-[#F7F5FC]" : errors.condition ? "border-danger" : "border-line hover:border-line-strong"}`}
                >
                  <input id={c === "Like New" ? "sell-condition" : undefined} type="radio" name="condition" checked={condition === c} onChange={() => setCondition(c)} className="mt-px size-[18px] shrink-0 accent-brand" />
                  <span className="flex flex-col gap-[3px]">
                    <strong className="text-[15px]">{c}</strong>
                    <span className="text-[13px] leading-snug text-muted">{condText[c]}</span>
                  </span>
                </label>
              ))}
            </div>
            <Err id="err-condition" msg={errors.condition} />
          </fieldset>
          <div className="flex max-w-[280px] flex-col gap-1.5">
            <label htmlFor="sell-price" className="text-sm font-semibold">Price *</label>
            <div className="flex gap-2">
              <span className="flex h-12 items-center rounded-[10px] border border-line-strong bg-[#F1EDE6] px-3.5 text-[15px] text-body">Rs.</span>
              <input id="sell-price" type="number" min={1} step={10} inputMode="numeric" value={priceText} onChange={(e) => setPriceText(e.target.value)} className={`${input} ${border("price")}`} aria-invalid={!!errors.price} aria-describedby={errors.price ? "err-price" : undefined} />
            </div>
            <Err id="err-price" msg={errors.price} />
          </div>
        </section>

        {/* 4. Description */}
        <section className={card}>
          <Step n={4} title="Description" hint="Optional, but listings with a short note sell faster." />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="sell-description" className="text-sm font-semibold">Anything a buyer should know?</label>
            <textarea
              id="sell-description"
              rows={4}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              aria-describedby="sell-desc-hint"
              className={`resize-y rounded-[10px] border bg-white px-3.5 py-3 text-[15px] leading-normal text-ink outline-none focus:border-brand focus:shadow-[0_0_0_4px_rgba(61,44,141,0.12)] ${border("description")}`}
            />
            <span id="sell-desc-hint" className="flex justify-between gap-4 text-[13px] leading-snug text-muted">
              <span>For example: pencil notes, highlights, torn or missing pages, which edition.</span>
              <span aria-live="polite">{description.length}/500</span>
            </span>
          </div>
        </section>

        {formError && <p role="alert" className="rounded-xl bg-[#FDF3F2] p-4 text-[15px] text-danger">{formError}</p>}

        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" loading={saving} className="h-[52px] rounded-xl px-7 text-base">
            {editing ? "Save changes" : "Publish listing"}
          </Button>
          <Link href={editing ? "/my-listings" : "/"} className="text-[15px] font-semibold no-underline">Cancel</Link>
          {editing && (
            <Button type="button" variant="danger" className="ml-auto" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="size-4" aria-hidden />
              Delete listing
            </Button>
          )}
          {!editing && <span className="basis-full text-[13px] text-muted">You can edit or remove it any time from My listings.</span>}
        </div>
      </form>

      {/* Preview + tips */}
      <aside className="flex min-w-0 max-w-[380px] flex-[1_1_320px] flex-col gap-5">
        <div className="flex flex-col gap-3">
          <span className="text-[13px] font-bold uppercase tracking-[0.6px] text-muted">Preview</span>
          <article className="flex flex-col overflow-hidden rounded-[14px] border border-line bg-white shadow-[0_12px_28px_rgba(27,24,48,0.08)]">
            <div className="relative flex h-60 items-center justify-center bg-[#F1EDE6]">
              {condition && <ConditionBadge condition={condition} className="absolute left-3 top-3" />}
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="" className="h-[190px] w-auto max-w-[150px] rounded-[2px] object-cover shadow-[0_8px_18px_rgba(27,24,48,0.22)]" />
              ) : (
                <ImagePlus className="size-10 text-[#CFC7B8]" aria-hidden />
              )}
            </div>
            <div className="flex flex-col gap-1 px-[18px] pb-[18px] pt-4">
              <strong className="text-[17px]">{title || "Book title"}</strong>
              <span className="text-sm text-muted">{author || "Author"}</span>
              <strong className="mt-1.5 text-xl text-brand">{p > 0 ? rs(p) : "Rs. –"}</strong>
              <span className="mt-1 text-xs text-muted">{editing ? "Listed earlier" : "Listed just now"}{category ? ` · ${category}` : ""}</span>
            </div>
          </article>
        </div>
        <div id="tips" className="flex flex-col gap-3.5 rounded-2xl bg-brand-tint p-[22px]">
          <h2 className="text-[17px] font-bold text-brand-dark">Tips for a quick sale</h2>
          {[
            "Shoot the cover in daylight, flat and straight on.",
            <>Check what similar books sell for on <Link href="/browse">Browse</Link> before setting a price.</>,
            "Be honest about the condition. It’s the first thing buyers look at.",
          ].map((t, i) => (
            <p key={i} className="flex gap-2.5 text-sm leading-normal text-body">
              <Lightbulb className="mt-0.5 size-[18px] shrink-0 text-brand" aria-hidden />
              <span>{t}</span>
            </p>
          ))}
        </div>
      </aside>

      {editing && (
        <ConfirmDialog
          open={confirmDelete}
          title="Delete this listing?"
          text={`“${book!.title}” will be removed from KitabGhar. This can’t be undone.`}
          confirmLabel="Delete listing"
          loading={deleting}
          onConfirm={onDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </div>
  );
}
