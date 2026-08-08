import type { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { badRequest, parseBody } from "@/lib/http";
import { driverCreateSchema, driverStatusEnum } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const where: Prisma.DriverWhereInput = {};
  const status = request.nextUrl.searchParams.get("status");
  if (status) {
    const parsed = driverStatusEnum.safeParse(status);
    if (!parsed.success) return badRequest("Unknown status filter");
    where.status = parsed.data;
  }

  const drivers = await prisma.driver.findMany({
    where,
    orderBy: { name: "asc" },
    include: { _count: { select: { deliveries: true } } },
  });
  return Response.json(drivers);
}

export async function POST(request: Request) {
  const { data, error } = await parseBody(request, driverCreateSchema);
  if (error) return error;

  const existing = await prisma.driver.findUnique({
    where: { email: data.email },
  });
  if (existing) return badRequest("A driver with this email already exists");

  const driver = await prisma.driver.create({ data });
  return Response.json(driver, { status: 201 });
}
