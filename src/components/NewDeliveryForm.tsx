"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Field, buttonClass, inputClass } from "@/components/ui";

type Option = { id: string; name: string };

export function NewDeliveryForm({
  customers,
  drivers,
}: {
  customers: Option[];
  drivers: Option[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = new FormData(event.currentTarget);
    const payload = {
      customerId: form.get("customerId"),
      pickupAddress: form.get("pickupAddress"),
      dropoffAddress: form.get("dropoffAddress"),
      packageDetails: form.get("packageDetails"),
      weightKg: form.get("weightKg"),
      notes: form.get("notes") || undefined,
      scheduledFor: form.get("scheduledFor") || undefined,
      driverId: form.get("driverId") || undefined,
    };

    const response = await fetch("/api/deliveries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSubmitting(false);

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      setError(body.error ?? "Failed to create delivery");
      return;
    }

    setOpen(false);
    router.refresh();
  }

  if (customers.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        Add a customer before creating deliveries.
      </p>
    );
  }

  if (!open) {
    return (
      <button className={buttonClass} onClick={() => setOpen(true)}>
        New delivery
      </button>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <Field label="Customer">
        <select name="customerId" className={inputClass} required>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Driver (optional)">
        <select name="driverId" className={inputClass} defaultValue="">
          <option value="">Leave unassigned</option>
          {drivers.map((driver) => (
            <option key={driver.id} value={driver.id}>
              {driver.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Pickup address">
        <input name="pickupAddress" className={inputClass} required />
      </Field>
      <Field label="Dropoff address">
        <input name="dropoffAddress" className={inputClass} required />
      </Field>
      <Field label="Package details">
        <input name="packageDetails" className={inputClass} required />
      </Field>
      <Field label="Weight (kg)">
        <input
          name="weightKg"
          type="number"
          step="0.1"
          min="0.1"
          className={inputClass}
          required
        />
      </Field>
      <Field label="Scheduled for (optional)">
        <input name="scheduledFor" type="datetime-local" className={inputClass} />
      </Field>
      <Field label="Notes (optional)">
        <input name="notes" className={inputClass} />
      </Field>

      {error && (
        <p className="sm:col-span-2 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      <div className="sm:col-span-2 flex gap-2">
        <button className={buttonClass} disabled={submitting} type="submit">
          {submitting ? "Creating…" : "Create delivery"}
        </button>
        <button
          type="button"
          className="text-sm text-slate-600 hover:underline"
          onClick={() => setOpen(false)}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
