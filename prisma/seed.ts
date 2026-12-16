import { Prisma, PrismaClient, RoleName } from "@prisma/client";
import bcrypt from "bcryptjs";
const db = new PrismaClient();
async function main() {
  const roles: Record<string, number> = {};
  for (const name of ["ADMIN", "MANAGER", "PETUGAS"] as RoleName[]) roles[name] = (await db.role.upsert({ where: { name }, update: {}, create: { name } })).id;
  const users = [["Admin TLH", "admin@telubada.com", "ADMIN"], ["Manager TLH", "manager@telubada.com", "MANAGER"], ["Petugas TLH", "petugas@telubada.com", "PETUGAS"]];
  for (const [name, email, r] of users) {
    const passwordHash = await bcrypt.hash("Password123!", 10);
    await db.user.upsert({ where: { email }, update: {}, create: { name, email, passwordHash, roleId: roles[r] } });
  }
  const types: [string, number, number, string][] = [
    ["Standard Room", 450000, 2, "Nyaman dan efisien untuk perjalanan singkat."], ["Superior Room", 600000, 2, "Lebih luas dengan pemandangan kota."],
    ["Deluxe Room", 800000, 3, "Kamar premium dengan area duduk."], ["Family Room", 1100000, 4, "Ideal untuk keluarga."],
    ["Executive Suite", 1800000, 3, "Suite dengan ruang tamu terpisah."], ["Presidential Suite", 4500000, 4, "Pengalaman termewah kami."],
  ];
  let floor = 1;
  for (const [name, basePrice, capacity, description] of types) {
    const t = await db.roomType.upsert({ where: { name }, update: {}, create: { name, basePrice, capacity, description } });
    for (let i = 1; i <= 3; i++) {
      const number = `${floor}0${i}`;
      await db.room.upsert({ where: { number }, update: {}, create: { number, typeId: t.id, pricePerNight: basePrice, capacity } });
    }
    const img = `/images/room-${name.split(" ")[0].toLowerCase()}.svg`;
    await db.room.updateMany({ where: { typeId: t.id, photos: { equals: Prisma.DbNull } }, data: { photos: [img] } });
    await db.roomType.updateMany({ where: { id: t.id, photos: { equals: Prisma.DbNull } }, data: { photos: [img] } });
    floor++;
  }
  for (const name of ["WiFi", "AC", "TV", "Breakfast", "Bathtub"]) await db.roomFacility.upsert({ where: { name }, update: {}, create: { name } });
  await db.promotion.upsert({ where: { code: "WELCOME10" }, update: {}, create: { code: "WELCOME10", title: "Diskon 10%", percent: 10, startsAt: new Date(), endsAt: new Date(Date.now() + 365 * 864e5) } });
  await db.customer.upsert({ where: { email: "tamu@example.com" }, update: {}, create: { fullName: "Tamu Demo", email: "tamu@example.com", phone: "08123456789" } });
}
main().finally(() => db.$disconnect());
