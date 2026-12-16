import RoomStrip from "@/components/RoomStrip";
import { prisma } from "@/lib/prisma";
import Shell, { Stat } from "@/components/Shell";
export const dynamic = "force-dynamic";
export default async function Petugas() {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const end = new Date(start); end.setDate(end.getDate() + 1);
  const [ci, co, avail, clean] = await Promise.all([
    prisma.booking.count({ where: { checkIn: { gte: start, lt: end }, status: { in: ["PENDING", "CONFIRMED"] } } }),
    prisma.booking.count({ where: { checkOut: { gte: start, lt: end }, status: "CHECKED_IN" } }),
    prisma.room.count({ where: { status: "AVAILABLE" } }), prisma.room.count({ where: { status: "CLEANING" } }),
  ]);
  return (
    <Shell links={{ Booking: "/petugas/bookings" }} title="Dashboard Petugas" menu={["Booking", "Booking Manual", "Pelanggan", "Check-in / out", "Status Kamar", "Pembayaran", "Invoice", "Housekeeping", "Komplain", "Kalender Kamar"]}>
      <div className="grid gap-4 md:grid-cols-4"><Stat label="Check-in hari ini" value={ci} /><Stat label="Check-out hari ini" value={co} /><Stat label="Kamar tersedia" value={avail} /><Stat label="Perlu dibersihkan" value={clean} /></div>
      <RoomStrip />
    </Shell>
  );
}
