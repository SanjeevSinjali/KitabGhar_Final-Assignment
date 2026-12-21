"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Check, Loader2, Plus, Trash2 } from "lucide-react";
import { PageHead } from "../AdminParts";
import ShareImageField from "./ShareImageField";
import { Button } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { resetSettingsCache } from "@/lib/useSettings";
import { useToast } from "@/lib/toast";

type Slide = { pre: string; accent: string; sub: string; cta: string; link: string };
type Faq = { group: string; q: string; a: string };
type S = {
  seo: { title: string; description: string; keywords: string; shareImage: string };
  hero: Slide[];
  deal: { title: string; text: string; maxPrice: number | string };
  faq: Faq[];
  supportEmail: string;
};

const GROUPS = ["Buying", "Selling", "Payments", "Account"];
const TABS = [
  { id: "seo", label: "SEO", keys: ["seo"] },
  { id: "home", label: "Homepage", keys: ["hero", "deal"] },
  { id: "faq", label: "FAQ", keys: ["faq"] },
  { id: "contact", label: "Contact", keys: ["supportEmail"] },
];
const tabOf = (errorKey: string) => TABS.find((t) => t.keys.some((k) => errorKey === k || errorKey.startsWith(`${k}.`)))?.id;

const input = "h-11 w-full rounded-[10px] border border-line-strong bg-white px-3.5 text-[15px] text-ink outline-none focus:border-brand focus:shadow-[0_0_0_4px_rgba(61,44,141,0.12)]";
const card = "flex flex-col gap-4 rounded-2xl border border-line bg-white p-6";

// Turn whatever the backend sends into a complete, editable form
function clean(raw: Record<string, any>): S {
  return {
    seo: { title: raw.seo?.title ?? "", description: raw.seo?.description ?? "", keywords: raw.seo?.keywords ?? "", shareImage: raw.seo?.shareImage ?? "" },
    hero: (raw.hero ?? []).map((h: Slide) => ({ pre: h.pre ?? "", accent: h.accent ?? "", sub: h.sub ?? "", cta: h.cta ?? "", link: h.link ?? "" })),
    deal: { title: raw.deal?.title ?? "", text: raw.deal?.text ?? "", maxPrice: raw.deal?.maxPrice ?? 500 },
    faq: (raw.faq ?? []).map((f: Faq) => ({ group: f.group ?? "Buying", q: f.q ?? "", a: f.a ?? "" })),
    supportEmail: raw.supportEmail ?? "",
  };
}

function Field({
  id, label, value, onChange, max, hint, area = false, type = "text", bad = false,
}: {
  id: string; label: string; value: string | number; onChange: (v: string) => void; max?: number; hint?: string; area?: boolean; type?: string; bad?: boolean;
}) {
  const len = String(value).length;
  const over = !!max && len > max;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="flex justify-between gap-3 text-sm font-semibold">
        <span>{label}</span>
        {max && <span className={`font-normal ${over ? "text-danger" : "text-muted"}`}>{len}/{max}</span>}
      </label>
      {area ? (
        <textarea id={id} rows={3} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={bad || over} className={`resize-y rounded-[10px] border bg-white px-3.5 py-2.5 text-[15px] leading-normal text-ink outline-none focus:border-brand ${bad || over ? "border-danger" : "border-line-strong"}`} />
      ) : (
        <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={bad || over} className={`${input} ${bad || over ? "!border-danger" : ""}`} />
      )}
      {hint && <span className="text-[13px] text-muted">{hint}</span>}
    </div>
  );
}

