# PLAN — Revamp Colo Sagu

Status: **DISETUJUI**. Keputusan pemilik ada di bagian 10 dan **mengalahkan** isi bagian lain kalau bertentangan. Bagian 9 disimpan sebagai arsip pertanyaan.

> **Catatan setelah selesai:** daftar endpoint, nama field, dan env yang FINAL ada di [README.md](../README.md). Rencana di bawah ini dipertahankan sebagai arsip (beberapa detail berubah saat implementasi, mis. `snap_js_url`, `min_amount`, ganti password, dan menu Users yang dihapus).

Branch: `refactor/revamp-colosagu`. Dasar temuan: [AUDIT_REPORT.md](AUDIT_REPORT.md).

Bagian 9 berisi pertanyaan yang perlu dijawab sebelum Tahap 1.

---

## 1. Pendekatan singkat

- **Frontend**: tampilan & halaman React yang ada **dipertahankan**. Yang diganti cuma "kabel"-nya: cara ambil data (react-query + satu API client), login, dan bagian yang rusak. Dipindah ke `frontend/`.
- **Backend**: Express dibuang, diganti **Laravel** di `backend/`. Bentuk datanya (tabel & field) sengaja dibuat **mirip dengan yang lama**, supaya komponen FE tidak perlu dirombak.
- **Data lama tidak dipakai**: database mulai kosong + seeder. Gambar upload lama di `public/gallery` & `public/blog-images` ikut dihapus.
- **Deploy**: shared hosting Niagahoster (cPanel). FE = file statis hasil build di `colosagu.id`, API Laravel di `api.colosagu.id`. Tidak butuh Node, queue worker, atau proses yang jalan terus.

---

## 2. Yang akan DIHAPUS

### 2a. Folder & file di root

| Path | Alasan |
|---|---|
| `server/` | Backend Express lama, diganti Laravel. |
| `backend-deploy/` | Salinan basi `server/` + `package.json` frontend + **`.env` berisi secret**. |
| `frontend-deploy/` | Hasil build basi (sebelum fitur blog terakhir), berisi kredensial admin di JS. |
| `dist/` | Hasil build lokal lama (tidak ter-commit, cuma dihapus dari disk). Build baru keluar di `frontend/dist/` dan di-gitignore. |
| `deploy-subdomain.sh` | Script untuk skenario VPS + PM2 + nginx, tidak berlaku di shared hosting. |
| `DEPLOYMENT_GUIDE.md` | Panduan VPS lama, diganti `DEPLOYMENT.md` baru. |
| `.env`, `backend-deploy/.env` | Dikeluarkan dari git (`git rm --cached`) + masuk `.gitignore`. Diganti `frontend/.env.example` & `backend/.env.example`. **File `.env` lokal lo tidak gue hapus dari disk**, cuma tidak di-track lagi. |
| `public/index.html` | File HTML nyasar, tidak dipakai Vite. Ada client key Midtrans di dalamnya. |
| `public/gallery/*`, `public/blog-images/*` | Gambar upload lama (data lama tidak dipakai). Upload baru disimpan oleh Laravel. |
| `README.md` (isi lama) | Template Lovable + key Midtrans. Ditulis ulang di Tahap 5. |
| `PULL_REQUEST_TEMPLATE.md` | Dipindah ke `.github/PULL_REQUEST_TEMPLATE.md` (tidak dihapus). |
| `src/pages/admin/UsersTable.tsx` | Menu Users dihapus (keputusan Q2). Diganti form "Ganti Password". |

### 2b. File di `src/` yang mati (tidak di-import dari mana pun, dicek lewat import graph dari `main.tsx`)

