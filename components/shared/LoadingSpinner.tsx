import { cn } from "@/lib/utils";

type Props = { className?: string; size?: "sm" | "md" | "lg" };

const sizes = { sm: "h-2 w-2", md: "h-3 w-3", lg: "h-4 w-4" };
const colors = ["bg-shu", "bg-mustard", "bg-moss", "bg-taupe"];

/** Bốn viên gạch lần lượt sáng lên. */
export default function LoadingSpinner({ className, size = "md" }: Props) {
  return (
    <div role="status" aria-label="Đang tải" className={cn("flex justify-center gap-[3px] py-10", className)}>
      {colors.map((color, i) => (
        <span key={color} className={cn("tile-load", sizes[size], color)} style={{ animationDelay: `${i * 0.12}s` }} />
      ))}
    </div>
  );
}
