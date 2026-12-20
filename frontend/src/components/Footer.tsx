import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import Logo from "./Logo";

const BACKEND = process.env.BACKEND_URL || "http://localhost:5000";

export default async function Footer() {
  // Support email comes from Admin → Site settings
  let supportEmail = "support@kitabghar.com";
  try {
    const res = await fetch(`${BACKEND}/api/v1/settings`, { next: { revalidate: 60 } });
    if (res.ok) supportEmail = (await res.json()).settings.supportEmail || supportEmail;
  } catch {}

  const col = "flex flex-[1_1_140px] flex-col gap-3 text-sm";
  const link = "text-[#C9C4DA] no-underline hover:text-white";

  return (
    <footer className="bg-night text-[#C9C4DA]">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-8 pb-7 pt-14">
        <div className="flex flex-wrap gap-10">
          <div className="flex flex-[2_1_280px] flex-col gap-3.5">
            <Logo light />
            <p className="max-w-[300px] text-sm leading-relaxed">Nepal’s marketplace for pre-loved books. Buy affordable reads, sell the ones you’ve finished.</p>
          </div>
          <nav aria-label="Explore" className={col}>
            <strong className="text-white">Explore</strong>
            <Link href="/browse" className={link}>Browse books</Link>
            <Link href="/browse?category=Academic" className={link}>Academic</Link>
            <Link href="/browse?category=Fiction" className={link}>Fiction</Link>
            <Link href="/browse?category=Self-Help" className={link}>Self-Help</Link>
          </nav>
          <nav aria-label="Sell" className={col}>
            <strong className="text-white">Sell</strong>
            <Link href="/sell" className={link}>List a book</Link>
            <Link href="/my-listings" className={link}>Seller dashboard</Link>
            <Link href="/sell#tips" className={link}>Pricing tips</Link>
          </nav>
          <nav aria-label="Help" className={col}>
            <strong className="text-white">Help</strong>
            <Link href="/#how" className={link}>How it works</Link>
            <Link href="/help" className={link}>Help &amp; FAQ</Link>
            <a href={`mailto:${supportEmail}`} className={link}>Contact support</a>
            <Link href="/help#support" className={link}>Report a listing</Link>
          </nav>
          <nav aria-label="Company" className={col}>
            <strong className="text-white">Company</strong>
            <Link href="/terms" className={link}>Terms of service</Link>
            <Link href="/privacy" className={link}>Privacy policy</Link>
          </nav>
        </div>
        <div className="flex flex-wrap justify-between gap-3 border-t border-[#2E2A45] pt-[22px] text-[13px] text-[#A9A3BF]">
          <span>© {new Date().getFullYear()} KitabGhar. Made in Nepal.</span>
          <span className="flex items-center gap-2">
            <ShieldCheck className="size-4" aria-hidden />
            Payments secured by Khalti
          </span>
        </div>
      </div>
    </footer>
  );
}
