import { cn } from "@/lib/utils";

export function ContactsChart({
  weeklyContacts,
}: {
  weeklyContacts: Array<{ label: string; count: number }>;
}) {
  const max = Math.max(...weeklyContacts.map((w) => w.count), 1);
  const peakIndex = weeklyContacts.findIndex((w) => w.count === max);

  return (
    <section className="overflow-hidden rounded-[9px] border border-line-2 bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-line-2 px-4 py-[13px]">
        <h2 className="font-heading text-[13.5px] font-semibold tracking-[0.01em]">
          Contacts logged
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
          Last 12 weeks
        </span>
      </div>
      <div className="p-4">
        <div
          className="flex h-[132px] items-end gap-1.5"
          role="img"
          aria-label={`Contacts logged per week, from ${weeklyContacts[0]?.count} in ${weeklyContacts[0]?.label} to ${weeklyContacts[11]?.count} in ${weeklyContacts[11]?.label}`}
        >
          {weeklyContacts.map((week, index) => {
            const height = max > 0 ? (week.count / max) * 100 : 0;
            return (
              <div key={index} className="flex flex-1 flex-col justify-end">
                <div
                  className={cn(
                    "rounded-t border border-b-0 border-line bg-secondary",
                    index === peakIndex && "border-amber/30 bg-amber-dim",
                    "hover:border-cyan",
                  )}
                  style={{ height: `${height}%` }}
                />
              </div>
            );
          })}
        </div>
        <div className="mt-2.5 flex gap-1.5 border-t border-line-2 pt-2">
          {weeklyContacts.map((week, index) => (
            <span
              key={index}
              className="flex-1 text-center font-mono text-[10px] text-muted-foreground"
            >
              {index % 3 === 0 ? week.label : ""}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
