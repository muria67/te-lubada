import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import Submit from "@/components/Submit";
async function submit(fd: FormData) {
  "use server";
  const p = z.object({ code: z.string().min(3), rating: z.coerce.number().min(1).max(5), comment: z.string().optional() }).safeParse(Object.fromEntries(fd));
  let err = "";
  if (!p.success) err = "Data tidak valid";
  else {
    const b = await prisma.booking.findUnique({ where: { code: p.data.code.trim().toUpperCase() }, include: { review: true } });
    if (!b || b.status !== "COMPLETED") err = "Kode booking tidak ditemukan atau belum selesai menginap";
    else if (b.review) err = "Booking ini sudah diulas";
    else await prisma.review.create({ data: { bookingId: b.id, customerId: b.customerId, rating: p.data.rating, comment: p.data.comment || null } });
  }
  if (err) redirect(`/review?error=${encodeURIComponent(err)}`);
  redirect("/?thanks=1");
}
export default function Review({ searchParams: sp }: { searchParams: { code?: string; error?: string } }) {
  return (
    <main className="mx-auto max-w-md space-y-4 p-5">
      <Link href="/" className="text-sm text-gold-600">← TE LUBADA HOTEL</Link>
      <form action={submit} className="fade-in space-y-3 rounded-lg border-t-4 border-gold bg-white p-6 shadow">
        <h1 className="text-xl font-bold text-navy">Beri Ulasan</h1>
        {sp.error && <p className="rounded bg-red-50 p-2 text-sm text-red-600">{sp.error}</p>}
        <input name="code" defaultValue={sp.code} required placeholder="Kode booking" className="w-full rounded border p-2" />
        <select name="rating" defaultValue="5" className="w-full rounded border p-2">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)} ({n})</option>)}</select>
        <textarea name="comment" rows={3} placeholder="Ceritakan pengalaman Anda…" className="w-full rounded border p-2" />
        <Submit className="w-full rounded-lg bg-gold py-2 font-semibold text-navy">Kirim Ulasan</Submit>
      </form>
    </main>
  );
}
