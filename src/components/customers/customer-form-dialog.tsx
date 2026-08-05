"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CheckIcon, XIcon } from "lucide-react";
import { useForm } from "react-hook-form";

import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useCreateCustomer, useUpdateCustomer } from "@/lib/customers/queries";
import {
  CUSTOMER_STATUSES,
  customerFormSchema,
  type Customer,
  type CustomerFormValues,
} from "@/lib/customers/types";
import { cn } from "@/lib/utils";

import { StatusTag } from "./status-tag";

const INPUT =
  "w-full rounded-[5px] border border-line bg-secondary px-2.5 py-1.5 pr-8 font-mono text-[13px] text-foreground placeholder:font-sans placeholder:text-muted-foreground focus:border-cyan focus:outline-none";

const LABEL =
  "mb-1.5 block font-mono text-[10px] tracking-[.13em] text-muted-foreground uppercase";

function Field({
  htmlFor,
  label,
  required,
  error,
  valid,
  note,
  children,
}: {
  htmlFor: string;
  label: string;
  required?: boolean;
  error?: string;
  valid?: boolean;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className={LABEL}>
        {label}
        {required ? (
          <span aria-hidden className="ml-0.5 text-amber">
            *
          </span>
        ) : null}
      </label>
      <div className="relative flex items-center">
        {children}
        {error ? (
          <span
            aria-hidden
            className="absolute right-2.5 font-mono text-[12px] leading-none font-semibold text-brick"
          >
            !
          </span>
        ) : valid ? (
          <CheckIcon aria-hidden className="absolute right-2.5 size-3.5 text-green" />
        ) : null}
      </div>
      {error ?? note ? (
        <span
          className={cn(
            "mt-1.5 block text-[12px]",
            error ? "text-brick" : "text-muted-foreground",
          )}
        >
          {error ?? note}
        </span>
      ) : null}
    </div>
  );
}

function toFormValues(customer?: Customer): CustomerFormValues {
  return {
    name: customer?.name ?? "",
    email: customer?.email ?? "",
    phone: customer?.phone ?? "",
    company: customer?.company ?? "",
    status: customer?.status ?? "active",
    lastContactDate: customer?.lastContactDate ?? format(new Date(), "yyyy-MM-dd"),
    role: customer?.role ?? "",
    dealValue: customer?.dealValue ?? 0,
    accountOwner: customer?.accountOwner ?? "",
    notes: customer?.notes ?? "",
  };
}

