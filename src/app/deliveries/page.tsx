import Link from "next/link";
import type { DeliveryStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { STATUS_LABELS } from "@/lib/deliveries";
import { StatusBadge } from "@/components/StatusBadge";
import { Card } from "@/components/ui";
import { NewDeliveryForm } from "@/components/NewDeliveryForm";

export const dynamic = "force-dynamic";

const STATUSES = Object.keys(STATUS_LABELS) as DeliveryStatus[];

export default async function DeliveriesPage({
  searchParams,
}: PageProps<"/deliveries">) {
  const params = await searchParams;
  const statusParam = typeof params.status === "string" ? params.status : "";
  const activeStatus = STATUSES.includes(statusParam as DeliveryStatus)
    ? (statusParam as DeliveryStatus)
    : undefined;

  const where: Prisma.DeliveryWhereInput = activeStatus
    ? { status: activeStatus }
    : {};

  const [deliveries, customers, drivers] = await Promise.all([
    prisma.delivery.findMany({
      where,
      include: { customer: true, driver: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.customer.findMany({ orderBy: { name: "asc" } }),
    prisma.driver.findMany({
      where: { status: { not: "OFF_DUTY" } },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Deliveries</h1>
      </div>

      <Card title="Create delivery">
        <NewDeliveryForm customers={customers} drivers={drivers} />
      </Card>

      <div className="flex flex-wrap gap-2 text-sm">
        <Link
          href="/deliveries"
          className={`rounded-full px-3 py-1 ring-1 ring-inset ${
            activeStatus
              ? "bg-white text-slate-600 ring-slate-200"
              : "bg-slate-900 text-white ring-slate-900"
          }`}
        >
          All
        </Link>
        {STATUSES.map((status) => (
          <Link
            key={status}
            href={`/deliveries?status=${status}`}
            className={`rounded-full px-3 py-1 ring-1 ring-inset ${
              activeStatus === status
                ? "bg-slate-900 text-white ring-slate-900"
                : "bg-white text-slate-600 ring-slate-200"
            }`}
          >
            {STATUS_LABELS[status]}
          </Link>
        ))}
      </div>

      <Card>
        {deliveries.length === 0 ? (
          <p className="text-sm text-slate-500">No deliveries found.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="pb-2">Tracking</th>
                <th className="pb-2">Customer</th>
                <th className="pb-2">Dropoff</th>
                <th className="pb-2">Driver</th>
                <th className="pb-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {deliveries.map((delivery) => (
                <tr key={delivery.id}>
                  <td className="py-3 font-medium">
                    <Link
                      href={`/deliveries/${delivery.id}`}
                      className="hover:underline"
                    >
                      {delivery.trackingNumber}
                    </Link>
                  </td>
                  <td className="py-3 text-slate-600">
                    {delivery.customer.name}
                  </td>
                  <td className="py-3 text-slate-600">
                    {delivery.dropoffAddress}
                  </td>
                  <td className="py-3 text-slate-600">
                    {delivery.driver?.name ?? "—"}
                  </td>
                  <td className="py-3">
                    <StatusBadge status={delivery.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
