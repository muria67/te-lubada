import type { RoleName } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export async function GET() {
  const role = ((await auth())?.user as { role?: string } | undefined)?.role;
  if (!role) return Response.json({ unread: 0, items: [] }, { status: 401 });
  const OR = [{ forRole: role as RoleName }, { forRole: null }];
  const [unread, items] = await Promise.all([
    prisma.notification.count({ where: { OR, read: false } }),
    prisma.notification.findMany({ where: { OR }, orderBy: { id: "desc" }, take: 6, select: { id: true, title: true, body: true } }),
  ]);
  return Response.json({ unread, items });
}
