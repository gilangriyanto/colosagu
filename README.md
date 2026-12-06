# Website Colo Sagu

Website profil **Colo Sagu Nusantara**, gerakan ketahanan pangan Papua lewat budidaya sagu dan budaya pangan lokal. Isinya halaman publik untuk pengunjung dan dashboard admin untuk mengelola konten.

> Cara memasang di hosting Niagahoster ada di **[DEPLOYMENT.md](DEPLOYMENT.md)**.
> Riwayat pengerjaan ada di [docs/AUDIT_REPORT.md](docs/AUDIT_REPORT.md) (kondisi awal) dan [docs/PLAN.md](docs/PLAN.md) (rencana dan keputusan).

---

## Daftar isi

1. [Isi website](#1-isi-website)
2. [Arsitektur](#2-arsitektur)
3. [Isi tiap folder](#3-isi-tiap-folder)
4. [Menjalankan di laptop (lokal)](#4-menjalankan-di-laptop-lokal)
5. [Variabel environment](#5-variabel-environment)
6. [Daftar endpoint API](#6-daftar-endpoint-api)
7. [Mengubah teks statis (kontak, sosmed, timeline)](#7-mengubah-teks-statis-kontak-sosmed-timeline)
8. [Menyalakan donasi online (Midtrans)](#8-menyalakan-donasi-online-midtrans)
9. [Yang masih perlu diisi sebelum go-live](#9-yang-masih-perlu-diisi-sebelum-go-live)
10. [Perintah pengecekan kode](#10-perintah-pengecekan-kode)

---

## 1. Isi website

**Halaman publik**

| Halaman | Alamat | Isi |
|---|---|---|
| Beranda | `/` | Hero, Tentang Colo Sagu, program aktif, bagian Donasi, 3 artikel terbaru, 4 foto terbaru, video unggulan |
| Semua Program | `/programs` | Daftar program, dengan pencarian dan filter aktif/tidak aktif |
| Galeri | `/gallery` | Semua foto, pencarian, pratinjau besar, unduh |
| Blog | `/blog` | Semua artikel yang sudah dipublikasikan |
| Detail artikel | `/artikel/{id}` | Isi lengkap artikel dan artikel terkait |

**Dashboard admin** (`/admin`, wajib login)

| Menu | Fungsi |
|---|---|
| Donasi | Daftar transaksi donasi dan statistiknya (hanya lihat; status diperbarui otomatis oleh Midtrans) |
| Events | Tambah, ubah, dan hapus event (kampanye) donasi |
| Gallery | Upload, ubah, dan hapus foto |
| Videos | Tambah, ubah, dan hapus video YouTube (yang "unggulan" tampil di beranda) |
| Programs | Tambah, ubah, dan hapus program |
| Blog | Tulis artikel dengan editor (tebal, miring, judul, daftar, gambar) dan simpan sebagai draft atau publikasikan |
| Ganti Password | Ganti password admin. Login di perangkat lain otomatis keluar |

Hanya ada **1 akun admin**. Akun ini dibuat dari pengaturan di file `.env` backend.

---

## 2. Arsitektur

```
 Pengunjung / Admin (browser)
          │
          ▼
 ┌──────────────────────────────┐        ┌──────────────────────────────────┐
 │ FRONTEND (React)             │  HTTPS │ BACKEND / API (Laravel)          │
 │ colosagu.id                  │ ─────▶ │ api.colosagu.id/api/...          │
 │ file statis hasil build      │  JSON  │ - cek login admin (token)        │
 │ (index.html + assets/)       │ ◀───── │ - validasi & simpan data         │
 └──────────────────────────────┘        │ - simpan gambar di /uploads      │
          │                              └──────────────┬───────────────────┘
          │  gambar: api.colosagu.id/uploads/...        │
          └─────────────────────────────────────────────┤
                                                        ▼
                                         ┌──────────────────────────────────┐
                                         │ DATABASE MySQL                   │
                                         │ program, artikel, galeri, video, │
                                         │ event & transaksi donasi, admin  │
                                         └──────────────────────────────────┘
                                                        ▲
                       (nanti, kalau donasi online aktif)│ webhook status pembayaran
                                         ┌──────────────┴───────────────────┐
                                         │ MIDTRANS (pembayaran)            │
                                         └──────────────────────────────────┘
```

Alurnya:

- **Frontend** hanya berisi tampilan. Semua data diambil dari API. Frontend di-build di laptop, lalu file hasilnya di-upload ke hosting, jadi hosting tidak perlu Node.js.
- **Backend** adalah satu-satunya yang boleh membaca dan menulis database. Semua endpoint admin wajib menyertakan token login.
- Domain tidak ditulis di kode. Semua alamat diatur lewat variabel environment (lihat [bagian 5](#5-variabel-environment)). `colosagu.id` di dokumen ini hanya contoh.

---

## 3. Isi tiap folder

```
colo-sagu-profile-website/
├── frontend/              Website (React + Vite + TypeScript + Tailwind)
│   ├── public/            File yang ikut ter-copy apa adanya: .htaccess, favicon, logo
│   └── src/
│       ├── config/site.ts Teks statis, kontak, sosmed, timeline (EDIT DI SINI)
│       ├── components/    Bagian-bagian halaman (Hero, Programs, Donate, Footer, ...)
│       ├── pages/         Halaman admin (login, dashboard, tabel-tabel admin)
│       ├── api/           Fungsi pengambil data dari API (react-query)
│       ├── lib/           Koneksi API (api.ts), tipe data, format tanggal/rupiah
│       └── contexts/      Status login admin
├── backend/               API (Laravel 13, PHP 8.3)
│   ├── app/Http/Controllers/Api/   Logika tiap endpoint (Public/, Admin/, Auth)
│   ├── app/Http/Requests/          Aturan validasi input
│   ├── app/Http/Resources/         Bentuk data JSON yang dikirim
│   ├── app/Models/                 Tabel database
│   ├── app/Services/               Pembersih HTML, isi artikel, Midtrans
│   ├── database/migrations/        Struktur tabel database
│   ├── database/seeders/           Akun admin & contoh data lokal
│   ├── routes/api.php              Daftar semua endpoint
│   ├── public/                     Folder yang dibuka di api.colosagu.id
│   │   └── uploads/                Gambar yang di-upload admin (tidak masuk git)
│   └── tests/Feature/              Test otomatis
├── docker/                Pengaturan Docker untuk development lokal
├── docker-compose.yml     Menyalakan PHP 8.3 + MySQL 8 di laptop
├── docs/                  Laporan audit & rencana revamp
├── README.md              Dokumen ini
└── DEPLOYMENT.md          Panduan pasang di Niagahoster
```

---

## 4. Menjalankan di laptop (lokal)

### Yang perlu terpasang

- **Docker Desktop**: untuk backend (PHP 8.3 + MySQL 8). XAMPP tidak dipakai dan tidak diubah.
- **Node.js 20+** dan npm: untuk frontend.
- Git.

### Langkah pertama kali

```bash
# 1. Siapkan file .env backend
cp backend/.env.example backend/.env
#    lalu buka backend/.env dan isi ADMIN_PASSWORD (min. 8 karakter)

# 2. Install library PHP (harus sebelum langkah 3; pertama kali agak lama)
docker compose run --rm api composer install

# 3. Nyalakan backend + database, buat kunci aplikasi, buat tabel + akun admin
docker compose up -d
docker compose exec api php artisan key:generate
docker compose exec api php artisan migrate --seed

# 4. (Opsional) isi contoh data "[Contoh] ..." untuk uji coba
docker compose exec api php artisan db:seed --class=DemoContentSeeder

# 5. Siapkan dan jalankan frontend
cd frontend
cp .env.example .env          # isinya sudah benar untuk lokal
npm install
npm run dev
```

Setelah itu:

| Apa | Alamat |
|---|---|
| Website | http://localhost:8080 |
| Dashboard admin | http://localhost:8080/admin (email & password dari `backend/.env`) |
| API | http://localhost:8000/api/health → harus `{"status":"ok","database":"ok"}` |
| Database (kalau mau dibuka dengan aplikasi DB) | `localhost:3307`, user `colosagu`, password `colosagu` |

> MySQL Docker sengaja memakai port **3307** supaya tidak bentrok dengan MySQL XAMPP (3306). Kredensial `colosagu/colosagu` hanya untuk database di laptop.

### Sehari-hari

```bash
docker compose up -d                 # nyalakan backend
cd frontend && npm run dev           # nyalakan frontend
docker compose down                  # matikan backend (data database tetap tersimpan)
```

### Kalau mau mengulang database dari nol

```bash
docker compose exec api php artisan migrate:fresh --seed
docker compose exec api php artisan db:seed --class=DemoContentSeeder   # opsional
```

---

## 5. Variabel environment

File `.env` berisi pengaturan dan rahasia, dan **tidak boleh di-commit**. Yang di-commit hanya `.env.example`.

### Backend (`backend/.env`)

| Variabel | Arti | Lokal | Production (contoh) |
|---|---|---|---|
| `APP_ENV` | Mode aplikasi | `local` | `production` |
| `APP_KEY` | Kunci enkripsi, dibuat oleh `php artisan key:generate` | (otomatis) | (otomatis) |
| `APP_DEBUG` | Tampilkan detail error | `true` | **`false`** |
| `APP_URL` | Alamat API ini (juga dipakai untuk URL gambar) | `http://localhost:8000` | `https://api.colosagu.id` |
| `APP_TIMEZONE` | Zona waktu | `Asia/Jakarta` | `Asia/Jakarta` |
| `FRONTEND_URL` | Alamat website yang boleh memanggil API (CORS). Bisa lebih dari satu, pisahkan dengan koma | `http://localhost:8080` | `https://colosagu.id` |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Akun admin yang dibuat seeder (password min. 8 karakter) | bebas | isi saat pertama pasang, lalu kosongkan `ADMIN_PASSWORD` |
| `SANCTUM_EXPIRATION` | Masa berlaku login admin (menit) | `10080` (7 hari) | `10080` |
| `DB_HOST` / `DB_PORT` / `DB_DATABASE` / `DB_USERNAME` / `DB_PASSWORD` | Koneksi database | `db`, `3306`, `colosagu`… | `localhost`, `3306`, nama dari cPanel |
| `PAYMENT_ENABLED` | Nyalakan donasi online | `false` | `false` (sampai akun Midtrans siap) |
| `MIDTRANS_IS_PRODUCTION` | `false` = sandbox (uji coba), `true` = transaksi sungguhan | `false` | `true` saat live |
| `MIDTRANS_SERVER_KEY` / `MIDTRANS_CLIENT_KEY` | Kunci dari dashboard Midtrans | kosong | dari Midtrans |
| `LOG_STACK` / `LOG_DAILY_DAYS` | Log harian, otomatis dihapus setelah N hari | `daily` / `14` | sama |
| `QUEUE_CONNECTION` | Tanpa proses latar (shared hosting tidak mendukung) | `sync` | `sync` |

### Frontend (`frontend/.env` untuk lokal, `frontend/.env.production` untuk build hosting)

| Variabel | Arti | Lokal | Production (contoh) |
|---|---|---|---|
| `VITE_API_URL` | Alamat API, **diakhiri `/api`** | `http://localhost:8000/api` | `https://api.colosagu.id/api` |

> Nilai `VITE_API_URL` "ditanam" ke file JavaScript saat build. Kalau domain berubah, ubah nilainya, build ulang, lalu upload ulang.

---

## 6. Daftar endpoint API

Semua alamat diawali `{APP_URL}/api`. Jawaban selalu JSON:

- Sukses: `{ "data": ... }`.
- Error: `{ "message": "...", "errors": { ... } }`.
- Kode status yang dipakai: `401` belum login, `404` tidak ditemukan, `422` input salah, `429` terlalu sering, `503` fitur dimatikan.

### Publik (tanpa login)

| Method | Alamat | Fungsi |
|---|---|---|
| GET | `/health` | Cek API & database |
| GET | `/programs` (`?active=1`) | Daftar program |
| GET | `/blog-posts` (`?limit=3`) | Artikel yang sudah dipublikasikan (tanpa isi lengkap) |
| GET | `/blog-posts/{id}` | Isi lengkap artikel (draft → 404) |
| GET | `/gallery` (`?limit=4`) | Daftar foto (sudah berisi `url` gambar lengkap) |
| GET | `/videos` (`?featured=1&limit=3`) | Daftar video |
| GET | `/donation-info` | `payment_enabled`, `active_event`. Hanya saat donasi aktif: `midtrans.client_key`, `midtrans.snap_js_url`, `total_collected`, `min_amount` |
| POST | `/donations` | Buat donasi (`name`, `amount`) → `snap_token`. 503 kalau donasi online mati. Maks. 10×/menit |
| POST | `/payments/midtrans/notification` | Webhook dari Midtrans (signature diverifikasi) |

### Login admin

| Method | Alamat | Fungsi |
|---|---|---|
| POST | `/auth/login` | `email`, `password` → `token`. Maks. 5×/menit |
| GET | `/auth/me` | Data admin yang login |
| POST | `/auth/logout` | Keluar (token dicabut) |
| PUT | `/auth/password` | Ganti password (`current_password`, `password`, `password_confirmation`) |

### Admin (wajib header `Authorization: Bearer <token>`)

| Method | Alamat | Fungsi |
|---|---|---|
| GET, POST | `/admin/programs` | Daftar / tambah program |
| PUT, DELETE | `/admin/programs/{id}` | Ubah / hapus program |
| GET, POST | `/admin/blog-posts` | Daftar (termasuk draft) / tambah artikel |
| GET, PUT, DELETE | `/admin/blog-posts/{id}` | Lihat / ubah / hapus artikel (gambar yang tidak dipakai lagi ikut terhapus) |
| POST | `/admin/blog-images` | Upload gambar artikel → `url` |
| GET, POST | `/admin/gallery` | Daftar / upload foto (form `title` + `image`) |
| POST (`_method=PUT`), DELETE | `/admin/gallery/{id}` | Ubah (gambar opsional) / hapus foto (file ikut terhapus) |
| GET, POST | `/admin/videos` | Daftar / tambah video |
| PUT, DELETE | `/admin/videos/{id}` | Ubah / hapus video |
| GET, POST | `/admin/donation-events` | Daftar / tambah event donasi |
| PUT, DELETE | `/admin/donation-events/{id}` | Ubah / hapus event (409 kalau sudah ada donasi) |
| GET | `/admin/donations` | Daftar donasi |

Aturan upload gambar: JPG, PNG, atau WEBP, maksimal 5 MB. Tipe file dicek dari isinya, bukan dari nama file.

---

## 7. Mengubah teks statis (kontak, sosmed, timeline)

Semua teks yang jarang berubah ada di **[frontend/src/config/site.ts](frontend/src/config/site.ts)**, antara lain hero, Tentang, misi, timeline, pilihan nominal donasi, kontak, sosmed, dan footer.

- Isian yang **kosong (`""`) otomatis disembunyikan**. Contohnya, selama semua isian `contact` kosong, section "Hubungi Kami" dan menu "Kontak" tidak tampil.
- Format tebal dan miring di paragraf: `**tebal**` dan `_miring_`.
- Timeline ditampilkan atau disembunyikan lewat `programs.showTimeline` (`true` atau `false`).
- Setelah mengubah file ini, **build ulang frontend dan upload ulang** (lihat DEPLOYMENT.md, bagian Update).

Konten yang sering berubah (program, artikel, galeri, video, event donasi) **tidak** diatur di file ini, tapi dari dashboard admin.

---

## 8. Menyalakan donasi online (Midtrans)

Integrasinya sudah jadi tapi dimatikan (`PAYMENT_ENABLED=false`). Selama mati, pengunjung melihat "Donasi online segera hadir" dan total donasi disembunyikan.

Cara menyalakannya nanti:

1. Daftarkan akun Midtrans memakai data perusahaan/yayasan klien.
2. Di dashboard Midtrans, salin **Server Key** dan **Client Key**. Untuk uji coba, pakai mode Sandbox dulu.
3. Di dashboard Midtrans, menu *Settings → Payment → Notification URL*, isi:
   `https://api.colosagu.id/api/payments/midtrans/notification`
4. Di `backend/.env` di hosting:
   ```env
   PAYMENT_ENABLED=true
   MIDTRANS_IS_PRODUCTION=false        # true kalau sudah transaksi sungguhan
   MIDTRANS_SERVER_KEY=...
   MIDTRANS_CLIENT_KEY=...
   ```
   lalu jalankan `php artisan config:cache`.
5. Di dashboard admin, pastikan ada **event donasi** yang aktif dan tanggal hari ini masuk periodenya. Tanpa event aktif, tombol donasi tidak bisa dipakai.
6. Coba donasi dengan metode pembayaran sandbox. Status di menu **Donasi** harus berubah dari "Menunggu Pembayaran" menjadi "Berhasil".

Yang perlu diketahui:

- Frontend **tidak perlu di-build ulang**. Client key dan alamat script Midtrans dikirim oleh API.
- Donasi selalu dimulai berstatus `pending`. Status hanya berubah lewat notifikasi Midtrans yang signature-nya valid, jadi tidak bisa dipalsukan dari browser.
- Total donasi di beranda hanya menghitung yang berstatus berhasil (`settlement`/`capture`).

---

## 9. Yang masih perlu diisi sebelum go-live

| # | Yang perlu diisi | Di mana | Keterangan |
|---|---|---|---|
| 1 | **Data kontak**: alamat, telepon, email, jam operasional, peta | `frontend/src/config/site.ts` → `contact` | Sekarang kosong, jadi section Kontak tersembunyi |
| 2 | **Sosmed**: Facebook, Instagram | `site.ts` → `social` | YouTube sudah diisi (`@colosaguofficial`) |
| 3 | **Angka Timeline**: "5 kabupaten", "150 petani", "15 kabupaten" | `site.ts` → `programs.timeline`, lalu `showTimeline: true` | Disembunyikan sampai dikonfirmasi pihak Colo Sagu |
| 4 | **Akun Midtrans** + `PAYMENT_ENABLED=true` | `backend/.env` di hosting | Lihat [bagian 8](#8-menyalakan-donasi-online-midtrans) |
| 5 | **Domain final** (`.id` lama atau `.com` baru) | `APP_URL`, `FRONTEND_URL` (backend), `VITE_API_URL` (frontend), SSL di cPanel | Ganti domain cukup lewat env, tidak perlu ubah kode. Gambar artikel ikut menyesuaikan |
| 6 | **Konten asli**: program, artikel, foto, video, event donasi | Dashboard admin | Data contoh `[Contoh] ...` hanya ada di lokal |
| 7 | **Password admin production** | `ADMIN_PASSWORD` saat pertama pasang | Setelah login pertama, sebaiknya ganti dari menu **Ganti Password** |

---

## 10. Perintah pengecekan kode

```bash
# Backend: test otomatis (memakai database terpisah colosagu_test)
docker compose exec api php artisan test
# Backend: rapikan gaya kode
docker compose exec api ./vendor/bin/pint

# Frontend
cd frontend
npm run typecheck   # cek TypeScript
npm run lint        # cek ESLint
npm run build       # build production ke frontend/dist
```

Kondisi saat revamp selesai: 79 test backend lulus. Build, TypeScript, dan ESLint frontend 0 error dan 0 warning.
