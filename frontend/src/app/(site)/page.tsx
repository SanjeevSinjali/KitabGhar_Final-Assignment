import Link from "next/link";
import { ShieldCheck, Heart, BadgeCheck, LogIn, BookOpen, GraduationCap, FlaskConical, Sprout, UserRound, Laugh, Baby, Library, Wallet, Recycle, Lock } from "lucide-react";
import HeroSlider from "@/components/home/HeroSlider";
import HowItWorks from "@/components/home/HowItWorks";
import BookCard from "@/components/BookCard";
import { serverGet } from "@/lib/server";
import type { Book, Settings } from "@/lib/types";

type List = { books: Book[] };

const categories = [
  { name: "Fiction", text: "Novels and short stories", bg: "#E6EEF8", fg: "#2B5A9E", Icon: BookOpen },
  { name: "Academic", text: "Textbooks, guides and exam prep", bg: "#ECE8F8", fg: "#3D2C8D", Icon: GraduationCap },
  { name: "Non-Fiction", text: "Science, history and ideas", bg: "#E3F2EA", fg: "#17603C", Icon: FlaskConical },
  { name: "Self-Help", text: "Habits, careers and money", bg: "#FBEFD9", fg: "#8A4F06", Icon: Sprout },
  { name: "Biography", text: "Lives and memoirs", bg: "#F8E4EE", fg: "#B0306E", Icon: UserRound },
  { name: "Comics", text: "Comics and graphic novels", bg: "#FDECE2", fg: "#B4531F", Icon: Laugh },
  { name: "Children's", text: "Picture books, early readers", bg: "#E6F3F7", fg: "#1E6A80", Icon: Baby },
  { name: "Other", text: "Everything else, from poetry to cookbooks", bg: "#ECE7DE", fg: "#4A4658", Icon: Library },
];

const trust = [
  { title: "Secure payments", text: "Pay through Khalti", Icon: ShieldCheck },
  { title: "Wishlist", text: "Save books for later", Icon: Heart },
  { title: "Condition on every listing", text: "Like New, Good or Fair", Icon: BadgeCheck },
  { title: "Sign in your way", text: "With email or Google", Icon: LogIn },
];

