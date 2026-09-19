import { cn } from "@/lib/utils";

const STYLES: Record<string, string> = {
  Premium: "bg-ink text-ink-foreground",
  "Mid-range": "bg-accent text-accent-foreground",
  Budget: "bg-muted text-muted-foreground",
  Tokunbo: "bg-warning/25 text-warning-foreground",
};

export function TierBadge({ tier, className }: { tier: string; className?: string }) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide",
        STYLES[tier] ?? "bg-muted text-muted-foreground",
        className,
      )}
    >
      {tier}
    </span>
  );
}
