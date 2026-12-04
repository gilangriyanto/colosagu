# Audit Report — colo-sagu-profile-website

> **Catatan (setelah revamp dimulai):** laporan ini menggambarkan kondisi repo **sebelum** revamp. Path seperti `server/`, `backend-deploy/`, `src/...` merujuk ke struktur lama (sekarang `src/` ada di `frontend/src/`, dan `server/` sudah dihapus).

Tanggal audit: 4 Des 2026 · Branch: `feature/FE-complete-website` (HEAD `41fcb52`) · Mode: read-only (tidak ada file yang diubah selain laporan ini).

> Semua secret dalam laporan ini **disebut lokasinya saja**, isinya tidak ditampilkan.

---

## 1. Ringkasan

1. **Backend ada**: satu file Express + MySQL + Midtrans (`server/index.js`, ~700 baris), tanpa migration, tanpa auth, tanpa test. `backend-deploy/` adalah salinan lama yang sudah beda versi.
2. **Penyebab utama backend sering error sudah terbukti di lokal:** dua handler async (`/api/total-donations`, `/api/donations`) tidak punya `try/catch`. Satu error DB saja langsung **mematikan seluruh proses Node**, dan frontend memanggil `/api/total-donations` **tiap 10 detik dari setiap pengunjung**.
3. **Login admin palsu**: login dicek di browser dengan email/password yang di-hardcode (dan ikut ter-bundle di JS publik). Semua endpoint admin (CRUD users, blog, gallery, upload, donasi) **terbuka tanpa auth** untuk siapa pun.
4. Konfigurasi deploy saling bertentangan: guide bilang FE di shared hosting + API di `api.colosagu.id`, tapi kode FE produksi memanggil `/api` relatif (same-origin). Env loader membaca `../.env`, folder upload tidak dibuat, Midtrans sandbox/production bisa tidak cocok.
5. Rekomendasi: **rebuild backend secara terstruktur** (modular, auth JWT, validasi, migration, error handler), dengan mempertahankan skema DB & kontrak API yang sudah dipakai FE supaya FE tidak perlu dirombak total.

---

## 2. Arsitektur saat ini

### Struktur folder

| Folder/file | Isi | Status |
|---|---|---|
| `src/` | Source FE (Vite + React 18 + TS + Tailwind/shadcn, react-router, react-query (dipakai di 1 halaman saja), axios, Lexical editor) | **Source of truth FE** |
| `server/` | `index.js` (Express), `config.js`, `db_seed.sql`, `README_DB_SETUP.txt` | **Source of truth BE** (versi terbaru, 20 Agu 2025) |
| `backend-deploy/` | Hasil `deploy-subdomain.sh`: copy `server/*` + `package.json` root + `.env` + `ecosystem.config.js`, `nginx.conf`, `start.sh` | **Copy basi** — beda dari `server/` (lihat bawah). Ter-commit ke git, termasuk `.env` |
| `dist/` | Output `vite build` (14 Agu 2025) | Di-`.gitignore`, build lama |
| `frontend-deploy/` | Copy `dist/` + `.htaccess` | **Copy basi**, ter-commit. Bundle-nya identik dengan `dist/` (hanya `favicon.ico` beda) |
| `public/gallery`, `public/blog-images` | Gambar hasil upload runtime | Ter-commit ke git (file upload user ikut masuk repo) |
| `public/index.html` | File HTML nyasar berisi tag snap.js | Tidak dipakai Vite, sisa lama |

### `server/` vs `backend-deploy/` (diff `index.js`)

| Hal | `server/index.js` | `backend-deploy/index.js` |
|---|---|---|
| CORS origin | `colosagu.id`, `www.`, IP `31.97.187.17`, localhost | **placeholder `your-domain.com`** → origin produksi ditolak |
| Serve `dist/` + SPA fallback `*` | Aktif | Di-comment |
| `/api/blog-images/upload` + static `/blog-images` | Ada | **Tidak ada** → upload gambar blog 404 |
| Filter multer (image only, 10MB) | Ada | Tidak ada (semua file diterima) |
| `/api/donations` join nama event | Ada | Tidak |
| `package.json` | (pakai root) | Copy `package.json` **frontend** (react, radix, vite, dll — ~80 dependency yang tidak dipakai backend) |

### `frontend-deploy/` vs `dist/` vs `src/`
- `frontend-deploy/assets/index-2btkHg9B.js` == `dist/assets/index-2btkHg9B.js` → keduanya dibangun **sebelum** commit `e27f6e9 fix: blog and gallery` (20 Agu). Bundle itu tidak berisi editor Lexical/upload gambar blog. Jadi kalau `frontend-deploy/` yang di-upload, fitur blog terbaru tidak ikut.
- Build baru dari `src/` (dites ke folder scratchpad) berhasil dan menghasilkan bundle berbeda (`index-gjNV99cT.js`, 874 kB).

### Alur data

