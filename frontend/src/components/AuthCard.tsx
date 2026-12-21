import Link from "next/link";

// The centred white card used by Log in, Sign up and Forgot password
export default function AuthCard({
  title,
  accent,
  wide = false,
  children,
}: {
  title: string;
  accent: string; // the underlined crimson word, e.g. "back"
  wide?: boolean; // forgot-password steps use a slightly roomier card
  children: React.ReactNode;
}) {
  return (
    <section
      className={`relative flex w-full flex-col rounded-3xl border border-[#EEEAF3] bg-white shadow-[0_1px_2px_rgba(27,24,48,0.05),0_30px_70px_rgba(61,44,141,0.12)] ${
        wide ? "max-w-[440px] gap-6 px-11 pb-10 pt-11" : "max-w-[420px] gap-3.5 px-9 pb-[30px] pt-8"
      }`}
    >
      <Link href="/" aria-label="KitabGhar home" className="flex items-center gap-3 self-center text-ink no-underline">
        <span className="flex size-[52px] items-center justify-center rounded-full border border-[#ECE4F4] bg-gradient-to-br from-[#F6EEFB] to-[#FBE7F0] shadow-[0_8px_20px_rgba(61,44,141,0.14)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" className="h-4 w-9 object-contain" />
        </span>
        <span className="font-display text-2xl font-bold tracking-[-0.3px]">
          Kitab<span className="text-accent">Ghar</span>
        </span>
      </Link>
      <h1 className="text-center font-display text-[32px] font-bold leading-[1.1]">
        {title}{" "}
        <span className="text-accent underline decoration-[3px] underline-offset-[7px]">{accent}</span>
      </h1>
      {children}
    </section>
  );
}
