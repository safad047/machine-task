import { listCustomers } from "@/lib/customers/store";
import { computeStats, latestContactDate } from "@/lib/customers/stats";

const ARTIFICIAL_DELAY_MS = process.env.NODE_ENV === "development" ? 350 : 0;

const delay = (ms: number) =>
  ms > 0 ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();

export async function GET() {
  await delay(ARTIFICIAL_DELAY_MS);

  const customers = listCustomers();
  const referenceDate = latestContactDate(customers);
  const stats = computeStats(customers, referenceDate);

  return Response.json(stats);
}