| Path | Alasan |
|---|---|
| `src/App.css` | Tidak di-import. |
| `src/config/api.ts` | Diganti API client baru. Berisi client key Midtrans hardcode. |
| `src/components/LexicalRenderer.tsx` | Diganti render HTML yang sudah disanitasi server (lihat 7.4). |
| `src/components/editor/plugins/toolbar/**` (11 file), `editor/context/toolbar-context.tsx`, `editor/editor-hooks/use-modal.tsx`, `editor/editor-hooks/use-update-toolbar.ts`, `editor/transformers/markdown-image-transformer.ts`, `editor/utils/get-selected-node.ts` | Toolbar editor lama yang tidak dipakai (editor sekarang pakai `simple-toolbar.tsx`). Termasuk file yang bikin error `tsc` (bug `level`/`levels`). |
| 27 komponen `src/components/ui/*` yang tidak dipakai: accordion, alert, alert-dialog, aspect-ratio, avatar, breadcrumb, calendar, carousel, chart, checkbox, collapsible, command, context-menu, drawer, form, hover-card, input-otp, menubar, navigation-menu, pagination, popover, progress, radio-group, resizable, scroll-area, slider, toggle, toggle-group, `ui/use-toast.ts` (duplikat) | Bawaan template shadcn, tidak dipakai. Bisa ditambah lagi kapan saja lewat shadcn CLI (`components.json` tetap disimpan). |

### 2c. Dependency npm yang dihapus

- Sisa backend di `package.json` FE: `express`, `cors`, `dotenv`, `multer`, `mysql2`, `midtrans-client`, `nodemon`, `concurrently`.
- Tidak dipakai: `@lexical/code`, `@lexical/plain-text`, `lovable-tagger` (plugin Lovable), plus dependency yang hanya dipakai komponen ui yang dihapus (perkiraan: `react-hook-form`, `@hookform/resolvers`, `zod`, `date-fns`, `react-day-picker`, `embla-carousel-react`, `cmdk`, `vaul`, `input-otp`, `recharts`, `react-resizable-panels`, dan paket `@radix-ui/*` terkait).
- Daftar final ditentukan di Tahap 1 dengan cara: hapus → `build` + `tsc` + `eslint` harus tetap lolos.
- **Ditambah:** `axios` (sekarang cuma ikut sebagai dependency transitif `midtrans-client`), `@lexical/html` (simpan/muat konten blog sebagai HTML).

---

## 3. Struktur folder baru

```
colo-sagu-profile-website/
├── backend/                  Laravel (API saja, tanpa halaman web)
│   ├── app/
│   │   ├── Http/Controllers/Api/         Public*, Admin*, AuthController, MidtransWebhookController
│   │   ├── Http/Requests/                Form Request (validasi) per resource
│   │   ├── Http/Resources/               API Resource (bentuk JSON) per resource
│   │   ├── Models/                       User, Program, BlogPost, GalleryItem, Video, DonationEvent, Donation
│   │   └── Services/                     MidtransService, HtmlSanitizer, ImageUploader
│   ├── config/                           + cors.php, payment.php
│   ├── database/migrations, seeders, factories
│   ├── routes/api.php
│   ├── tests/Feature/                    test endpoint + auth
│   ├── public/                           ← document root api.colosagu.id
│   │   └── uploads/                      gambar upload (di-gitignore), lihat 7.3
│   └── .env.example
├── frontend/                 React + Vite + TS (isi root sekarang dipindah ke sini)
│   ├── public/  (favicon, robots.txt, .htaccess, images/logo.png)
│   ├── src/
│   │   ├── lib/api.ts                    axios instance (VITE_API_URL + token)
│   │   ├── hooks/queries/                react-query hooks per resource
│   │   ├── types/                        tipe data API
│   │   ├── components/, pages/, contexts/  (yang sekarang, dibenahi)
│   ├── .env.example
│   └── package.json …
├── docs/
│   ├── AUDIT_REPORT.md
│   └── PLAN.md
├── docker-compose.yml        (kalau Q5 = Docker) MySQL + PHP 8.3 untuk dev lokal
├── README.md
├── DEPLOYMENT.md
└── .gitignore
```

---

## 4. Skema database

Semua tabel punya `id` (bigint auto increment) dan `created_at`/`updated_at` kecuali disebut lain.

