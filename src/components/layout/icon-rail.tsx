"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users } from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/customers", label: "Customers", icon: Users },
];

export function IconRail() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Sections"
      className="z-20 flex items-center gap-1 border-b border-line-2 bg-sidebar px-3 py-2 max-sm:sticky max-sm:top-0 max-sm:h-14 max-sm:overflow-x-auto sm:h-full sm:flex-col sm:border-r sm:border-b-0 sm:px-0 sm:py-3.5"
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-[7px] bg-amber font-heading text-sm font-bold text-sidebar-primary-foreground sm:mb-3.5">
        M
      </span>

      {LINKS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            title={label}
            aria-label={label}
            aria-current={active ? "page" : undefined}
            className={cn(
              "grid size-9.5 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
              active && "bg-secondary text-amber shadow-[inset_2px_0_0_var(--amber)]",
            )}
          >
            <Icon className="size-[17px]" strokeWidth={1.7} />
          </Link>
        );
      })}

      <ThemeToggle className="ml-auto shrink-0 sm:mt-auto sm:ml-0" />
    </nav>
  );
}
