import FloorPlan from "@/components/FloorPlan";
import RoomThumb from "@/components/RoomThumb";
import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import ActionForm from "@/components/ActionForm";
import Submit from "@/components/Submit";
import { updateRoomStatus } from "@/actions/ops";
import { PETUGAS_MENU } from "@/lib/menus";
export const dynamic = "force-dynamic";
const S = ["AVAILABLE", "OCCUPIED", "RESERVED", "CLEANING", "MAINTENANCE"];
export default async function Rooms() {
  const rooms = await prisma.room.findMany({ include: { type: true }, orderBy: { number: "asc" } });
  return (
    <Shell title="Status Kamar" menu={PETUGAS_MENU}>
      <FloorPlan rooms={rooms.map((r) => ({ id: r.id, number: r.number, status: r.status, type: r.type.name, photos: r.photos }))} />
      <div className="grid gap-3 md:grid-cols-2">{rooms.map((r) => (
        <ActionForm key={r.id} action={updateRoomStatus} ok="Status kamar diubah" className="card-hover flex items-center justify-between gap-2 rounded-lg bg-white p-3 shadow">
          <span className="flex items-center gap-3"><RoomThumb photos={r.photos} typeName={r.type.name} /><span className="text-sm"><b className="text-navy">No. {r.number}</b> — {r.type.name}</span></span><input type="hidden" name="id" value={r.id} />
          <span className="flex gap-1"><select name="status" defaultValue={r.status} className="rounded border p-1 text-sm">{S.map((s) => <option key={s}>{s}</option>)}</select><Submit className="rounded-lg bg-navy px-3 text-sm text-white">Ubah</Submit></span>
        </ActionForm>
      ))}</div>
    </Shell>
  );
}
