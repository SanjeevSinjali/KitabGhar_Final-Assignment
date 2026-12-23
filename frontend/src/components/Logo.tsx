import Link from "next/link";

// The book icon inside a soft circle — used everywhere the logo appears
export function LogoMark({ size = 44, light = false }: { size?: number; light?: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full ${
        light ? "bg-white" : "bg-[#F6F3FB] shadow-[0_6px_18px_rgba(61,44,141,0.12)]"
      }`}
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="" className="object-contain" style={{ width: Math.round(size * 0.6), height: Math.round(size * 0.3) }} />
    </span>
  );
}

export default function Logo({ light = false, href = "/" }: { light?: boolean; href?: string }) {
  return (
    <Link href={href} className={`flex items-center gap-3 no-underline ${light ? "text-white" : "text-ink"}`} aria-label="KitabGhar home">
      <LogoMark light={light} />
      <span className="font-display text-[22px] font-bold">
        Kitab<span className={light ? "" : "text-accent"}>Ghar</span>
      </span>
    </Link>
  );
}
