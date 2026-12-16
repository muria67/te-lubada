import { roomImage } from "@/lib/utils";
export default function RoomThumb({ photos, typeName, className = "h-14 w-20" }: { photos: unknown; typeName?: string; className?: string }) {
  return <img src={roomImage(photos, typeName)} alt="" className={`${className} shrink-0 rounded bg-slate-200 object-cover`} />;
}
