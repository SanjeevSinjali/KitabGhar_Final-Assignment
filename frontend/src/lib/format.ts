// Rs. 1,00,000  (Nepali/Indian grouping)
export const price = (n: number) => `Rs. ${n.toLocaleString("en-IN")}`;

// "Just now", "5 min ago", "2 hours ago", "Yesterday", "3 days ago", "10 Dec"
export function timeAgo(date: string | Date) {
  const d = new Date(date);
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "Just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) {
    const h = Math.floor(s / 3600);
    return `${h} hour${h > 1 ? "s" : ""} ago`;
  }
  const days = Math.floor(s / 86400);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

// "Example Bahadur" → "EB"
export const initials = (name: string) =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

// "member since 2025"
export const yearOf = (date: string) => new Date(date).getFullYear();
