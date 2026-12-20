import type { Metadata } from "next";
import RequireAuth from "@/components/RequireAuth";
import BookForm from "@/components/BookForm";

export const metadata: Metadata = { title: "List a book" };

export default function SellPage() {
  return (
    <RequireAuth>
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-8 pb-[72px] pt-10">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-[44px] font-bold leading-[1.1]">List a book</h1>
          <p className="text-base text-[#4A4658]">It’s free and takes about two minutes. Fields marked * are required.</p>
        </div>
        <BookForm />
      </div>
    </RequireAuth>
  );
}
