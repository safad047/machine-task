import { SearchIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type TopbarProps = {
  search?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
};

export function Topbar({ search, children, className }: TopbarProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2.5 border-b border-line-2 px-3.5 py-3 sm:gap-3.5 sm:px-5.5",
        "max-sm:sticky max-sm:top-14 max-sm:z-10 max-sm:bg-background",
        className,
      )}
    >
      {search}
      {children ? (
        <div className="flex items-center gap-2.5 max-sm:flex-1 sm:ml-auto">{children}</div>
      ) : null}
    </div>
  );
}

export function TopbarSearch({
  className,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <div className="relative min-w-45 max-sm:order-first max-sm:w-full sm:max-w-100 sm:flex-1">
      <SearchIcon className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        className={cn(
          "h-9 w-full rounded-[7px] border border-line bg-card pl-8.5 text-[13px] placeholder:text-muted-foreground focus:border-cyan focus:outline-none",
          className,
        )}
        {...props}
      />
    </div>
  );
}
