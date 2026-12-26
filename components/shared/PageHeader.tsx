export default function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-8">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-4">
        <h1 className="text-3xl font-bold leading-tight tracking-[-0.035em] first-letter:uppercase">{title}</h1>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </div>
      <div className="relative h-px bg-line">
        <span aria-hidden className="tile-rule absolute -top-[5px] left-0 h-[6px] w-12" style={{ background: "var(--tile)" }} />
      </div>
    </header>
  );
}
