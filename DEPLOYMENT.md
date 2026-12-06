# Panduan Deploy — Niagahoster (cPanel)

Panduan ini memasang website Colo Sagu sebagai **addon domain** di akun hosting yang sudah ada.

| Bagian | Alamat (contoh) | Isinya |
|---|---|---|
| Website | `https://colosagu.id` | File statis hasil build frontend |
| API | `https://api.colosagu.id` | Laravel (`backend/public`) |

> **Domain belum final?** Tidak masalah. Ganti `colosagu.id` di panduan ini dengan domain yang dipakai. Di kode tidak ada domain yang ditulis mati; semuanya diatur lewat `.env`. Lihat [bagian I](#i-ganti-domain-nanti).

**Yang dibutuhkan:** akses cPanel, Terminal di cPanel, PHP 8.3, Composer, Git, MySQL. **Tidak butuh** Node.js di server, cron, queue worker, PM2, atau root. Frontend di-build di laptop.

**Inode (jumlah file):** total yang dipasang sekitar **8.000 file**. Rinciannya: `vendor/` sekitar 7.600, kode sekitar 230, dan frontend 14 file. Folder `node_modules` **tidak pernah** di-upload.

Susunan folder di hosting yang dipakai panduan ini (`USER` = nama akun cPanel):

```
/home/USER/
├── colosagu/                 ← hasil git clone (DI LUAR public_html, tidak bisa diakses publik)
│   ├── backend/
│   │   ├── .env              ← pengaturan & rahasia production
│   │   ├── public/           ← document root api.colosagu.id
│   │   │   └── uploads/      ← gambar upload admin (WAJIB di-backup)
│   │   ├── storage/          ← log & cache (harus bisa ditulis)
│   │   └── bootstrap/cache/  ← cache konfigurasi (harus bisa ditulis)
│   └── frontend/             ← source frontend (tidak dipakai di server)
├── colosagu.id/              ← document root colosagu.id (isi folder dist/ hasil build)
└── public_html/              ← website utama akun (magercoding.com), TIDAK disentuh
```

---

## Daftar isi

- [A. Tambah addon domain & subdomain API](#a-tambah-addon-domain--subdomain-api)
- [B. Set PHP 8.3](#b-set-php-83)
- [C. Buat database MySQL](#c-buat-database-mysql)
- [D. Pasang backend (Laravel)](#d-pasang-backend-laravel)
- [E. Build & upload frontend](#e-build--upload-frontend)
- [F. Aktifkan SSL (AutoSSL)](#f-aktifkan-ssl-autossl)
- [G. Checklist setelah deploy](#g-checklist-setelah-deploy)
- [H. Troubleshooting](#h-troubleshooting)
- [I. Ganti domain nanti](#i-ganti-domain-nanti)
- [J. Update ke versi baru](#j-update-ke-versi-baru)
- [K. Backup & restore](#k-backup--restore)

---

## A. Tambah addon domain & subdomain API

> Sebelumnya, pastikan DNS domain sudah mengarah ke Niagahoster (nameserver Niagahoster, atau A record ke IP server). Perubahan DNS bisa butuh beberapa jam.

1. cPanel → **Domains** (di cPanel versi lama: **Addon Domains**).
2. **Create A New Domain**:
   - Domain: `colosagu.id`
   - **Hilangkan centang** "Share document root with public_html".
   - Document Root: `colosagu.id` (jadinya `/home/USER/colosagu.id`).
   - Klik **Submit**.
3. **Create A New Domain** lagi untuk API:
   - Domain: `api.colosagu.id`
   - Hilangkan centang "Share document root".
   - Document Root: `colosagu/backend/public` (jadinya `/home/USER/colosagu/backend/public`).
   - Klik **Submit**.

   Folder ini baru akan terisi setelah langkah D. Kalau cPanel membuat folder kosong lebih dulu, biarkan saja. Kalau folder itu menghalangi `git clone` di langkah D, hapus dulu folder `colosagu` yang kosong.

> **Kalau cPanel menolak document root di luar `public_html`** (muncul pesan document root harus di dalam public_html), buat subdomain dengan document root bawaan, misalnya `public_html/api.colosagu.id`. Setelah langkah D selesai, ganti folder itu dengan *symlink* lewat Terminal:
> ```bash
> rm -rf ~/public_html/api.colosagu.id
> ln -s ~/colosagu/backend/public ~/public_html/api.colosagu.id
> ```
> Kalau symlink juga tidak diizinkan, tanyakan ke support Niagahoster cara mengatur document root subdomain ke `~/colosagu/backend/public`.

---

## B. Set PHP 8.3

1. cPanel → **MultiPHP Manager** (atau **Select PHP Version** kalau menu itu yang ada).
2. Centang `colosagu.id` dan `api.colosagu.id`, pilih **PHP 8.3**, lalu **Apply**.
3. Di **Select PHP Version → Extensions** (kalau ada), pastikan aktif: `pdo_mysql`, `mbstring`, `fileinfo`, `dom`, `xml`, `curl`, `openssl`, `tokenizer`, `ctype`. Biasanya sudah aktif semua.

**PHP di Terminal bisa beda versi dengan PHP website.** Buka cPanel → **Terminal** dan cek:

```bash
php -v
```

Kalau hasilnya **bukan 8.3**, cari PHP 8.3 lalu buat alias:

```bash
ls /opt/alt/php83/usr/bin/php /opt/cpanel/ea-php83/root/usr/bin/php 2>/dev/null
# misalnya yang muncul /opt/alt/php83/usr/bin/php:
echo "alias php='/opt/alt/php83/usr/bin/php'" >> ~/.bashrc
echo "alias composer='/opt/alt/php83/usr/bin/php $(which composer)'" >> ~/.bashrc
source ~/.bashrc
php -v        # harus 8.3.x
composer -V
```

---

## C. Buat database MySQL

1. cPanel → **MySQL® Database Wizard**.
2. Nama database: misalnya `colosagu` (cPanel otomatis menambah awalan, jadi `USER_colosagu`).
3. Nama user: misalnya `colosagu`, dengan password **kuat** (pakai Password Generator). **Catat password-nya.**
4. Privileges: centang **ALL PRIVILEGES**, lalu **Next Step**.
5. Catat tiga hal: nama database lengkap, user lengkap (keduanya berawalan nama akun), dan password.

---

## D. Pasang backend (Laravel)

Semua langkah di bagian ini dijalankan di cPanel → **Terminal**.

### D1. Beri server akses ke repo GitHub (repo private)

Cara paling aman adalah *deploy key*: kunci khusus yang **hanya bisa membaca** satu repo ini.

```bash
ssh-keygen -t ed25519 -C "deploy colosagu" -f ~/.ssh/colosagu_deploy -N ""
cat ~/.ssh/colosagu_deploy.pub
```

1. Salin teks yang muncul (diawali `ssh-ed25519 ...`).
2. Di GitHub, buka repo → **Settings → Deploy keys → Add deploy key**. Tempel teksnya, **jangan** centang "Allow write access", lalu simpan.
3. Kembali ke Terminal:

```bash
cat >> ~/.ssh/config <<'EOF'
Host github-colosagu
  HostName github.com
  User git
  IdentityFile ~/.ssh/colosagu_deploy
  IdentitiesOnly yes
EOF
chmod 600 ~/.ssh/config
ssh -T github-colosagu      # jawab "yes"; muncul "successfully authenticated" = berhasil
```

### D2. Clone repo dan install library

```bash
cd ~
git clone git@github-colosagu:USERNAME/NAMA-REPO.git colosagu
cd ~/colosagu
git checkout main        # pastikan PR revamp sudah di-merge ke main

cd ~/colosagu/backend
composer install --no-dev --optimize-autoloader
```

`--no-dev` artinya library khusus pengembangan (test, dsb.) tidak ikut dipasang, jadi lebih ringan dan hemat inode.

### D3. Isi file `.env`

```bash
cp .env.example .env
nano .env
```

Ubah baris-baris berikut (yang tidak disebut biarkan seperti di `.env.example`):

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://api.colosagu.id

FRONTEND_URL=https://colosagu.id

ADMIN_NAME="Admin Colo Sagu"
ADMIN_EMAIL=email-admin-asli@contoh.id
ADMIN_PASSWORD=password-awal-yang-kuat

DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=USER_colosagu
DB_USERNAME=USER_colosagu
DB_PASSWORD=password-database-dari-langkah-C

PAYMENT_ENABLED=false

LOG_LEVEL=warning
```

Simpan dengan `Ctrl+O`, Enter, lalu keluar dengan `Ctrl+X`. Kunci file supaya hanya akun ini yang bisa membacanya:

```bash
chmod 600 .env
```

### D4. Kunci aplikasi, tabel database, akun admin

```bash
php artisan key:generate
php artisan migrate --seed --force
```

- `--force` dibutuhkan karena mode production.
- `--seed` **hanya membuat akun admin**. Data contoh `[Contoh] ...` tidak ikut, karena seeder contoh menolak jalan di production.

Setelah itu **kosongkan `ADMIN_PASSWORD`** di `.env`. Akunnya sudah dibuat, jadi password tidak perlu disimpan di file lagi:

```bash
nano .env        # ubah jadi: ADMIN_PASSWORD=
```

### D5. Izin folder (permission)

Laravel harus bisa menulis ke 3 folder ini. Kalau tidak, website mengeluarkan **error 500**.

```bash
cd ~/colosagu/backend
mkdir -p public/uploads
find storage bootstrap/cache public/uploads -type d -exec chmod 755 {} \;
find storage bootstrap/cache public/uploads -type f -exec chmod 644 {} \;

# Cek: 3 baris ini harus menampilkan "OK"
for d in storage/logs bootstrap/cache public/uploads; do touch "$d/.cek" && rm "$d/.cek" && echo "$d OK"; done
```

> **Jangan pakai `chmod 777`.** Di hosting seperti ini, PHP berjalan sebagai akun cPanel sendiri, jadi `755` sudah cukup. Izin `777` justru bisa membuat server menolak menjalankan PHP (error 500).

Cara lain lewat **File Manager**: klik kanan folder → **Change Permissions** → centang Read/Write/Execute untuk *User* dan Read/Execute untuk *Group* & *World* (= 755).

### D6. Simpan cache konfigurasi

```bash
php artisan optimize
```

> **Setiap kali `.env` diubah, jalankan lagi `php artisan optimize`.** Kalau tidak, perubahan tidak terpakai.

### D7. Tes API

```bash
curl -s https://api.colosagu.id/api/health
```

Hasilnya harus `{"status":"ok","database":"ok"}`. Selama SSL belum aktif (langkah F), coba dulu dengan `http://`.

> `storage:link` **tidak perlu** dijalankan. Gambar upload disimpan langsung di `public/uploads`, jadi tidak bergantung pada symlink.

---

## E. Build & upload frontend

Bagian ini dikerjakan **di laptop**, bukan di server.

### E1. Build

```bash
cd frontend
# Sekali saja: buat file alamat API untuk production
echo "VITE_API_URL=https://api.colosagu.id/api" > .env.production

npm ci
npm run build
```

Hasilnya ada di `frontend/dist/`: `index.html`, `.htaccess`, `assets/`, `images/`, dan favicon. `.env.production` tidak ikut ke git.

Cek bahwa build memakai alamat API yang benar:

```bash
grep -l "api.colosagu.id/api" dist/assets/*.js    # harus ada 1 file yang cocok
```

### E2. Upload

1. Kompres **isi** folder `dist` (bukan foldernya) jadi `dist.zip`. Di Windows: buka folder `dist`, pilih semua (`Ctrl+A`, termasuk `.htaccess`), lalu klik kanan → Compress to ZIP.
2. cPanel → **File Manager** → buka `/home/USER/colosagu.id`.
3. Klik **Settings** (kanan atas) → centang **Show Hidden Files (dotfiles)** supaya `.htaccess` terlihat.
4. Kalau ini update (bukan pemasangan pertama), **hapus folder `assets/` lama** dulu supaya file lama tidak menumpuk dan memakan inode.
5. **Upload** `dist.zip` → klik kanan → **Extract** → hapus `dist.zip`.
6. Pastikan di `colosagu.id/` ada `index.html`, `.htaccess`, dan `assets/`.

`.htaccess` frontend mengatur tiga hal:

- Semua alamat halaman (misalnya `/blog`, `/admin`) diarahkan ke `index.html`, supaya **tidak 404 saat di-refresh**.
- `http://` dipaksa ke `https://`.
- **`www.colosagu.id` diarahkan ke `colosagu.id`** dalam satu langkah.

Tidak ada nama domain yang ditulis di `.htaccess`; semua dibaca dari alamat yang diakses.

---

## F. Aktifkan SSL (AutoSSL)

1. cPanel → **SSL/TLS Status**.
2. Centang `colosagu.id`, `www.colosagu.id`, dan `api.colosagu.id`, lalu klik **Run AutoSSL**.
3. Tunggu sampai statusnya hijau (bisa beberapa menit; DNS harus sudah mengarah ke hosting).

`www.colosagu.id` juga **harus** punya SSL. Kalau tidak, pengunjung yang mengetik `www` akan melihat peringatan keamanan sebelum diarahkan.

---

## G. Checklist setelah deploy

| # | Cek | Hasil yang benar |
|---|---|---|
| 1 | Buka `https://api.colosagu.id/api/health` | `{"status":"ok","database":"ok"}` |
| 2 | Buka `https://api.colosagu.id/halaman-acak` | Halaman 404 polos, **tanpa** detail error (berarti `APP_DEBUG=false`) |
| 3 | Buka `https://api.colosagu.id/.env` | 404 (file rahasia tidak bisa diakses) |
| 4 | Buka `https://colosagu.id` | Halaman tampil. Bagian program, blog, dan galeri menampilkan isi atau "Belum ada ..." (bukan error) |
| 5 | Buka `http://www.colosagu.id/blog` | Langsung pindah ke `https://colosagu.id/blog` |
| 6 | Buka `https://colosagu.id/blog`, lalu tekan F5 | Tetap tampil (tidak 404) |
| 7 | Buka `https://colosagu.id/admin` | Diarahkan ke halaman login |
| 8 | Login dengan email & password admin | Masuk ke dashboard |
| 9 | Menu **Gallery** → tambah foto | Foto tampil di dashboard dan di beranda |
| 10 | Menu **Blog** → tulis artikel + gambar → publikasikan | Artikel dan gambarnya tampil di `/blog` |
| 11 | Menu **Ganti Password** | Ganti password awal dengan password baru |
| 12 | Bagian Donasi di beranda | Menampilkan "Donasi online segera hadir" |
| 13 | Tekan F12 → tab Console di beranda | Tidak ada error merah |

---

## H. Troubleshooting

| Gejala | Penyebab paling mungkin | Solusi |
|---|---|---|
| **Error 500** di `api.colosagu.id` | Folder tidak bisa ditulis, `.env` salah, atau `APP_KEY` kosong | 1) Lihat log: `tail -50 ~/colosagu/backend/storage/logs/laravel-$(date +%F).log`. 2) Ulangi [D5](#d5-izin-folder-permission). 3) Pastikan `APP_KEY` terisi. 4) Jalankan `php artisan optimize`. 5) Kalau log kosong, cek cPanel → **Errors** |
| Log berisi `Permission denied` atau `tempnam(): file created in the system's temporary directory` | `storage/` atau `bootstrap/cache/` tidak bisa ditulis | Ulangi [D5](#d5-izin-folder-permission) |
| Upload gambar gagal (pesan error di admin) | `public/uploads` tidak bisa ditulis, atau file > 5 MB / bukan JPG/PNG/WEBP | Ulangi [D5](#d5-izin-folder-permission); kecilkan atau ubah format gambar |
| Website tampil, tapi semua bagian "gagal dimuat", dan di Console ada tulisan **CORS** | `FRONTEND_URL` tidak sama persis dengan alamat website | Isi `FRONTEND_URL=https://colosagu.id` (tanpa `/` di akhir, `https` sesuai yang dipakai), lalu `php artisan optimize` |
| Website memanggil alamat API yang salah (mis. `localhost:8000`) | `.env.production` tidak dibuat saat build | Ulangi [E1](#e1-build) lalu upload ulang |
| Halaman **404 saat di-refresh** (`/blog`, `/admin`) | `.htaccess` frontend tidak ikut ter-upload | Aktifkan *Show Hidden Files*, pastikan `.htaccess` ada di `colosagu.id/` |
| Gambar tidak muncul (404) | `APP_URL` salah, atau folder `public/uploads` hilang | `APP_URL=https://api.colosagu.id`, lalu `php artisan optimize`; cek isi `public/uploads` |
| Gambar diblokir browser (*mixed content*) | `APP_URL` masih `http://` | Ganti ke `https://...`, lalu `php artisan optimize` |
| Bisa login, tapi langsung keluar lagi | Header `Authorization` tidak diteruskan server | Pastikan `backend/public/.htaccess` ada (bawaan Laravel sudah meneruskan header ini); hubungi support kalau masih terjadi |
| Perubahan `.env` tidak berpengaruh | Konfigurasi masih memakai cache lama | `php artisan optimize` |
| `composer install` gagal: *requires php ^8.3* | PHP di Terminal bukan 8.3 | Lihat [bagian B](#b-set-php-83) (alias PHP) |
| `git pull` gagal: *Permission denied (publickey)* | Deploy key belum terpasang atau salah | Ulangi [D1](#d1-beri-server-akses-ke-repo-github-repo-private) |
| "Terlalu banyak percobaan login" | Salah password 5x dalam 1 menit | Tunggu 1 menit |

**Darurat, butuh detail error:** set `APP_DEBUG=true`, jalankan `php artisan optimize`, lihat errornya, lalu **segera** kembalikan ke `false` dan jalankan `php artisan optimize` lagi. Selama `true`, detail error terlihat oleh semua pengunjung.

---

## I. Ganti domain nanti

Misalnya dari `colosagu.id` ke `colosagu.com`:

1. Tambah domain dan subdomain API baru ([A](#a-tambah-addon-domain--subdomain-api)), set PHP 8.3 ([B](#b-set-php-83)), lalu jalankan AutoSSL ([F](#f-aktifkan-ssl-autossl)). Document root boleh sama dengan yang lama.
2. Ubah `backend/.env`:
   ```env
   APP_URL=https://api.colosagu.com
   FRONTEND_URL=https://colosagu.com
   ```
   Kalau domain lama masih dipakai sementara, `FRONTEND_URL` bisa berisi dua domain: `https://colosagu.com,https://colosagu.id`.
3. `php artisan optimize`.
4. Di laptop: ubah `frontend/.env.production` → `VITE_API_URL=https://api.colosagu.com/api`, build ulang, lalu upload ([E](#e-build--upload-frontend)).
5. Kalau donasi online aktif: perbarui *Notification URL* di dashboard Midtrans.

Gambar di artikel dan galeri **ikut pindah otomatis**, karena database tidak menyimpan nama domain.

---

## J. Update ke versi baru

### Backend (di Terminal hosting)

```bash
cd ~/colosagu
git pull
cd backend
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan optimize
```

- `git pull` aman untuk gambar upload, karena `public/uploads` tidak dilacak git.
- `migrate --force` hanya menjalankan perubahan database yang baru. Data yang ada tidak dihapus.

### Frontend (di laptop, lalu upload)

```bash
git pull
cd frontend
npm ci
npm run build
```

Lalu ulangi [E2](#e2-upload). Jangan lupa hapus folder `assets/` lama sebelum extract.

### Kalau hanya mengubah teks di `site.ts`

Cukup update frontend (build ulang + upload). Backend tidak perlu disentuh.

---

## K. Backup & restore

Ada 3 hal yang harus di-backup. **Yang tidak ada di GitHub:**

| Apa | Di mana | Kenapa penting |
|---|---|---|
| Database | MySQL `USER_colosagu` | Semua artikel, program, video, event, donasi, akun admin |
| Gambar upload | `~/colosagu/backend/public/uploads/` | Foto galeri & gambar artikel. **Tidak ada di git** |
| File `.env` | `~/colosagu/backend/.env` | Password database, `APP_KEY`, key Midtrans. **Simpan di tempat aman, jangan dikirim lewat chat/email biasa** |

### Cara backup (Terminal)

```bash
mkdir -p ~/backups
cd ~/colosagu/backend
# Gambar upload
tar -czf ~/backups/uploads-$(date +%F).tar.gz -C public uploads
# Database (masukkan password database saat diminta)
mysqldump -u USER_colosagu -p USER_colosagu > ~/backups/db-$(date +%F).sql
# .env
cp .env ~/backups/env-$(date +%F).txt && chmod 600 ~/backups/env-*.txt
ls -lh ~/backups
```

Lalu **unduh** file-file di `~/backups` ke laptop atau Google Drive lewat File Manager (klik kanan → Download), dan hapus yang lama di server supaya tidak memakan kuota dan inode.

Alternatif tanpa Terminal:

- **Database:** cPanel → **phpMyAdmin** → pilih database → **Export** → Go.
- **Gambar:** File Manager → klik kanan `public/uploads` → **Compress** → Download.
- **Backup otomatis hosting:** cek menu **JetBackup** / **Backup** di cPanel, kalau tersedia di paket Niagahoster.

Saran jadwal: backup **sebelum setiap update**, dan rutin seminggu sekali.

### Cara restore

```bash
cd ~/colosagu/backend
# Gambar
tar -xzf ~/backups/uploads-YYYY-MM-DD.tar.gz -C public
# Database
mysql -u USER_colosagu -p USER_colosagu < ~/backups/db-YYYY-MM-DD.sql
# Lalu ulangi izin folder (D5) dan: php artisan optimize
```

---

## Lampiran: kenapa tidak perlu cron / queue

- Tidak ada pekerjaan latar belakang. Semua proses (simpan, upload, kirim ke Midtrans) selesai saat request itu juga (`QUEUE_CONNECTION=sync`).
- Token login yang kedaluwarsa dibersihkan otomatis setiap kali admin login.
- Log otomatis dihapus setelah 14 hari (`LOG_DAILY_DAYS`).

Yang bisa tertinggal hanya gambar yang di-upload di editor artikel tapi artikelnya **batal disimpan**. Jumlahnya kecil; kalau suatu saat ingin dibersihkan, hapus manual dari `public/uploads/blog/` file yang tidak dipakai artikel mana pun.
