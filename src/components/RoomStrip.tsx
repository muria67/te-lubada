import { prisma } from "@/lib/prisma";
import RoomThumb from "./RoomThumb";
const badge: Record<string, string> = { AVAILABLE: "bg-green-600", OCCUPIED: "bg-navy", RESERVED: "bg-gold", CLEANING: "bg-amber-500", MAINTENANCE: "bg-red-600" };
export default async function RoomStrip() {
  const rooms = await prisma.room.findMany({ include: { type: true }, orderBy: { number: "asc" } });
  return (
    <div className="rounded-lg bg-white p-4 shadow">
      <h2 className="mb-3 font-semibold text-navy">Galeri Kamar</h2>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {rooms.map((r) => (
          <div key={r.id} className="card-hover relative w-44 shrink-0 overflow-hidden rounded-lg border">
            <RoomThumb photos={r.photos} typeName={r.type.name} className="h-24 w-full" />
            <span className={`absolute right-1 top-1 rounded-full px-2 text-[10px] text-white ${badge[r.status]}`}>{r.status}</span>
            <p className="p-2 text-xs"><b className="text-navy">No. {r.number}</b><br />{r.type.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
