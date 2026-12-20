// The small "book + seller" card used on checkout and the payment result pages
export function shortName(name?: string) {
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : parts[0];
}

export default function OrderBookCard({
  image,
  title,
  author,
  condition,
  seller,
  children,
}: {
  image?: string;
  title: string;
  author?: string;
  condition?: string;
  seller?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2 rounded-[18px] border border-line bg-white p-6">
      <div className="flex items-center gap-4">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={`Cover of ${title}`} className="aspect-[66/100] w-[72px] shrink-0 rounded-[3px] object-cover shadow-[0_6px_14px_rgba(27,24,48,0.2)]" />
        ) : (
          <span className="aspect-[66/100] w-[72px] shrink-0 rounded-[3px] bg-[#F1EDE6]" />
        )}
        <span className="flex flex-col gap-1">
          <strong className="text-[17px]">{title}</strong>
          {author && <span className="text-sm text-muted">{author}</span>}
          {(condition || seller) && (
            <span className="mt-0.5 flex items-center gap-2">
              {condition && <span className="rounded-full bg-brand-tint px-[9px] py-[3px] text-[11px] font-bold text-brand">{condition}</span>}
              {seller && <span className="text-[13px] text-muted">Sold by {seller}</span>}
            </span>
          )}
        </span>
      </div>
      {children && <div className="mt-3">{children}</div>}
    </section>
  );
}

export function Line({ label, value, bold = false }: { label: string; value: React.ReactNode; bold?: boolean }) {
  return (
    <div className="flex justify-between gap-4 border-b border-[#ECE7DE] py-3 text-[15px]">
      <span className="text-muted">{label}</span>
      {bold ? <strong>{value}</strong> : <span className="text-ink">{value}</span>}
    </div>
  );
}
