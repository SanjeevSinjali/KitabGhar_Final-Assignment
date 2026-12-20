// For server components: read from the backend directly (not through the browser)
const BACKEND = process.env.BACKEND_URL || "http://localhost:5000";

export async function serverGet<T>(path: string, revalidate = 30): Promise<T | null> {
  try {
    const res = await fetch(`${BACKEND}/api/v1${path}`, { next: { revalidate } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null; // backend off → page still loads, just without data
  }
}
