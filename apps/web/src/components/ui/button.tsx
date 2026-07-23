import { cn } from "@/lib/cn";
import { ButtonHTMLAttributes } from "react";

type Variant = "default" | "primary" | "ghost" | "critical";

const variants: Record<Variant, string> = {
  default: "bg-surface-2 border-border text-ink hover:border-brand",
  primary: "bg-brand border-brand text-on-brand hover:bg-brand-strong hover:border-brand-strong",
  ghost: "bg-transparent border-transparent text-brand px-1",
  critical: "bg-crit border-crit text-white hover:opacity-90",
};

export function Button({
  variant = "default",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={cn(
        "rounded-md border px-3.5 py-2 text-[0.8125rem] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
