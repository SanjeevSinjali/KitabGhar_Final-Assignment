import { Suspense } from "react";
import type { Metadata } from "next";
import BrowseView from "./BrowseView";

export const metadata: Metadata = {
  title: "Browse books",
  description: "Browse second-hand books from readers across Nepal. Search by title or author, filter by category and sort by price.",
};

export default function BrowsePage() {
  return (
    <Suspense>
      <BrowseView />
    </Suspense>
  );
}
