import { DeliveryStatus, DriverStatus } from "@prisma/client";

export const ALLOWED_TRANSITIONS: Record<DeliveryStatus, DeliveryStatus[]> = {
  PENDING: ["ASSIGNED", "CANCELLED"],
  ASSIGNED: ["PICKED_UP", "CANCELLED", "FAILED"],
  PICKED_UP: ["IN_TRANSIT", "FAILED"],
  IN_TRANSIT: ["DELIVERED", "FAILED"],
  DELIVERED: [],
  FAILED: ["ASSIGNED"],
  CANCELLED: [],
};

export const ACTIVE_STATUSES: DeliveryStatus[] = [
  "ASSIGNED",
  "PICKED_UP",
  "IN_TRANSIT",
];

export function canTransition(
  from: DeliveryStatus,
  to: DeliveryStatus,
): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function driverStatusFor(delivery: DeliveryStatus): DriverStatus {
  return ACTIVE_STATUSES.includes(delivery) ? "ON_DELIVERY" : "AVAILABLE";
}

export function generateTrackingNumber(): string {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `DL-${Date.now().toString(36).toUpperCase()}-${random}`;
}

export const STATUS_LABELS: Record<DeliveryStatus, string> = {
  PENDING: "Pending",
  ASSIGNED: "Assigned",
  PICKED_UP: "Picked up",
  IN_TRANSIT: "In transit",
  DELIVERED: "Delivered",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
};

export const STATUS_STYLES: Record<DeliveryStatus, string> = {
  PENDING: "bg-slate-100 text-slate-700 ring-slate-200",
  ASSIGNED: "bg-blue-100 text-blue-700 ring-blue-200",
  PICKED_UP: "bg-indigo-100 text-indigo-700 ring-indigo-200",
  IN_TRANSIT: "bg-amber-100 text-amber-800 ring-amber-200",
  DELIVERED: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  FAILED: "bg-red-100 text-red-700 ring-red-200",
  CANCELLED: "bg-zinc-200 text-zinc-600 ring-zinc-300",
};
