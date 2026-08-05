"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useStats } from "@/lib/customers/queries";

import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { ContactsChart } from "@/components/dashboard/contacts-chart";
import { PipelineCard } from "@/components/dashboard/pipeline-card";
import { StatCard } from "@/components/dashboard/stat-card";

function growth(recent: number, total: number): number | null {
  return recent > 0 && total > 0 ? (recent / total) * 100 : null;
}

function DashboardSkeleton() {
  return (
    <div className="flex-1 px-3.5 pb-6 pt-5 sm:overflow-y-auto sm:px-5.5">
      <h1 className="text-[26px] font-bold leading-none tracking-tight">Dashboard</h1>
      <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-[132px] rounded-[9px]" />
        ))}
      </div>
      <div className="mt-3.5 grid gap-3.5 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-3.5">
          <Skeleton className="h-[280px] rounded-[9px]" />
          <Skeleton className="h-[280px] rounded-[9px]" />
        </div>
        <Skeleton className="h-[280px] rounded-[9px]" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data: stats, isPending, isError, error } = useStats();

  if (isPending) {
    return <DashboardSkeleton />;
  }

  if (isError) {
    return (
      <div className="flex-1 px-3.5 pb-6 pt-5 sm:px-5.5">
        <h1 className="text-[26px] font-bold leading-none tracking-tight">Dashboard</h1>
        <div className="py-10 text-center">
          <p className="font-heading text-[15px] font-semibold text-brick">
            Could not load dashboard
          </p>
          <p className="mt-1.5 text-[13px] text-muted-foreground">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 px-3.5 pb-6 pt-5 sm:overflow-y-auto sm:px-5.5">
      <h1 className="text-[26px] font-bold leading-none tracking-tight">Dashboard</h1>

      <section
        className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
        aria-label="Key figures"
      >
        <StatCard
          label="Total customers"
          value={stats.totalCustomers}
          delta={growth(stats.createdLast30Days, stats.totalCustomers)}
          caption={`${stats.createdLast30Days} added in the last 30 days`}
          accent="cyan"
        />
        <StatCard
          label="Active leads"
          value={stats.activeLeads}
          delta={growth(stats.activeLeadsLast30Days, stats.activeLeads)}
          caption={`${stats.activeLeadsLast30Days} in the last 30 days`}
          accent="amber"
        />
        <StatCard
          label="Contacted this week"
          value={stats.contactedThisWeek}
          delta={stats.contactedWeekChange}
          caption="week over week"
          accent="brick"
        />
      </section>

      <div className="mt-3.5 grid gap-3.5 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        <div className="space-y-3.5">
          <PipelineCard pipeline={stats.pipeline} />
          <ContactsChart weeklyContacts={stats.weeklyContacts} />
        </div>
        <ActivityFeed activities={stats.recentActivity} />
      </div>
    </div>
  );
}
