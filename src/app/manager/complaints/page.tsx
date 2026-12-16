import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import ActionForm from "@/components/ActionForm";
import Submit from "@/components/Submit";
import { respondComplaint } from "@/actions/ops";
import { MANAGER_MENU } from "@/lib/menus";
export const dynamic = "force-dynamic";
export default async function ManagerComplaints() {
  const list = await prisma.complaint.findMany({ include: { customer: true, recordedBy: true }, orderBy: [{ status: "asc" }, { id: "desc" }], take: 30 });
  return (
    <Shell title="Komplain Pelanggan" menu={MANAGER_MENU}>
      {list.length === 0 && <p className="rounded-lg bg-white p-6 text-center text-slate-400 shadow">Belum ada komplain.</p>}
      {list.map((c) => (
        <div key={c.id} className="card-hover space-y-2 rounded-lg bg-white p-4 shadow">
          <p className="font-semibold text-navy">{c.customer.fullName} <span className="text-xs font-normal text-slate-400">dicatat {c.recordedBy.name} · {c.status}</span></p>
          <p className="text-sm">{c.description}</p>
          <ActionForm action={respondComplaint} ok="Tanggapan tersimpan" className="flex flex-wrap gap-2">
            <input type="hidden" name="id" value={c.id} />
            <input name="response" defaultValue={c.response ?? ""} placeholder="Tanggapan…" className="min-w-[200px] flex-1 rounded border p-2 text-sm" />
            <select name="status" defaultValue={c.status === "PENDING" ? "PROCESSED" : c.status} className="rounded border p-2 text-sm"><option value="PROCESSED">Processed</option><option value="RESOLVED">Resolved</option></select>
            <Submit className="rounded-lg bg-navy px-4 text-sm text-white">Kirim</Submit>
          </ActionForm>
        </div>
      ))}
    </Shell>
  );
}
