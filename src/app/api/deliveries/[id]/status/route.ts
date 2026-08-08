import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { conflict, notFound, parseBody } from "@/lib/http";
import { statusSchema } from "@/lib/validation";
import { ACTIVE_STATUSES, canTransition } from "@/lib/deliveries";

export async function POST(
  request: NextRequest,
  ctx: RouteContext<"/api/deliveries/[id]/status">,
) {
  const { id } = await ctx.params;
  const { data, error } = await parseBody(request, statusSchema);
  if (error) return error;

  const delivery = await prisma.delivery.findUnique({ where: { id } });
  if (!delivery) return notFound("Delivery not found");

  if (!canTransition(delivery.status, data.status))
    return conflict(
      `Cannot move delivery from ${delivery.status} to ${data.status}`,
    );

  if (data.status === "PICKED_UP" && !delivery.driverId)
    return conflict("Delivery must have a driver before pickup");

  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.delivery.update({
      where: { id },
      data: {
        status: data.status,
        deliveredAt: data.status === "DELIVERED" ? new Date() : null,
        events: { create: { status: data.status, note: data.note } },
      },
      include: { customer: true, driver: true },
    });

    if (delivery.driverId && !ACTIVE_STATUSES.includes(data.status)) {
      const remaining = await tx.delivery.count({
        where: { driverId: delivery.driverId, status: { in: ACTIVE_STATUSES } },
      });
      if (remaining === 0) {
        await tx.driver.update({
          where: { id: delivery.driverId },
          data: { status: "AVAILABLE" },
        });
      }
    }

    return result;
  });

  return Response.json(updated);
}
