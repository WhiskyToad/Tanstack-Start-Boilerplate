import { Layers3Icon } from "lucide-react";

import { cn } from "~/lib/utils";

export function Logo({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 font-semibold tracking-tight",
        className,
      )}
    >
      <span className="grid size-8 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <Layers3Icon className="size-4" aria-hidden="true" />
      </span>
      {!compact && <span>TanStarter</span>}
    </span>
  );
}
