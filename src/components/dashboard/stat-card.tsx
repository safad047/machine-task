import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const ACCENTS = {
  cyan: "before:bg-cyan",
  amber: "before:bg-amber",
  brick: "before:bg-brick",
} as const;

export function StatCard({
  label,
  value,
  delta,
  caption,
  accent,
}: {
  label: string;
  value: number;
  delta: number | null;
  caption: string;
  accent: keyof typeof ACCENTS;
}) {
  const up = delta !== null && delta >= 0;
  const Arrow = up ? TrendingUpIcon : TrendingDownIcon;

  return (
    <article
      className={cn(
        "relative overflow-hidden rounded-[9px] border border-line-2 bg-card px-4 pt-[15px] pb-3.5",
        "before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:content-['']",
        ACCENTS[accent],
      )}
    >
      <h2 className="font-mono text-[10px] font-medium tracking-[0.13em] text-muted-foreground uppercase">
        {label}
      </h2>
      <p className="mt-2.5 font-heading text-[32px] leading-[1.15] font-bold tracking-tight tabular-nums">
        {value.toLocaleString()}
      </p>
      <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
        {delta !== null ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-[5px] border px-[7px] py-0.5 font-mono text-[11.5px] font-semibold",
              up
                ? "border-green/40 bg-green-dim text-green"
                : "border-brick/40 bg-brick-dim text-brick",
            )}
          >
            <Arrow className="size-3" aria-hidden />
            {Math.abs(delta).toFixed(1)}%
          </span>
        ) : null}
        <small className="text-[12px] text-muted-foreground">{caption}</small>
      </div>
    </article>
  );
}
