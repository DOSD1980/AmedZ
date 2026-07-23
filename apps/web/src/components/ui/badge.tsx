import { cn } from "@/lib/cn";

export type BadgeVariant =
  | "ai"
  | "verified"
  | "routine"
  | "urgent"
  | "emergency";

const styles: Record<BadgeVariant, { badge: string; dot: string }> = {
  ai: {
    badge: "bg-ai-tint text-ai-text border-ai border-dashed",
    dot: "bg-ai",
  },
  verified: {
    badge: "bg-verified-tint text-verified-text border-verified",
    dot: "bg-verified",
  },
  routine: {
    badge: "bg-surface-tint text-ink-2 border-hairline",
    dot: "bg-muted",
  },
  urgent: {
    badge: "bg-warn-tint text-warn-text border-warn",
    dot: "bg-warn",
  },
  emergency: {
    badge: "bg-crit-tint text-crit-text border-crit",
    dot: "bg-crit",
  },
};

const labels: Record<BadgeVariant, string> = {
  ai: "AI suggested",
  verified: "Confirmed",
  routine: "Routine",
  urgent: "Urgent",
  emergency: "Emergency",
};

export function Badge({
  variant,
  children,
  className,
}: {
  variant: BadgeVariant;
  children?: React.ReactNode;
  className?: string;
}) {
  const s = styles[variant];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border-[1.5px] px-2.5 py-1 text-xs font-semibold leading-none",
        s.badge,
        className,
      )}
    >
      <span className={cn("h-[7px] w-[7px] flex-none rounded-full", s.dot)} />
      {children ?? labels[variant]}
    </span>
  );
}