| Tabel | Kolom | Catatan |
|---|---|---|
| `users` | `name`, `email` (unique), `password` (bcrypt), `remember_token` | Hanya **1 akun admin**, dibuat seeder dari env `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`. Tidak ada CRUD user. |
| `personal_access_tokens` | (bawaan Sanctum) | Token login admin. |
| `programs` | `title`, `description` (text), `icon` (string, salah satu dari daftar ikon yang dikenali FE), `status` (string: Aktif/Berkelanjutan/Ekspansi/Prioritas/Pengembangan), `is_active` (bool) | Sama dengan sekarang. |
| `blog_posts` | `title`, `excerpt` (text), `content` (longtext, **HTML yang sudah disanitasi**), `author`, `is_published` (bool) | URL artikel tetap `/artikel/:id`. |
| `gallery_items` | `title`, `image_path` | API mengembalikan `url` absolut (`https://api.colosagu.id/uploads/...`). Hapus item = hapus file. |
| `videos` | `title`, `description` (nullable), `youtube_url`, `thumbnail_url` (nullable), `is_featured` (bool) | Sama dengan sekarang. |
| `donation_events` | `name`, `start_date` (date), `end_date` (date), `is_active` (bool) | Tanggal dikirim sebagai `YYYY-MM-DD` (perbaiki bug geser tanggal). |
| `donations` | `order_id` (unique), `donation_event_id` (FK, restrict delete), `name`, `amount` (unsigned int), `status` (default `pending`), `snap_token` (nullable), `payment_type` (nullable), `paid_at` (nullable) | Status awal **`pending`**, hanya berubah lewat webhook yang lolos verifikasi signature. `payment_type` & `paid_at` diisi dari webhook (untuk pencatatan, bukan fitur baru). |
| bawaan Laravel | `password_reset_tokens`, `cache`, `cache_locks`, `sessions`, `jobs` | Bawaan migration Laravel. `QUEUE_CONNECTION=sync` (tanpa worker). Tabel `jobs` tidak terpakai tapi dibiarkan agar tidak menyimpang dari default; bisa gue buang kalau lo mau. |

Seeder contoh data (untuk ngetes): 1 admin dari env, 4 program, 3 artikel (published + 1 draft), 3 video, 1 event donasi aktif. **Galeri tidak di-seed** (butuh file gambar; diisi lewat admin).

---

## 5. Endpoint API final

Prefix semua: `/api`. Respons JSON konsisten:
- sukses: `{ "data": ... }` (list: `{ "data": [...] }`),
- error: `{ "message": "...", "errors": { field: [...] } }` (422 validasi), `401` belum login, `403`, `404`, `429` terlalu sering, `503` fitur dimatikan.

### Publik (tanpa login)

| Method | Path | Fungsi | Dipakai FE di |
|---|---|---|---|
| GET | `/health` | Cek API & koneksi DB | Checklist deploy |
| GET | `/programs` | Semua program (opsional `?active=1`) | Programs (landing), AllPrograms |
| GET | `/blog-posts` | Artikel **published** saja (opsional `?limit=3`) | BlogListPage, landing |
| GET | `/blog-posts/{id}` | Detail artikel published | BlogDetailPage |
| GET | `/gallery` | Semua foto (opsional `?limit=4`) | GalleryPage, landing |
| GET | `/videos` | Semua video (opsional `?featured=1&limit=3`) | Landing (Colo Sagu Channel) |
| GET | `/donation-info` | `{ payment_enabled, midtrans: {client_key, snap_url} \| null, active_event, total_collected }` | Donate (menggantikan `/active-event` + `/total-donations`) |
| POST | `/donations` | Buat donasi `pending` + token Snap. **503** kalau `PAYMENT_ENABLED=false`. Rate-limited. | Donate |
| POST | `/payments/midtrans/notification` | Webhook Midtrans, verifikasi `signature_key`, update status. 503 kalau payment dimatikan. | Dipanggil server Midtrans |

### Auth