export default function AdminSettings() {
  const toast = useToast();
  const [s, setS] = useState<S | null>(null);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState("seo");

  useEffect(() => {
    document.title = "Site settings · Admin · KitabGhar";
    const h = window.location.hash.slice(1);
    if (TABS.some((t) => t.id === h)) setTab(h);
    api<{ settings: Record<string, any> }>("/settings")
      .then((d) => setS(clean(d.settings ?? d)))
      .catch((e) => setError(e.message));
  }, []);

  const pick = (id: string) => {
    setTab(id);
    history.replaceState(null, "", `#${id}`);
  };

  if (error) return <p role="alert" className="rounded-xl bg-[#FDF3F2] p-4 text-danger">{error}</p>;
  if (!s) return <Loader2 className="mx-auto mt-10 size-7 animate-spin text-muted" aria-label="Loading" />;

  const set = (next: S) => {
    setS(next);
    setSaved(false);
  };
  const bad = (key: string) => Object.keys(errors).some((k) => k === key || k.startsWith(`${key}.`));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setSaved(false);
    try {
      const d = await api<{ settings: Record<string, any> }>("/admin/settings", {
        method: "PUT",
        json: { ...s, deal: { ...s.deal, maxPrice: Number(s.deal.maxPrice) } },
      });
      setS(clean(d.settings));
      resetSettingsCache();
      setSaved(true);
      toast({ message: "Settings saved." });
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.errors).length) {
        setErrors(err.errors);
        const first = tabOf(Object.keys(err.errors)[0]);
        if (first) pick(first); // jump to the tab with the problem
      } else setErrors({ form: err instanceof Error ? err.message : "Couldn’t save the settings." });
    } finally {
      setSaving(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const slide = (i: number, patch: Partial<Slide>) => set({ ...s, hero: s.hero.map((h, j) => (j === i ? { ...h, ...patch } : h)) });
  const faq = (i: number, patch: Partial<Faq>) => set({ ...s, faq: s.faq.map((f, j) => (j === i ? { ...f, ...patch } : f)) });

  return (
    <form onSubmit={save} noValidate>
      <PageHead
        title="Site settings"
        sub="Change the website’s text without touching code. One save keeps changes from every tab."
        action={<Button type="submit" loading={saving}>Save changes</Button>}
      />

      <div role="tablist" aria-label="Settings sections" className="mb-5 flex flex-wrap gap-2 border-b border-line pb-3">
        {TABS.map((t) => {
          const hasErr = Object.keys(errors).some((k) => tabOf(k) === t.id);
          return (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              onClick={() => pick(t.id)}
              className={`flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm transition ${tab === t.id ? "border-brand bg-brand font-semibold text-white" : "border-line-strong bg-white font-medium text-body hover:border-brand"}`}
            >
              {t.label}
              {hasErr && <span className="size-2 rounded-full bg-danger" aria-label="has a problem" />}
            </button>
          );
        })}
      </div>

      {saved && (
        <p role="status" className="mb-5 flex items-center gap-2.5 rounded-[14px] border border-[#B9DFC9] bg-success-tint px-4 py-3 text-[15px] text-success">
          <Check className="size-5" aria-hidden /> <strong>Saved.</strong> Reload the site to see your changes (it can take up to a minute).
        </p>
      )}
      {Object.keys(errors).length > 0 && (
        <div role="alert" className="mb-5 flex flex-col gap-1.5 rounded-[14px] bg-[#FDF3F2] p-4 text-[15px] text-danger">
          <strong className="flex items-center gap-2"><AlertCircle className="size-5" aria-hidden /> Please fix these and save again:</strong>
          <ul className="ml-7 list-disc text-sm">
            {Object.entries(errors).map(([k, v]) => (
              <li key={k}>{k === "form" ? v : `${k.replace(/\.(\d+)\./g, (_, n) => ` #${Number(n) + 1} → `).replace(/\./g, " → ")}: ${v}`}</li>
            ))}
          </ul>
        </div>
      )}

      {/* SEO */}
      <div id="panel-seo" role="tabpanel" aria-labelledby="tab-seo" hidden={tab !== "seo"}>
        <section className={card}>
          <div>
            <h2 className="text-lg font-bold">Search &amp; sharing (SEO)</h2>
            <p className="text-sm text-muted">What Google and social media show for KitabGhar.</p>
          </div>
          <Field id="seo-title" label="Site title" value={s.seo.title} max={60} bad={bad("seo.title")} onChange={(v) => set({ ...s, seo: { ...s.seo, title: v } })} hint="Shown in the browser tab and as the blue link on Google." />
          <Field id="seo-desc" label="Description" area value={s.seo.description} max={160} bad={bad("seo.description")} onChange={(v) => set({ ...s, seo: { ...s.seo, description: v } })} hint="The grey text under the link on Google." />
          <Field id="seo-keys" label="Keywords" value={s.seo.keywords} bad={bad("seo.keywords")} onChange={(v) => set({ ...s, seo: { ...s.seo, keywords: v } })} hint="Separate with commas, e.g. second-hand books, Nepal, Khalti" />
          <ShareImageField value={s.seo.shareImage} onChange={(url) => set({ ...s, seo: { ...s.seo, shareImage: url } })} title={s.seo.title} description={s.seo.description} />

          <div className="mt-2 flex flex-col gap-1 rounded-xl border border-line bg-cream p-4">
            <span className="text-[12px] font-bold uppercase tracking-[0.5px] text-muted">Google preview</span>
            <span className="text-[13px] text-[#4D5156]">localhost:3000</span>
            <span className="text-lg text-[#1A0DAB]">{s.seo.title || "KitabGhar"}</span>
            <span className="text-sm leading-normal text-[#4D5156]">{s.seo.description || "Your description shows here."}</span>
          </div>
        </section>
      </div>

      {/* Homepage: slides + deal */}
      <div id="panel-home" role="tabpanel" aria-labelledby="tab-home" hidden={tab !== "home"} className="flex flex-col gap-5">
        <section className={card}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">Homepage slides</h2>
              <p className="text-sm text-muted">The big rotating banner at the top of the home page.</p>
            </div>
            {s.hero.length < 5 && (
              <Button type="button" variant="secondary" onClick={() => set({ ...s, hero: [...s.hero, { pre: "", accent: "", sub: "", cta: "Browse books", link: "/browse" }] })}>
                <Plus className="size-4" aria-hidden /> Add slide
              </Button>
            )}
          </div>
          {s.hero.map((h, i) => (
            <fieldset key={i} className="flex flex-col gap-3 rounded-xl border border-line p-4">
              <legend className="px-1 text-sm font-bold">
                Slide {i + 1}: <span className="font-normal text-muted">{h.pre} <span className="text-accent">{h.accent}</span></span>
              </legend>
              <div className="grid grid-cols-2 gap-3">
                <Field id={`h${i}-pre`} label="Heading" value={h.pre} max={40} bad={bad(`hero.${i}.pre`)} onChange={(v) => slide(i, { pre: v })} />
                <Field id={`h${i}-acc`} label="Coloured word(s)" value={h.accent} max={30} bad={bad(`hero.${i}.accent`)} onChange={(v) => slide(i, { accent: v })} />
              </div>
              <Field id={`h${i}-sub`} label="Sentence below" value={h.sub} max={120} bad={bad(`hero.${i}.sub`)} onChange={(v) => slide(i, { sub: v })} />
              <div className="grid grid-cols-2 gap-3">
                <Field id={`h${i}-cta`} label="Button text" value={h.cta} max={25} bad={bad(`hero.${i}.cta`)} onChange={(v) => slide(i, { cta: v })} />
                <Field id={`h${i}-link`} label="Button link" value={h.link} max={120} bad={bad(`hero.${i}.link`)} onChange={(v) => slide(i, { link: v })} hint="e.g. /browse or /sell" />
              </div>
              {s.hero.length > 1 && (
                <button type="button" onClick={() => set({ ...s, hero: s.hero.filter((_, j) => j !== i) })} className="flex cursor-pointer items-center gap-1.5 self-start border-0 bg-transparent p-0 text-sm font-semibold text-danger hover:underline">
                  <Trash2 className="size-4" aria-hidden /> Remove slide {i + 1}
                </button>
              )}
            </fieldset>
          ))}
        </section>

        <section className={card}>
          <div>
            <h2 className="text-lg font-bold">Deal tile</h2>
            <p className="text-sm text-muted">The blue tile on the home page that links to cheap books.</p>
          </div>
          <div className="grid grid-cols-[1fr_1fr_180px] gap-3">
            <Field id="deal-title" label="Title" value={s.deal.title} max={30} bad={bad("deal.title")} onChange={(v) => set({ ...s, deal: { ...s.deal, title: v } })} />
            <Field id="deal-text" label="Text" value={s.deal.text} max={80} bad={bad("deal.text")} onChange={(v) => set({ ...s, deal: { ...s.deal, text: v } })} />
            <Field id="deal-max" label="Max price (Rs.)" type="number" value={s.deal.maxPrice} bad={bad("deal.maxPrice")} onChange={(v) => set({ ...s, deal: { ...s.deal, maxPrice: v } })} />
          </div>
        </section>
      </div>

      {/* FAQ */}
      <div id="panel-faq" role="tabpanel" aria-labelledby="tab-faq" hidden={tab !== "faq"}>
        <section className={card}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">FAQ</h2>
              <p className="text-sm text-muted">Shown on the Help &amp; FAQ page. {s.faq.length} questions.</p>
            </div>
            <Button type="button" variant="secondary" onClick={() => set({ ...s, faq: [...s.faq, { group: "Buying", q: "", a: "" }] })}>
              <Plus className="size-4" aria-hidden /> Add question
            </Button>
          </div>
          {s.faq.map((f, i) => (
            <fieldset key={i} className="flex flex-col gap-3 rounded-xl border border-line p-4">
              <legend className="px-1 text-sm font-bold">Question {i + 1}</legend>
              <div className="grid grid-cols-[180px_1fr] gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor={`f${i}-g`} className="text-sm font-semibold">Topic</label>
                  <select id={`f${i}-g`} value={f.group} onChange={(e) => faq(i, { group: e.target.value })} className={input}>
                    {GROUPS.map((g) => <option key={g}>{g}</option>)}
                  </select>
                </div>
                <Field id={`f${i}-q`} label="Question" value={f.q} max={150} bad={bad(`faq.${i}.q`)} onChange={(v) => faq(i, { q: v })} />
              </div>
              <Field id={`f${i}-a`} label="Answer" area value={f.a} max={600} bad={bad(`faq.${i}.a`)} onChange={(v) => faq(i, { a: v })} />
              <button type="button" onClick={() => set({ ...s, faq: s.faq.filter((_, j) => j !== i) })} className="flex cursor-pointer items-center gap-1.5 self-start border-0 bg-transparent p-0 text-sm font-semibold text-danger hover:underline">
                <Trash2 className="size-4" aria-hidden /> Remove question {i + 1}
              </button>
            </fieldset>
          ))}
        </section>
      </div>

      {/* Contact */}
      <div id="panel-contact" role="tabpanel" aria-labelledby="tab-contact" hidden={tab !== "contact"}>
        <section className={card}>
          <h2 className="text-lg font-bold">Support email</h2>
          <Field id="support-email" label="Email" type="email" value={s.supportEmail} bad={bad("supportEmail")} onChange={(v) => set({ ...s, supportEmail: v })} hint="Shown in the footer, Help page, Terms and Privacy." />
        </section>
      </div>

      <div className="mt-5 flex justify-end">
        <Button type="submit" loading={saving} className="h-[52px] px-7">Save changes</Button>
      </div>
    </form>
  );
}
