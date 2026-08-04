import { z } from "zod";

// Spec requires Active/Inactive; the filters reference image also shows
// Prospect/Lead/Archived, so we support the wider pipeline.
export const CUSTOMER_STATUSES = [
  "active",
  "prospect",
  "lead",
  "inactive",
  "archived",
] as const;

export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];

export const CUSTOMER_STATUS_LABELS: Record<CustomerStatus, string> = {
  active: "Active Customer",
  prospect: "Prospect",
  lead: "Lead",
  inactive: "Inactive Customer",
  archived: "Archived",
};

export const customerStatusSchema = z.enum(CUSTOMER_STATUSES);

// Lenient on formatting, strict on digit count, so "+1 (555) 123-4567" and
// "555-123-4567" both pass. 7-15 digits is the E.164 range.
const phoneSchema = z
  .string()
  .trim()
  .min(1, "Phone number is required")
  .regex(/^\+?[\d\s()./-]{7,}$/, "Enter a valid phone number, e.g. +1 (555) 123-4567")
  .refine((value) => {
    const digits = value.replace(/\D/g, "").length;
    return digits >= 7 && digits <= 15;
  }, "Phone number must contain between 7 and 15 digits");

// Dates are `YYYY-MM-DD` strings, not Date objects: JSON-safe, timezone-free,
// and lexicographically sortable so range filters are string comparisons.
export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the YYYY-MM-DD date format")
  .refine((value) => !Number.isNaN(Date.parse(value)), "Enter a valid date");

export const customerNoteSchema = z.object({
  id: z.string(),
  body: z.string(),
  createdAt: z.string(),
});

export type CustomerNote = z.infer<typeof customerNoteSchema>;

export const customerSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  phone: z.string(),
  company: z.string(),
  status: customerStatusSchema,
  lastContactDate: isoDateSchema,
  notes: z.string(),
  role: z.string(),
  dealValue: z.number(),
  accountOwner: z.string(),
  createdAt: isoDateSchema,
  // Manual sort position for drag-and-drop reordering; lower sorts first.
  position: z.number(),
  interactions: z.array(customerNoteSchema),
});

export type Customer = z.infer<typeof customerSchema>;

// Validates user input, whereas customerSchema describes persisted records.
// Server-generated fields (id, createdAt, position, interactions) are excluded.
export const customerFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be 80 characters or fewer"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .pipe(z.email("Enter a valid email address"))
    .transform((value) => value.toLowerCase()),
  phone: phoneSchema,
  company: z
    .string()
    .trim()
    .min(1, "Company is required")
    .max(80, "Company must be 80 characters or fewer"),
  status: customerStatusSchema,
  lastContactDate: isoDateSchema,
  role: z.string().trim().max(80, "Role must be 80 characters or fewer"),
  dealValue: z
    .number({ error: "Deal value must be a number" })
    .min(0, "Deal value cannot be negative")
    .max(1_000_000_000, "Deal value is unrealistically large"),
  accountOwner: z.string().trim().max(80, "Account owner must be 80 characters or fewer"),
  notes: z.string().trim().max(2000, "Notes must be 2000 characters or fewer"),
});

export type CustomerFormValues = z.infer<typeof customerFormSchema>;

export const createCustomerSchema = customerFormSchema;
export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;

// All-optional so callers can PATCH one field (e.g. last contact date).
export const updateCustomerSchema = customerFormSchema.partial();
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;

export const SORTABLE_FIELDS = [
  "name",
  "email",
  "company",
  "status",
  "lastContactDate",
  "position",
] as const;

export type SortField = (typeof SORTABLE_FIELDS)[number];

export const PAGE_SIZES = [10, 25, 50] as const;
export type PageSize = (typeof PAGE_SIZES)[number];
