import type { Metadata } from "next";
import SellerView from "./SellerView";

export const metadata: Metadata = { title: "Seller" };

export default async function SellerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SellerView id={id} />;
}
