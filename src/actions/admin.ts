"use server";
import { saveUpload } from "@/lib/upload";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { photoList } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function admin() {
  const u = (await auth())?.user as { id?: string; role?: string } | undefined;
  if (u?.role !== "ADMIN") throw new Error("Forbidden");
  return Number(u.id);
}
async function run(path: string, uid: number, action: string, fn: () => Promise<unknown>): Promise<{ error?: string }> {
  try { await fn(); await prisma.activityLog.create({ data: { userId: uid, action } }); }
  catch { return { error: "Gagal: data duplikat atau tidak valid" }; }
  revalidatePath(path);
  return {};
}
const roomSchema = z.object({ number: z.string().min(1), typeId: z.coerce.number(), price: z.coerce.number().positive(), capacity: z.coerce.number().min(1) });

export async function createRoom(fd: FormData) {
  const uid = await admin();
  return run("/admin/rooms", uid, "ROOM_CREATE", async () => {
    const d = roomSchema.parse(Object.fromEntries(fd));
    await prisma.room.create({ data: { number: d.number, typeId: d.typeId, pricePerNight: d.price, capacity: d.capacity } });
  });
}
export async function updateRoom(fd: FormData) {
  const uid = await admin();
  return run("/admin/rooms", uid, "ROOM_UPDATE", async () => {
    const d = z.object({ id: z.coerce.number(), price: z.coerce.number().positive(), status: z.enum(["AVAILABLE", "OCCUPIED", "RESERVED", "CLEANING", "MAINTENANCE"]) }).parse(Object.fromEntries(fd));
    await prisma.room.update({ where: { id: d.id }, data: { pricePerNight: d.price, status: d.status } });
  });
}
export async function deleteRoom(fd: FormData) {
  const uid = await admin();
  return run("/admin/rooms", uid, "ROOM_DELETE", async () => {
    const id = Number(fd.get("id"));
    if ((await prisma.bookingDetail.count({ where: { roomId: id } })) > 0) throw new Error("Kamar punya riwayat booking");
    await prisma.housekeeping.deleteMany({ where: { roomId: id } });
    await prisma.room.delete({ where: { id } });
  });
}
export async function createUser(fd: FormData) {
  const uid = await admin();
  return run("/admin/users", uid, "USER_CREATE", async () => {
    const d = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(8), roleId: z.coerce.number() }).parse(Object.fromEntries(fd));
    await prisma.user.create({ data: { name: d.name, email: d.email, roleId: d.roleId, passwordHash: await bcrypt.hash(d.password, 10) } });
  });
}
export async function toggleUser(fd: FormData) {
  const uid = await admin();
  return run("/admin/users", uid, "USER_TOGGLE", async () => {
    const id = Number(fd.get("id"));
    if (id === uid) throw new Error("Tidak bisa menonaktifkan diri sendiri");
    const u = await prisma.user.findUniqueOrThrow({ where: { id } });
    await prisma.user.update({ where: { id }, data: { active: !u.active } });
  });
}
const typeSchema = z.object({ name: z.string().min(2), basePrice: z.coerce.number().positive(), capacity: z.coerce.number().min(1), description: z.string().optional() });
export async function createType(fd: FormData) {
  const uid = await admin();
  return run("/admin/types", uid, "TYPE_CREATE", async () => { await prisma.roomType.create({ data: typeSchema.parse(Object.fromEntries(fd)) }); });
}
export async function updateType(fd: FormData) {
  const uid = await admin();
  return run("/admin/types", uid, "TYPE_UPDATE", async () => {
    const d = typeSchema.omit({ name: true }).extend({ id: z.coerce.number() }).parse(Object.fromEntries(fd));
    const { id, ...data } = d;
    await prisma.roomType.update({ where: { id }, data });
  });
}
export async function createFacility(fd: FormData) {
  const uid = await admin();
  return run("/admin/facilities", uid, "FACILITY_CREATE", async () => { await prisma.roomFacility.create({ data: { name: z.string().min(2).parse(fd.get("name")) } }); });
}
export async function deleteFacility(fd: FormData) {
  const uid = await admin();
  return run("/admin/facilities", uid, "FACILITY_DELETE", async () => { await prisma.roomFacility.delete({ where: { id: Number(fd.get("id")) } }); });
}
export async function setRoomExtras(fd: FormData) {
  const uid = await admin();
  return run("/admin/facilities", uid, "ROOM_EXTRAS", async () => {
    const photos = String(fd.get("photos") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    await prisma.room.update({ where: { id: Number(fd.get("id")) }, data: { photos, facilities: { set: fd.getAll("facilityIds").map((v) => ({ id: Number(v) })) } } });
  });
}
export async function saveSettings(fd: FormData) {
  const uid = await admin();
  return run("/admin/settings", uid, "SETTINGS_SAVE", async () => {
    for (const key of ["hotel_name", "phone", "address", "tax_rate"]) {
      const value = String(fd.get(key) ?? "");
      await prisma.hotelSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
    }
  });
}
export async function uploadRoomPhoto(fd: FormData) {
  const uid = await admin();
  return run("/admin/facilities", uid, "ROOM_PHOTO_UPLOAD", async () => {
    const file = fd.get("file") as File | null, id = Number(fd.get("id"));
    if (!file || file.size === 0 || file.size > 3_000_000 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("File tidak valid");
    const url = await saveUpload(file, `room-${id}-${Date.now()}.${file.type.split("/")[1]}`);
    const room = await prisma.room.findUniqueOrThrow({ where: { id } });
    await prisma.room.update({ where: { id }, data: { photos: [url, ...photoList(room.photos)] } });
  });
}
export async function savePaymentMethods(fd: FormData) {
  const uid = await admin();
  return run("/admin/payments", uid, "PAYMENT_METHODS_SAVE", async () => {
    const pairs: [string, string][] = [
      ["pay_cash", fd.get("pay_cash") ? "1" : "0"], ["pay_transfer", fd.get("pay_transfer") ? "1" : "0"], ["pay_qris", fd.get("pay_qris") ? "1" : "0"],
      ["bank_name", String(fd.get("bank_name") ?? "")], ["bank_account", String(fd.get("bank_account") ?? "")], ["bank_holder", String(fd.get("bank_holder") ?? "")],
    ];
    for (const [key, value] of pairs) await prisma.hotelSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
  });
}
export async function uploadQris(fd: FormData) {
  const uid = await admin();
  return run("/admin/payments", uid, "QRIS_UPLOAD", async () => {
    const file = fd.get("file") as File | null;
    if (!file || file.size === 0 || file.size > 3_000_000 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("File tidak valid");
    const url = await saveUpload(file, `qris-${Date.now()}.${file.type.split("/")[1]}`);
    await prisma.hotelSetting.upsert({ where: { key: "qris_image" }, update: { value: url }, create: { key: "qris_image", value: url } });
  });
}