```
Browser (React SPA)
  ├─ dev : axios/fetch → "/api/..." (proxy Vite → localhost:3001) | Donate/Gallery: "http://localhost:3001/api/..."
  └─ prod: axios/fetch → "/api/..." (RELATIF, same-origin)          ← src/config/api.ts:6
        │
        ▼
Express server/index.js  (port 3001, tanpa auth, tanpa error handler)
  ├─ mysql2 pool → MySQL `colo_sagu_db` (skema dari db_seed.sql, tanpa migration)
  ├─ multer → disk: <cwd>/public/gallery, <cwd>/public/blog-images
  ├─ midtrans-client Snap → createTransaction
  └─ express.static(<cwd>/dist) + catch-all `*` → index.html
```

Ada **dua mode deploy yang bertentangan** di repo:
- **Mode A (DEPLOYMENT_GUIDE.md / deploy-subdomain.sh):** FE di shared hosting `colosagu.id`, API di VPS `api.colosagu.id`. → **Tidak akan jalan** dengan kode FE sekarang karena FE produksi memanggil `/api` relatif ke shared hosting.
- **Mode B (commit `72a5afc root domain`):** `server/index.js` di VPS (IP `31.97.187.17`) menyajikan `dist/` + API sekaligus di `colosagu.id`. → Ini yang paling cocok dengan kode FE saat ini.

**❓ Pertanyaan:** mode mana yang sekarang live di production? Banyak temuan di bagian 5 & 7 tergantung jawabannya.

### Skema DB (`server/db_seed.sql`)
Tabel: `users`, `donation_events`, `donations` (FK ke event), `gallery`, `videos`, `programs`, `blog_posts`. Tidak ada migration/versioning; hanya `CREATE TABLE IF NOT EXISTS` + data contoh. `README_DB_SETUP.txt` masih berisi skema `donations` versi lama (tanpa `event_id`) — kalau ada yang setup pakai file itu, query `/api/donate` akan gagal.

---

## 3. Status fitur

Legenda: ✅ jalan penuh · ⚠️ sebagian / bermasalah · ❌ rusak / belum ada

