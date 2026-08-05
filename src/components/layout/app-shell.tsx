import { IconRail } from "./icon-rail";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col sm:h-dvh sm:grid sm:grid-cols-[64px_1fr] sm:overflow-hidden">
      <IconRail />
      <main className="flex min-w-0 flex-col sm:overflow-hidden">{children}</main>
    </div>
  );
}
