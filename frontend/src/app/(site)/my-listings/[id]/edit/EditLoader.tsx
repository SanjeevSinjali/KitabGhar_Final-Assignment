"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import BookForm from "@/components/BookForm";
import { ButtonLink } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Book } from "@/lib/types";

export default function EditLoader({ id }: { id: string }) {
  const { user } = useAuth();
  const [book, setBook] = useState<Book | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ book: Book }>(`/books/${id}`)
      .then((d) => setBook(d.book))
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p role="alert" className="rounded-xl bg-[#FDF3F2] p-4 text-danger">{error}</p>;
  if (!book) return <Loader2 className="mx-auto size-7 animate-spin text-muted" aria-label="Loading" />;

  const mine = user && (user._id === book.seller._id || user.role === "admin");
  if (!mine) return <p role="alert" className="rounded-xl bg-[#FDF3F2] p-4 text-danger">You can only edit your own listings.</p>;
  if (book.status === "sold")
    return (
      <div className="flex flex-col items-start gap-4 rounded-2xl border border-line bg-white p-7">
        <p className="text-[15px] text-body">“{book.title}” has been sold, so it can’t be edited. It stays in your history.</p>
        <ButtonLink href="/my-listings" variant="secondary">Back to My listings</ButtonLink>
      </div>
    );

  return <BookForm book={book} />;
}
