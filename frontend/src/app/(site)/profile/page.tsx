import type { Metadata } from "next";
import RequireAuth from "@/components/RequireAuth";
import ProfileView from "./ProfileView";

export const metadata: Metadata = { title: "Account settings" };

export default function ProfilePage() {
  return (
    <RequireAuth>
      <ProfileView />
    </RequireAuth>
  );
}
