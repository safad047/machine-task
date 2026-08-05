import { endOfWeek, format, parseISO, startOfWeek, subDays, subWeeks } from "date-fns";

import {
  CUSTOMER_STATUSES,
  CUSTOMER_STATUS_LABELS,
  type Customer,
  type CustomerStatus,
} from "./types";

export type PipelineSlice = {
  status: CustomerStatus;
  label: string;
  count: number;
  percentage: number;
};

export type WeeklyContact = {
  /** ISO week label, e.g. "W30". */
  label: string;
  count: number;
};

export type ActivityEntry = {
  id: string;
  customerName: string;
  status: CustomerStatus;
  body: string;
  date: string;
};

export type CustomerStats = {
  referenceDate: string;
  totalCustomers: number;
  createdLast30Days: number;
  activeLeads: number;
  activeLeadsLast30Days: number;
  contactedThisWeek: number;
  contactedWeekChange: number | null;
  pipeline: PipelineSlice[];
  weeklyContacts: WeeklyContact[];
  recentActivity: ActivityEntry[];
};

const WEEK_OPTIONS = { weekStartsOn: 1 } as const;

/**
 * The seed anchors every date to a fixed point in the past, so `new Date()`
 * would put the whole dataset outside every window and zero the dashboard.
 * The latest `lastContactDate` in the data is used as "today" instead, which
 * stays correct if the seed moves or real records are added.
 */
export function latestContactDate(customers: readonly Customer[]): Date {
  const latest = customers.reduce(
    (max, customer) => (customer.lastContactDate > max ? customer.lastContactDate : max),
    "",
  );
  return latest ? parseISO(latest) : new Date();
}

function countInRange(
  customers: readonly Customer[],
  key: "lastContactDate" | "createdAt",
  start: Date,
  end: Date,
): number {
  return customers.filter((customer) => {
    const date = parseISO(customer[key]);
    return date >= start && date <= end;
  }).length;
}

export function computeStats(
  customers: readonly Customer[],
  referenceDate: Date,
): CustomerStats {
  const total = customers.length;
  const thirtyDaysAgo = subDays(referenceDate, 30);

  const weekStart = startOfWeek(referenceDate, WEEK_OPTIONS);
  const weekEnd = endOfWeek(referenceDate, WEEK_OPTIONS);
  const priorWeekStart = subWeeks(weekStart, 1);

  const leads = customers.filter(
    (customer) => customer.status === "lead" || customer.status === "prospect",
  );

  const contactedThisWeek = countInRange(customers, "lastContactDate", weekStart, weekEnd);
  const contactedPriorWeek = countInRange(
    customers,
    "lastContactDate",
    priorWeekStart,
    endOfWeek(priorWeekStart, WEEK_OPTIONS),
  );

  const pipeline = CUSTOMER_STATUSES.map((status) => {
    const count = customers.filter((customer) => customer.status === status).length;
    return {
      status,
      label: CUSTOMER_STATUS_LABELS[status],
      count,
      percentage: total > 0 ? (count / total) * 100 : 0,
    };
  });

  const weeklyContacts = Array.from({ length: 12 }, (_, index) => {
    const start = subWeeks(weekStart, 11 - index);
    return {
      label: `W${format(start, "I")}`,
      count: countInRange(
        customers,
        "lastContactDate",
        start,
        endOfWeek(start, WEEK_OPTIONS),
      ),
    };
  });

  const recentActivity = customers
    .flatMap((customer) =>
      customer.interactions.map((note) => ({
        id: note.id,
        customerName: customer.name,
        status: customer.status,
        body: note.body,
        date: note.createdAt,
      })),
    )
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return {
    referenceDate: format(referenceDate, "yyyy-MM-dd"),
    totalCustomers: total,
    createdLast30Days: countInRange(customers, "createdAt", thirtyDaysAgo, referenceDate),
    activeLeads: leads.length,
    activeLeadsLast30Days: countInRange(leads, "createdAt", thirtyDaysAgo, referenceDate),
    contactedThisWeek,
    contactedWeekChange:
      contactedPriorWeek > 0
        ? ((contactedThisWeek - contactedPriorWeek) / contactedPriorWeek) * 100
        : null,
    pipeline,
    weeklyContacts,
    recentActivity,
  };
}
