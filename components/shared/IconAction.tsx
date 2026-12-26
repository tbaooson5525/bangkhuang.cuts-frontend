import { cn } from "@/lib/utils";

const tones = {
  neutral: "hover:bg-wall hover:text-ink",
  danger: "hover:bg-red-50 hover:text-shu-dark",
};

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: keyof typeof tones;
};

export default function IconAction({ tone = "neutral", className, ...props }: Props) {
  return (
    <button
      type="button"
      className={cn("grid h-9 w-9 place-items-center rounded-md text-sub transition-colors", tones[tone], className)}
      {...props}
    />
  );
}
