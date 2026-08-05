"use client";

import { format, parseISO } from "date-fns";
import { CheckIcon, CopyIcon, XIcon } from "lucide-react";
import { useState } from "react";

import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import type { Customer } from "@/lib/customers/types";

import { InitialsAvatar } from "./initials-avatar";
import { StatusTag } from "./status-tag";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line-2 px-4.5 py-4">
      <h3 className="mb-2.5 font-mono text-[10px] tracking-[.13em] text-muted-foreground uppercase">
        {title}
      </h3>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[110px_minmax(0,1fr)] items-baseline gap-3 py-1">
      <span className="text-[12px] text-muted-foreground">{label}</span>
      <span className="text-[13px] break-words">{children}</span>
    </div>
  );
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      aria-label={`Copy ${value}`}
      onClick={() => {
        navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="grid size-6 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
    >
      {copied ? (
        <CheckIcon className="size-3.5 text-green" />
      ) : (
        <CopyIcon className="size-3.5" />
      )}
    </button>
  );
}

export function CustomerDetailsDrawer({
  customer,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: {
  customer: Customer;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        showCloseButton={false}
        className="flex w-[min(460px,92vw)] flex-col gap-0 bg-card p-0 sm:max-w-none"
      >
        <div className="flex flex-none items-start gap-3 px-4.5 py-4">
          <InitialsAvatar name={customer.name} className="size-11 rounded-[10px]" />
          <div className="min-w-0 flex-1">
            <SheetTitle className="font-heading text-[16px] font-semibold tracking-tight">
              {customer.name}
            </SheetTitle>
            <p className="mt-0.5 text-[13px] text-muted-foreground">
              {[customer.role, customer.company].filter(Boolean).join(" · ")}
            </p>
            <div className="mt-2">
              <StatusTag status={customer.status} />
            </div>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => onOpenChange(false)}
            className="grid size-7.5 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <XIcon className="size-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <Section title="Contact">
            <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-3 py-1">
              <span className="text-[12px] text-muted-foreground">Email</span>
              <span className="flex min-w-0 items-center gap-1">
                <a
                  href={`mailto:${customer.email}`}
                  className="truncate font-mono text-[12.5px] hover:text-amber"
                >
                  {customer.email}
                </a>
                <CopyButton value={customer.email} />
              </span>
            </div>
            <Row label="Phone">
              <a
                href={`tel:${customer.phone.replace(/[^\d+]/g, "")}`}
                className="font-mono text-[12.5px] hover:text-amber"
              >
                {customer.phone}
              </a>
            </Row>
          </Section>

          <Section title="Company & status">
            <Row label="Company">{customer.company}</Row>
            <Row label="Status">
              <StatusTag status={customer.status} />
            </Row>
            <Row label="Deal value">
              <span className="font-mono text-[12.5px]">
                {currency.format(customer.dealValue)}
              </span>
            </Row>
            <Row label="Account owner">{customer.accountOwner || "—"}</Row>
          </Section>

          <Section title="Timeline">
            <Row label="Last contact">
              <time
                dateTime={customer.lastContactDate}
                className="font-mono text-[12.5px]"
              >
                {format(parseISO(customer.lastContactDate), "MMM d, yyyy, h:mm a")}
              </time>
            </Row>
            <Row label="Created">
              <time dateTime={customer.createdAt} className="font-mono text-[12.5px]">
                {format(parseISO(customer.createdAt), "MMM d, yyyy")}
              </time>
            </Row>
          </Section>

          <Section title="Notes & interactions">
            {customer.notes ? (
              <p className="text-[13px] leading-relaxed">{customer.notes}</p>
            ) : null}

            {customer.interactions.length > 0 ? (
              <ul className="mt-3 space-y-2.5">
                {customer.interactions.map((note) => (
                  <li
                    key={note.id}
                    className="rounded-md border border-line-2 bg-secondary px-3 py-2"
                  >
                    <time
                      dateTime={note.createdAt}
                      className="font-mono text-[10px] tracking-[.11em] text-muted-foreground uppercase"
                    >
                      {format(parseISO(note.createdAt), "MMM d, yyyy")}
                    </time>
                    <p className="mt-1 text-[13px] leading-relaxed">{note.body}</p>
                  </li>
                ))}
              </ul>
            ) : null}

            {!customer.notes && customer.interactions.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">No notes yet.</p>
            ) : null}
          </Section>
        </div>

        <div className="flex flex-none items-center justify-end gap-2 border-t border-line-2 px-4.5 py-3">
          <button
            type="button"
            onClick={onDelete}
            className="rounded-md border border-line px-3.5 py-2 text-[13px] font-medium text-brick hover:bg-brick-dim"
          >
            Delete
          </button>
          <button
            type="button"
            onClick={onEdit}
            className="rounded-md bg-amber px-3.5 py-2 text-[13px] font-semibold text-primary-foreground hover:bg-amber/90"
          >
            Edit Customer
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