| Method | Path | Auth | Fungsi |
|---|---|---|---|
| POST | `/auth/login` | – (rate-limited 5×/menit) | `{ email, password }` → `{ data: { token, user } }` |
| GET | `/auth/me` | ✅ | Data admin yang login (dipakai ProtectedRoute untuk validasi token) |
| POST | `/auth/logout` | ✅ | Cabut token |

### Admin (semua wajib `Authorization: Bearer <token>`)

| Method | Path | Fungsi |
|---|---|---|
| PUT | `/auth/password` | Ganti password admin yang login (`current_password`, `password`, `password_confirmation`); token lain dicabut |
| GET/POST | `/admin/programs` · PUT/DELETE `/admin/programs/{id}` | CRUD program |
| GET/POST | `/admin/blog-posts` · GET/PUT/DELETE `/admin/blog-posts/{id}` | CRUD artikel (termasuk draft) |
| POST | `/admin/blog-images` | Upload gambar di dalam artikel → `{ data: { url } }` |
| GET/POST | `/admin/gallery` · POST(`_method=PUT`)/DELETE `/admin/gallery/{id}` | CRUD galeri. Upload file **digabung** dengan form judul (multipart), tidak lagi 2 langkah |
| GET/POST | `/admin/videos` · PUT/DELETE `/admin/videos/{id}` | CRUD video |
| GET/POST | `/admin/donation-events` · PUT/DELETE `/admin/donation-events/{id}` | CRUD event donasi (hapus event yang punya donasi → 409 dengan pesan jelas) |
| GET | `/admin/donations` | List donasi (read-only) + nama event |

Validasi upload: `jpg, jpeg, png, webp`, maks 5 MB (dicek isi file, bukan cuma nama/MIME dari browser). Nama file di-random.

---

## 6. Perubahan frontend (per bagian)

| Bagian | Sekarang | Nanti |
|---|---|---|
| Base URL | `localhost:3001` / relatif | `VITE_API_URL` (contoh `https://api.colosagu.id/api`) |
| Ambil data | campur `fetch`, `axios`, `useEffect` | Satu `lib/api.ts` + hooks react-query (`usePrograms`, `useBlogPosts`, …) |
| Login | email/password hardcode di browser | `POST /auth/login`, token disimpan di `localStorage`, `GET /auth/me` saat app dibuka; token invalid → otomatis logout |
| ProtectedRoute | cek `localStorage.user` | Cek token valid ke server (`/auth/me`) |
| Tabel admin (7) | axios ke `/api/...` tanpa token | Hooks + mutation ke `/admin/...` dengan token; tipe data jelas (hilangkan `any`) |
| Donate | Snap sandbox hardcode di `index.html`, donasi tercatat "berhasil" sebelum bayar | Ambil `/donation-info`. `payment_enabled=false` → tampil kartu info **"Donasi online segera hadir"** (+ info donasi manual kalau Q1/Q4 memberi datanya), tanpa error. `true` → snap.js dimuat dinamis dari URL yang dikirim API |
| Blog detail | ambil semua artikel lalu filter; render JSON Lexical / HTML mentah | `GET /blog-posts/{id}`; render HTML yang sudah disanitasi server |
| Editor blog | simpan JSON Lexical | Simpan HTML (via `@lexical/html`), buka lagi dari HTML. Upload gambar ke `/admin/blog-images` |
| Galeri admin | upload dulu, lalu simpan URL | Satu form multipart (judul + file) |
| Event admin | tanggal ISO bergeser | `YYYY-MM-DD` |
| `index.html` | snap.js sandbox + meta Lovable | Bersih; meta OG pakai data Colo Sagu |
| Routing di hosting | – | `public/.htaccess` (fallback ke `index.html`) ikut ter-copy ke `dist/` |
| Kode admin | ikut termuat di landing page (bundle 874 kB) | `React.lazy` untuk halaman admin & editor agar landing ringan (stabilitas/performa, bukan fitur baru) |
| Konten statis (Hero, About, Contact, Footer, timeline) | hardcode + sebagian dummy | ❓ Lihat Q1 |

