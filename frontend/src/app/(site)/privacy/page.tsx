import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      sections={[
        {
          h: "What we collect",
          p: [
            "Your name, email address and password (stored securely as a hash), or your Google account details if you sign in with Google. Your profile photo, if you add one.",
            "The books you list, your wishlist, and your purchases.",
          ],
        },
        { h: "How we use it", p: ["To run your account, show your listings and your name to buyers, send notifications about sales and payments, and email you codes when you reset or change your password."] },
        { h: "Payments", p: ["Payments are handled by Khalti. We keep a record of each payment’s status and transaction ID, not your wallet details."] },
        { h: "Your choices", p: ["You can update your name and photo in Account settings, and remove your listings at any time."] },
      ]}
    />
  );
}
