import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { notFound } from "@/lib/http";

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/track/[trackingNumber]">,
) {
  const { trackingNumber } = await ctx.params;
  const delivery = await prisma.delivery.findUnique({
    where: { trackingNumber },
    select: {
      trackingNumber: true,
      status: true,
      dropoffAddress: true,
      scheduledFor: true,
      deliveredAt: true,
      createdAt: true,
      driver: { select: { name: true, vehicleType: true } },
      events: {
        orderBy: { createdAt: "desc" },
        select: { status: true, note: true, createdAt: true },
      },
    },
  });
  if (!delivery) return notFound("No delivery found for that tracking number");
  return Response.json(delivery);
}
