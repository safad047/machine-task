import { Skeleton } from "@/components/ui/skeleton";

export function TableSkeleton({ rows = 10 }: { rows?: number }) {
  return (
    <div className="mt-4 flex-1 px-3.5 pb-5 sm:px-5.5" aria-hidden>
      <div className="grid gap-2.5 md:gap-0">
        {Array.from({ length: rows }, (_, index) => (
          <div
            key={index}
            className="flex items-center gap-3.5 border-line-2 py-2.5 max-md:rounded-[9px] max-md:border max-md:bg-card max-md:p-3 md:border-b"
          >
            <Skeleton className="size-8 shrink-0 rounded-lg" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-40 max-md:hidden" />
            <Skeleton className="h-4 w-28 max-md:hidden" />
            <Skeleton className="h-5 w-20 max-md:hidden" />
            <Skeleton className="h-4 w-12 max-md:hidden" />
            <Skeleton className="h-7 w-14 shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
