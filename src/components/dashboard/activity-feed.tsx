import { format, parseISO } from "date-fns";

import { InitialsAvatar } from "@/components/customers/initials-avatar";
import { StatusTag } from "@/components/customers/status-tag";
import type { CustomerStatus } from "@/lib/customers/types";

export function ActivityFeed({
  activities,
}: {
  activities: Array<{
    id: string;
    customerName: string;
    status: CustomerStatus;
    body: string;
    date: string;
  }>;
}) {
  return (
    <section className="overflow-hidden rounded-[9px] border border-line-2 bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-line-2 px-4 py-[13px]">
        <h2 className="font-heading text-[13.5px] font-semibold tracking-[0.01em]">
          Recent activity
        </h2>
        <a
          href="/customers"
          className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground hover:text-amber"
        >
          View all →
        </a>
      </div>
      <div className="p-4">
        <div className="grid">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="grid grid-cols-[52px_1fr] gap-3.5 border-t border-line-2 py-3 first:border-t-0"
            >
              <span className="pt-px font-mono text-[11.5px] whitespace-nowrap text-muted-foreground">
                {format(parseISO(activity.date), "dd MMM")}
              </span>
              <div className="flex min-w-0 gap-3">
                <InitialsAvatar name={activity.customerName} className="size-7 rounded-md" />
                <div className="min-w-0">
                  <p className="text-[13px] leading-normal text-muted-foreground">
                    <b className="font-semibold text-foreground">{activity.customerName}</b> —{" "}
                    {activity.body}
                  </p>
                  <div className="mt-1.5">
                    <StatusTag status={activity.status} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
