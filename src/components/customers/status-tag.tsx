import { CUSTOMER_STATUS_LABELS, type CustomerStatus } from "@/lib/customers/types";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<CustomerStatus, string> = {
  active: "border-green/40 bg-green-dim text-green",
  prospect: "border-cyan/40 bg-cyan-dim text-cyan",
  lead: "border-amber/40 bg-amber-dim text-amber",
  inactive: "border-line bg-secondary text-muted-foreground",
  archived: "border-brick/40 bg-brick-dim text-brick",
};

export function StatusTag({ status }: { status: CustomerStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[5px] border px-2.5 py-0.5 text-[11.5px] font-semibold whitespace-nowrap",
        STATUS_STYLES[status],
      )}
    >
      <span aria-hidden className="size-[5px] rounded-full bg-current" />
      {CUSTOMER_STATUS_LABELS[status]}
    </span>
  );
}
