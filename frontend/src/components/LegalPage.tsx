import SupportEmail from "./SupportEmail";

// Shared layout for Terms and Privacy
export default function LegalPage({ title, sections }: { title: string; sections: { h: string; p: string[] }[] }) {
  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 px-8 pb-[88px] pt-14">
      <div className="flex flex-col gap-2.5">
        <h1 className="font-display text-[40px] font-bold leading-[1.1]">{title}</h1>
        <p className="text-[15px] text-muted">Last updated 15 December 2026</p>
        <p role="note" className="mt-2 rounded-xl bg-warn-tint px-4 py-3 text-sm text-[#6B3E05]">
          Sample text for the KitabGhar student project. It isn’t legal advice and would need to be reviewed before launch.
        </p>
      </div>
      {sections.map((s) => (
        <section key={s.h} className="flex flex-col gap-2">
          <h2 className="text-xl font-bold">{s.h}</h2>
          {s.p.map((p) => (
            <p key={p} className="text-base leading-[1.65] text-body">{p}</p>
          ))}
        </section>
      ))}
      <p className="text-[15px] text-[#4A4658]">
        Questions? Write to <SupportEmail />.
      </p>
    </div>
  );
}
