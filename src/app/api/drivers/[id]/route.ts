import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { conflict, notFound, parseBody } from "@/lib/http";
import { driverUpdateSchema } from "@/lib/validation";
import { ACTIVE_STATUSES } from "@/lib/deliveries";

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/drivers/[id]">,
) {
  const { id } = await ctx.params;
  const driver = await prisma.driver.findUnique({
    where: { id },
    include: {
      deliveries: {
        orderBy: { createdAt: "desc" },
        include: { customer: true },
      },
    },
  });
  if (!driver) return notFound("Driver not found");
  return Response.json(driver);
}

export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/drivers/[id]">,
) {
  const { id } = await ctx.params;
  const { data, error } = await parseBody(request, driverUpdateSchema);
  if (error) return error;

  const driver = await prisma.driver.findUnique({ where: { id } });
  if (!driver) return notFound("Driver not found");

  if (data.status && data.status !== "ON_DELIVERY") {
    const active = await prisma.delivery.count({
      where: { driverId: id, status: { in: ACTIVE_STATUSES } },
    });
    if (active > 0)
      return conflict("Driver still has active deliveries assigned");
  }

  const updated = await prisma.driver.update({ where: { id }, data });
  return Response.json(updated);
}
