import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getDashboardStats } from "@/lib/stats";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, StatCard } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [stats, recent] = await Promise.all([
    getDashboardStats(prisma),
    prisma.delivery.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: { customer: true, driver: true },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-slate-500">
          Live overview of deliveries and fleet availability.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total deliveries" value={stats.totalDeliveries} />
        <StatCard label="In progress" value={stats.activeDeliveries} />
        <StatCard label="Pending assignment" value={stats.pending} />
        <StatCard label="Delivered" value={stats.delivered} />
        <StatCard label="Failed" value={stats.failed} />
        <StatCard label="Drivers" value={stats.drivers} />
        <StatCard label="Available drivers" value={stats.availableDrivers} />
      </div>

      <Card
        title="Recent deliveries"
        actions={
          <Link
            href="/deliveries"
            className="text-sm font-medium text-blue-700 hover:underline"
          >
            View all
          </Link>
        }
      >
        {recent.length === 0 ? (
          <p className="text-sm text-slate-500">
            No deliveries yet. Create one from the deliveries page.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recent.map((delivery) => (
              <li
                key={delivery.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div>
                  <Link
                    href={`/deliveries/${delivery.id}`}
                    className="font-medium text-slate-900 hover:underline"
                  >
                    {delivery.trackingNumber}
                  </Link>
                  <p className="text-sm text-slate-500">
                    {delivery.customer.name} → {delivery.dropoffAddress}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-500">
                    {delivery.driver?.name ?? "Unassigned"}
                  </span>
                  <StatusBadge status={delivery.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
