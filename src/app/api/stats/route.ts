import { prisma } from "@/lib/prisma";
import { getDashboardStats } from "@/lib/stats";

export async function GET() {
  return Response.json(await getDashboardStats(prisma));
}
