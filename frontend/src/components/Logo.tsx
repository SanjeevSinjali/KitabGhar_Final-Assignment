import Link from "next/link";

// The KitabGhar badge: stacked books in the soft light circle (file: public/brand/kitabghar-mark.svg)
export function LogoMark({ size = 44, fill = false }: { size?: number; fill?: boolean; light?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/brand/kitabghar-mark.svg"
      alt=""
      aria-hidden="true"
      className="shrink-0 rounded-full shadow-[0_6px_18px_rgba(61,44,141,0.12)]"
      style={fill ? { width: "100%", height: "100%" } : { width: size, height: size }}
    />
  );
}

export default function Logo({ light = false, href = "/" }: { light?: boolean; href?: string }) {
  return (
    <Link href={href} className={`flex items-center gap-3 no-underline ${light ? "text-white" : "text-ink"}`} aria-label="KitabGhar home">
      <LogoMark />
      <span className="font-display text-[22px] font-bold">
        Kitab<span className={light ? "text-[#E58BB5]" : "text-accent"}>Ghar</span>
      </span>
    </Link>
  );
}
