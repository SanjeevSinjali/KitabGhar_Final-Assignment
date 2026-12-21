import type { Metadata } from "next";
import RequireAuth from "@/components/RequireAuth";
import NotificationsView from "./NotificationsView";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <RequireAuth>
      <NotificationsView />
    </RequireAuth>
  );
}
