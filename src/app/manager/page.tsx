import RoomStrip from "@/components/RoomStrip";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Shell, { Stat } from "@/components/Shell";
import { RevenueChart, RoomPie } from "@/components/Charts";
import { idr } from "@/lib/utils";
export const dynamic = "force-dynamic";
const key = (d: Date) => `${d.getDate()}/${d.getMonth() + 1}`;
export default async function Manager({ searchParams }: { searchParams: { days?: string } }) {
  const days = [7, 14, 30].includes(Number(searchParams.days)) ? Number(searchParams.days) : 14;
  const since = new Date(); since.setHours(0, 0, 0, 0); since.setDate(since.getDate() - days + 1);
  const [pays, rev, byStatus, latest] = await Promise.all([
    prisma.payment.findMany({ where: { status: "PAID", paidAt: { gte: since } }, select: { amount: true, paidAt: true } }),
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: "PAID" } }),
    prisma.room.groupBy({ by: ["status"], _count: true }),
    prisma.booking.findMany({ take: 6, orderBy: { id: "desc" }, include: { customer: true } }),
  ]);
  const perDay = new Map<string, number>();
  for (let i = 0; i < days; i++) { const d = new Date(since); d.setDate(since.getDate() + i); perDay.set(key(d), 0); }
  let periodTotal = 0;
  for (const p of pays) { const k = key(p.paidAt!); perDay.set(k, (perDay.get(k) ?? 0) + Number(p.amount)); periodTotal += Number(p.amount); }
  const total = byStatus.reduce((s, r) => s + r._count, 0);
  const occupied = byStatus.find((r) => r.status === "OCCUPIED")?._count ?? 0;
  return (
    <Shell title="Dashboard Manager" links={{ Statistik: "/manager", Pendapatan: "/manager", Okupansi: "/manager" }} menu={["Statistik", "Pendapatan", "Okupansi", "Booking", "Harga Kamar", "Promo", "Pelanggan", "Performa Petugas", "Refund", "Komplain", "Ulasan", "Laporan"]}>
      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Total Pendapatan" value={idr(rev._sum.amount ?? 0)} />
        <Stat label={`Pendapatan ${days} hari`} value={idr(periodTotal)} />
        <Stat label="Okupansi" value={total ? Math.round((occupied / total) * 100) + "%" : "0%"} />
        <Stat label="Kamar Terisi" value={`${occupied} / ${total}`} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-lg bg-white p-5 shadow lg:col-span-2">
          <div className="mb-2 flex items-center justify-between"><h2 className="font-semibold text-navy">Grafik Pendapatan</h2>
            <div className="flex gap-1">{[7, 14, 30].map((d) => <Link key={d} href={`/manager?days=${d}`} scroll={false} className={`rounded px-3 py-1 text-xs ${d === days ? "bg-navy text-white" : "bg-slate-100"}`}>{d} hari</Link>)}</div></div>
          <RevenueChart data={[...perDay].map(([day, total]) => ({ day, total }))} />
        </div>
        <div className="rounded-lg bg-white p-5 shadow"><h2 className="mb-2 font-semibold text-navy">Status Kamar</h2><RoomPie data={byStatus.map((r) => ({ name: r.status, value: r._count }))} /></div>
      </div>
      <div className="rounded-lg bg-white p-5 shadow"><h2 className="mb-2 font-semibold text-navy">Booking Terbaru</h2>
        {latest.length === 0 && <p className="text-sm text-slate-400">Belum ada booking.</p>}
        {latest.map((b) => <p key={b.id} className="border-b py-1 text-sm">{b.code} — {b.customer.fullName} — {b.status} — {idr(b.total)}</p>)}</div>
      <RoomStrip />
    </Shell>
  );
}
