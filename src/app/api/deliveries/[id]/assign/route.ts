import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { badRequest, conflict, notFound, parseBody } from "@/lib/http";
import { assignSchema } from "@/lib/validation";
import { ACTIVE_STATUSES } from "@/lib/deliveries";

export async function POST(
  request: NextRequest,
  ctx: RouteContext<"/api/deliveries/[id]/assign">,
) {
  const { id } = await ctx.params;
  const { data, error } = await parseBody(request, assignSchema);
  if (error) return error;

  const delivery = await prisma.delivery.findUnique({ where: { id } });
  if (!delivery) return notFound("Delivery not found");
  if (!["PENDING", "ASSIGNED", "FAILED"].includes(delivery.status))
    return conflict(`Cannot assign a delivery in status ${delivery.status}`);

  const driver = await prisma.driver.findUnique({
    where: { id: data.driverId },
  });
  if (!driver) return badRequest("Driver does not exist");
  if (driver.status === "OFF_DUTY")
    return conflict("Driver is off duty and cannot be assigned");

  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.delivery.update({
      where: { id },
      data: {
        driverId: driver.id,
        status: "ASSIGNED",
        events: {
          create: { status: "ASSIGNED", note: `Assigned to ${driver.name}` },
        },
      },
      include: { customer: true, driver: true },
    });

    await tx.driver.update({
      where: { id: driver.id },
      data: { status: "ON_DELIVERY" },
    });

    if (delivery.driverId && delivery.driverId !== driver.id) {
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
