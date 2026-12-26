export default function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="form-row py-7 first:pt-0">
      <div>
        <h2 className="text-lg font-bold tracking-tight">{title}</h2>
        {hint && <p className="mt-1 text-sm text-sub">{hint}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
