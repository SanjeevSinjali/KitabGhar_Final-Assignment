"use client";

import { useState } from "react";

// Profile photo that falls back to initials if the picture can't load (missing file, blocked link)
export default function AvatarImg({ src, size, fallback }: { src: string; size: number; fallback: React.ReactNode }) {
  const [broken, setBroken] = useState(false);
  if (broken) return <>{fallback}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
      className="shrink-0 rounded-full object-cover"
      style={{ width: size, height: size }}
    />
  );
}
