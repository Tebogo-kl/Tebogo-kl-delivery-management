import { prisma } from "@/lib/prisma";
import { STATUS_LABELS } from "@/lib/deliveries";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, buttonClass, inputClass } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function TrackPage({ searchParams }: PageProps<"/track">) {
  const params = await searchParams;
  const trackingNumber =
    typeof params.trackingNumber === "string"
      ? params.trackingNumber.trim()
      : "";

  const delivery = trackingNumber
    ? await prisma.delivery.findUnique({
        where: { trackingNumber },
        include: {
          driver: true,
          events: { orderBy: { createdAt: "desc" } },
        },
      })
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Track a delivery</h1>
        <p className="text-sm text-slate-500">
          Enter a tracking number to see its current status.
        </p>
      </div>

      <Card>
        <form className="flex flex-wrap gap-3">
          <input
            name="trackingNumber"
            defaultValue={trackingNumber}
            placeholder="DL-XXXX-XXXX"
            className={`${inputClass} max-w-xs`}
          />
          <button className={buttonClass}>Track</button>
        </form>
      </Card>

      {trackingNumber && !delivery && (
        <p className="text-sm text-red-600">
          No delivery found for {trackingNumber}.
        </p>
      )}

      {delivery && (
        <Card title={delivery.trackingNumber}>
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <StatusBadge status={delivery.status} />
              <span className="text-slate-600">
                Driver: {delivery.driver?.name ?? "Not yet assigned"}
              </span>
            </div>
            <p className="text-slate-600">
              Destination: {delivery.dropoffAddress}
            </p>
            <ol className="space-y-2">
              {delivery.events.map((event) => (
                <li key={event.id} className="flex gap-3">
                  <span className="w-40 shrink-0 text-slate-500">
                    {event.createdAt.toLocaleString()}
                  </span>
                  <span>{STATUS_LABELS[event.status]}</span>
                </li>
              ))}
            </ol>
          </div>
        </Card>
      )}
    </div>
  );
}
