import type { Metadata } from "next";
import RequireAuth from "@/components/RequireAuth";
import WishlistView from "./WishlistView";

export const metadata: Metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return (
    <RequireAuth>
      <WishlistView />
    </RequireAuth>
  );
}
