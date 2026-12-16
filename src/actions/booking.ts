"use server";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function bookingAction(fd: FormData) {
  const s = await auth();
  const u = s?.user as { id?: string; role?: string } | undefined;
  if (!u || !["PETUGAS", "ADMIN", "MANAGER"].includes(u.role ?? "")) throw new Error("Forbidden");
  const id = Number(fd.get("id"));
  const op = String(fd.get("op"));
  const b = await prisma.booking.findUnique({ where: { id }, include: { details: true } });
  if (!b) throw new Error("Booking tidak ditemukan");
  const roomIds = b.details.map((d) => d.roomId);

  await prisma.$transaction(async (tx) => {
    if (op === "confirm" && b.status === "PENDING") await tx.booking.update({ where: { id }, data: { status: "CONFIRMED" } });
    if (op === "checkin" && ["PENDING", "CONFIRMED"].includes(b.status)) {
      await tx.booking.update({ where: { id }, data: { status: "CHECKED_IN" } });
      await tx.room.updateMany({ where: { id: { in: roomIds } }, data: { status: "OCCUPIED" } });
    }
    if (op === "checkout" && b.status === "CHECKED_IN") {
      await tx.booking.update({ where: { id }, data: { status: "COMPLETED" } });
      await tx.room.updateMany({ where: { id: { in: roomIds } }, data: { status: "CLEANING" } });
      for (const roomId of roomIds) await tx.housekeeping.create({ data: { roomId, scheduledAt: new Date() } });
      await tx.notification.create({ data: { forRole: "PETUGAS", title: "Kamar perlu dibersihkan", body: `Booking ${b.code} check-out` } });
    }
    if (op === "cancel" && ["PENDING", "CONFIRMED"].includes(b.status)) {
      await tx.booking.update({ where: { id }, data: { status: "CANCELLED" } });
      await tx.bookingDetail.updateMany({ where: { bookingId: id }, data: { active: false } });
      await tx.notification.create({ data: { forRole: "MANAGER", title: "Booking dibatalkan", body: b.code } });
    }
    if (op === "pay" && b.status !== "CANCELLED") {
      const method = String(fd.get("method")) as "CASH" | "BANK_TRANSFER" | "QRIS";
      const existing = await tx.payment.findFirst({ where: { bookingId: id, status: "UNPAID" } });
      const proofUrl = String(fd.get("proofUrl") || "") || existing?.proofUrl || null;
      const pay = existing
        ? await tx.payment.update({ where: { id: existing.id }, data: { method, status: "PAID", paidAt: new Date(), proofUrl, simulated: false } })
        : await tx.payment.create({ data: { bookingId: id, method, amount: b.total, status: "PAID", paidAt: new Date(), simulated: false, proofUrl } });
      await tx.transaction.create({ data: { paymentId: pay.id, type: "PAYMENT", amount: b.total } });
      if (b.status === "PENDING") await tx.booking.update({ where: { id }, data: { status: "CONFIRMED" } });
      await tx.notification.create({ data: { forRole: "MANAGER", title: "Pembayaran berhasil", body: `${b.code} via ${method}` } });
    }
    await tx.activityLog.create({ data: { userId: Number(u.id), action: `BOOKING_${op.toUpperCase()}`, entity: "Booking", entityId: id } });
  });
  revalidatePath("/petugas/bookings");
  return {};
}