export default async function HomePage() {
  const [settingsData, newest, academic] = await Promise.all([
    serverGet<{ settings: Settings }>("/settings", 60),
    serverGet<List>("/books?limit=10"),
    serverGet<List>("/books?category=Academic&limit=1"),
  ]);
  const settings = settingsData?.settings;
  const deal = settings?.deal ?? { title: "Under Rs. 500", text: "Great reads that cost less.", maxPrice: 500 };
  const cheap = await serverGet<List>(`/books?maxPrice=${deal.maxPrice}&sort=price_asc&limit=1`);

  const books = newest?.books ?? [];
  const covers = books.map((b) => b.image);
  const cover = (i: number) => covers[i % Math.max(covers.length, 1)];

  // Covers for each hero slide: the slide's own category if its link has one, otherwise a mix
  const HERO_MIX = ["Fiction", "Self-Help", "Biography", "Non-Fiction", "Children's", "Comics"];
  const catCovers = async (c: string, n: number) =>
    ((await serverGet<List>(`/books?category=${encodeURIComponent(c)}&limit=${n}`, 60))?.books ?? []).map((b) => b.image);
  const heroSets = await Promise.all(
    (settings?.hero ?? []).map(async (s, n) => {
      const m = /category=([^&]+)/.exec(s.link ?? "");
      if (m) return catCovers(decodeURIComponent(m[1]), 3);
      const cats = [...HERO_MIX, ...HERO_MIX].slice((n * 3) % HERO_MIX.length, ((n * 3) % HERO_MIX.length) + 3);
      return (await Promise.all(cats.map((c) => catCovers(c, 1)))).flat();
    }),
  );

  const tiles = [
    { title: "Just listed.", text: "Fresh books from readers this week.", cta: "Browse now", href: "/browse", bg: "#B0306E", img: cover(0) },
    { title: "Academic books.", text: "Textbooks, guides and exam prep.", cta: "Shop textbooks", href: "/browse?category=Academic", bg: "#0F6B63", img: academic?.books[0]?.image ?? cover(1) },
    { title: `${deal.title}.`, text: deal.text, cta: "Find deals", href: `/browse?maxPrice=${deal.maxPrice}`, bg: "#3D2C8D", img: cheap?.books[0]?.image ?? cover(2) },
  ];

  return (
    <>
      {settings?.hero?.length ? <HeroSlider slides={settings.hero} covers={covers} coverSets={heroSets} /> : null}

      {/* Trust bar */}
      <section aria-label="Why KitabGhar is safe" className="border-y border-line bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap gap-x-8 gap-y-5 px-8 py-6">
          {trust.map(({ title, text, Icon }) => (
            <div key={title} className="flex flex-[1_1_230px] items-center gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="flex flex-col gap-0.5">
                <strong className="text-[15px]">{title}</strong>
                <span className="text-[13px] text-muted">{text}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Promo tiles */}
      <section aria-label="Featured collections" className="mx-auto max-w-[1200px] px-8 pt-12">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-5">
          {tiles.map((t) => (
            <div key={t.title} className="relative flex min-h-[220px] flex-col justify-end gap-2.5 overflow-hidden rounded-[18px] p-[30px]" style={{ background: t.bg }}>
              {t.img && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={t.img} alt="" className="absolute -bottom-[18px] right-[22px] w-[118px] rotate-6 rounded-[3px] shadow-[0_14px_28px_rgba(0,0,0,0.35)]" />
              )}
              <h3 className="relative max-w-[58%] font-display text-[30px] font-bold leading-[1.1] text-white">{t.title}</h3>
              <p className="relative max-w-[58%] text-sm leading-snug text-white/90">{t.text}</p>
              <Link href={t.href} className="relative mt-1.5 flex h-11 items-center self-start rounded-lg bg-ink px-[18px] text-sm font-semibold text-white no-underline hover:bg-black">
                {t.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mx-auto flex max-w-[1200px] scroll-mt-6 flex-col gap-7 px-8 pt-[72px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-[34px] font-bold">Shop by category</h2>
            <p className="text-[15px] text-muted">From textbooks and exam prep to the novel everyone is talking about.</p>
          </div>
          <Link href="/browse" className="text-sm font-semibold no-underline">All categories →</Link>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-4">
          {categories.map(({ name, text, bg, fg, Icon }) => (
            <Link key={name} href={`/browse?category=${encodeURIComponent(name)}`} className="flex items-center gap-3.5 rounded-[14px] border border-line bg-white p-[18px] text-ink no-underline transition hover:border-line-strong hover:shadow-[0_8px_20px_rgba(27,24,48,0.06)]">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl" style={{ background: bg, color: fg }}>
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="flex flex-1 flex-col gap-[3px]">
                <strong className="text-[15px]">{name}</strong>
                <span className="text-[13px] text-muted">{text}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Fresh listings */}
      <section id="browse" className="mx-auto flex max-w-[1200px] flex-col gap-7 px-8 py-[72px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-[34px] font-bold">Fresh listings</h2>
            <p className="text-[15px] text-muted">Added by readers across Nepal this week.</p>
          </div>
          <Link href="/browse" className="text-sm font-semibold no-underline">View all books →</Link>
        </div>
        {books.length ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(196px,1fr))] gap-5">
            {books.map((b) => (
              <BookCard key={b._id} book={b} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-line-strong bg-white p-10 text-center text-muted">
            No books yet. <Link href="/sell">Be the first to list one.</Link>
          </p>
        )}
      </section>

      <HowItWorks />

      {/* Why second-hand */}
      <section className="mx-auto flex max-w-[1200px] flex-col gap-7 px-8 pb-6 pt-[72px]">
        <h2 className="font-display text-[34px] font-bold">Why buy second-hand?</h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-8">
          {[
            { t: "Pay less", d: "Used books cost a fraction of the new price, so your money goes further each semester.", bg: "#F8E4EE", fg: "#B0306E", Icon: Wallet },
            { t: "Waste less", d: "Every resold book is one less printed. Good books keep moving between readers.", bg: "#E3F2EA", fg: "#17603C", Icon: Recycle },
            { t: "Buy safely", d: "Price and condition are clear up front, and payment goes through Khalti.", bg: "#ECE8F8", fg: "#3D2C8D", Icon: Lock },
          ].map(({ t, d, bg, fg, Icon }) => (
            <div key={t} className="flex gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full" style={{ background: bg, color: fg }}>
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="flex flex-col gap-1.5">
                <strong className="text-[17px]">{t}</strong>
                <span className="text-[15px] leading-relaxed text-[#4A4658]">{d}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Sell banner */}
      <section id="sell" className="mx-auto max-w-[1200px] px-8 pb-[88px] pt-14">
        <div className="flex flex-wrap items-center gap-10 rounded-3xl bg-[#3A2A7A] p-14">
          <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-[18px]">
            <h2 className="font-display text-[44px] font-bold leading-[1.1] text-white">Have books gathering dust?</h2>
            <p className="text-[17px] leading-relaxed text-[#DCD6F2]">List one in about two minutes: add the title, author, price, condition and a photo. It’s free to list.</p>
            <div className="mt-1.5 flex flex-wrap gap-3">
              <Link href="/sell" className="flex h-12 items-center rounded-[10px] bg-white px-[22px] text-[15px] font-bold text-[#3A2A7A] no-underline">List a book free →</Link>
              <Link href="/#how" className="flex h-12 items-center rounded-[10px] border border-white/50 px-[22px] text-[15px] font-semibold text-white no-underline">How selling works</Link>
            </div>
          </div>
          {covers.length > 0 && (
            <div className="flex min-w-0 flex-[1_1_420px] flex-wrap justify-center gap-4" aria-hidden>
              {covers.slice(0, 4).map((src, n) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={n} src={src} alt="" className="h-[156px] w-auto max-w-[120px] rounded-[2px_4px_4px_2px] shadow-[0_10px_22px_rgba(0,0,0,0.35)]" />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
