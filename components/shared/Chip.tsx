import { cn } from "@/lib/utils";

/** Nút chọn kiểu thẻ (lọc, chọn thợ, chọn giờ…). */
export default function Chip({
  selected,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "whitespace-nowrap rounded-md border px-3 py-1.5 text-sm transition-colors",
        selected ? "border-ink bg-ink text-paper" : "border-line text-sub hover:border-ink hover:text-ink",
        className,
      )}
      {...props}
    />
  );
}
