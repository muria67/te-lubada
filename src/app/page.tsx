import RoomCompare from "@/components/RoomCompare";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { allPhotos, idr, roomImage } from "@/lib/utils";
import HeroSlider from "@/components/HeroSlider";
import Gallery from "@/components/Gallery";
export const dynamic = "force-dynamic";
export default async function Home() {
  const [types, rooms, settings] = await Promise.all([
    prisma.roomType.findMany({ orderBy: { basePrice: "asc" } }),
    prisma.room.findMany({ select: { photos: true, typeId: true, type: { select: { name: true } }, facilities: { select: { name: true } } } }),
    prisma.hotelSetting.findMany(),
  ]);
  const cfg = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  const seen = new Set<string>();
  const gallery: { src: string; label: string }[] = [];
  const add = (srcs: string[], label: string) => srcs.forEach((s) => { if (!seen.has(s)) { seen.add(s); gallery.push({ src: s, label }); } });
  rooms.forEach((r) => add(allPhotos(r.photos, r.type.name), r.type.name));
  types.forEach((t) => add(allPhotos(t.photos, t.name), t.name));
  const slides = ["/images/hotel-hero.svg", ...gallery.slice(0, 4).map((g) => g.src)];
  const compare = types.map((t) => ({ id: t.id, name: t.name, price: Number(t.basePrice), capacity: t.capacity, img: roomImage(t.photos, t.name), facilities: [...new Set(rooms.filter((r) => r.typeId === t.id).flatMap((r) => r.facilities.map((f) => f.name)))] }));
  return (
    <main>
      <header className="relative overflow-hidden bg-navy text-white">
        <HeroSlider images={slides} />
        <div className="relative z-10 mx-auto flex max-w-6xl items-center justify-between p-5">
          <span className="text-xl font-bold tracking-widest">TE LUBADA <span className="text-gold">HOTEL</span></span>
          <div className="flex gap-2 text-sm"><Link href="/booking" className="rounded border border-gold px-4 py-2 text-gold">Pesan Kamar</Link><Link href="/cek" className="rounded border border-white/30 px-4 py-2">Cek Booking</Link><Link href="/login" className="rounded bg-gold px-4 py-2 font-semibold text-navy">Login Staff</Link></div>
        </div>
        <div className="relative z-10 mx-auto max-w-6xl px-5 pb-32 pt-28">
          <h1 className="fade-in text-4xl font-bold md:text-6xl">Your Comfort, <span className="text-gold">Our Priority</span></h1>
          <p className="mt-3 text-slate-200">Modern luxury stay. Pilih kamar yang sesuai untuk Anda.</p>
          <Link href="/booking" className="mt-6 inline-block rounded-lg bg-gold px-6 py-3 font-semibold text-navy transition hover:scale-105">Lihat Kamar</Link>
        </div>
      </header>
      <section className="mx-auto max-w-6xl p-5">
        <h2 className="mb-3 text-2xl font-bold text-navy">Kamar Kami</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {types.map((t) => {
            const img = roomImage(t.photos, t.name);
            return (
              <Link key={t.id} href={`/kamar/${t.id}`} className="card-hover fade-in group block overflow-hidden rounded-lg border-t-4 border-gold bg-white shadow">
                <div className="relative h-48 overflow-hidden">
                  {img && <img src={img} alt={t.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />}
                  <span className="absolute bottom-2 left-2 rounded-full bg-navy/80 px-3 py-1 text-sm font-semibold text-gold">{idr(t.basePrice)} / malam</span>
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-semibold text-navy">{t.name}</h3>
                  <p className="mt-1 text-sm text-slate-500">{t.description}</p>
                  <p className="mt-3 text-sm">Kapasitas {t.capacity} tamu · <span className="text-gold-600 transition group-hover:underline">Lihat detail →</span></p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      <section className="mx-auto max-w-6xl p-5"><h2 className="mb-3 text-2xl font-bold text-navy">Bandingkan Kamar</h2><RoomCompare types={compare} /></section>
      {gallery.length > 0 && (
        <section className="mx-auto max-w-6xl p-5">
          <h2 className="mb-3 text-2xl font-bold text-navy">Galeri</h2>
          <Gallery photos={gallery.slice(0, 12)} />
        </section>
      )}
      <footer className="bg-navy p-6 text-center text-sm text-slate-300">{cfg.hotel_name ?? "TE LUBADA HOTEL"} · {cfg.phone ?? "-"} · {cfg.address ?? ""} · <Link href="/review" className="text-gold">Tulis ulasan</Link></footer>
    </main>
  );
}
