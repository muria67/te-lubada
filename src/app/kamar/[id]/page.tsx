import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { idr, photoList, roomImage } from "@/lib/utils";
export const dynamic = "force-dynamic";
export default async function TypePage({ params }: { params: { id: string } }) {
  const t = await prisma.roomType.findUnique({ where: { id: Number(params.id) }, include: { rooms: { include: { facilities: true } } } });
  if (!t) notFound();
  const base = [...new Set([...photoList(t.photos), ...t.rooms.flatMap((r) => photoList(r.photos))])].slice(0, 6);
  const photos = base.length ? base : [roomImage(null, t.name)];
  const facs = [...new Map(t.rooms.flatMap((r) => r.facilities).map((f) => [f.id, f.name])).values()];
  return (
    <main className="mx-auto max-w-5xl space-y-5 p-5">
      <Link href="/" className="text-sm text-gold-600">← TE LUBADA HOTEL</Link>
      <h1 className="text-3xl font-bold text-navy">{t.name}</h1>
      <div className="grid gap-3 md:grid-cols-3">
        {photos.map((p, i) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={p} src={p} alt={t.name} className={`fade-in w-full rounded-lg object-cover ${i === 0 ? "h-72 md:col-span-2 md:row-span-2 md:h-full" : "h-36"}`} />)}
      </div>
      <div className="rounded-lg bg-white p-5 shadow">
        <p>{t.description}</p>
        <p className="mt-2 text-sm text-slate-500">Kapasitas {t.capacity} tamu · {t.rooms.length} kamar</p>
        <div className="mt-2 flex flex-wrap gap-1">{facs.map((f) => <span key={f} className="rounded-full bg-slate-100 px-3 py-1 text-xs">{f}</span>)}</div>
        <p className="mt-3 text-2xl font-bold text-gold-600">{idr(t.basePrice)}<span className="text-sm font-normal text-slate-500"> / malam</span></p>
        <Link href={`/booking?type=${t.id}`} className="mt-3 inline-block rounded-lg bg-gold px-6 py-2 font-semibold text-navy transition hover:scale-105">Pesan tipe ini</Link>
      </div>
    </main>
  );
}
