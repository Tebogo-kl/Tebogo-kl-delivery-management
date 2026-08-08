import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { STATUS_LABELS } from "@/lib/deliveries";
import { StatusBadge } from "@/components/StatusBadge";
import { Card } from "@/components/ui";
import { DeliveryActions } from "@/components/DeliveryActions";

export const dynamic = "force-dynamic";

export default async function DeliveryDetailPage({
  params,
}: PageProps<"/deliveries/[id]">) {
  const { id } = await params;

  const [delivery, drivers] = await Promise.all([
    prisma.delivery.findUnique({
      where: { id },
      include: {
        customer: true,
        driver: true,
        events: { orderBy: { createdAt: "desc" } },
      },
    }),
    prisma.driver.findMany({
      where: { status: { not: "OFF_DUTY" } },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!delivery) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/deliveries"
            className="text-sm text-slate-500 hover:underline"
          >
            ← Back to deliveries
          </Link>
          <h1 className="mt-1 text-2xl font-semibold">
            {delivery.trackingNumber}
          </h1>
        </div>
        <StatusBadge status={delivery.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Details">
          <dl className="space-y-2 text-sm">
            <Row label="Customer" value={delivery.customer.name} />
            <Row label="Customer phone" value={delivery.customer.phone} />
            <Row label="Pickup" value={delivery.pickupAddress} />
            <Row label="Dropoff" value={delivery.dropoffAddress} />
            <Row label="Package" value={delivery.packageDetails} />
            <Row label="Weight" value={`${delivery.weightKg} kg`} />
            <Row label="Driver" value={delivery.driver?.name ?? "Unassigned"} />
            <Row
              label="Scheduled"
              value={
                delivery.scheduledFor
                  ? delivery.scheduledFor.toLocaleString()
                  : "—"
              }
            />
            <Row
              label="Delivered at"
              value={
                delivery.deliveredAt ? delivery.deliveredAt.toLocaleString() : "—"
              }
            />
            <Row label="Notes" value={delivery.notes ?? "—"} />
          </dl>
        </Card>

        <Card title="Actions">
          <DeliveryActions
            deliveryId={delivery.id}
            status={delivery.status}
            driverId={delivery.driverId}
            drivers={drivers}
          />
        </Card>
      </div>

      <Card title="History">
        <ol className="space-y-3 text-sm">
          {delivery.events.map((event) => (
            <li key={event.id} className="flex items-start gap-3">
              <span className="w-40 shrink-0 text-slate-500">
                {event.createdAt.toLocaleString()}
              </span>
              <span className="font-medium">{STATUS_LABELS[event.status]}</span>
              {event.note && (
                <span className="text-slate-500">— {event.note}</span>
              )}
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-4">
      <dt className="w-36 shrink-0 text-slate-500">{label}</dt>
      <dd className="text-slate-900">{value}</dd>
    </div>
  );
}
