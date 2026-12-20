import type { Metadata } from "next";
import RequireAuth from "@/components/RequireAuth";
import PurchasesView from "./PurchasesView";

export const metadata: Metadata = { title: "My purchases" };

export default function PurchasesPage() {
  return (
    <RequireAuth>
      <PurchasesView />
    </RequireAuth>
  );
}
