import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import ActionForm from "@/components/ActionForm";
import Submit from "@/components/Submit";
import { uploadRoomPhoto, createFacility, deleteFacility, setRoomExtras } from "@/actions/admin";
import { ADMIN_MENU } from "@/lib/menus";
export const dynamic = "force-dynamic";
export default async function Facilities() {
  const [facs, rooms] = await Promise.all([prisma.roomFacility.findMany(), prisma.room.findMany({ include: { facilities: true, type: true }, orderBy: { number: "asc" } })]);
  return (
    <Shell title="Fasilitas & Foto Kamar" menu={ADMIN_MENU}>
      <div className="space-y-3 rounded-lg bg-white p-4 shadow">
        <ActionForm reset action={createFacility} ok="Fasilitas ditambah" className="flex gap-2"><input name="name" required placeholder="Fasilitas baru (mis. Mini Bar)" className="flex-1 rounded border p-2" /><Submit className="rounded-lg bg-gold px-4 font-semibold text-navy">Tambah</Submit></ActionForm>
        <div className="flex flex-wrap gap-2">{facs.map((f) => (
          <ActionForm key={f.id} action={deleteFacility} ok="Fasilitas dihapus" className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-sm"><input type="hidden" name="id" value={f.id} />{f.name}<Submit className="text-red-500">×</Submit></ActionForm>
        ))}</div>
      </div>
      {rooms.map((r) => (
        <div key={r.id} className="card-hover space-y-2 rounded-lg bg-white p-4 shadow"><div className="flex gap-2">{(Array.isArray(r.photos) ? (r.photos as string[]) : []).slice(0, 4).map((u) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={u} src={u} alt="" className="h-14 w-20 rounded object-cover" />)}</div><ActionForm action={setRoomExtras} ok="Kamar diperbarui" className="space-y-2">
          <input type="hidden" name="id" value={r.id} />
          <p className="font-semibold text-navy">No. {r.number} — {r.type.name}</p>
          <div className="flex flex-wrap gap-3 text-sm">{facs.map((f) => <label key={f.id} className="flex items-center gap-1"><input type="checkbox" name="facilityIds" value={f.id} defaultChecked={r.facilities.some((x) => x.id === f.id)} />{f.name}</label>)}</div>
          <input name="photos" defaultValue={Array.isArray(r.photos) ? (r.photos as string[]).join(", ") : ""} placeholder="URL foto, pisahkan dengan koma" className="w-full rounded border p-2 text-sm" />
          <Submit className="rounded-lg bg-navy px-4 py-1 text-sm text-white">Simpan</Submit>
        </ActionForm>
          <ActionForm reset action={uploadRoomPhoto} ok="Foto diunggah" className="flex flex-wrap items-center gap-2 text-sm"><input type="hidden" name="id" value={r.id} /><input type="file" name="file" accept="image/jpeg,image/png,image/webp" required /><Submit className="rounded-lg bg-gold px-3 py-1 font-semibold text-navy">Unggah foto</Submit><span className="text-xs text-slate-400">JPG/PNG/WebP, maks 3 MB</span></ActionForm>
        </div>
      ))}
    </Shell>
  );
}
