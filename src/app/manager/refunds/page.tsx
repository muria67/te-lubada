import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import ActionForm from "@/components/ActionForm";
import Submit from "@/components/Submit";
import { decideRefund } from "@/actions/finance";
import { MANAGER_MENU } from "@/lib/menus";
import { idr } from "@/lib/utils";
export const dynamic = "force-dynamic";
export default async function Refunds() {
  const list = await prisma.payment.findMany({ where: { status: "REFUND_REQUESTED" }, include: { booking: { include: { customer: true } } }, orderBy: { id: "desc" } });
  return (
    <Shell title="Persetujuan Refund" menu={MANAGER_MENU}>
      {list.length === 0 && <p className="rounded-lg bg-white p-6 text-center text-slate-400 shadow">Tidak ada permintaan refund.</p>}
      {list.map((p) => (
        <div key={p.id} className="card-hover flex flex-wrap items-center justify-between gap-3 rounded-lg bg-white p-4 shadow">
          <p className="text-sm"><b className="text-navy">{p.booking.code}</b> — {p.booking.customer.fullName}<br />{p.method} · <b>{idr(p.amount)}</b></p>
          {(["approve", "reject"] as const).map((d) => (
            <ActionForm key={d} action={decideRefund} ok={d === "approve" ? "Refund disetujui" : "Refund ditolak"}>
              <input type="hidden" name="id" value={p.id} /><input type="hidden" name="decision" value={d} />
              <Submit className={`rounded-lg px-4 py-1 text-sm text-white ${d === "approve" ? "bg-green-600" : "bg-red-600"}`}>{d === "approve" ? "Setujui" : "Tolak"}</Submit>
            </ActionForm>
          ))}
        </div>
      ))}
    </Shell>
  );
}
