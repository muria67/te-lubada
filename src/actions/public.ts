"use server";
import { saveUpload } from "@/lib/upload";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
export async function cancelByCode(fd: FormData) {
  const code = String(fd.get("code"));
  const b = await prisma.booking.findUnique({ where: { code }, include: { payments: true } });
  if (!b || !["PENDING", "CONFIRMED"].includes(b.status) || b.payments.some((p) => p.status === "PAID")) return;
  await prisma.$transaction([
    prisma.booking.update({ where: { id: b.id }, data: { status: "CANCELLED" } }),
    prisma.bookingDetail.updateMany({ where: { bookingId: b.id }, data: { active: false } }),
    prisma.notification.create({ data: { forRole: "MANAGER", title: "Booking dibatalkan pelanggan", body: code } }),
  ]);
  revalidatePath(`/booking/${code}`);
}

type R = Promise<{ error?: string }>;
async function openBooking(code: string) {
  const b = await prisma.booking.findUnique({ where: { code }, include: { payments: true } });
  if (!b || !["PENDING", "CONFIRMED"].includes(b.status) || b.payments.some((p) => p.status === "PAID")) return null;
  return b;
}
export async function choosePayment(fd: FormData): R {
  const code = String(fd.get("code")), method = String(fd.get("method"));
  if (!["CASH", "BANK_TRANSFER", "QRIS"].includes(method)) return { error: "Metode tidak valid" };
  const b = await openBooking(code);
  if (!b) return { error: "Booking ini tidak bisa dibayar" };
  const m = method as "CASH" | "BANK_TRANSFER" | "QRIS";
  const ex = b.payments.find((p) => p.status === "UNPAID");
  if (ex) await prisma.payment.update({ where: { id: ex.id }, data: { method: m } });
  else await prisma.payment.create({ data: { bookingId: b.id, method: m, amount: b.total, simulated: false } });
  revalidatePath(`/booking/${code}`);
  return {};
}
export async function uploadProof(fd: FormData): R {
  const code = String(fd.get("code")), file = fd.get("file") as File | null;
  if (!file || file.size === 0 || file.size > 3_000_000 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) return { error: "Gunakan gambar JPG/PNG/WebP maks 3 MB" };
  const b = await openBooking(code);
  if (!b) return { error: "Booking ini tidak bisa dibayar" };
  const proofUrl = await saveUpload(file, `proof-${code}-${Date.now()}.${file.type.split("/")[1]}`);
  const ex = b.payments.find((p) => p.status === "UNPAID");
  if (ex) await prisma.payment.update({ where: { id: ex.id }, data: { method: "BANK_TRANSFER", proofUrl } });
  else await prisma.payment.create({ data: { bookingId: b.id, method: "BANK_TRANSFER", amount: b.total, proofUrl } });
  await prisma.notification.create({ data: { forRole: "PETUGAS", title: "Bukti transfer masuk", body: code } });
  revalidatePath(`/booking/${code}`);
  return {};
}
export async function reportQris(fd: FormData): R {
  const code = String(fd.get("code"));
  const b = await openBooking(code);
  if (!b) return { error: "Booking ini tidak bisa dibayar" };
  const ex = b.payments.find((p) => p.status === "UNPAID");
  if (ex) await prisma.payment.update({ where: { id: ex.id }, data: { method: "QRIS" } });
  else await prisma.payment.create({ data: { bookingId: b.id, method: "QRIS", amount: b.total } });
  await prisma.notification.create({ data: { forRole: "PETUGAS", title: "Pelanggan melaporkan pembayaran QRIS", body: code } });
  revalidatePath(`/booking/${code}`);
  return {};
}
