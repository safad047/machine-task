import type { CustomerStatus } from "@/lib/customers/types";
import { cn } from "@/lib/utils";

const STATUS_COLORS: Record<CustomerStatus, string> = {
  active: "bg-green",
  prospect: "bg-cyan",
  lead: "bg-amber",
  inactive: "bg-muted-foreground",
  archived: "bg-brick",
};

export function PipelineCard({
  pipeline,
}: {
  pipeline: Array<{
    status: CustomerStatus;
    label: string;
    count: number;
    percentage: number;
  }>;
}) {
  return (
    <section className="overflow-hidden rounded-[9px] border border-line-2 bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-line-2 px-4 py-[13px]">
        <h2 className="font-heading text-[13.5px] font-semibold tracking-[0.01em]">
          Pipeline by status
        </h2>
        <a
          href="/customers"
          className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground hover:text-amber"
        >
          Open list →
        </a>
      </div>
      <div className="p-4">
        <div
          className="flex h-3 gap-0.5 overflow-hidden rounded"
          role="img"
          aria-label={`Status split: ${pipeline.map((p) => `${p.count} ${p.label}`).join(", ")}`}
        >
          {pipeline.map((slice) =>
            slice.count > 0 ? (
              <span
                key={slice.status}
                className={STATUS_COLORS[slice.status]}
                style={{ width: `${slice.percentage}%` }}
              />
            ) : null,
          )}
        </div>
        <div className="mt-4 grid gap-px">
          {pipeline.map((slice) => (
            <div
              key={slice.status}
              className="grid grid-cols-[11px_1fr_auto_auto] items-center gap-3 rounded-[5px] px-2 py-[7px] text-[13px] text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <span
                aria-hidden
                className={cn("ml-0.5 size-[7px] rounded-full", STATUS_COLORS[slice.status])}
              />
              <span>{slice.label}</span>
              <span className="font-mono text-[12.5px] text-foreground tabular-nums">
                {slice.count}
              </span>
              <span className="min-w-11 text-right font-mono text-[11.5px] text-muted-foreground">
                {slice.percentage.toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
