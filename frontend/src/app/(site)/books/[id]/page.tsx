import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Clock, ShieldCheck, MapPin, BookOpenCheck, BadgeAlert } from "lucide-react";
import BookCard from "@/components/BookCard";
import { Avatar, ConditionBadge } from "@/components/ui";
import BookActions from "./BookActions";
import { serverGet } from "@/lib/server";
import { price, timeAgo, yearOf } from "@/lib/format";
import { CONDITIONS, type Book } from "@/lib/types";

type Data = { book: Book; related: Book[] };
type Props = { params: Promise<{ id: string }> };

// "Example Bahadur" → "Example B." (a little privacy for sellers)
const shortName = (name: string) => {
  const [first, last] = name.split(" ");
  return last ? `${first} ${last[0]}.` : first;
};

// SEO: every book gets its own title, description and share picture
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const data = await serverGet<Data>(`/books/${id}`, 30);
  if (!data) return { title: "Book not found" };
  const b = data.book;
  const description = `${b.condition} copy of ${b.title} by ${b.author} for ${price(b.price)} on KitabGhar. ${b.description}`.slice(0, 160);
  return {
    title: `${b.title} by ${b.author} – ${price(b.price)}`,
    description,
    openGraph: { title: b.title, description, images: [b.image] },
  };
}

export default async function BookPage({ params }: Props) {
  const { id } = await params;
  const data = await serverGet<Data>(`/books/${id}`, 10);
  if (!data) notFound();
  const { book, related } = data;
  const sold = book.status === "sold";
  const level = CONDITIONS.indexOf(book.condition);
  const catLink = `/browse?category=${encodeURIComponent(book.category)}`;

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-12 px-8 pb-[72px] pt-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-sm text-muted">
        <Link href="/" className="text-muted no-underline hover:underline">Home</Link>
        <span aria-hidden>/</span>
        <Link href={catLink} className="text-muted no-underline hover:underline">{book.category}</Link>
        <span aria-hidden>/</span>
        <span aria-current="page" className="font-semibold text-ink">{book.title}</span>
      </nav>

      {/* Product */}
      <section className="flex flex-wrap items-start gap-12">
        <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-3.5">
          <div className="relative flex justify-center rounded-[20px] bg-[#EFEBE3] p-12">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={book.image}
              alt={`Front cover of ${book.title}, photographed by the seller`}
              className={`aspect-[66/100] w-[62%] max-w-[300px] rounded-[3px] object-cover shadow-[0_24px_48px_rgba(27,24,48,0.28)] ${sold ? "grayscale-[40%]" : ""}`}
            />
            <ConditionBadge condition={book.condition} className="absolute left-[18px] top-[18px] px-[11px] py-[5px]" />
          </div>
        </div>

        <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-[22px]">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-[44px] font-bold leading-[1.1]">{book.title}</h1>
            <p className="text-[15px] text-muted">
              by <strong className="text-ink">{book.author}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <strong className={`text-4xl ${sold ? "text-muted line-through decoration-2" : "text-brand"}`}>{price(book.price)}</strong>
            {sold ? (
              <span className="rounded-full bg-[#ECE7DE] px-2.5 py-1 text-[13px] font-bold text-[#4A4658]">Sold</span>
            ) : (
              <span className="rounded-full bg-success-tint px-2.5 py-1 text-[13px] font-bold text-success">Available</span>
            )}
          </div>

          <span className="flex items-center gap-1.5 text-sm text-muted">
            <Clock className="size-4" aria-hidden />
            Listed {timeAgo(book.createdAt).toLowerCase()} · {book.category}
          </span>

          {sold && (
            <div role="status" className="flex items-start gap-3 rounded-[14px] border border-[#F0D9A8] bg-warn-tint px-4 py-3.5">
              <BadgeAlert className="mt-0.5 size-5 shrink-0 text-[#6B3E05]" aria-hidden />
              <span className="flex flex-col gap-1 text-sm leading-normal text-[#6B3E05]">
                <strong className="text-[15px] text-[#4A2B03]">Another reader just bought this book.</strong>
                It was paid for already, so it can’t be bought again.
                <Link href={catLink} className="font-bold text-[#6B3E05]">See other {book.category} books →</Link>
              </span>
            </div>
          )}

          <BookActions book={book} />

          {!sold && (
            <div className="flex gap-3 rounded-[14px] bg-brand-tint px-[18px] py-4">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
              <span className="flex flex-col gap-[3px]">
                <strong className="text-[15px] text-brand-dark">Pay securely with Khalti</strong>
                <span className="text-sm leading-normal text-body">You’ll check out on Khalti’s secure page. Once paid, the book appears in My purchases.</span>
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3.5 rounded-2xl border border-line bg-white p-[18px]">
            <Avatar name={book.seller.name} src={book.seller.avatar} size={52} />
            <span className="flex min-w-40 flex-1 flex-col gap-[3px]">
              <strong className="text-base">{shortName(book.seller.name)}</strong>
              <span className="text-[13px] text-muted">Seller · member since {yearOf(book.seller.createdAt)}</span>
            </span>
            <Link href={`/sellers/${book.seller._id}`} className="text-sm font-bold no-underline">View profile →</Link>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[2_1_520px] flex-col gap-[22px] rounded-2xl border border-line bg-white p-7">
          <h2 className="font-display text-[26px] font-bold">Condition</h2>
          <div role="img" aria-label={`Condition: ${book.condition}, level ${level + 1} of 3`} className="grid grid-cols-3 gap-2">
            {CONDITIONS.map((c, i) => (
              <span key={c} className={`flex flex-col gap-2 text-[13px] ${i === level ? "font-bold text-brand" : "text-muted"}`}>
                <span className={`h-1.5 rounded-[3px] ${i === level ? "bg-brand" : "bg-[#DCD6CB]"}`} />
                {c}
              </span>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <strong className="text-[15px]">Description from the seller</strong>
            <p className="text-[15px] leading-relaxed text-body">{book.description || "The seller didn’t add a description."}</p>
          </div>
          <div className="h-px bg-[#ECE7DE]" />
          <h2 className="font-display text-[26px] font-bold">Book details</h2>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-[15px]">
            {[
              ["Author", book.author],
              ["Category", book.category],
              ["Condition", book.condition],
              ["Listed on", new Date(book.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col gap-[3px]">
                <dt className="text-[13px] text-muted">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-4 rounded-2xl bg-warn-tint p-7">
          <h2 className="font-display text-[22px] font-bold">Meet up safely</h2>
          <ul className="flex flex-col gap-3.5 text-[15px] leading-normal text-body">
            {[
              { Icon: MapPin, t: "Meet in a busy public place, like a café or college gate." },
              { Icon: BookOpenCheck, t: "Check the pages and condition before you confirm pickup." },
              { Icon: ShieldCheck, t: "Always pay through KitabGhar. Never send money directly." },
            ].map(({ Icon, t }) => (
              <li key={t} className="flex gap-2.5">
                <Icon className="mt-0.5 size-[18px] shrink-0 text-warn" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </aside>
      </section>

      {related.length > 0 && (
        <section className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-[30px] font-bold">More in {book.category}</h2>
            <Link href={catLink} className="text-sm font-semibold no-underline">See all →</Link>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-5">
            {related.map((b) => (
              <BookCard key={b._id} book={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