---

## 7. Keputusan teknis

1. **Versi Laravel**: versi terbaru yang mendukung PHP 8.3 (perkiraan Laravel 13.x). Gue pastikan saat `composer create-project`; kalau versi terbaru ternyata butuh PHP > 8.3, gue turun ke versi sebelumnya.
2. **Sanctum token** (bukan cookie) karena FE & API beda domain → lebih simpel, tidak perlu urusan cookie lintas subdomain/CSRF. Token disimpan di `localStorage`. Konsekuensi: kalau ada celah XSS, token bisa dicuri. Mitigasi: semua HTML disanitasi + token punya masa berlaku (`SANCTUM_EXPIRATION`, default 7 hari).
3. **Lokasi upload**: disk `public` di-set langsung ke `backend/public/uploads` (bukan `storage/app/public` + symlink). Alasan: tidak bergantung pada `storage:link`/symlink yang kadang diblokir di shared hosting, dan URL-nya pasti `https://api.colosagu.id/uploads/...`. Folder ini di-gitignore, jadi `git pull` tidak mengganggunya. (Kalau lo lebih suka cara standar `storage:link`, tinggal bilang — keduanya bisa diatur lewat env.)
4. **Sanitasi blog**: konten disimpan sebagai HTML, disanitasi di server sebelum disimpan dengan `symfony/html-sanitizer` (whitelist tag: p, h1–h3, strong, em, u, s, blockquote, ul/ol/li, a, img, br). Lebih kecil dari HTMLPurifier (hemat inode).
5. **Midtrans** tanpa SDK: panggil Snap API lewat HTTP client bawaan Laravel (sedikit kode, tanpa paket tambahan). Config via env: `PAYMENT_ENABLED`, `MIDTRANS_IS_PRODUCTION`, `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`. Webhook: verifikasi `sha512(order_id + status_code + gross_amount + server_key)`, update status idempotent. Ada feature test dengan payload palsu (tanpa akun Midtrans).
6. **CORS**: hanya origin dari env `FRONTEND_URL` (bisa lebih dari satu, dipisah koma, mis. untuk `www.`). Endpoint webhook tidak butuh CORS.
7. **Tanpa proses latar**: `QUEUE_CONNECTION=sync`, cache & session `file`/`database`. **Tidak perlu cron.**
8. **Error handling**: semua error di `/api/*` dibalas JSON (tidak ada stack trace di production, `APP_DEBUG=false`). Route `/api` yang tidak ada → 404 JSON.
9. **Inode**: deploy backend = `git clone` + `composer install --no-dev` (vendor Laravel ± 8–10 ribu file, aman dibanding sisa 450 ribu). Frontend yang di-upload cuma isi `dist/` (± 10 file). Tidak ada `node_modules` di server.
10. **Testing**: Laravel Feature test (auth, CRUD admin, akses tanpa token ditolak, publik hanya data published, upload, donasi saat mati/nyala, webhook signature valid/invalid). FE tidak ada test runner sekarang; gue **tidak** menambahkan framework test FE (di luar scope), verifikasi FE manual di Tahap 4 + build/tsc/eslint bersih.
11. **Aturan `tsc`/ESLint**: target 0 error **dan** 0 warning dengan konfigurasi yang ada sekarang (tidak dilonggarkan). `strict` di tsconfig **tidak** gue nyalakan (akan memicu ratusan perubahan di luar scope) — ❓ lihat Q8.

---

## 8. Urutan pengerjaan (commit kecil per langkah)

**Tahap 0 — Rencana** ✅ (dokumen ini) → tunggu "lanjut".

