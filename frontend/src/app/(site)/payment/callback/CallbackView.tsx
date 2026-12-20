"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, X, Loader2, Clock } from "lucide-react";
import OrderBookCard, { Line } from "@/components/OrderBookCard";
import { ButtonLink } from "@/components/ui";
import { api } from "@/lib/api";
import { price as rs } from "@/lib/format";

type Snapshot = { title?: string; author?: string; image?: string; condition?: string; price?: number };
type Purchase = {
  _id: string;
  status: "pending" | "completed" | "failed" | "refund_needed";
  amount: number;
  transactionId?: string;
  paidAt?: string;
  book?: string | { _id: string };
  bookSnapshot?: Snapshot;
};

const date = (d?: string) =>
  new Date(d ?? Date.now()).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function Badge({ ok }: { ok: boolean }) {
  return (
    <span
      className={`flex size-20 items-center justify-center rounded-full text-white ${ok ? "bg-success shadow-[0_0_0_10px_#E3F2EA]" : "bg-danger shadow-[0_0_0_10px_#FBE9E7]"}`}
      aria-hidden
    >
      {ok ? <Check className="size-10" strokeWidth={3} /> : <X className="size-10" strokeWidth={3} />}
    </span>
  );
}

export default function CallbackView() {
  const params = useSearchParams();
  const pidx = params.get("pidx");
  const [purchase, setPurchase] = useState<Purchase | null>(null);
  const [error, setError] = useState("");
  const asked = useRef(false); // stop React from checking twice

  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    if (!pidx) return setError("This link is missing the payment details.");
    api<{ status: string; purchase: Purchase }>("/purchases/verify", { method: "POST", json: { pidx } })
      .then((d) => setPurchase(d.purchase))
      .catch((e) => setError(e.message));
  }, [pidx]);

  const wrap = "mx-auto flex w-full max-w-[640px] flex-col gap-6 px-8 pb-[72px] pt-14";
  const head = "mt-3 font-display text-[40px] font-bold leading-[1.1]";

  if (!purchase && !error)
    return (
      <div className={`${wrap} items-center text-center`} role="status">
        <Loader2 className="size-10 animate-spin text-brand" aria-hidden />
        <h1 className="font-display text-[28px] font-bold">Checking your payment…</h1>
        <p className="text-muted">Please don’t close this page.</p>
      </div>
    );

  const s = purchase?.bookSnapshot ?? {};
  const title = s.title ?? "Your book";
  const bookId = typeof purchase?.book === "string" ? purchase.book : purchase?.book?._id;
  const card = <OrderBookCard image={s.image} title={title} author={s.author} condition={s.condition} />;

  // ✅ Paid
  if (purchase?.status === "completed")
    return (
      <div className={wrap}>
        <div className="flex flex-col items-center gap-3 text-center">
          <Badge ok />
          <h1 className={head}>Payment successful</h1>
          <p className="text-base leading-relaxed text-[#4A4658]">{title} is yours. We’ve let the seller know, and the book is now marked as sold.</p>
        </div>
        <OrderBookCard image={s.image} title={title} author={s.author} condition={s.condition}>
          <Line label="Amount paid" value={rs(purchase.amount)} bold />
          <Line label="Paid with" value="Khalti" />
          {purchase.transactionId && <Line label="Transaction ID" value={purchase.transactionId} />}
          <Line label="Date" value={date(purchase.paidAt)} />
        </OrderBookCard>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/purchases" className="h-[50px] flex-1 rounded-xl">View my purchases</ButtonLink>
          <ButtonLink href="/browse" variant="secondary" className="h-[50px] flex-1 rounded-xl">Keep browsing</ButtonLink>
        </div>
      </div>
    );

  // ⏳ Paid, but someone else bought it first → refund
  if (purchase?.status === "refund_needed" || purchase?.status === "pending")
    return (
      <div className={wrap}>
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-warn text-white shadow-[0_0_0_10px_#FBEFD9]" aria-hidden>
            <Clock className="size-10" />
          </span>
          <h1 className={head}>{purchase.status === "pending" ? "Payment still processing" : "We’ll refund you"}</h1>
          <p className="text-base leading-relaxed text-[#4A4658]">
            {purchase.status === "pending"
              ? "Khalti hasn’t confirmed the payment yet. Check My purchases again in a few minutes."
              : "Someone else bought this book a moment before you. Your payment went through, so our team will refund it to your Khalti wallet."}
          </p>
        </div>
        {card}
        <ButtonLink href="/purchases" className="h-[50px] rounded-xl">View my purchases</ButtonLink>
      </div>
    );

  // ❌ Failed, cancelled, or something went wrong
  return (
    <div className={wrap}>
      <div className="flex flex-col items-center gap-3 text-center">
        <Badge ok={false} />
        <h1 className={head}>Payment didn’t go through</h1>
        <p className="text-base leading-relaxed text-[#4A4658]">
          {error && !purchase ? error : "Khalti didn’t complete the payment, so no money was taken. The book is still available if you want to try again."}
        </p>
      </div>
      {purchase && card}
      <div className="flex flex-wrap gap-3">
        {bookId ? (
          <>
            <ButtonLink href={`/checkout/${bookId}`} className="h-[50px] flex-1 rounded-xl">Try again</ButtonLink>
            <ButtonLink href={`/books/${bookId}`} variant="secondary" className="h-[50px] flex-1 rounded-xl">Back to the book</ButtonLink>
          </>
        ) : (
          <ButtonLink href="/browse" className="h-[50px] flex-1 rounded-xl">Browse books</ButtonLink>
        )}
      </div>
    </div>
  );
}
