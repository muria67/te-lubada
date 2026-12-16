import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import ActionForm from "@/components/ActionForm";
import Submit from "@/components/Submit";
import { housekeepingAction } from "@/actions/ops";
import { PETUGAS_MENU } from "@/lib/menus";
export const dynamic = "force-dynamic";
const badge: Record<string, string> = { TODO: "bg-slate-200 text-slate-700", IN_PROGRESS: "bg-amber-100 text-amber-700" };
function Op({ id, op, label, cls }: { id: number; op: string; label: string; cls: string }) {
  return <ActionForm action={housekeepingAction} ok="Status diperbarui"><input type="hidden" name="id" value={id} /><input type="hidden" name="op" value={op} /><Submit className={`rounded-lg px-3 py-1 text-sm text-white ${cls}`}>{label}</Submit></ActionForm>;
}
export default async function HK() {
  const tasks = await prisma.housekeeping.findMany({ where: { status: { not: "DONE" } }, include: { room: { include: { type: true } }, assignedTo: true }, orderBy: { scheduledAt: "asc" } });
  return (
    <Shell title="Housekeeping" menu={PETUGAS_MENU}>
      {tasks.length === 0 && <p className="rounded-lg bg-white p-6 text-center text-slate-400 shadow">Semua kamar sudah bersih ✨</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {tasks.map((t) => (
          <div key={t.id} className="card-hover space-y-3 rounded-lg bg-white p-4 shadow">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-navy">Kamar {t.room.number} — {t.room.type.name}</p>
              <span className={`rounded-full px-2 py-0.5 text-xs ${badge[t.status]}`}>{t.status === "TODO" ? "Belum" : "Dikerjakan"}</span>
            </div>
            <p className="text-xs text-slate-500">Dijadwalkan {t.scheduledAt.toLocaleString("id-ID")}{t.assignedTo ? ` · ${t.assignedTo.name}` : ""}</p>
            {t.damageReport && <p className="rounded bg-red-50 p-2 text-sm text-red-600">Kerusakan: {t.damageReport}</p>}
            <div className="flex flex-wrap gap-2">
              {t.status === "TODO" && <Op id={t.id} op="start" label="Mulai" cls="bg-navy" />}
              <Op id={t.id} op="done" label="Selesai" cls="bg-green-600" />
            </div>
            <ActionForm action={housekeepingAction} className="flex gap-2" ok="Laporan kerusakan dicatat">
              <input type="hidden" name="id" value={t.id} /><input type="hidden" name="op" value="damage" />
              <input name="text" placeholder="Laporkan kerusakan…" className="flex-1 rounded border p-1 text-sm" />
              <Submit className="rounded-lg bg-red-600 px-3 text-sm text-white">Lapor</Submit>
            </ActionForm>
          </div>
        ))}
      </div>
    </Shell>
  );
}
