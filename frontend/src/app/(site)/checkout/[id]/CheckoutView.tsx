"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Info, Loader2, AlertCircle } from "lucide-react";
import OrderBookCard, { Line, shortName } from "@/components/OrderBookCard";
import { Button, ButtonLink } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { price as rs } from "@/lib/format";
import type { Book } from "@/lib/types";

export default function CheckoutView({ id }: { id: string }) {
  const { user } = useAuth();
  const [book, setBook] = useState<Book | null>(null);
  const [loadError, setLoadError] = useState("");
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");

  useEffect(() => {
    api<{ book: Book }>(`/books/${id}`)
      .then((d) => setBook(d.book))
      .catch((e) => setLoadError(e.message));
  }, [id]);

  const pay = async () => {
    setPaying(true);
    setPayError("");
    try {
      const { paymentUrl } = await api<{ paymentUrl: string; pidx: string }>(`/purchases/${id}/initiate`, { method: "POST" });
      window.location.href = paymentUrl; // leave KitabGhar → Khalti's secure page
    } catch (e) {
      setPayError(e instanceof Error ? e.message : "Couldn’t start the payment. Please try again.");
      setPaying(false);
    }
  };

  const wrap = "mx-auto flex w-full max-w-[640px] flex-col gap-6 px-8 pb-[72px] pt-12";

  if (loadError)
    return (
      <div className={wrap}>
        <p role="alert" className="rounded-xl bg-[#FDF3F2] p-4 text-danger">{loadError}</p>
        <ButtonLink href="/browse" variant="secondary">Browse books</ButtonLink>
      </div>
    );
  if (!book) return <div className={wrap}><Loader2 className="mx-auto size-7 animate-spin text-muted" aria-label="Loading" /></div>;

  const own = user?._id === book.seller._id;
  const sold = book.status === "sold";

  return (
    <div className={wrap}>
      <Link href={`/books/${book._id}`} className="self-start text-sm font-semibold no-underline">← Back to the book</Link>
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-[40px] font-bold leading-[1.1]">Confirm your order</h1>
        <p className="text-base text-[#4A4658]">Check the details, then pay on Khalti’s secure page.</p>
      </div>

      <OrderBookCard image={book.image} title={book.title} author={book.author} condition={book.condition} seller={shortName(book.seller.name)}>
        <Line label="Book price" value={rs(book.price)} />
        <Line label="Total to pay" value={rs(book.price)} bold />
      </OrderBookCard>

      {own || sold ? (
        <p role="alert" className="flex gap-2.5 rounded-[14px] bg-warn-tint px-[18px] py-4 text-sm text-warn">
          <AlertCircle className="size-5 shrink-0" aria-hidden />
          {own ? "This is your own listing, so you can’t buy it." : "Sorry, this book has just been sold to someone else."}
        </p>
      ) : (
        <>
          <div className="flex gap-3 rounded-[14px] bg-brand-tint px-[18px] py-4">
            <Info className="size-5 shrink-0 text-brand" aria-hidden />
            <span className="text-sm leading-relaxed text-body">
              You’ll leave KitabGhar to pay with your Khalti wallet. When the payment is done, Khalti brings you back here automatically.
            </span>
          </div>
          {payError && (
            <p role="alert" className="flex gap-2 rounded-xl bg-[#FDF3F2] p-4 text-[15px] text-danger">
              <AlertCircle className="size-5 shrink-0" aria-hidden />
              {payError}
            </p>
          )}
          <Button onClick={pay} loading={paying} className="h-[54px] w-full rounded-xl text-base">
            {paying ? "Opening Khalti…" : `Continue to Khalti · ${rs(book.price)}`}
          </Button>
        </>
      )}
    </div>
  );
}