**Tahap 1 — Bersih-bersih & restrukturisasi**
1. `chore: stop tracking .env files` — `git rm --cached`, update `.gitignore`.
2. `chore: remove legacy express backend and deploy artifacts` — hapus `server/`, `backend-deploy/`, `frontend-deploy/`, script & guide lama, `public/index.html`, gambar upload lama.
3. `refactor: move frontend into frontend/` — `git mv`, sesuaikan config.
4. `chore: remove unused components and dependencies` — hapus file mati & dependency; cek `build` masih lolos.
5. Pindah `AUDIT_REPORT.md` & `PLAN.md` ke `docs/`.
→ checkpoint.

**Tahap 2 — Backend Laravel**
1. Scaffold Laravel + Sanctum, config env/CORS/upload, `.env.example`.
2. Migration + model + factory + seeder.
3. Auth (login/me/logout) + test.
4. Resource publik + admin (program, blog, galeri, video, event, donasi, user) dengan Form Request & API Resource + test per resource.
5. Upload + sanitasi + test.
6. Donasi/Midtrans (mode mati & hidup) + webhook + test.
7. Error handler JSON + `/health`.
→ semua test hijau → checkpoint.

**Tahap 3 — Sambungkan frontend**
1. `lib/api.ts`, tipe data, hooks react-query, `.env.example`.
2. Auth + ProtectedRoute.
3. Halaman publik (landing, blog, program, galeri, donasi).
4. Halaman admin (7 tabel) + editor blog HTML.
5. `.htaccess`, `index.html`, lazy-load admin.
6. Bereskan semua error/warning `tsc` & ESLint.
→ checkpoint.

**Tahap 4 — Verifikasi** full stack lokal, tabel fitur | status | catatan → checkpoint.

**Tahap 5 — Dokumentasi**: `README.md`, `DEPLOYMENT.md` (Niagahoster step by step) → selesai.

---

## 9. Pertanyaan (perlu jawaban sebelum lanjut)

**Q1. Konten statis landing page (Hero, About, Contact, Footer, timeline program).**
Ini teks profil yang jarang berubah, tapi sebagian isinya jelas dummy: telepon `+62 967 123 4567`, email `info@colosagu.org` (domain beda dengan `colosagu.id`), link Facebook/Instagram/YouTube berisi `#`. Pilihan:
- **(a) Rekomendasi gue:** tetap teks statis, tapi dikumpulkan di satu file `frontend/src/content/site.ts` supaya gampang diganti. Data kontak/sosmed yang belum ada **disembunyikan** (bukan ditampilkan palsu) sampai lo kasih data aslinya. Tidak ada fitur baru.
- (b) Dibuat bisa diedit dari admin (tabel `settings` + halaman admin baru). Ini **fitur baru**, jadi butuh persetujuan lo.

Kalau (a): lo punya data asli (alamat, telepon, email, link sosmed, channel YouTube)? Kalau belum, gue sembunyikan dulu.

**Q2. Menu "Users" di admin** (kelola beberapa akun admin). Tetap dipertahankan? Rekomendasi: **ya**, fitur ini sudah ada; gue tambahkan pengaman agar tidak bisa menghapus diri sendiri / admin terakhir.

**Q3. Link footer yang mati**: `#mission`, `#team`, `#education`, `#cultivation`, `#conservation`, `#empowerment`, `#volunteer`, `#collaboration`, `#partnership`, `#sponsor`, `#privacy`, `#terms` — section-nya tidak ada di halaman. Rekomendasi: arahkan ke section yang ada (`#about`, `#programs`, `#donate`, `#contact`, `/blog`, `/gallery`, `/programs`) dan hapus yang tidak punya tujuan (termasuk Privacy/Terms karena halamannya tidak ada). Setuju?

**Q4. Saat donasi online dimatikan**, isi kartu donasi mau apa?
- (a) Cuma "Donasi online segera hadir" + ajakan hubungi kontak. **(default kalau lo belum punya data rekening)**
- (b) Info transfer manual (nama bank, no. rekening, atas nama) — butuh datanya dari lo/klien, dan gue taruh di `site.ts` (Q1a) atau env FE.
Juga: angka "total donasi terkumpul" disembunyikan saat payment mati (karena pasti 0)? Rekomendasi: **disembunyikan**.

