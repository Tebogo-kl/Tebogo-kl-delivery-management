import { prisma } from "@/lib/prisma";
import { badRequest, parseBody } from "@/lib/http";
import { customerCreateSchema } from "@/lib/validation";

export async function GET() {
  const customers = await prisma.customer.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { deliveries: true } } },
  });
  return Response.json(customers);
}

export async function POST(request: Request) {
  const { data, error } = await parseBody(request, customerCreateSchema);
  if (error) return error;

  const existing = await prisma.customer.findUnique({
    where: { email: data.email },
  });
  if (existing) return badRequest("A customer with this email already exists");

  const customer = await prisma.customer.create({ data });
  return Response.json(customer, { status: 201 });
}
