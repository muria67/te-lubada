import RoomThumb from "@/components/RoomThumb";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { availableRooms } from "@/lib/availability";
import { createBooking } from "@/lib/booking";
import Shell from "@/components/Shell";
import Submit from "@/components/Submit";
import { idr } from "@/lib/utils";
import { PETUGAS_MENU } from "@/lib/menus";
export const dynamic = "force-dynamic";
const schema = z.object({
  roomId: z.coerce.number(), checkIn: z.string(), checkOut: z.string(), guests: z.coerce.number().min(1),
  customerId: z.coerce.number().default(0), fullName: z.string().optional(), phone: z.string().optional(), promo: z.string().optional(),
});
async function manualBook(fd: FormData) {
  "use server";
  const u = (await auth())?.user as { id?: string; role?: string } | undefined;
  if (u?.role !== "PETUGAS" && u?.role !== "ADMIN") redirect("/login");
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) redirect(`/petugas/manual?error=${encodeURIComponent("Data tidak valid, periksa kembali")}`);
  const d = p.data;
  let code = "", err = "";
  try {
    let cid = d.customerId;
    if (!cid) {
      if (!d.fullName || !d.phone) throw new Error("Pilih pelanggan atau isi nama & telepon pelanggan baru");
      const ex = await prisma.customer.findFirst({ where: { phone: d.phone } });
      cid = (ex ?? (await prisma.customer.create({ data: { fullName: d.fullName, phone: d.phone } }))).id;
    }
    const b = await createBooking({ customerId: cid, roomIds: [d.roomId], checkIn: new Date(d.checkIn), checkOut: new Date(d.checkOut), guests: d.guests, createdById: Number(u.id), promoCode: d.promo || undefined });
    code = b.code;
  } catch (e) { err = (e as Error).message; }
  if (err) redirect(`/petugas/manual?error=${encodeURIComponent(err)}`);
  redirect(`/petugas/bookings?q=${code}`);
}
export default async function Manual({ searchParams: sp }: { searchParams: { in?: string; out?: string; guests?: string; error?: string } }) {
  const guests = Number(sp.guests || 1);
  const valid = sp.in && sp.out && new Date(sp.out) > new Date(sp.in);
  const [rooms, customers] = await Promise.all([valid ? availableRooms(new Date(sp.in!), new Date(sp.out!), guests) : [], prisma.customer.findMany({ orderBy: { fullName: "asc" }, take: 200 })]);
  return (
    <Shell title="Booking Manual" menu={PETUGAS_MENU}>
      {sp.error && <p className="rounded bg-red-50 p-3 text-red-600">{sp.error}</p>}
      <form className="grid gap-3 rounded-lg bg-white p-4 shadow md:grid-cols-4">
        <input type="date" name="in" defaultValue={sp.in} required className="rounded border p-2" />
        <input type="date" name="out" defaultValue={sp.out} required className="rounded border p-2" />
        <input type="number" name="guests" min={1} defaultValue={guests} className="rounded border p-2" />
        <Submit className="rounded-lg bg-gold font-semibold text-navy">Cari Kamar</Submit>
      </form>
      {valid && rooms.length === 0 && <p>Tidak ada kamar tersedia.</p>}
      {rooms.map((r) => (
        <form key={r.id} action={manualBook} className="card-hover grid gap-3 rounded-lg border-l-4 border-gold bg-white p-4 shadow md:grid-cols-3">
          <div><RoomThumb photos={r.photos} typeName={r.type.name} className="mb-2 h-28 w-full" /><p className="font-semibold text-navy">{r.type.name} — No. {r.number}</p><p className="text-sm text-slate-500">Kapasitas {r.capacity}</p><p className="font-bold text-gold-600">{idr(r.pricePerNight)} / malam</p></div>
          <div className="space-y-2">
            <select name="customerId" className="w-full rounded border p-2 text-sm"><option value="0">— Pelanggan baru —</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.fullName} ({c.phone})</option>)}</select>
            <input name="fullName" placeholder="Nama (pelanggan baru)" className="w-full rounded border p-2 text-sm" />
            <input name="phone" placeholder="Telepon (pelanggan baru)" className="w-full rounded border p-2 text-sm" />
          </div>
          <div className="space-y-2">
            <input name="promo" placeholder="Kode promo" className="w-full rounded border p-2 text-sm" />
            <input type="hidden" name="roomId" value={r.id} /><input type="hidden" name="checkIn" value={sp.in} /><input type="hidden" name="checkOut" value={sp.out} /><input type="hidden" name="guests" value={guests} />
            <Submit className="w-full rounded-lg bg-navy py-2 text-white">Buat Booking</Submit>
          </div>
        </form>
      ))}
    </Shell>
  );
}
