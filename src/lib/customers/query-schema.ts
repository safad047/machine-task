import { z } from "zod";

import {
  CUSTOMER_STATUSES,
  PAGE_SIZES,
  SORTABLE_FIELDS,
  isoDateSchema,
} from "./types";

// Comma-separated repeated values (?status=active,lead) parsed into an array.
// Accepts the `?status=a&status=b` form too via getAll() in the route handler.
const csvArray = <T extends readonly [string, ...string[]]>(values: T) =>
  z
    .string()
    .optional()
    .transform((raw) =>
      raw
        ? raw
            .split(",")
            .map((part) => part.trim())
            .filter(Boolean)
        : [],
    )
    .pipe(z.array(z.enum(values)));

export const customerQuerySchema = z.object({
  search: z.string().trim().default(""),
  status: csvArray(CUSTOMER_STATUSES),
  // Free-form, so validated as plain strings rather than an enum.
  company: z
    .string()
    .optional()
    .transform((raw) =>
      raw
        ? raw
            .split(",")
            .map((part) => part.trim())
            .filter(Boolean)
        : [],
    ),
  phone: z.string().trim().default(""),
  email: z.string().trim().default(""),
  from: isoDateSchema.optional(),
  to: isoDateSchema.optional(),
  sort: z.enum(SORTABLE_FIELDS).default("position"),
  dir: z.enum(["asc", "desc"]).default("asc"),
  page: z.coerce.number().int().min(1).default(1),
  // Restricted to the allowed page sizes so a crafted URL can't request 10k rows.
  pageSize: z.coerce
    .number()
    .int()
    .refine(
      (value): value is (typeof PAGE_SIZES)[number] =>
        (PAGE_SIZES as readonly number[]).includes(value),
      `Page size must be one of ${PAGE_SIZES.join(", ")}`,
    )
    .default(10),
});

export type CustomerQuery = z.infer<typeof customerQuerySchema>;
export type CustomerQueryInput = z.input<typeof customerQuerySchema>;

export function parseCustomerQuery(searchParams: URLSearchParams): CustomerQuery {
  const joinRepeated = (key: string) => {
    const all = searchParams.getAll(key);
    return all.length > 0 ? all.join(",") : undefined;
  };

  return customerQuerySchema.parse({
    search: searchParams.get("search") ?? undefined,
    status: joinRepeated("status"),
    company: joinRepeated("company"),
    phone: searchParams.get("phone") ?? undefined,
    email: searchParams.get("email") ?? undefined,
    from: searchParams.get("from") ?? undefined,
    to: searchParams.get("to") ?? undefined,
    sort: searchParams.get("sort") ?? undefined,
    dir: searchParams.get("dir") ?? undefined,
    page: searchParams.get("page") ?? undefined,
    pageSize: searchParams.get("pageSize") ?? undefined,
  });
}
