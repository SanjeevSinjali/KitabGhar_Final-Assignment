import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Terms of service" };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of service"
      sections={[
        { h: "1. Using KitabGhar", p: ["KitabGhar lets people in Nepal buy and sell second-hand books. You need an account to buy, sell or save books to a wishlist."] },
        {
          h: "2. Listing a book",
          p: [
            "Only list books you own. Describe the condition honestly as Like New, Good or Fair, and use a real photo of the cover.",
            "You can edit or remove a listing at any time from My listings, until it is sold.",
          ],
        },
        { h: "3. Buying and payment", p: ["Payments are made through Khalti. A book is marked as sold once the payment is completed."] },
        { h: "4. Meeting safely", p: ["Meet in a public place to hand over a book, and check it before you leave."] },
        { h: "5. Your account", p: ["Keep your password private. We may suspend accounts that list prohibited items or misuse the site."] },
      ]}
    />
  );
}
