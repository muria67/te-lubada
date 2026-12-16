import { prisma } from "./prisma";
export function availableRooms(checkIn: Date, checkOut: Date, guests: number, typeId?: number, maxPrice?: number) {
  return prisma.room.findMany({
    where: {
      capacity: { gte: guests }, status: { not: "MAINTENANCE" },
      ...(typeId ? { typeId } : {}), ...(maxPrice ? { pricePerNight: { lte: maxPrice } } : {}),
      details: { none: { active: true, checkIn: { lt: checkOut }, checkOut: { gt: checkIn }, booking: { status: { in: ["PENDING", "CONFIRMED", "CHECKED_IN"] } } } },
    },
    include: { type: true, facilities: true }, orderBy: { pricePerNight: "asc" },
  });
}
