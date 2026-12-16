"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
type R = Promise<{ error?: string }>;
async function me(roles: string[]) {
  const u = (await auth())?.user as { id?: string; role?: string } | undefined;
  if (!u || !roles.includes(u.role ?? "")) throw new Error("Forbidden");
  return Number(u.id);
}
export async function requestRefund(fd: FormData): R {
  const uid = await me(["PETUGAS", "ADMIN"]);
  const bookingId = Number(fd.get("bookingId"));
  const pay = await prisma.payment.findFirst({ where: { bookingId, status: "PAID" } });
  if (!pay) return { error: "Tidak ada pembayaran lunas" };
  await prisma.$transaction([
    prisma.payment.update({ where: { id: pay.id }, data: { status: "REFUND_REQUESTED" } }),
    prisma.notification.create({ data: { forRole: "MANAGER", title: "Permintaan refund", body: `Booking #${bookingId}` } }),
    prisma.activityLog.create({ data: { userId: uid, action: "REFUND_REQUEST", entity: "Payment", entityId: pay.id } }),
  ]);
  revalidatePath("/petugas/bookings");
  return {};
}
export async function decideRefund(fd: FormData): R {
  const uid = await me(["MANAGER"]);
  const id = Number(fd.get("id")), approve = fd.get("decision") === "approve";
  const pay = await prisma.payment.findUnique({ where: { id }, include: { booking: true } });
  if (!pay || pay.status !== "REFUND_REQUESTED") return { error: "Permintaan tidak valid" };
  await prisma.$transaction(async (tx) => {
    if (approve) {
      await tx.payment.update({ where: { id }, data: { status: "REFUNDED" } });
      await tx.transaction.create({ data: { paymentId: id, type: "REFUND", amount: pay.amount, approvedById: uid } });
      if (["PENDING", "CONFIRMED"].includes(pay.booking.status)) {
        await tx.booking.update({ where: { id: pay.bookingId }, data: { status: "CANCELLED" } });
        await tx.bookingDetail.updateMany({ where: { bookingId: pay.bookingId }, data: { active: false } });
      }
    } else await tx.payment.update({ where: { id }, data: { status: "PAID" } });
    await tx.activityLog.create({ data: { userId: uid, action: approve ? "REFUND_APPROVE" : "REFUND_REJECT", entity: "Payment", entityId: id } });
  });
  revalidatePath("/manager/refunds");
  return {};
}
export async function createExpense(fd: FormData): R {
  const uid = await me(["MANAGER"]);
  const p = z.object({ title: z.string().min(2), amount: z.coerce.number().positive(), category: z.string().min(2), spentAt: z.string().min(8) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Data pengeluaran tidak valid" };
  await prisma.expense.create({ data: { ...p.data, spentAt: new Date(p.data.spentAt) } });
  await prisma.activityLog.create({ data: { userId: uid, action: "EXPENSE_CREATE" } });
  revalidatePath("/manager/finance");
  return {};
}
export async function createPromo(fd: FormData): R {
  await me(["MANAGER"]);
  const p = z.object({ code: z.string().min(3), title: z.string().min(2), percent: z.coerce.number().min(1).max(100), endsAt: z.string().min(8) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Data promo tidak valid" };
  try { await prisma.promotion.create({ data: { code: p.data.code.toUpperCase(), title: p.data.title, percent: p.data.percent, startsAt: new Date(), endsAt: new Date(p.data.endsAt) } }); }
  catch { return { error: "Kode promo sudah dipakai" }; }
  revalidatePath("/manager/pricing");
  return {};
}
export async function togglePromo(fd: FormData): R {
  await me(["MANAGER"]);
  const id = Number(fd.get("id"));
  const pr = await prisma.promotion.findUnique({ where: { id } });
  if (pr) await prisma.promotion.update({ where: { id }, data: { active: !pr.active } });
  revalidatePath("/manager/pricing");
  return {};
}
export async function updateTypePrice(fd: FormData): R {
  const uid = await me(["MANAGER"]);
  const p = z.object({ typeId: z.coerce.number(), price: z.coerce.number().positive() }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Harga tidak valid" };
  await prisma.$transaction([
    prisma.roomType.update({ where: { id: p.data.typeId }, data: { basePrice: p.data.price } }),
    prisma.room.updateMany({ where: { typeId: p.data.typeId }, data: { pricePerNight: p.data.price } }),
    prisma.activityLog.create({ data: { userId: uid, action: "PRICE_UPDATE", entity: "RoomType", entityId: p.data.typeId } }),
  ]);
  revalidatePath("/manager/pricing");
  return {};
}
