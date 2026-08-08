import { prisma } from "@/lib/prisma";
import { ACTIVE_STATUSES } from "@/lib/deliveries";
import { Card } from "@/components/ui";
import { NewDriverForm } from "@/components/NewDriverForm";

export const dynamic = "force-dynamic";

const DRIVER_STATUS_STYLES: Record<string, string> = {
  AVAILABLE: "bg-emerald-100 text-emerald-700",
  ON_DELIVERY: "bg-amber-100 text-amber-800",
  OFF_DUTY: "bg-slate-200 text-slate-600",
};

export default async function DriversPage() {
  const drivers = await prisma.driver.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { deliveries: { where: { status: { in: ACTIVE_STATUSES } } } },
      },
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Drivers</h1>

      <Card title="Add driver">
        <NewDriverForm />
      </Card>

      <Card title="Fleet">
        {drivers.length === 0 ? (
          <p className="text-sm text-slate-500">No drivers yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="pb-2">Name</th>
                <th className="pb-2">Contact</th>
                <th className="pb-2">Vehicle</th>
                <th className="pb-2">Active jobs</th>
                <th className="pb-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {drivers.map((driver) => (
                <tr key={driver.id}>
                  <td className="py-3 font-medium">{driver.name}</td>
                  <td className="py-3 text-slate-600">
                    {driver.email}
                    <br />
                    {driver.phone}
                  </td>
                  <td className="py-3 text-slate-600">
                    {driver.vehicleType} · {driver.licensePlate}
                  </td>
                  <td className="py-3 text-slate-600">
                    {driver._count.deliveries}
                  </td>
                  <td className="py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        DRIVER_STATUS_STYLES[driver.status]
                      }`}
                    >
                      {driver.status.replace("_", " ").toLowerCase()}
                    </span>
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
