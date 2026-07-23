import { cn } from "@/lib/cn";

export type TimelineStep = {
  label: string;
  time?: string;
  state: "done" | "active" | "pending";
};

export function StatusTimeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <div className="flex items-start">
      {steps.map((step, i) => (
        <div key={step.label} className="relative flex-1 text-center">
          {i > 0 && (
            <div
              className={cn(
                "absolute left-[-50%] top-[5px] z-0 h-0.5 w-full",
                step.state === "done" || step.state === "active"
                  ? "bg-verified"
                  : "bg-hairline",
              )}
            />
          )}
          <div
            className={cn(
              "relative z-10 mx-auto mb-1.5 h-3 w-3 rounded-full border-2 border-surface",
              step.state === "done" && "bg-verified",
              step.state === "active" &&
                "bg-brand shadow-[0_0_0_4px_var(--brand-tint)]",
              step.state === "pending" && "bg-hairline",
            )}
          />
          <small
            className={cn(
              "block text-[0.7rem] text-ink-2",
              step.state === "active" && "font-semibold text-brand",
            )}
          >
            {step.label}
          </small>
          {step.time && (
            <small className="block text-[0.65rem] text-muted">
              {step.time}
            </small>
          )}
        </div>
      ))}
    </div>
  );
}
