"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Field, buttonClass, inputClass } from "@/components/ui";

const VEHICLES = ["BIKE", "CAR", "VAN", "TRUCK"] as const;

export function NewDriverForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSubmitting(true);
    setError(null);

    const response = await fetch("/api/drivers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(data)),
    });

    setSubmitting(false);
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      setError(body.error ?? "Failed to add driver");
      return;
    }

    form.reset();
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <Field label="Name">
        <input name="name" className={inputClass} required />
      </Field>
      <Field label="Email">
        <input name="email" type="email" className={inputClass} required />
      </Field>
      <Field label="Phone">
        <input name="phone" className={inputClass} required />
      </Field>
      <Field label="Licence plate">
        <input name="licensePlate" className={inputClass} required />
      </Field>
      <Field label="Vehicle">
        <select name="vehicleType" className={inputClass} defaultValue="CAR">
          {VEHICLES.map((vehicle) => (
            <option key={vehicle} value={vehicle}>
              {vehicle}
            </option>
          ))}
        </select>
      </Field>
      {error && (
        <p className="sm:col-span-2 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      <div className="sm:col-span-2">
        <button className={buttonClass} disabled={submitting}>
          {submitting ? "Adding…" : "Add driver"}
        </button>
      </div>
    </form>
  );
}
