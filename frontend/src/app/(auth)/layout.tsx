// Account pages: lilac background, soft glows, faint book pattern, card in the middle
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-mist px-6 py-12">
      <span aria-hidden className="pointer-events-none absolute -right-[180px] -top-[200px] size-[560px] rounded-full bg-[radial-gradient(circle,rgba(176,48,110,0.14),rgba(176,48,110,0)_65%)]" />
      <span aria-hidden className="pointer-events-none absolute -bottom-[220px] -left-[200px] size-[620px] rounded-full bg-[radial-gradient(circle,rgba(61,44,141,0.13),rgba(61,44,141,0)_65%)]" />
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full opacity-35">
        <defs>
          <pattern id="kg-books" width="140" height="140" patternUnits="userSpaceOnUse">
            <g fill="none" stroke="#E3DBCB" strokeWidth="1.4" strokeLinejoin="round">
              <path d="M34 34c-7-5-16-5-22-2v24c6-3 15-3 22 2 7-5 16-5 22-2V32c-6-3-15-3-22 2z" />
              <path d="M34 34v24" />
              <path d="M98 96l20-6 6 22-20 6z" />
              <path d="M101 99l14-4" />
            </g>
            <circle cx="110" cy="30" r="2.5" fill="#E3DBCB" />
            <circle cx="30" cy="110" r="2.5" fill="#E3DBCB" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#kg-books)" />
      </svg>
      <main id="main" className="relative flex w-full justify-center">
        {children}
      </main>
    </div>
  );
}
