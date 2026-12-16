export const idr = (n: unknown) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(n));
export const photoList = (p: unknown): string[] => (Array.isArray(p) ? p.filter((x): x is string => typeof x === "string") : []);
export const roomImage = (photos: unknown, typeName?: string): string =>
  photoList(photos)[0] ?? (typeName ? `/images/room-${typeName.split(" ")[0].toLowerCase()}.svg` : "/images/hotel-hero.svg");
export const allPhotos = (photos: unknown, typeName?: string): string[] => {
  const l = photoList(photos);
  return l.length ? l : [roomImage(null, typeName)];
};
