import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
export async function GET() {
  if (((await auth())?.user as { role?: string } | undefined)?.role !== "ADMIN") return new Response("Forbidden", { status: 403 });
  const data = {
    exportedAt: new Date().toISOString(),
    users: (await prisma.user.findMany()).map((u) => ({ id: u.id, name: u.name, email: u.email, roleId: u.roleId, active: u.active })),
    customers: await prisma.customer.findMany(), roomTypes: await prisma.roomType.findMany(), roomFacilities: await prisma.roomFacility.findMany(),
    rooms: await prisma.room.findMany(), bookings: await prisma.booking.findMany(), bookingDetails: await prisma.bookingDetail.findMany(),
    payments: await prisma.payment.findMany(), transactions: await prisma.transaction.findMany(), reviews: await prisma.review.findMany(),
    promotions: await prisma.promotion.findMany(), complaints: await prisma.complaint.findMany(), notifications: await prisma.notification.findMany(),
    housekeeping: await prisma.housekeeping.findMany(), expenses: await prisma.expense.findMany(), settings: await prisma.hotelSetting.findMany(),
    activityLogs: await prisma.activityLog.findMany(),
  };
  return new Response(JSON.stringify(data, null, 2), { headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="te-lubada-backup-${new Date().toISOString().slice(0, 10)}.json"` } });
}
