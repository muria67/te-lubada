# TE LUBADA HOTEL
## Cara menjalankan
1. Pasang Node.js 20+ dan MySQL (mis. XAMPP, nyalakan MySQL).
2. Salin `.env.example` jadi `.env`, sesuaikan `DATABASE_URL`, isi `AUTH_SECRET` dengan teks acak panjang.
3. Buat database: `CREATE DATABASE te_lubada;`
4. Di folder ini jalankan:
   ```
   npm install
   npx prisma migrate dev --name init
   npm run seed
   npm run dev
   ```
5. Buka http://localhost:3000

## Akun demo (password semua: Password123!)
- admin@telubada.com
- manager@telubada.com
- petugas@telubada.com

## Status
Sudah: skema DB, login + RBAC (middleware), seed, halaman depan, 3 dashboard (data asli), `createBooking` anti double-booking.
Belum: form booking, CRUD, pembayaran/invoice, housekeeping, grafik, laporan, shadcn UI.
Catatan: memakai `bcryptjs` (kompatibel di semua OS). QRIS memakai gambar QRIS statis (diunggah Admin) dengan verifikasi manual oleh petugas; belum terhubung ke payment gateway otomatis.
"# te-lubada" 
"# te-lubada" 
