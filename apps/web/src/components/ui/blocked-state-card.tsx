import { Button } from "./button";

export function BlockedStateCard({
  title,
  message,
  action,
  onAction,
}: {
  title: string;
  message: string;
  action: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-hairline bg-surface-tint px-5 py-4">
      <div className="text-sm">
        <b className="mb-0.5 block text-[0.95rem]">{title}</b>
        <span className="text-ink-2">{message}</span>
      </div>
      <Button variant="primary" onClick={onAction}>
        {action}
      </Button>
    </div>
  );
}