export function CustomerFormDialog({
  customer,
  open,
  onOpenChange,
}: {
  customer?: Customer;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const create = useCreateCustomer();
  const update = useUpdateCustomer();

  const {
    register,
    handleSubmit,
    formState: { errors, touchedFields },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema),
    // Errors hold until first blur, then track every keystroke — the
    // reference's "confirm success while typing, defer complaints" behaviour.
    mode: "onTouched",
    defaultValues: toFormValues(customer),
  });

  const pending = create.isPending || update.isPending;
  const close = () => onOpenChange(false);

  const submit = handleSubmit((values) => {
    if (customer) {
      update.mutate({ id: customer.id, ...values }, { onSuccess: close });
    } else {
      create.mutate(values, { onSuccess: close });
    }
  });

  const marks = (field: keyof CustomerFormValues) => ({
    error: errors[field]?.message,
    valid: Boolean(touchedFields[field]) && !errors[field],
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[min(86vh,720px)] w-[min(560px,calc(100vw-28px))] max-w-none gap-0 overflow-hidden rounded-xl bg-card p-0"
      >
        <form onSubmit={submit} className="flex max-h-[inherit] flex-col">
          <div className="flex flex-none items-center gap-3 border-b border-line-2 px-4.5 py-4">
            <DialogTitle className="font-heading text-[16px] font-semibold tracking-tight">
              {customer ? "Edit customer" : "Add customer"}
            </DialogTitle>
            <DialogClose
              aria-label="Close"
              className="ml-auto grid size-7.5 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <XIcon className="size-4" />
            </DialogClose>
          </div>

          <div className="grid flex-1 gap-4 overflow-y-auto p-4.5">
            <Field
              htmlFor="c-name"
              label="Name"
              required
              note="Shown in the customer list."
              {...marks("name")}
            >
              <input
                id="c-name"
                autoComplete="off"
                placeholder="Eleanor Henderson"
                className={cn(INPUT, errors.name && "border-brick")}
                {...register("name")}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field htmlFor="c-email" label="Email" required {...marks("email")}>
                <input
                  id="c-email"
                  type="email"
                  autoComplete="off"
                  placeholder="name@company.com"
                  className={cn(INPUT, errors.email && "border-brick")}
                  {...register("email")}
                />
              </Field>

              <Field htmlFor="c-phone" label="Phone" required {...marks("phone")}>
                <input
                  id="c-phone"
                  type="tel"
                  autoComplete="off"
                  placeholder="+1 (555) 123-4567"
                  className={cn(INPUT, errors.phone && "border-brick")}
                  {...register("phone")}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field htmlFor="c-company" label="Company" required {...marks("company")}>
                <input
                  id="c-company"
                  autoComplete="off"
                  placeholder="Acme Corp"
                  className={cn(INPUT, errors.company && "border-brick")}
                  {...register("company")}
                />
              </Field>

              <Field
                htmlFor="c-date"
                label="Last contact"
                required
                {...marks("lastContactDate")}
              >
                <input
                  id="c-date"
                  type="date"
                  className={cn(INPUT, errors.lastContactDate && "border-brick")}
                  {...register("lastContactDate")}
                />
              </Field>
            </div>

            <fieldset>
              <legend className={LABEL}>Status</legend>
              <div className="flex flex-wrap gap-1.5">
                {CUSTOMER_STATUSES.map((status) => (
                  <label key={status} className="cursor-pointer">
                    <input
                      type="radio"
                      value={status}
                      className="peer sr-only"
                      {...register("status")}
                    />
                    <span className="block opacity-50 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring peer-checked:opacity-100 hover:opacity-80">
                      <StatusTag status={status} />
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field htmlFor="c-role" label="Role" {...marks("role")}>
                <input
                  id="c-role"
                  autoComplete="off"
                  placeholder="Marketing Director"
                  className={cn(INPUT, errors.role && "border-brick")}
                  {...register("role")}
                />
              </Field>

              <Field htmlFor="c-deal" label="Deal value" {...marks("dealValue")}>
                <input
                  id="c-deal"
                  type="number"
                  min={0}
                  step={100}
                  placeholder="25000"
                  className={cn(INPUT, errors.dealValue && "border-brick")}
                  {...register("dealValue", { valueAsNumber: true })}
                />
              </Field>
            </div>

            <Field htmlFor="c-owner" label="Account owner" {...marks("accountOwner")}>
              <input
                id="c-owner"
                autoComplete="off"
                placeholder="Sarah Chen"
                className={cn(INPUT, errors.accountOwner && "border-brick")}
                {...register("accountOwner")}
              />
            </Field>

            <Field htmlFor="c-notes" label="Notes" error={errors.notes?.message}>
              <textarea
                id="c-notes"
                rows={3}
                placeholder="Where you met, what was discussed, next step…"
                className={cn(
                  INPUT,
                  "min-h-18.5 resize-y font-sans leading-relaxed",
                  errors.notes && "border-brick",
                )}
                {...register("notes")}
              />
            </Field>
          </div>

          <div className="flex flex-none items-center justify-end gap-2 border-t border-line-2 px-4.5 py-3">
            <button
              type="button"
              onClick={close}
              className="rounded-md border border-line bg-secondary px-3.5 py-2 text-[13px] font-medium hover:border-muted-foreground"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-md bg-amber px-3.5 py-2 text-[13px] font-semibold text-primary-foreground hover:bg-amber/90 disabled:cursor-not-allowed disabled:opacity-55"
            >
              {customer ? "Save changes" : "Add customer"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
