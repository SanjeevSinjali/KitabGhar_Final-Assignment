import type { Metadata } from "next";
import RequireAuth from "@/components/RequireAuth";
import CheckoutView from "./CheckoutView";

export const metadata: Metadata = { title: "Confirm your order" };

export default async function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RequireAuth>
      <CheckoutView id={id} />
    </RequireAuth>
  );
}
