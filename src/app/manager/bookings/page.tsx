import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import { MANAGER_MENU } from "@/lib/menus";
import { idr } from "@/lib/utils";
export const dynamic = "force-dynamic";
export default async function Bookings() {
  const list = await prisma.booking.findMany({ include: { customer: true, details: { include: { room: true } } }, orderBy: { id: "desc" }, take: 100 });
  return (
    <Shell title="Semua Booking" menu={MANAGER_MENU}>
      {list.map((b) => <div key={b.id} className="card-hover flex flex-wrap justify-between gap-2 rounded-lg bg-white p-3 text-sm shadow"><span><b className="text-navy">{b.code}</b> — {b.customer.fullName} — Kamar {b.details.map((d) => d.room.number).join(", ")}</span><span>{b.checkIn.toLocaleDateString("id-ID")} → {b.checkOut.toLocaleDateString("id-ID")} · {b.status} · {idr(b.total)}</span></div>)}
    </Shell>
  );
}
