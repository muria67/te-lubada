import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

const TAX_RATE = 0.11;
const BLOCKING = ["PENDING", "CONFIRMED", "CHECKED_IN"] as const;

export async function createBooking(input: {
  customerId: number; roomIds: number[]; checkIn: Date; checkOut: Date;
  guests: number; createdById?: number; promoCode?: string;
}) {
  const nights = Math.round((+input.checkOut - +input.checkIn) / 86_400_000);
  if (nights < 1) throw new Error("Tanggal tidak valid");

  return prisma.$transaction(async (tx) => {
    // Kunci baris kamar (urut id agar tidak deadlock) -> booking bersamaan dengan kamar sama antre di sini
    const ids = [...input.roomIds].sort((a, b) => a - b);
    const rooms = await tx.$queryRaw<{ id: number; pricePerNight: Prisma.Decimal; status: string }[]>(
      Prisma.sql`SELECT id, pricePerNight, status FROM Room WHERE id IN (${Prisma.join(ids)}) ORDER BY id FOR UPDATE`
    );
    if (rooms.length !== ids.length) throw new Error("Kamar tidak ditemukan");
    if (rooms.some((r) => r.status === "MAINTENANCE")) throw new Error("Kamar sedang maintenance");

    const clash = await tx.bookingDetail.findFirst({
      where: {
        roomId: { in: ids }, active: true,
        checkIn: { lt: input.checkOut }, checkOut: { gt: input.checkIn },
        booking: { status: { in: [...BLOCKING] } },
      },
    });
    if (clash) throw new Error("Kamar sudah dipesan pada tanggal tersebut");

    const subtotal = rooms.reduce((s, r) => s.add(new Prisma.Decimal(r.pricePerNight).mul(nights)), new Prisma.Decimal(0));
    let discount = new Prisma.Decimal(0);
    let promotionId: number | undefined;
    if (input.promoCode) {
      const now = new Date();
      const p = await tx.promotion.findFirst({ where: { code: input.promoCode, active: true, startsAt: { lte: now }, endsAt: { gte: now } } });
      if (p) { promotionId = p.id; discount = p.percent ? subtotal.mul(p.percent).div(100) : p.amount ?? discount; }
    }
    const ts = await tx.hotelSetting.findUnique({ where: { key: "tax_rate" } });
    const tax = subtotal.sub(discount).mul(ts && !isNaN(Number(ts.value)) ? Number(ts.value) / 100 : TAX_RATE);
    const total = subtotal.sub(discount).add(tax);
    const code = "TLH-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();

    const booking = await tx.booking.create({
      data: {
        code, customerId: input.customerId, createdById: input.createdById, promotionId,
        checkIn: input.checkIn, checkOut: input.checkOut, guests: input.guests,
        subtotal, discount, tax, total,
        details: { create: rooms.map((r) => ({ roomId: r.id, checkIn: input.checkIn, checkOut: input.checkOut, price: r.pricePerNight })) },
      },
    });
    await tx.notification.create({ data: { forRole: "PETUGAS", title: "Booking baru", body: code } });
    return booking;
  });
}
