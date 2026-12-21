import Link from "next/link";

export default function Logo({ light = false, href = "/" }: { light?: boolean; href?: string }) {
  return (
    <Link href={href} className={`flex items-center gap-2.5 no-underline ${light ? "text-white" : "text-ink"}`} aria-label="KitabGhar home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="" width={48} height={20} className="h-5 w-12 object-contain" />
      <span className="font-display text-[22px] font-bold">
        Kitab<span className={light ? "" : "text-accent"}>Ghar</span>
      </span>
    </Link>
  );
}
