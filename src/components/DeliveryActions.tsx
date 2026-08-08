"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { DeliveryStatus } from "@prisma/client";
import { ALLOWED_TRANSITIONS, STATUS_LABELS } from "@/lib/deliveries";
import {
  buttonClass,
  inputClass,
  secondaryButtonClass,
} from "@/components/ui";

export function DeliveryActions({
  deliveryId,
  status,
  driverId,
  drivers,
}: {
  deliveryId: string;
  status: DeliveryStatus;
  driverId: string | null;
  drivers: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDriver, setSelectedDriver] = useState(driverId ?? "");

  async function post(url: string, body: unknown) {
    setPending(true);
    setError(null);
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setPending(false);
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      setError(payload.error ?? "Request failed");
      return;
    }
    router.refresh();
  }

  const nextStatuses = ALLOWED_TRANSITIONS[status];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-sm">
          <span className="mb-1 block font-medium text-slate-700">
            Assign driver
          </span>
          <select
            className={inputClass}
            value={selectedDriver}
            onChange={(event) => setSelectedDriver(event.target.value)}
          >
            <option value="">Select a driver…</option>
            {drivers.map((driver) => (
              <option key={driver.id} value={driver.id}>
                {driver.name}
              </option>
            ))}
          </select>
        </label>
        <button
          className={buttonClass}
          disabled={pending || !selectedDriver}
          onClick={() =>
            post(`/api/deliveries/${deliveryId}/assign`, {
              driverId: selectedDriver,
            })
          }
        >
          Assign
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {nextStatuses.length === 0 ? (
          <p className="text-sm text-slate-500">
            This delivery has reached a final state.
          </p>
        ) : (
          nextStatuses.map((next) => (
            <button
              key={next}
              className={secondaryButtonClass}
              disabled={pending}
              onClick={() =>
                post(`/api/deliveries/${deliveryId}/status`, { status: next })
              }
            >
              Mark {STATUS_LABELS[next].toLowerCase()}
            </button>
          ))
        )}
      </div>

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
