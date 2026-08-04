import { type NextRequest } from "next/server";
import { z } from "zod";

import { parseCustomerQuery } from "@/lib/customers/query-schema";
import {
  createCustomer,
  listCompanies,
  queryCustomers,
  reorderCustomers,
} from "@/lib/customers/store";
import { createCustomerSchema } from "@/lib/customers/types";

// Simulated latency so loading skeletons and TanStack Query's caching are
// actually observable in development.
const ARTIFICIAL_DELAY_MS = process.env.NODE_ENV === "development" ? 350 : 0;

const delay = (ms: number) =>
  ms > 0 ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();

export async function GET(request: NextRequest) {
  await delay(ARTIFICIAL_DELAY_MS);

  try {
    const query = parseCustomerQuery(request.nextUrl.searchParams);
    const result = queryCustomers(query);

    return Response.json({
      ...result,
      // Sent alongside the page so the company multi-select can offer every
      // known company, not just those on the current page.
      companies: listCompanies(),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json(
        { message: "Invalid query parameters", issues: z.treeifyError(error) },
        { status: 400 },
      );
    }
    throw error;
  }
}

export async function POST(request: NextRequest) {
  await delay(ARTIFICIAL_DELAY_MS);

  const body = await request.json().catch(() => null);
  const parsed = createCustomerSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      { message: "Validation failed", issues: z.treeifyError(parsed.error) },
      { status: 422 },
    );
  }

  return Response.json(createCustomer(parsed.data), { status: 201 });
}

const reorderSchema = z.object({ orderedIds: z.array(z.string()).min(1) });

export async function PATCH(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = reorderSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      { message: "Validation failed", issues: z.treeifyError(parsed.error) },
      { status: 422 },
    );
  }

  return Response.json({ updated: reorderCustomers(parsed.data.orderedIds) });
}
