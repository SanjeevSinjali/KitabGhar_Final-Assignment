import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import { ToastProvider } from "@/lib/toast";
import { WishlistProvider } from "@/lib/wishlist";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-poppins" });

const BACKEND = process.env.BACKEND_URL || "http://localhost:5000";

// SEO comes from Admin → Site settings (falls back to these if the backend is off)
export async function generateMetadata(): Promise<Metadata> {
  let seo = {
    title: "KitabGhar – Buy and sell second-hand books in Nepal",
    description: "Pre-loved books from readers across Nepal, for much less than new.",
    keywords: "",
    shareImage: "",
  };
  try {
    const res = await fetch(`${BACKEND}/api/v1/settings`, { next: { revalidate: 60 } });
    if (res.ok) seo = { ...seo, ...(await res.json()).settings.seo };
  } catch {}

  return {
    title: { default: seo.title, template: "%s · KitabGhar" },
    description: seo.description,
    keywords: seo.keywords,
    openGraph: { title: seo.title, description: seo.description, images: seo.shareImage ? [seo.shareImage] : [] },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body>
        <AuthProvider>
          <ToastProvider>
            <WishlistProvider>{children}</WishlistProvider>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
