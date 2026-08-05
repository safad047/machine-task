import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { PAGE_SIZES, type PageSize } from "@/lib/customers/types";
import { cn } from "@/lib/utils";

const PAGE_BUTTON =
  "grid h-[29px] min-w-[29px] place-items-center rounded-md px-2.5 font-mono text-[12.5px] text-muted-foreground hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-30 max-sm:h-8.5 max-sm:min-w-8.5";

/** First, last, and the current page's neighbours; wider gaps collapse to "…".
 *  The window's centre is clamped inward so the ends keep the same width. */
export function pageItems(page: number, pageCount: number): (number | "…")[] {
  const centre = Math.min(Math.max(page, 2), pageCount - 1);
  const pages = new Set([1, pageCount, centre - 1, centre, centre + 1]);
  const visible = [...pages].filter((n) => n >= 1 && n <= pageCount).sort((a, b) => a - b);

  return visible.flatMap((n, index) =>
    index > 0 && n - visible[index - 1] > 1 ? ["…" as const, n] : [n],
  );
}

export function PaginationBar({
  page,
  pageCount,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}: {
  page: number;
  pageCount: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: PageSize) => void;
}) {
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3.5 border-t border-line-2 px-3.5 py-3 max-sm:flex-col max-sm:items-stretch max-sm:gap-2.5 sm:px-5.5">
      <p className="text-[12.5px] text-muted-foreground max-sm:text-center">
        Showing <b className="font-mono font-normal text-foreground">{first}–{last}</b> of{" "}
        <b className="font-mono font-normal text-foreground">{total}</b>
      </p>

      <label className="text-[12.5px] text-muted-foreground max-sm:text-center">
        Rows{" "}
        <select
          value={pageSize}
          onChange={(event) => onPageSizeChange(Number(event.target.value) as PageSize)}
          aria-label="Rows per page"
          className="rounded-[5px] border border-line bg-secondary px-2 py-1 text-[12.5px] text-foreground"
        >
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>

      <nav aria-label="Pagination" className="flex items-center gap-[3px] max-sm:justify-center">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className={PAGE_BUTTON}
        >
          <ChevronLeftIcon className="size-4" />
        </button>

        {pageItems(page, pageCount).map((item, index) =>
          item === "…" ? (
            <span key={`gap-${index}`} aria-hidden className={cn(PAGE_BUTTON, "pointer-events-none")}>
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={item === page ? "page" : undefined}
              aria-label={`Page ${item}`}
              className={cn(
                PAGE_BUTTON,
                item === page &&
                  "bg-amber font-semibold text-primary-foreground hover:bg-amber hover:text-primary-foreground",
              )}
            >
              {item}
            </button>
          ),
        )}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          aria-label="Next page"
          className={PAGE_BUTTON}
        >
          <ChevronRightIcon className="size-4" />
        </button>
      </nav>
    </div>
  );
}
