import { RequestHandler } from "express";
import { z } from "zod";
import { getSettings, FAQ_GROUPS } from "../models/settings.model";
import { validate } from "../utils/validate";

const text = (max: number) => z.string().trim().max(max);

const settingsSchema = z.object({
  seo: z
    .object({
      title: text(70).min(5, "Title is too short."),
      description: text(160),
      keywords: text(200),
      shareImage: text(300),
    })
    .partial()
    .optional(),
  hero: z
    .array(z.object({ pre: text(40), accent: text(30), sub: text(120), cta: text(25), link: text(120) }))
    .min(1, "Keep at least one slide.")
    .max(5, "Up to 5 slides.")
    .optional(),
  deal: z
    .object({ title: text(30), text: text(80), maxPrice: z.coerce.number().int().min(10).max(100000) })
    .partial()
    .optional(),
  faq: z
    .array(z.object({ group: z.enum(FAQ_GROUPS), q: text(150).min(5), a: text(600).min(5) }))
    .max(50)
    .optional(),
  supportEmail: z.string().trim().email("Enter a valid email.").optional(),
});

// GET /api/v1/settings   (public: the website reads this)
export const publicSettings: RequestHandler = async (_req, res) => {
  const settings = await getSettings();
  res.set("Cache-Control", "public, max-age=60");
  res.json({ settings });
};

// PUT /api/v1/admin/settings   (admin: change any part)
export const updateSettings: RequestHandler = async (req, res) => {
  const data = validate(settingsSchema, req.body);
  const settings = await getSettings();

  if (data.seo) settings.set("seo", { ...settings.toObject().seo, ...data.seo });
  if (data.deal) settings.set("deal", { ...settings.toObject().deal, ...data.deal });
  if (data.hero) settings.set("hero", data.hero);
  if (data.faq) settings.set("faq", data.faq);
  if (data.supportEmail) settings.supportEmail = data.supportEmail;

  await settings.save();
  res.json({ settings, message: "Settings saved." });
};
