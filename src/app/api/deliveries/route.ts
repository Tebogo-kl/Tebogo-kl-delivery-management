import type { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { badRequest, parseBody } from "@/lib/http";
import { deliveryCreateSchema, deliveryStatusEnum } from "@/lib/validation";
import { generateTrackingNumber } from "@/lib/deliveries";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const where: Prisma.DeliveryWhereInput = {};

  const status = searchParams.get("status");
  if (status) {
    const parsed = deliveryStatusEnum.safeParse(status);
    if (!parsed.success) return badRequest("Unknown status filter");
    where.status = parsed.data;
  }

  const driverId = searchParams.get("driverId");
  if (driverId) where.driverId = driverId;

  const customerId = searchParams.get("customerId");
  if (customerId) where.customerId = customerId;

  const deliveries = await prisma.delivery.findMany({
    where,
    include: { customer: true, driver: true },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(deliveries);
}

export async function POST(request: Request) {
  const { data, error } = await parseBody(request, deliveryCreateSchema);
  if (error) return error;

  const customer = await prisma.customer.findUnique({
    where: { id: data.customerId },
  });
  if (!customer) return badRequest("Customer does not exist");

  if (data.driverId) {
    const driver = await prisma.driver.findUnique({
      where: { id: data.driverId },
    });
    if (!driver) return badRequest("Driver does not exist");
    if (driver.status === "OFF_DUTY")
      return badRequest("Driver is off duty and cannot be assigned");
  }

  const status = data.driverId ? "ASSIGNED" : "PENDING";

  const delivery = await prisma.$transaction(async (tx) => {
    const created = await tx.delivery.create({
      data: {
        trackingNumber: generateTrackingNumber(),
        customerId: data.customerId,
        driverId: data.driverId,
        status,
        pickupAddress: data.pickupAddress,
        dropoffAddress: data.dropoffAddress,
        packageDetails: data.packageDetails,
        weightKg: data.weightKg,
        notes: data.notes,
        scheduledFor: data.scheduledFor,
        events: { create: { status, note: "Delivery created" } },
      },
      include: { customer: true, driver: true },
    });

    if (data.driverId) {
      await tx.driver.update({
        where: { id: data.driverId },
        data: { status: "ON_DELIVERY" },
      });
    }

    return created;
  });

  return Response.json(delivery, { status: 201 });
}
