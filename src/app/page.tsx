import { AppShell } from "@/components/layout/app-shell";
import { Topbar, TopbarSearch } from "@/components/layout/topbar";

export default function DashboardPage() {
  return (
    <AppShell>
      <Topbar search={<TopbarSearch placeholder="Search CRM…" aria-label="Search" />} />

      <div className="flex-1 px-3.5 pt-5 pb-6 sm:overflow-y-auto sm:px-5.5">
        <h1 className="text-[26px] leading-none font-bold tracking-tight">Dashboard</h1>
      </div>
    </AppShell>
  );
}
