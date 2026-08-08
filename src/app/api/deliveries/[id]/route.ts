import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { notFound, parseBody } from "@/lib/http";
import { deliveryUpdateSchema } from "@/lib/validation";

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/deliveries/[id]">,
) {
  const { id } = await ctx.params;
  const delivery = await prisma.delivery.findUnique({
    where: { id },
    include: {
      customer: true,
      driver: true,
      events: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!delivery) return notFound("Delivery not found");
  return Response.json(delivery);
}

export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/deliveries/[id]">,
) {
  const { id } = await ctx.params;
  const { data, error } = await parseBody(request, deliveryUpdateSchema);
  if (error) return error;

  const existing = await prisma.delivery.findUnique({ where: { id } });
  if (!existing) return notFound("Delivery not found");

  const delivery = await prisma.delivery.update({
    where: { id },
    data,
    include: { customer: true, driver: true },
  });
  return Response.json(delivery);
}

export async function DELETE(
  _request: NextRequest,
  ctx: RouteContext<"/api/deliveries/[id]">,
) {
  const { id } = await ctx.params;
  const existing = await prisma.delivery.findUnique({ where: { id } });
  if (!existing) return notFound("Delivery not found");
  await prisma.delivery.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
