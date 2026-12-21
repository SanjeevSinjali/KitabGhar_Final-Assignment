// Only allow "go back to" addresses inside our own site (blocks tricks like //evil.com)
export function safeNext(next: string | null | undefined, fallback = "/") {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return fallback;
  return next;
}
