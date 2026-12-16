import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Shell, { Stat } from "@/components/Shell";
import ActionForm from "@/components/ActionForm";
import Submit from "@/components/Submit";
import { createExpense } from "@/actions/finance";
import { MANAGER_MENU } from "@/lib/menus";
import { idr } from "@/lib/utils";
export const dynamic = "force-dynamic";
export default async function Finance({ searchParams }: { searchParams: { days?: string } }) {
  const days = [30, 90, 365].includes(Number(searchParams.days)) ? Number(searchParams.days) : 30;
  const since = new Date(Date.now() - days * 864e5);
  const [rev, exp, ref, expenses] = await Promise.all([
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: "PAID", paidAt: { gte: since } } }),
    prisma.expense.aggregate({ _sum: { amount: true }, where: { spentAt: { gte: since } } }),
    prisma.transaction.aggregate({ _sum: { amount: true }, where: { type: "REFUND", createdAt: { gte: since } } }),
    prisma.expense.findMany({ where: { spentAt: { gte: since } }, orderBy: { spentAt: "desc" }, take: 30 }),
  ]);
  const r = Number(rev._sum.amount ?? 0), e = Number(exp._sum.amount ?? 0);
  return (
    <Shell title="Laporan Keuangan" menu={MANAGER_MENU}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1">{[30, 90, 365].map((d) => <Link key={d} href={`/manager/finance?days=${d}`} className={`rounded px-3 py-1 text-sm ${d === days ? "bg-navy text-white" : "bg-white shadow"}`}>{d} hari</Link>)}</div>
        <div className="flex gap-2 text-sm">{[["payments", "Pembayaran"], ["bookings", "Booking"], ["expenses", "Pengeluaran"]].map(([t, l]) => <a key={t} href={`/manager/export?type=${t}`} className="rounded-lg border border-gold px-3 py-1 text-gold-600 hover:bg-gold hover:text-navy">Export {l} (Excel)</a>)}</div>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Pendapatan" value={idr(r)} /><Stat label="Pengeluaran" value={idr(e)} />
        <Stat label="Refund" value={idr(ref._sum.amount ?? 0)} /><Stat label="Laba Bersih" value={<span className={r - e >= 0 ? "text-green-600" : "text-red-600"}>{idr(r - e)}</span>} />
      </div>
      <ActionForm reset action={createExpense} ok="Pengeluaran dicatat" className="grid gap-2 rounded-lg bg-white p-4 shadow md:grid-cols-5">
        <input name="title" required placeholder="Keperluan" className="rounded border p-2" />
        <input name="category" required placeholder="Kategori (listrik, gaji…)" className="rounded border p-2" />
        <input name="amount" type="number" required placeholder="Jumlah" className="rounded border p-2" />
        <input name="spentAt" type="date" required className="rounded border p-2" />
        <Submit className="rounded-lg bg-gold font-semibold text-navy">Catat Pengeluaran</Submit>
      </ActionForm>
      <div className="rounded-lg bg-white p-4 shadow"><h2 className="mb-2 font-semibold text-navy">Pengeluaran</h2>
        {expenses.length === 0 && <p className="text-sm text-slate-400">Belum ada.</p>}
        {expenses.map((x) => <p key={x.id} className="border-b py-1 text-sm">{x.spentAt.toLocaleDateString("id-ID")} — {x.title} ({x.category}) — {idr(x.amount)}</p>)}</div>
    </Shell>
  );
}
