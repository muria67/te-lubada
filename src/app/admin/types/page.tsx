import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import ActionForm from "@/components/ActionForm";
import Submit from "@/components/Submit";
import { createType, updateType } from "@/actions/admin";
import { ADMIN_MENU } from "@/lib/menus";
export const dynamic = "force-dynamic";
export default async function Types() {
  const types = await prisma.roomType.findMany({ include: { _count: { select: { rooms: true } } }, orderBy: { basePrice: "asc" } });
  return (
    <Shell title="Tipe Kamar" menu={ADMIN_MENU}>
      <ActionForm reset action={createType} ok="Tipe kamar dibuat" className="grid gap-2 rounded-lg bg-white p-4 shadow md:grid-cols-5">
        <input name="name" required placeholder="Nama tipe" className="rounded border p-2" />
        <input name="basePrice" type="number" required placeholder="Harga dasar" className="rounded border p-2" />
        <input name="capacity" type="number" required placeholder="Kapasitas" className="rounded border p-2" />
        <input name="description" placeholder="Deskripsi" className="rounded border p-2" />
        <Submit className="rounded-lg bg-gold font-semibold text-navy">Tambah Tipe</Submit>
      </ActionForm>
      {types.map((t) => (
        <ActionForm key={t.id} action={updateType} ok="Tipe kamar disimpan" className="card-hover grid items-center gap-2 rounded-lg bg-white p-3 shadow md:grid-cols-5">
          <p className="text-sm"><b className="text-navy">{t.name}</b><br /><span className="text-xs text-slate-400">{t._count.rooms} kamar</span></p>
          <input type="hidden" name="id" value={t.id} />
          <input name="basePrice" type="number" defaultValue={Number(t.basePrice)} className="rounded border p-1 text-sm" />
          <input name="capacity" type="number" defaultValue={t.capacity} className="rounded border p-1 text-sm" />
          <input name="description" defaultValue={t.description ?? ""} className="rounded border p-1 text-sm" />
          <Submit className="rounded-lg bg-navy px-3 py-1 text-sm text-white">Simpan</Submit>
        </ActionForm>
      ))}
    </Shell>
  );
}