**Q5. Dev lokal.** PHP di XAMPP lo versi **8.1** (Laravel terbaru butuh ≥ 8.2/8.3), MySQL lokal = MariaDB 10.4 XAMPP. Docker sudah ter-install tapi belum jalan. Pilihan:
- **(a) Rekomendasi:** Docker Compose untuk backend (PHP 8.3 + MySQL 8, mirip hosting) → cukup `docker compose up`. Frontend tetap `npm run dev` biasa. Syarat: Docker Desktop dinyalakan.
- (b) Install PHP 8.3 + Composer langsung di Windows (mis. lewat `winget`/Laragon), pakai MariaDB XAMPP.
Catatan: untuk kerja gue sendiri di Tahap 2 gue juga perlu PHP 8.3 + Composer; dengan (a) gue pakai container, dengan (b) gue butuh lo install dulu. Boleh gue nyalakan Docker Desktop?

**Q6. Domain final**: `colosagu.id` + `api.colosagu.id` — sudah pasti? Pakai `www.colosagu.id` juga (redirect ke non-www)?

**Q7. `PULL_REQUEST_TEMPLATE.md`** di root (GitHub sebenarnya membacanya dari `.github/`). Dipindah ke `.github/` atau dihapus?

**Q8. TypeScript `strict` mode.** Sekarang mati. Menyalakannya bikin kode lebih aman tapi menyentuh hampir semua file. Rekomendasi: **tetap mati** untuk revamp ini; target "0 error tsc & ESLint" pakai konfigurasi sekarang. Setuju?

**Q9. Struktur git**: branch ini dibuat dari `feature/FE-complete-website` (16 commit di depan `main` lokal, berisi semua merge terakhir). Nanti PR ke `main`. OK?

---

## 10. Keputusan pemilik (final, 4 Des 2026)

| # | Keputusan | Dampak ke rencana |
|---|---|---|
| Q1 | Teks statis dikumpulkan di **`frontend/src/config/site.ts`**. Data kontak/sosmed asli **belum ada** → semua info kontak, sosmed, dan email **disembunyikan**. Tidak boleh ada data palsu. | Section Contact & ikon sosmed footer hanya tampil kalau field-nya diisi di `site.ts`. |
| Q2 | **Menu Users dihapus.** Cukup 1 admin dari seeder + env. **Tambah fitur ganti password** untuk admin yang login. | Hapus `UsersTable.tsx` & endpoint `/admin/users`. Tambah `PUT /api/auth/password` + form "Ganti Password" di dashboard admin. |
| Q3 | Link footer mati diarahkan ke section yang ada / dihapus. | Sesuai rekomendasi. |
| Q4 | Payment mati → tampil **"Donasi online segera hadir"**. **Total donasi disembunyikan** selama `PAYMENT_ENABLED=false`. Info rekening **belum ada → tidak ditampilkan sama sekali**. | `/donation-info` tidak mengirim `total_collected` saat payment mati. |
| Q5 | Dev lokal pakai **Docker (PHP 8.3 + MySQL 8)**. Docker Desktop boleh dinyalakan. **Instalasi XAMPP tidak boleh diubah.** | `docker-compose.yml` di root. MySQL container pakai port host selain 3306 kalau bentrok dengan XAMPP. |
| Q6 | Domain `colosagu.id` + `api.colosagu.id`. **`www` dipakai tapi redirect ke non-www** lewat `.htaccess`. | Aturan redirect di `frontend/public/.htaccess` + dicatat di `DEPLOYMENT.md`. CORS cukup `https://colosagu.id`. |
| Q7 | `PULL_REQUEST_TEMPLATE.md` **dipindah ke `.github/`**. | Tahap 1. |
| Q8 | TypeScript `strict` tetap mati. Target **0 error & 0 warning** (build, tsc, ESLint). | — |
| Q9 | Buat **PR ke `main`, JANGAN di-merge.** Pemilik yang review & merge. | PR dibuat setelah Tahap 5. |
