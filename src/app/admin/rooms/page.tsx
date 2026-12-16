import RoomThumb from "@/components/RoomThumb";
import Submit from "@/components/Submit";
import ActionForm from "@/components/ActionForm";
import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import { createRoom, updateRoom, deleteRoom } from "@/actions/admin";
export const dynamic = "force-dynamic";
const menu = ["Pengguna", "Kamar", "Tipe Kamar", "Fasilitas", "Pelanggan", "Booking", "Pembayaran", "Pengaturan", "Activity Log", "Backup"];
const statuses = ["AVAILABLE", "OCCUPIED", "RESERVED", "CLEANING", "MAINTENANCE"];
export default async function Rooms({ searchParams }: { searchParams: { error?: string } }) {
  const [rooms, types] = await Promise.all([prisma.room.findMany({ include: { type: true }, orderBy: { number: "asc" } }), prisma.roomType.findMany()]);
  return (
    <Shell title="Kelola Kamar" menu={menu} links={{ Pengguna: "/admin/users", Kamar: "/admin/rooms" }}>
      {searchParams.error && <p className="rounded bg-red-50 p-3 text-red-600">{searchParams.error}</p>}
      <ActionForm reset action={createRoom} className="grid gap-2 rounded-lg bg-white p-4 shadow md:grid-cols-5">
        <input name="number" required placeholder="No. kamar" className="rounded border p-2" />
        <select name="typeId" className="rounded border p-2">{types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
        <input name="price" type="number" required placeholder="Harga / malam" className="rounded border p-2" />
        <input name="capacity" type="number" required placeholder="Kapasitas" className="rounded border p-2" />
        <Submit className="rounded bg-gold font-semibold text-navy">Tambah Kamar</Submit>
      </ActionForm>
      <div className="space-y-2">
        {rooms.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-white p-3 shadow">
            <span className="flex w-64 items-center gap-3"><RoomThumb photos={r.photos} typeName={r.type.name} /><span className="text-sm"><b className="text-navy">No. {r.number}</b> — {r.type.name}</span></span>
            <ActionForm action={updateRoom} className="flex gap-2">
              <input type="hidden" name="id" value={r.id} />
              <input name="price" type="number" defaultValue={Number(r.pricePerNight)} className="w-32 rounded border p-1 text-sm" />
              <select name="status" defaultValue={r.status} className="rounded border p-1 text-sm">{statuses.map((s) => <option key={s}>{s}</option>)}</select>
              <Submit className="rounded bg-navy px-3 text-sm text-white">Simpan</Submit>
            </ActionForm>
            <ActionForm action={deleteRoom}><input type="hidden" name="id" value={r.id} /><Submit className="rounded bg-red-600 px-3 py-1 text-sm text-white">Hapus</Submit></ActionForm>
          </div>
        ))}
      </div>
    </Shell>
  );
}
