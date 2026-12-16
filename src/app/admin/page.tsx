import RoomStrip from "@/components/RoomStrip";
import { prisma } from "@/lib/prisma";
import Shell, { Stat } from "@/components/Shell";
export const dynamic = "force-dynamic";
export default async function Admin() {
  const [users, rooms, bookings, logs] = await Promise.all([prisma.user.count(), prisma.room.count(), prisma.booking.count(), prisma.activityLog.findMany({ take: 8, orderBy: { id: "desc" }, include: { user: true } })]);
  return (
    <Shell links={{ Pengguna: "/admin/users", Kamar: "/admin/rooms" }} title="Dashboard Admin" menu={["Pengguna", "Kamar", "Tipe Kamar", "Fasilitas", "Pelanggan", "Booking", "Pembayaran", "Pengaturan", "Activity Log", "Backup"]}>
      <div className="grid gap-4 md:grid-cols-3"><Stat label="Pengguna" value={users} /><Stat label="Kamar" value={rooms} /><Stat label="Booking" value={bookings} /></div>
      <div className="rounded-lg bg-white p-5 shadow"><h2 className="mb-2 font-semibold text-navy">Activity Log</h2>
        {logs.map((l) => <p key={l.id} className="border-b py-1 text-sm">{l.user?.name ?? "-"} — {l.action} <span className="text-slate-400">{l.createdAt.toLocaleString("id-ID")}</span></p>)}</div>
      <RoomStrip />
    </Shell>
  );
}
