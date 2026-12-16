import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import ActionForm from "@/components/ActionForm";
import Submit from "@/components/Submit";
import { createComplaint } from "@/actions/ops";
import { PETUGAS_MENU } from "@/lib/menus";
export const dynamic = "force-dynamic";
const badge: Record<string, string> = { PENDING: "bg-slate-200", PROCESSED: "bg-amber-100 text-amber-700", RESOLVED: "bg-green-100 text-green-700" };
export default async function Complaints() {
  const [customers, list] = await Promise.all([prisma.customer.findMany({ orderBy: { fullName: "asc" }, take: 200 }), prisma.complaint.findMany({ include: { customer: true }, orderBy: { id: "desc" }, take: 20 })]);
  return (
    <Shell title="Komplain Pelanggan" menu={PETUGAS_MENU}>
      <ActionForm reset action={createComplaint} ok="Komplain dicatat" className="space-y-2 rounded-lg bg-white p-4 shadow">
        <select name="customerId" className="w-full rounded border p-2">{customers.map((c) => <option key={c.id} value={c.id}>{c.fullName} — {c.phone}</option>)}</select>
        <textarea name="description" required rows={3} placeholder="Isi komplain…" className="w-full rounded border p-2" />
        <Submit className="rounded-lg bg-gold px-4 py-2 font-semibold text-navy">Catat Komplain</Submit>
      </ActionForm>
      <div className="space-y-2">
        {list.map((c) => (
          <div key={c.id} className="card-hover rounded-lg bg-white p-4 shadow">
            <div className="flex justify-between"><p className="font-semibold text-navy">{c.customer.fullName}</p><span className={`rounded-full px-2 py-0.5 text-xs ${badge[c.status]}`}>{c.status}</span></div>
            <p className="text-sm">{c.description}</p>
            {c.response && <p className="mt-1 rounded bg-slate-50 p-2 text-sm text-slate-600">Tanggapan Manager: {c.response}</p>}
          </div>
        ))}
      </div>
    </Shell>
  );
}
