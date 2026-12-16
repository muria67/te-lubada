"use client";
import { useEffect, useState } from "react";
export default function HeroSlider({ images }: { images: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (images.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % images.length), 5000);
    return () => clearInterval(t);
  }, [images.length]);
  return (
    <>
      <div className="absolute inset-0">
        {images.map((src, n) => <div key={src} className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000" style={{ backgroundImage: `url(${src})`, opacity: n === i ? 1 : 0 }} />)}
        <div className="absolute inset-0 bg-gradient-to-b from-navy/50 to-navy/90" />
      </div>
      <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2">
        {images.map((_, n) => <button key={n} onClick={() => setI(n)} aria-label={`Slide ${n + 1}`} className={`h-2 rounded-full transition-all ${n === i ? "w-6 bg-gold" : "w-2 bg-white/50"}`} />)}
      </div>
    </>
  );
}
