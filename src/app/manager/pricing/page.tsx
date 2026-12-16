import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import ActionForm from "@/components/ActionForm";
import Submit from "@/components/Submit";
import { createPromo, togglePromo, updateTypePrice } from "@/actions/finance";
import { MANAGER_MENU } from "@/lib/menus";
export const dynamic = "force-dynamic";
export default async function Pricing() {
  const [types, promos] = await Promise.all([prisma.roomType.findMany({ orderBy: { basePrice: "asc" } }), prisma.promotion.findMany({ orderBy: { id: "desc" } })]);
  return (
    <Shell title="Harga & Promo" menu={MANAGER_MENU}>
      <div className="rounded-lg bg-white p-4 shadow"><h2 className="mb-2 font-semibold text-navy">Harga per Tipe Kamar (berlaku ke semua kamar tipe itu)</h2>
        {types.map((t) => (
          <ActionForm key={t.id} action={updateTypePrice} ok="Harga diperbarui" className="flex items-center gap-2 border-b py-2">
            <span className="w-48 text-sm">{t.name}</span><input type="hidden" name="typeId" value={t.id} />
            <input name="price" type="number" defaultValue={Number(t.basePrice)} className="w-40 rounded border p-1 text-sm" />
            <Submit className="rounded-lg bg-navy px-3 py-1 text-sm text-white">Simpan</Submit>
          </ActionForm>
        ))}
      </div>
      <ActionForm reset action={createPromo} ok="Promo dibuat" className="grid gap-2 rounded-lg bg-white p-4 shadow md:grid-cols-5">
        <input name="code" required placeholder="Kode (NATAL25)" className="rounded border p-2" />
        <input name="title" required placeholder="Judul promo" className="rounded border p-2" />
        <input name="percent" type="number" min={1} max={100} required placeholder="Diskon %" className="rounded border p-2" />
        <input name="endsAt" type="date" required className="rounded border p-2" />
        <Submit className="rounded-lg bg-gold font-semibold text-navy">Buat Promo</Submit>
      </ActionForm>
      {promos.map((p) => (
        <div key={p.id} className="card-hover flex items-center justify-between rounded-lg bg-white p-3 shadow">
          <p className="text-sm"><b className="text-navy">{p.code}</b> — {p.title} — {p.percent}% — s/d {p.endsAt.toLocaleDateString("id-ID")} — {p.active ? "Aktif" : "Nonaktif"}</p>
          <ActionForm action={togglePromo} ok="Status promo diubah"><input type="hidden" name="id" value={p.id} /><Submit className="rounded-lg bg-navy px-3 py-1 text-sm text-white">{p.active ? "Nonaktifkan" : "Aktifkan"}</Submit></ActionForm>
        </div>
      ))}
    </Shell>
  );
}
