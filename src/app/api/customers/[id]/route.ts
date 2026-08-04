import { type NextRequest } from "next/server";
import { z } from "zod";

import {
  deleteCustomer,
  getCustomer,
  updateCustomer,
} from "@/lib/customers/store";
import { updateCustomerSchema } from "@/lib/customers/types";

export async function GET(
  _request: NextRequest,
  { params }: RouteContext<"/api/customers/[id]">,
) {
  const { id } = await params;
  const customer = getCustomer(id);

  if (!customer) {
    return Response.json({ message: "Customer not found" }, { status: 404 });
  }

  return Response.json(customer);
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext<"/api/customers/[id]">,
) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = updateCustomerSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      { message: "Validation failed", issues: z.treeifyError(parsed.error) },
      { status: 422 },
    );
  }

  const updated = updateCustomer(id, parsed.data);

  if (!updated) {
    return Response.json({ message: "Customer not found" }, { status: 404 });
  }

  return Response.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext<"/api/customers/[id]">,
) {
  const { id } = await params;

  if (!deleteCustomer(id)) {
    return Response.json({ message: "Customer not found" }, { status: 404 });
  }

  // 200 with the id (rather than 204) so the client can reconcile its cache.
  return Response.json({ id });
}
