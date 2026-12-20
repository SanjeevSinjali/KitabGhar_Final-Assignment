import type { Metadata } from "next";
import RequireAuth from "@/components/RequireAuth";
import MyListingsView from "./MyListingsView";

export const metadata: Metadata = { title: "My listings" };

export default function MyListingsPage() {
  return (
    <RequireAuth>
      <MyListingsView />
    </RequireAuth>
  );
}
