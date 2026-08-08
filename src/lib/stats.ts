import type { PrismaClient } from "@prisma/client";
import { ACTIVE_STATUSES } from "@/lib/deliveries";

export async function getDashboardStats(prisma: PrismaClient) {
  const [byStatus, totalDeliveries, drivers, availableDrivers, activeCount] =
    await Promise.all([
      prisma.delivery.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.delivery.count(),
      prisma.driver.count(),
      prisma.driver.count({ where: { status: "AVAILABLE" } }),
      prisma.delivery.count({ where: { status: { in: ACTIVE_STATUSES } } }),
    ]);

  return {
    totalDeliveries,
    activeDeliveries: activeCount,
    delivered: byStatus.find((s) => s.status === "DELIVERED")?._count._all ?? 0,
    pending: byStatus.find((s) => s.status === "PENDING")?._count._all ?? 0,
    failed: byStatus.find((s) => s.status === "FAILED")?._count._all ?? 0,
    drivers,
    availableDrivers,
    byStatus: Object.fromEntries(
      byStatus.map((s) => [s.status, s._count._all]),
    ),
  };
}
