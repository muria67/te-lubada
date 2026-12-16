import Submit from "@/components/Submit";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { availableRooms } from "@/lib/availability";
import { createBooking } from "@/lib/booking";
import { idr, roomImage } from "@/lib/utils";
export const dynamic = "force-dynamic";
const firstPhoto = (p: unknown) => (Array.isArray(p) && typeof p[0] === "string" ? p[0] : null);

const schema = z.object({
  roomId: z.coerce.number(), checkIn: z.string(), checkOut: z.string(), guests: z.coerce.number().min(1),
  fullName: z.string().min(2), phone: z.string().min(8), email: z.string().email().optional().or(z.literal("")),
  promo: z.string().optional(),
});

async function book(fd: FormData) {
  "use server";
  const raw = Object.fromEntries(fd);
  const back = `/booking?in=${raw.checkIn ?? ""}&out=${raw.checkOut ?? ""}&guests=${raw.guests ?? 1}`;
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const f = parsed.error.issues[0].path[0];
    const msg = f === "phone" ? "Nomor telepon minimal 8 digit" : f === "email" ? "Format email tidak valid" : f === "fullName" ? "Nama minimal 2 karakter" : "Data tidak valid, periksa kembali";
    redirect(`${back}&error=${encodeURIComponent(msg)}`);
  }
  const d = parsed.data;
  let code = "";
  try {
    let c = await prisma.customer.findFirst({ where: { phone: d.phone } });
    if (!c) c = await prisma.customer.create({ data: { fullName: d.fullName, phone: d.phone, email: d.email || null } });
    const b = await createBooking({ customerId: c.id, roomIds: [d.roomId], checkIn: new Date(d.checkIn), checkOut: new Date(d.checkOut), guests: d.guests, promoCode: d.promo || undefined });
    code = b.code;
  } catch (e) {
    redirect(`${back}&error=${encodeURIComponent((e as Error).message)}`);
  }
  redirect(`/booking/${code}`);
}

export default async function BookingPage({ searchParams: sp }: { searchParams: { in?: string; out?: string; guests?: string; error?: string; type?: string; max?: string } }) {
  const guests = Number(sp.guests || 1);
  const types = await prisma.roomType.findMany();
  const valid = sp.in && sp.out && new Date(sp.out) > new Date(sp.in);
  const rooms = valid ? await availableRooms(new Date(sp.in!), new Date(sp.out!), guests, sp.type ? Number(sp.type) : undefined, sp.max ? Number(sp.max) : undefined) : [];
  const nights = valid ? Math.round((+new Date(sp.out!) - +new Date(sp.in!)) / 864e5) : 0;
  return (
    <main className="mx-auto max-w-5xl space-y-5 p-5">
      <Link href="/" className="text-sm text-gold-600">← TE LUBADA HOTEL</Link>
      <h1 className="text-2xl font-bold text-navy">Cari & Pesan Kamar</h1>
      {sp.error && <p className="rounded bg-red-50 p-3 text-red-600">{sp.error}</p>}
      <form className="grid gap-3 rounded-lg bg-white p-5 shadow md:grid-cols-6">
        <input type="date" name="in" defaultValue={sp.in} required className="rounded border p-2" />
        <input type="date" name="out" defaultValue={sp.out} required className="rounded border p-2" />
        <input type="number" name="guests" min={1} defaultValue={guests} className="rounded border p-2" />
        <select name="type" defaultValue={sp.type ?? ""} className="rounded border p-2"><option value="">Semua tipe</option>{types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
        <input type="number" name="max" defaultValue={sp.max} placeholder="Harga maks" className="rounded border p-2" />
        <Submit className="rounded bg-gold font-semibold text-navy">Cari Kamar</Submit>
      </form>
      {valid && rooms.length === 0 && <p>Tidak ada kamar tersedia pada tanggal tersebut.</p>}
      {rooms.map((r) => (
        <form key={r.id} action={book} className="grid gap-3 rounded-lg border-l-4 border-gold bg-white p-5 shadow md:grid-cols-3">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={roomImage(r.photos, r.type.name)} alt="" className="mb-2 h-32 w-full rounded object-cover" />
            <p className="font-semibold text-navy">{r.type.name} — No. {r.number}</p>
            <p className="text-sm text-slate-500">Kapasitas {r.capacity} tamu</p>
            <div className="mt-1 flex flex-wrap gap-1">{r.facilities.map((f) => <span key={f.id} className="rounded-full bg-slate-100 px-2 text-xs">{f.name}</span>)}</div>
            <p className="mt-1 font-bold text-gold-600">{idr(r.pricePerNight)} / malam</p>
            <p className="text-sm">{nights} malam ≈ {idr(Number(r.pricePerNight) * nights)} (belum pajak 11%)</p>
          </div>
          <div className="space-y-2">
            <input name="fullName" required placeholder="Nama lengkap" className="w-full rounded border p-2" />
            <input name="phone" required minLength={8} inputMode="tel" placeholder="No. telepon (min. 8 digit)" className="w-full rounded border p-2" />
            <input name="email" type="email" placeholder="Email (opsional)" className="w-full rounded border p-2" />
          </div>
          <div className="space-y-2">
            <input name="promo" placeholder="Kode promo (mis. WELCOME10)" className="w-full rounded border p-2" />
            {(["roomId", "checkIn", "checkOut", "guests"] as const).map((k) => (
              <input key={k} type="hidden" name={k} value={k === "roomId" ? r.id : k === "checkIn" ? sp.in : k === "checkOut" ? sp.out : guests} />
            ))}
            <Submit className="w-full rounded bg-navy py-2 text-white">Pesan Sekarang</Submit>
          </div>
        </form>
      ))}
    </main>
  );
}