| Fitur | FE | BE | Terhubung? | Status | Catatan |
|---|---|---|---|---|---|
| Login admin | `AdminLogin.tsx`, `AuthContext.tsx` | **Tidak ada endpoint login** | ❌ | ❌ | Login dummy di client, kredensial hardcode (`AuthContext.tsx:52`). Tabel `users` tidak pernah dipakai untuk login. |
| Proteksi halaman admin | `ProtectedRoute.tsx` | Tidak ada middleware | ❌ | ❌ | Hanya cek `localStorage.user` ada/tidak. Bisa di-bypass dengan set localStorage manual; API-nya pun terbuka langsung. |
| Dashboard admin (shell) | `AdminDashboard.tsx` | — | — | ✅ | Hanya UI tab; tidak ada statistik dari API selain di tabel donasi. |
| Donasi (form + Midtrans Snap) | `Donate.tsx` | `POST /api/donate`, `/api/active-event`, `/api/total-donations` | ✅ | ⚠️ | Donasi disimpan **langsung berstatus `settlement`** sebelum dibayar (`server/index.js:206-209`) → total donasi menggelembung. snap.js sandbox di-hardcode (`index.html:34-37`) sedangkan BE pakai production kalau `NODE_ENV=production`. |
| Callback Midtrans | — | `POST /api/midtrans-callback` | (dipanggil Midtrans) | ⚠️ | Tidak verifikasi `signature_key` → siapa pun bisa ubah status donasi. URL notifikasi di dashboard Midtrans belum diketahui (❓). |
| Admin: daftar donasi | `DonasiTable.tsx` | `GET /api/donations` | ✅ | ⚠️ | Read-only (memang wajar). Handler tanpa try/catch → **crash server** saat DB error. Data publik tanpa auth (nama & nominal donatur). |
| Event donasi CRUD | `EventsTable.tsx` | `GET/POST/PUT/DELETE /api/events` | ✅ | ⚠️ | CRUD lengkap. Edit: tanggal dari mysql2 berupa ISO UTC (`2024-12-31T17:00:00.000Z`) dimasukkan ke `<input type="date">` → field kosong/salah hari (perlu verifikasi dengan DB). Delete event yang punya donasi gagal karena FK (pesan error kurang jelas). |
| Users CRUD | `UsersTable.tsx` | `GET/POST/PUT/DELETE /api/users` | ✅ | ⚠️ | CRUD lengkap tapi **password disimpan plaintext** (`server/index.js:348-351`) dan tidak dipakai untuk login. `GET /api/users` membuka email semua admin ke publik. |
| Galeri (publik) | `Donate.tsx` (4 foto), `GalleryPage.tsx` | `GET /api/gallery` | ✅ | ⚠️ | Jalan kalau mode B. Di mode A, URL `/gallery/xxx` mengarah ke shared hosting, sedangkan file upload tersimpan di VPS → gambar baru 404. |
| Galeri admin + upload | `GalleryTable.tsx` | `GET/POST/PUT/DELETE /api/gallery`, `POST /api/gallery/upload` | ✅ | ⚠️ | CRUD lengkap. Hapus item tidak menghapus file di disk. Upload ke `<cwd>/public/gallery` — folder **tidak dibuat otomatis** (lihat Bug #6). Batas FE 5MB vs BE 10MB (tidak konsisten, minor). |
| Video CRUD | `VideosTable.tsx`, `Donate.tsx` | `/api/videos` CRUD | ✅ | ✅ | Jalan. Seed berisi URL YouTube contoh (`example1`) yang tidak valid. |
| Program CRUD | `ProgramsTable.tsx`, `Programs.tsx`, `AllPrograms.tsx` | `/api/programs` CRUD | ✅ | ✅ | Jalan. Icon dipetakan ke 4 ikon saja (fallback). |
| Blog list (publik) | `BlogListPage.tsx`, `Donate.tsx` | `GET /api/blog-posts` | ✅ | ⚠️ | `BlogListPage` **tidak memfilter `is_published`** → draft ikut tampil (`BlogListPage.tsx:39`). API juga mengembalikan draft ke publik. |
| Blog detail | `BlogDetailPage.tsx` | `GET /api/blog-posts` (semua lalu filter di client) | ⚠️ | ⚠️ | Fallback ke `GET /api/blog-posts/:id` yang **tidak ada** di BE (`BlogDetailPage.tsx:74`). Ambil seluruh tabel (LONGTEXT) untuk menampilkan 1 artikel. |
| Blog admin CRUD + editor | `BlogPostsTable.tsx` + Lexical | `/api/blog-posts` CRUD | ✅ | ⚠️ | CRUD jalan. Konten disimpan sebagai JSON Lexical; data seed berupa HTML → dirender via `dangerouslySetInnerHTML` (XSS, lihat Keamanan). Toolbar heading H1–H3 **tidak muncul** (bug prop `level` vs `levels`, `block-format-toolbar.tsx:12-14`). |
| Upload gambar blog | `image-upload-dialog.tsx`, `images-plugin.tsx` | `POST /api/blog-images/upload` | ✅ (server/) | ⚠️ | Ada di `server/`, **tidak ada** di `backend-deploy/`. Folder `public/blog-images` tidak dibuat otomatis. Tidak ada kolom `cover_image` di `blog_posts`. |
| Konten landing (Hero, About, Contact, Footer, timeline) | Komponen statis | — | ❌ (hardcode) | ⚠️ | Semua teks hardcode di FE. Contact hanya info statis (tidak ada form kirim pesan). Email footer `info@colosagu.org` vs domain `colosagu.id` (❓ mana yang benar?). Meta `og:image`/`twitter:*` masih default Lovable (`index.html:21-27`). |

---

## 4. Mapping API FE ↔ BE

Base URL FE: dev `http://localhost:3001` (hanya lewat `API_ENDPOINTS`), selain itu path relatif `/api/...` (proxy Vite di dev, same-origin di prod). **Tidak ada endpoint yang butuh auth** di BE.

| Method | Path | Fungsi | Auth di BE | Dipanggil FE dari | Status |
|---|---|---|---|---|---|
| GET | `/api/active-event` | Event donasi aktif | ❌ | `Donate.tsx:180` | ✅ cocok (404 jika tidak ada event — FE handle) |
| POST | `/api/donate` | Buat transaksi Snap + simpan donasi | ❌ | `Donate.tsx:208` | ✅ cocok (`{name, amount}` → `{snapToken}`); logika status salah |
| GET | `/api/donations` | List donasi + nama event | ❌ (harusnya admin) | `DonasiTable.tsx:24` | ✅ cocok; **crash server saat DB error** |
| GET | `/api/total-donations` | Total donasi event aktif | ❌ | `Donate.tsx:120` (polling 10 dtk, `:193`) | ✅ cocok; **crash server saat DB error** |
| POST | `/api/midtrans-callback` | Webhook Midtrans | ❌ (tanpa signature) | Midtrans (FE punya konstanta tak terpakai) | ⚠️ |
| GET/POST | `/api/users` | List / buat user | ❌ (harusnya admin) | `UsersTable.tsx:34,121` | ✅ cocok; password plaintext |
| PUT/DELETE | `/api/users/:id` | Edit / hapus user | ❌ | `UsersTable.tsx:120,88` | ✅ cocok |
| GET/POST | `/api/events` | List / buat event | ❌ | `EventsTable.tsx:39,150` | ✅ cocok |
| PUT/DELETE | `/api/events/:id` | Edit / hapus event | ❌ | `EventsTable.tsx:149,122` | ⚠️ format tanggal (lihat Bug #11) |
| GET/POST | `/api/gallery` | List / buat item galeri | ❌ | `GalleryPage.tsx:33`, `Donate.tsx:132`, `GalleryTable.tsx:36,121` | ✅ cocok |
| PUT/DELETE | `/api/gallery/:id` | Edit / hapus | ❌ | `GalleryTable.tsx:120,96` | ✅ cocok |
| POST | `/api/gallery/upload` | Upload file (field `image`) → `{url}` | ❌ | `GalleryTable.tsx:153` | ✅ cocok |
| POST | `/api/blog-images/upload` | Upload gambar blog → `{url,fileSize,fileType,success}` | ❌ | `image-upload-dialog.tsx:28`, `images-plugin.tsx:111` | ⚠️ hanya di `server/`, **tidak ada di `backend-deploy/`** |
| GET/POST/PUT/DELETE | `/api/videos[/:id]` | CRUD video | ❌ | `VideosTable.tsx:61,78,81,97`, `Donate.tsx:146` | ✅ cocok |
| GET/POST/PUT/DELETE | `/api/programs[/:id]` | CRUD program | ❌ | `ProgramsTable.tsx:87,104,107,123`, `Programs.tsx:41`, `AllPrograms.tsx:60` | ✅ cocok |
| GET/POST/PUT/DELETE | `/api/blog-posts[/:id]` | CRUD blog | ❌ | `BlogPostsTable.tsx:96,117,120,136`, `BlogListPage.tsx:20`, `BlogDetailPage.tsx:22`, `Donate.tsx:160` | ✅ cocok |
| **GET** | **`/api/blog-posts/:id`** | — | — | `BlogDetailPage.tsx:74` | ❌ **tidak ada di BE**; tertangkap catch-all `*` → balas `index.html` status 200 → `response.json()` gagal |
| **POST** | **`/api/auth/login`** (atau sejenis) | — | — | (tidak dipanggil; login dummy) | ❌ **tidak ada sama sekali** |
| GET | `*` | Serve `dist/index.html` | — | browser | ⚠️ juga menelan route `/api/*` yang tidak ada (terbukti: `/api/does-not-exist` → 200 HTML) |

Endpoint BE yang tidak dipakai FE: hanya `/api/midtrans-callback` (memang untuk Midtrans). Konstanta tak terpakai di FE: `API_ENDPOINTS.DONATIONS/EVENTS/USERS/GALLERY_UPLOAD/...` (sebagian besar komponen admin pakai string literal, bukan konstanta), `MIDTRANS_CONFIG` (`api.ts:38-43`, di-import tapi tidak dipakai).

---

## 5. Daftar bug / error (urut paling kritis)

| # | Severity | Lokasi | Masalah | Dampak |
|---|---|---|---|---|
| 1 | 🔴 Kritis | `server/index.js:227-238`, `:241-254` | Handler async **tanpa try/catch**. Express 4 tidak menangkap promise rejection → `unhandledRejection` → Node v15+ **exit**. **Terbukti di lokal**: `GET /api/total-donations` saat DB tidak tersedia mematikan proses. | Satu gangguan DB (restart MySQL, koneksi putus, max connections, password salah) = seluruh API mati. FE memanggil endpoint ini tiap 10 detik per pengunjung (`Donate.tsx:193`) → di bawah PM2 jadi **crash-restart loop**. |
| 2 | 🔴 Kritis | `server/config.js:8` | `dotenv.config({ path: "../.env" })` — membaca `.env` **satu folder di atas** `config.js`. Di `backend-deploy/` (dan di VPS) `.env` diletakkan di folder yang sama → **tidak terbaca**, lalu diam-diam fallback ke default (`root`/password kosong/Midtrans sandbox). | DB auth gagal → memicu Bug #1. Atau Midtrans pakai key yang salah. Hasilnya tergantung struktur folder di server (lihat bagian 7, perlu verifikasi). |
| 3 | 🔴 Kritis | `src/contexts/AuthContext.tsx:51-57`; `server/index.js` (seluruh file) | Tidak ada auth: login dummy di client, tidak ada endpoint login, tidak ada middleware. | Siapa pun bisa CRUD users/blog/gallery/program/event dan upload file lewat `curl`. Detail di bagian 6. |
| 4 | 🔴 Kritis | `src/config/api.ts:6` vs `DEPLOYMENT_GUIDE.md` | Di produksi `API_BASE_URL = ""` (relatif), padahal guide men-deploy API di `api.colosagu.id`. Tidak ada `VITE_API_URL`. | Dengan mode subdomain, semua call `/api/*` jatuh ke shared hosting → `.htaccess` membalas `index.html` → semua data kosong / error parse. |
| 5 | 🔴 Kritis | `server/index.js:206-209` | Donasi di-insert dengan status `settlement` saat token Snap dibuat (belum dibayar). Kalau user menutup popup, Midtrans tidak mengirim notifikasi → status tetap `settlement`. | Total donasi publik & statistik admin **tidak akurat** (menghitung donasi yang tidak pernah dibayar). |
| 6 | 🟠 Tinggi | `server/index.js:78-92` | Multer `destination` berupa function → multer **tidak membuat folder**. `backend-deploy/` tidak punya `public/gallery` / `public/blog-images`. | Upload di VPS gagal `ENOENT` (500) kalau foldernya belum dibuat manual. |
| 7 | 🟠 Tinggi | `config.js:19`, `index.html:34-37`, `src/config/api.ts:39-41` | Mode Midtrans tidak konsisten: BE `isProduction = NODE_ENV === "production"` (PM2 set `production`), FE snap.js **selalu sandbox** dengan client key sandbox hardcode. | Token production dibuka di snap.js sandbox (atau key sandbox dipakai di mode production) → pembayaran gagal. |
| 8 | 🟠 Tinggi | `backend-deploy/index.js:28-29` dll. | `backend-deploy/` basi: CORS placeholder `your-domain.com`, tanpa endpoint upload blog, tanpa filter file. | Kalau folder ini yang di-deploy: semua request dari `https://colosagu.id` ditolak CORS (error 500 HTML), upload blog 404. |
| 9 | 🟠 Tinggi | `server/index.js` (tidak ada error middleware); `:37` | Tidak ada error handler. Error CORS/multer dibalas halaman HTML Express **berisi stack trace + path file server** (terbukti di lokal). | Kebocoran info; FE menerima HTML bukan JSON. |
| 10 | 🟠 Tinggi | `server/index.js:702-704` | Catch-all `app.get("*")` juga menangkap `/api/...` yang tidak ada → 200 + HTML. | Bug API tersembunyi (contoh: `GET /api/blog-posts/:id`). |
| 11 | 🟡 Sedang | `EventsTable.tsx:110`, `server/index.js:59-68` | mysql2 tanpa `dateStrings`: kolom `DATE` dikirim sebagai ISO UTC (bergeser 1 hari di WIB). Form edit memasukkan string ISO ke `<input type="date">`. | Tanggal event tampil/tersimpan salah, atau form edit kosong. (Perlu verifikasi dengan DB nyata.) |
| 12 | 🟡 Sedang | `package.json` | `axios` dipakai di 10+ file tapi **tidak terdaftar** sebagai dependency; hanya ter-install sebagai dependency transitif `midtrans-client`. | Upgrade/hapus `midtrans-client` bisa merusak build FE. |
| 13 | 🟡 Sedang | `BlogDetailPage.tsx:22,74` | Fallback ke endpoint yang tidak ada; ambil semua post untuk 1 artikel. | Lambat seiring bertambahnya artikel; fallback selalu gagal. |
| 14 | 🟡 Sedang | `BlogListPage.tsx:39`; `server/index.js:628-640` | Draft (`is_published = 0`) tampil di halaman blog publik & dikembalikan API publik. | Konten belum siap bocor. |
| 15 | 🟡 Sedang | `block-format-toolbar.tsx:12-14` vs `format-heading.tsx:9` | `<FormatHeading level={1}>` padahal props-nya `levels: []` → render kosong. | Opsi Heading 1–3 tidak muncul di editor. (Juga error `tsc`.) |
| 16 | 🟡 Sedang | `server/README_DB_SETUP.txt` | Skema `donations` lama tanpa `event_id`. | Kalau dipakai, `/api/donate` gagal insert. |
| 17 | 🟡 Sedang | `GalleryTable.tsx:96`; `server/index.js:482-492` | Hapus galeri tidak menghapus file; upload yang tidak jadi disimpan jadi file yatim. | Disk VPS penuh pelan-pelan. File upload juga ikut ter-commit ke git (`public/gallery`, `public/blog-images`). |
| 18 | 🟢 Rendah | `npx tsc --noEmit -p tsconfig.app.json` | **11 error TypeScript** (`LexicalRenderer.tsx` ×8 properti `children`, `block-format-toolbar.tsx` ×3). `strict: false`. Build Vite tetap lolos karena Vite tidak type-check. | Bug tipe tidak ketahuan saat build. |
| 19 | 🟢 Rendah | `npx eslint .` | **56 problem (39 error, 17 warning)** — mayoritas `no-explicit-any` di tabel admin, `no-empty`, `exhaustive-deps`. | Kualitas kode. |
| 20 | 🟢 Rendah | `vite build` | Bundle utama 874 kB (gzip 268 kB), tanpa code-split; admin + Lexical ikut termuat di landing page. Browserslist DB 26 bulan. | Performa landing page. |
| 21 | 🟢 Rendah | `LexicalRenderer.tsx` | `key={node.version}` (selalu `1`) → React key duplikat. Banyak `console.log` debug di komponen publik & server (mis. log seluruh isi tabel tiap request). | Warning React, log server membengkak. |

---

## 6. Masalah keamanan

| # | Severity | Lokasi | Masalah |
|---|---|---|---|
| S1 | 🔴 | `.env`, `backend-deploy/.env` | **File `.env` ter-commit ke git** (ada di history sejak commit `114bba7`, 4 commit). `.gitignore` tidak memuat `.env`. Berisi key Midtrans & kredensial MySQL. Repo ada di GitHub — kalau repo publik / pernah publik, anggap semua secret ini **bocor**. `deploy-subdomain.sh:25` juga menyalin `.env` ke folder deploy yang ikut di-commit. |
| S2 | 🔴 | `src/contexts/AuthContext.tsx:52` | Email & password admin di-hardcode dan **ikut ter-bundle di JS publik** (terverifikasi ada di `frontend-deploy/assets/index-2btkHg9B.js`). Siapa pun yang buka DevTools bisa login. |
| S3 | 🔴 | `server/index.js` (semua route) | Tidak ada middleware auth. Semua endpoint tulis/hapus dan upload terbuka publik. `GET /api/users` membuka email admin; `GET /api/donations` membuka nama & nominal donatur. |
| S4 | 🔴 | `server/index.js:257-328` | Webhook Midtrans tanpa verifikasi `signature_key` (SHA512 order_id+status_code+gross_amount+server_key) → siapa pun bisa memalsukan status donasi. |
| S5 | 🟠 | `server/index.js:348-351`, `:363-367` | Password user disimpan **plaintext**. (Seed menyebut bcrypt, tapi API tidak meng-hash dan tidak ada yang membandingkan.) |
| S6 | 🟠 | `server/config.js:13-17`, `src/config/api.ts:40`, `index.html:36`, `public/index.html`, `README.md:82` | Key Midtrans (sandbox) dan merchant ID di-hardcode sebagai fallback/konfigurasi. Server key tidak boleh ada di repo meskipun sandbox. |
| S7 | 🟠 | `LexicalRenderer.tsx:138` | Konten blog yang bukan JSON dirender via `dangerouslySetInnerHTML`. Karena API blog terbuka tanpa auth, siapa pun bisa menyuntik HTML/JS → **stored XSS** di halaman artikel. |
| S8 | 🟠 | `server/index.js:87-106` | Validasi upload hanya cek `mimetype` dari client; ekstensi diambil dari nama file asli. File `.html`/`.svg` dengan `Content-Type: image/png` bisa diupload lalu disajikan dari domain yang sama (XSS). `backend-deploy` malah tanpa filter sama sekali. |
| S9 | 🟡 | `server/index.js:37`, tidak ada error handler | Stack trace + path file server tampil di response error. |
| S10 | 🟡 | `ProtectedRoute.tsx` | Proteksi hanya client-side (`localStorage`). Tidak ada token/sesi yang divalidasi server. |
| S11 | 🟡 | Server umum | Tidak ada rate limiting (login/donate/upload), tidak ada `helmet`, nginx hanya `listen 80` (HTTPS tergantung setup manual). |

---

## 7. Dugaan penyebab utama backend sering error

Urutan dari yang paling mungkin:

1. **Crash proses karena promise rejection tak tertangani (Bug #1)** — sudah terbukti. Setiap kali MySQL lambat/putus/kredensial salah, request ke `/api/total-donations` (dipanggil tiap 10 detik oleh setiap pengunjung) atau `/api/donations` mematikan Node. PM2 me-restart, lalu crash lagi → user melihat 502 dari nginx / API "kadang jalan kadang mati".
2. **`.env` tidak terbaca di server (Bug #2)** — `config.js` membaca `../.env`. Hasil `scp -r backend-deploy/ ...:/var/www/api.colosagu.id/` tergantung apakah folder tujuan sudah ada:
   - kalau belum ada → file ada langsung di `/var/www/api.colosagu.id/`, dan `.env` dibaca dari `/var/www/.env` → **tidak ketemu** → fallback `root` tanpa password → semua query DB gagal → memicu #1.
   - kalau sudah ada → file masuk ke `/var/www/api.colosagu.id/backend-deploy/`, `.env` dibaca dari `/var/www/api.colosagu.id/.env` → cocok dengan guide, tapi `./start.sh` dijalankan dari folder yang salah.
   - **Cek di server:** log PM2 baris `[dotenv] injecting env (N) from ...` — kalau `N = 0` atau tidak muncul, env tidak terbaca.
3. **Yang di-deploy adalah build/kode basi** — `backend-deploy/` dan `frontend-deploy/` tidak diregenerasi setelah perubahan terakhir (CORS placeholder, tanpa endpoint upload blog). Tidak ada versi/commit hash yang tercatat saat deploy, jadi tidak ketahuan versi mana yang live.
4. **Mismatch arsitektur FE ↔ API (Bug #4)** — kalau mode subdomain dipakai, FE tidak pernah memanggil `api.colosagu.id`.
5. **Midtrans production vs sandbox (Bug #7)** — `/api/donate` selalu 500 "Gagal membuat transaksi Midtrans" kalau key dan mode tidak cocok.
6. **Folder upload tidak ada (Bug #6)** — upload gagal 500 di server baru.
7. **`npm install` di server memakai `package.json` frontend** (~80 dependency termasuk Vite/React/Lexical) — install lama dan rapuh di VPS kecil; `max_memory_restart: 1G` + build di server bisa memicu OOM.

Proses deploy saat ini (ringkas): `deploy-subdomain.sh` → `npm run build` → copy ke `frontend-deploy/` & `backend-deploy/` → upload manual (cPanel + `scp`) → `.env` dibuat manual → `start.sh` (`npm install` + `pm2 start` + `pm2 startup` yang output-nya perlu dijalankan manual pakai sudo) → nginx manual (HTTP saja, tanpa SSL). Semuanya manual tanpa checklist verifikasi (health check, versi, log).

---

## 8. Rekomendasi revamp

### Keputusan: **rebuild backend** (bukan sekadar tambal), FE dibenahi bertahap

Alasan:
- Backend cuma ~700 baris di satu file, tanpa auth, tanpa validasi, tanpa error handling, tanpa test. Hampir setiap route perlu disentuh (auth + try/catch + validasi), jadi biaya menambal ≈ biaya menulis ulang dengan struktur yang benar.
- Skema DB sederhana dan masih bisa dipakai → **pertahankan skema & kontrak endpoint** (`/api/...` + bentuk response sekarang) supaya FE tidak perlu dirombak. Tinggal tambah endpoint login, `GET /api/blog-posts/:id`, filter publik vs admin.
- FE secara umum layak dipertahankan (UI sudah jadi); yang perlu dibenahi adalah lapisan API client & auth.

Saran stack backend (❓ perlu persetujuan): tetap Node + Express (atau Fastify) + MySQL, ditambah: router modular, middleware auth JWT (bcrypt untuk password), validasi (zod), error handler terpusat, migration (mis. Knex/Drizzle/Prisma), `helmet` + rate limit, upload ke folder yang dikonfigurasi lewat env (atau object storage).

### Urutan prioritas

**P0 — Darurat (lakukan dulu, bahkan sebelum revamp):**
1. **Rotasi semua secret** yang pernah ter-commit (password MySQL, key Midtrans), lalu keluarkan `.env` dari git (`.gitignore` + `git rm --cached`) dan buat `.env.example`. Pertimbangkan membersihkan history kalau repo publik.
2. Ganti password admin yang di-hardcode (`admin123`) di mana pun dipakai.
3. Kalau backend lama masih live dan perlu tetap jalan sambil menunggu rebuild: tambahkan try/catch di `/api/donations` & `/api/total-donations` + handler `process.on('unhandledRejection')` + error middleware JSON. Ini perbaikan kecil yang langsung menghentikan crash loop.

**P1 — Fondasi backend baru:**
4. Struktur proyek backend terpisah (`server/` dengan `package.json` sendiri), config lewat env yang divalidasi saat start (gagal start kalau env kurang, jangan fallback diam-diam).
5. Auth: `POST /api/auth/login` (bcrypt + JWT, cookie httpOnly atau Bearer), `GET /api/auth/me`, middleware `requireAdmin` di semua route tulis & data sensitif (users, donations).
6. Migration DB + seed terpisah; perbaiki tipe tanggal (`dateStrings`) dan tambah kolom yang dibutuhkan (mis. `slug`, `cover_image` untuk blog).
7. Endpoint publik terpisah dari admin: `GET /api/blog-posts` (published saja) + `GET /api/blog-posts/:id|:slug`; admin dapat semua.
8. Upload: buat folder otomatis, validasi magic bytes + whitelist ekstensi, nama file acak, hapus file saat item dihapus, base URL gambar dari env.

**P2 — Donasi/Midtrans:**
9. Simpan donasi sebagai `pending`, update hanya lewat webhook yang **diverifikasi signature**; total hanya dari `settlement`/`capture`.
10. Satu sumber konfigurasi mode Midtrans (`MIDTRANS_IS_PRODUCTION`) untuk BE, dan FE memuat snap.js + client key dari `VITE_MIDTRANS_CLIENT_KEY` / `VITE_MIDTRANS_ENV`.

**P3 — Frontend:**
11. Satu API client (`src/lib/api.ts`) dengan `VITE_API_URL`, interceptor token, dan react-query untuk semua fetch (ganti `useEffect + axios` manual). Daftarkan `axios` di `package.json`.
12. `AuthContext` pakai endpoint login/me; `ProtectedRoute` validasi ke server.
13. Fix bug tsc (11 error), toolbar heading, filter draft, render konten blog tanpa `dangerouslySetInnerHTML` (atau sanitasi dengan DOMPurify).
14. Code-split route admin/editor (`React.lazy`) supaya landing page ringan. Ganti meta OG Lovable.

**P4 — Deploy & operasional:**
15. Pilih **satu** arsitektur deploy dan hapus yang lain (rekomendasi: semua di VPS — nginx menyajikan `dist/` statis + reverse proxy `/api` ke Node; satu domain, tanpa CORS, HTTPS via certbot).
16. Hapus `backend-deploy/`, `frontend-deploy/`, `public/index.html` dari repo; build dilakukan saat deploy (script atau GitHub Actions), bukan di-commit.
17. Folder upload di luar folder kode (mis. `/var/www/colosagu-uploads`), tidak masuk git, ikut di-backup.
18. Endpoint `GET /api/health` (cek DB), log PM2 dengan rotasi, dan checklist deploy (pull → install → migrate → build → `pm2 reload` → health check).

---

## Lampiran A — Variabel environment

| Variabel | Dipakai di | Ada di `.env`? | Catatan |
|---|---|---|---|
| `MYSQL_HOST/PORT/USER/PASSWORD/DATABASE` | `server/config.js` | ✅ | Nilai `MYSQL_PORT` & `MYSQL_PASSWORD` sedang dimodifikasi (belum di-commit) di working tree |
| `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_MERCHANT_ID` | `server/config.js` | ✅ | `MERCHANT_ID` dan `CLIENT_KEY` di BE tidak benar-benar diperlukan Snap server-side |
| `PORT` | `server/config.js` | ❌ (default 3001, PM2 set 3001) | OK |
| `NODE_ENV` | `server/config.js` (menentukan mode Midtrans) | ❌ (PM2 set `production`) | Mengikat mode Midtrans ke `NODE_ENV` — sebaiknya variabel sendiri |
| `VITE_*` | — | — | **FE tidak memakai env sama sekali.** Yang dibutuhkan: `VITE_API_URL`, `VITE_MIDTRANS_CLIENT_KEY`, `VITE_MIDTRANS_ENV` |
| (belum ada) | — | — | Untuk rebuild: `JWT_SECRET`, `CORS_ORIGINS`, `UPLOAD_DIR`, `PUBLIC_BASE_URL`, `MIDTRANS_IS_PRODUCTION` |

CORS (`server/index.js:22-32`): mengizinkan `colosagu.id`/`www` (http & https), IP `31.97.187.17`, dan localhost. **Tidak** mengizinkan origin lain (OK), tapi origin yang ditolak menghasilkan 500 + stack trace, bukan 403. `backend-deploy` masih placeholder.

## Lampiran B — Apa yang dijalankan saat audit

| Perintah | Hasil |
|---|---|
| `npm install` | Tidak dijalankan — `node_modules` sudah ada (Node v22.16.0, npm 10.9.2) |
| `npx tsc --noEmit -p tsconfig.app.json` | ❌ exit 2, 11 error (lihat Bug #18) |
| `npx eslint .` | ❌ 56 problem (39 error, 17 warning) |
| `npx vite build --outDir <scratchpad>` | ✅ sukses 19 dtk; warning chunk > 500 kB. Di-build ke folder sementara supaya `dist/` asli tidak tertimpa |
| `PORT=3099 node server/index.js` (tanpa MySQL) | Server start. `GET /api/gallery|programs|blog-posts|active-event` → 500 JSON. `GET /api/blog-posts/1` → 200 HTML. **`GET /api/total-donations` → proses crash** (`ECONNREFUSED 127.0.0.1:3306`, unhandled). CORS origin asing → 500 HTML + stack trace. Upload non-gambar → 500 HTML + stack trace. |
| MySQL lokal | Tidak tersedia (port 3306 tidak listen, tidak ada service). Untuk tes CRUD penuh dibutuhkan MySQL 8 / MariaDB + import `server/db_seed.sql`. Endpoint donasi butuh key Midtrans sandbox. |

## Lampiran C — Asumsi & pertanyaan terbuka

1. Mode deploy mana yang live sekarang: monolith di VPS (`server/` menyajikan `dist/`) atau FE shared hosting + `api.colosagu.id`?
2. Apakah repo GitHub `abdulaziz27/colo-sagu-profile-website` publik? (Menentukan seberapa mendesak rotasi secret & pembersihan history.)
3. Apakah Midtrans sudah production atau masih sandbox? URL notifikasi apa yang terdaftar di dashboard Midtrans?
4. Apakah ada akses ke log PM2/nginx di server? Itu bisa memastikan dugaan #1 & #2 di bagian 7.
5. Domain email resmi: `colosagu.org` atau `colosagu.id`?
6. Apakah tabel `users` memang untuk multi-admin (perlu role?) atau cukup satu admin?
7. Konten landing (Hero/About/timeline/Contact) perlu bisa diedit dari CMS, atau tetap hardcode?
8. Bug tanggal event (#11) disimpulkan dari perilaku default mysql2 + kode FE; belum dites dengan DB nyata.
