import type { Customer, CustomerStatus } from "./types";

// Seeded PRNG (mulberry32) instead of Math.random so the dataset is identical
// on every server start. Reproducible data keeps sorting/pagination testable.
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST_NAMES = [
  "Alice", "Bob", "Charlie", "Diana", "Eleanor", "Frank", "Grace", "Henry",
  "Isla", "Jack", "Kara", "Liam", "Maya", "Noah", "Olivia", "Priya",
  "Quinn", "Rosa", "Sam", "Tara", "Umar", "Vera", "Wade", "Xena",
  "Yusuf", "Zoe", "Nadia", "Oscar", "Peter", "Rachel",
];

const LAST_NAMES = [
  "Green", "Ross", "Davis", "Chen", "Henderson", "Okafor", "Silva", "Novak",
  "Kaur", "Murphy", "Ibrahim", "Rossi", "Tanaka", "Fischer", "Lopez",
  "Andersen", "Costa", "Dubois", "Esposito", "Farrell",
];

const COMPANIES = [
  "Acme Corp", "Globex", "Stark Industries", "Innovatech", "Initech",
  "Umbrella Group", "Soylent Systems", "Hooli", "Vehement Capital",
  "Massive Dynamic", "Innovate Solutions Inc.", "Wayne Enterprises",
];

const ROLES = [
  "Marketing Director", "Head of Sales", "Operations Manager", "CTO",
  "Procurement Lead", "Founder", "Product Manager", "Finance Director",
];

const ACCOUNT_OWNERS = ["Sarah Chen", "Alex Rivera", "Priya Nair", "Tom Becker"];

const STATUS_WEIGHTS: Array<[CustomerStatus, number]> = [
  ["active", 0.4],
  ["prospect", 0.2],
  ["lead", 0.18],
  ["inactive", 0.14],
  ["archived", 0.08],
];

const NOTE_TEMPLATES = [
  "Met at TechCrunch Disrupt. Discussed Q4 marketing campaign. Sent proposal.",
  "Follow-up call scheduled. Interested in the enterprise tier.",
  "Renewal conversation started. Waiting on procurement sign-off.",
  "Requested a custom integration demo for their data team.",
  "Went quiet after the pilot. Worth a re-engagement email.",
  "Expanded seat count last quarter. Very engaged champion.",
];

function pick<T>(random: () => number, values: readonly T[]): T {
  return values[Math.floor(random() * values.length)]!;
}

function pickStatus(random: () => number): CustomerStatus {
  const roll = random();
  let cumulative = 0;
  for (const [status, weight] of STATUS_WEIGHTS) {
    cumulative += weight;
    if (roll < cumulative) return status;
  }
  return "active";
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

// Dates are generated relative to a fixed anchor rather than `new Date()` so the
// seed stays stable and date-range filters behave predictably across runs.
const ANCHOR = new Date("2026-07-25T00:00:00Z");

function shiftDays(days: number): Date {
  const result = new Date(ANCHOR);
  result.setUTCDate(result.getUTCDate() - days);
  return result;
}

export function generateCustomers(count = 150): Customer[] {
  const random = createRandom(20260725);
  const usedEmails = new Set<string>();

  return Array.from({ length: count }, (_, index) => {
    const firstName = pick(random, FIRST_NAMES);
    const lastName = pick(random, LAST_NAMES);
    const name = `${firstName} ${lastName}`;
    const company = pick(random, COMPANIES);
    const domain = `${company.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`;

    // Names repeat by design in a 150-row set, so disambiguate colliding emails.
    let email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domain}`;
    if (usedEmails.has(email)) {
      email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${index}@${domain}`;
    }
    usedEmails.add(email);

    const lastContactDaysAgo = Math.floor(random() * 400);
    const createdDaysAgo = lastContactDaysAgo + 30 + Math.floor(random() * 900);

    const interactionCount = Math.floor(random() * 3);
    const interactions = Array.from({ length: interactionCount }, (_, noteIndex) => ({
      id: `note-${index + 1}-${noteIndex + 1}`,
      body: pick(random, NOTE_TEMPLATES),
      createdAt: toIsoDate(shiftDays(lastContactDaysAgo + noteIndex * 5)),
    }));

    return {
      id: `cus-${String(index + 1).padStart(4, "0")}`,
      name,
      email,
      phone: `+1 (${200 + Math.floor(random() * 700)}) ${100 + Math.floor(random() * 900)}-${String(
        Math.floor(random() * 10000),
      ).padStart(4, "0")}`,
      company,
      status: pickStatus(random),
      lastContactDate: toIsoDate(shiftDays(lastContactDaysAgo)),
      notes: random() > 0.4 ? pick(random, NOTE_TEMPLATES) : "",
      role: pick(random, ROLES),
      dealValue: Math.floor(random() * 120) * 500,
      accountOwner: pick(random, ACCOUNT_OWNERS),
      createdAt: toIsoDate(shiftDays(createdDaysAgo)),
      position: index,
      interactions,
    } satisfies Customer;
  });
}

export const COMPANY_OPTIONS = [...COMPANIES].sort();
