"use client";
import { useState } from "react";
export default function Gallery({ photos }: { photos: { src: string; label: string }[] }) {
  const [sel, setSel] = useState<number | null>(null);
  const go = (d: number) => setSel((s) => (s === null ? s : (s + d + photos.length) % photos.length));
  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {photos.map((p, n) => (
          <button key={p.src} onClick={() => setSel(n)} className={`group relative overflow-hidden rounded-lg ${n % 5 === 0 ? "h-56 md:col-span-2" : "h-40"}`}>
            <img src={p.src} alt={p.label} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 p-2 text-left text-sm text-white opacity-0 transition-opacity group-hover:opacity-100">{p.label}</span>
          </button>
        ))}
      </div>
      {sel !== null && (
        <div onClick={() => setSel(null)} className="fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <button onClick={(e) => { e.stopPropagation(); go(-1); }} className="absolute left-4 text-5xl text-white">‹</button>
          <img src={photos[sel].src} alt={photos[sel].label} onClick={(e) => e.stopPropagation()} className="max-h-[85vh] max-w-full rounded-lg" />
          <button onClick={(e) => { e.stopPropagation(); go(1); }} className="absolute right-4 text-5xl text-white">›</button>
          <span className="absolute bottom-6 text-white">{photos[sel].label}</span>
        </div>
      )}
    </>
  );
}
