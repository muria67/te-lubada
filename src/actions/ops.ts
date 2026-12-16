"use server";
import type { RoleName } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
async function me(roles: string[]) {
  const u = (await auth())?.user as { id?: string; role?: string } | undefined;
  if (!u || !roles.includes(u.role ?? "")) throw new Error("Forbidden");
  return Number(u.id);
}
export async function housekeepingAction(fd: FormData): Promise<{ error?: string }> {
  const uid = await me(["PETUGAS", "ADMIN"]);
  const id = Number(fd.get("id")), op = String(fd.get("op"));
  const h = await prisma.housekeeping.findUnique({ where: { id } });
  if (!h) return { error: "Tugas tidak ditemukan" };
  if (op === "start") await prisma.housekeeping.update({ where: { id }, data: { status: "IN_PROGRESS", assignedToId: uid } });
  else if (op === "done") await prisma.$transaction([
    prisma.housekeeping.update({ where: { id }, data: { status: "DONE" } }),
    ...(h.damageReport ? [] : [prisma.room.update({ where: { id: h.roomId }, data: { status: "AVAILABLE" } })]),
  ]);
  else if (op === "damage") {
    const text = String(fd.get("text") ?? "").trim();
    if (!text) return { error: "Isi laporan kerusakan dulu" };
    await prisma.$transaction([
      prisma.housekeeping.update({ where: { id }, data: { damageReport: text } }),
      prisma.room.update({ where: { id: h.roomId }, data: { status: "MAINTENANCE" } }),
      prisma.notification.create({ data: { forRole: "MANAGER", title: "Laporan kerusakan kamar", body: text } }),
    ]);
  }
  await prisma.activityLog.create({ data: { userId: uid, action: `HK_${op.toUpperCase()}`, entity: "Housekeeping", entityId: id } });
  revalidatePath("/petugas/housekeeping");
  return {};
}
export async function createComplaint(fd: FormData): Promise<{ error?: string }> {
  const uid = await me(["PETUGAS", "ADMIN"]);
  const p = z.object({ customerId: z.coerce.number(), description: z.string().min(5, "Deskripsi minimal 5 karakter") }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  await prisma.complaint.create({ data: { customerId: p.data.customerId, description: p.data.description, recordedById: uid } });
  await prisma.notification.create({ data: { forRole: "MANAGER", title: "Komplain pelanggan baru", body: p.data.description } });
  revalidatePath("/petugas/complaints");
  return {};
}
export async function respondComplaint(fd: FormData): Promise<{ error?: string }> {
  const uid = await me(["MANAGER"]);
  const p = z.object({ id: z.coerce.number(), response: z.string().min(2, "Tulis tanggapan"), status: z.enum(["PROCESSED", "RESOLVED"]) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  await prisma.complaint.update({ where: { id: p.data.id }, data: { response: p.data.response, status: p.data.status } });
  await prisma.activityLog.create({ data: { userId: uid, action: "COMPLAINT_RESPOND", entity: "Complaint", entityId: p.data.id } });
  revalidatePath("/manager/complaints");
  return {};
}
export async function markAllRead(): Promise<{ error?: string }> {
  const u = (await auth())?.user as { role?: string } | undefined;
  if (!u?.role) throw new Error("Forbidden");
  await prisma.notification.updateMany({ where: { read: false, OR: [{ forRole: u.role as RoleName }, { forRole: null }] }, data: { read: true } });
  revalidatePath("/notifications");
  return {};
}
export async function updateRoomStatus(fd: FormData): Promise<{ error?: string }> {
  const uid = await me(["PETUGAS", "ADMIN"]);
  const p = z.object({ id: z.coerce.number(), status: z.enum(["AVAILABLE", "OCCUPIED", "RESERVED", "CLEANING", "MAINTENANCE"]) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Status tidak valid" };
  await prisma.room.update({ where: { id: p.data.id }, data: { status: p.data.status } });
  await prisma.activityLog.create({ data: { userId: uid, action: "ROOM_STATUS", entity: "Room", entityId: p.data.id } });
  revalidatePath("/petugas/rooms");
  return {};
}
export async function createCustomer(fd: FormData): Promise<{ error?: string }> {
  await me(["PETUGAS", "ADMIN"]);
  const p = z.object({ fullName: z.string().min(2), phone: z.string().min(8), email: z.string().email().optional().or(z.literal("")), address: z.string().optional() }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Data pelanggan tidak valid" };
  try { await prisma.customer.create({ data: { ...p.data, email: p.data.email || null, address: p.data.address || null } }); }
  catch { return { error: "Email sudah terdaftar" }; }
  revalidatePath("/petugas/customers");
  return {};
}
