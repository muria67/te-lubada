import { mkdir, writeFile } from "fs/promises";
import path from "path";
// Di Vercel (ada BLOB_READ_WRITE_TOKEN) file disimpan ke Vercel Blob; di komputer lokal disimpan ke public/uploads.
export async function saveUpload(file: File, name: string): Promise<string> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`uploads/${name}`, file, { access: "public" });
    return blob.url;
  }
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}
