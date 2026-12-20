"use client";

import { useSettings } from "@/lib/useSettings";

export default function SupportEmail() {
  const s = useSettings();
  const email = s?.supportEmail ?? "support@kitabghar.com";
  return (
    <a href={`mailto:${email}`} className="font-semibold">
      {email}
    </a>
  );
}
