const BACKEND = process.env.BACKEND_URL || "http://localhost:5000";

// TEMPORARY test page: proves the website can talk to the backend
export default async function Home() {
  let total: number | string = "backend not reachable";
  try {
    const res = await fetch(`${BACKEND}/api/v1/books`, { cache: "no-store" });
    total = (await res.json()).total;
  } catch {}

  return (
    <main className="mx-auto max-w-3xl p-12">
      <h1 className="font-display text-5xl font-bold">
        Kitab<span className="text-accent">Ghar</span>
      </h1>
      <p className="mt-4 text-lg text-body">
        Books in the database: <strong className="text-brand">{total}</strong>
      </p>
      <div className="mt-8 flex gap-3">
        <span className="rounded-full bg-success-tint px-3 py-1 text-xs font-bold text-success">Like New</span>
        <span className="rounded-full bg-brand-tint px-3 py-1 text-xs font-bold text-brand">Good</span>
        <span className="rounded-full bg-warn-tint px-3 py-1 text-xs font-bold text-warn">Fair</span>
      </div>
      <button className="mt-8 h-12 rounded-[10px] bg-brand px-6 font-bold text-white shadow-[0_10px_24px_rgba(61,44,141,0.25)] hover:bg-brand-dark">
        Primary button
      </button>
    </main>
  );
}
