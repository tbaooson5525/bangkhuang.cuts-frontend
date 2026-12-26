export default function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-line px-6 py-16 text-center">
      <p className="text-sm text-sub">{title}</p>
      {children}
    </div>
  );
}
