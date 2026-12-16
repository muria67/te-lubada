import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import { MANAGER_MENU } from "@/lib/menus";
export const dynamic = "force-dynamic";
export default async function Performance() {
  const staff = await prisma.user.findMany({ where: { role: { name: "PETUGAS" } }, include: { _count: { select: { bookings: true, housekeeping: true, complaints: true, logs: true } } } });
  const max = Math.max(1, ...staff.map((s) => s._count.bookings));
  return (
    <Shell title="Performa Petugas" menu={MANAGER_MENU}>
      {staff.map((s) => (
        <div key={s.id} className="card-hover rounded-lg bg-white p-4 shadow">
          <p className="font-semibold text-navy">{s.name} <span className="text-xs font-normal text-slate-400">{s.email}</span></p>
          <div className="my-2 h-2 rounded bg-slate-100"><div className="h-2 rounded bg-gold transition-all duration-700" style={{ width: `${(s._count.bookings / max) * 100}%` }} /></div>
          <p className="text-sm">{s._count.bookings} booking dibuat · {s._count.housekeeping} tugas housekeeping · {s._count.complaints} komplain dicatat · {s._count.logs} aktivitas</p>
        </div>
      ))}
    </Shell>
  );
}
