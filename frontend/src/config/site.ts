/**
 * =====================================================================
 *  TEKS & INFO STATIS WEBSITE COLO SAGU — edit di file ini saja.
 * =====================================================================
 *
 * - Konten yang sering berubah (program, artikel, galeri, video, event
 *   donasi) TIDAK ada di sini; itu diatur dari dashboard admin.
 * - Isian yang dibiarkan kosong ("") otomatis DISEMBUNYIKAN di website.
 *   Contoh: kalau semua isian `contact` kosong, section "Hubungi Kami" dan
 *   menu "Kontak" tidak tampil.
 * - Format teks paragraf: **tebal** dan _miring_.
 * - Setelah mengubah file ini, build ulang frontend (npm run build) lalu
 *   upload ulang isi folder dist/.
 */

export const site = {
  name: "Colo Sagu Nusantara",

  hero: {
    badge: "Gerakan Ketahanan Pangan Papua",
    // Baris ke-2 ditampilkan dengan warna sorotan.
    titleLines: ["Membangun", "Ketahanan Pangan", "dari Alam Papua"],
    description:
      "Colo Sagu mengajak masyarakat Papua membudidayakan dan mengonsumsi sagu serta kekuatan budaya pangan lokal untuk menciptakan ketahanan pangan berkelanjutan.",
    primaryButton: "Dukung Misi Kami",
    secondaryButton: "Pelajari Lebih Lanjut",
  },

  about: {
    paragraphs: [
      '**Colo Sagu** secara harfiah terdiri dari dua suku kata yaitu _"colo"_ dan _"sagu"_. Kata "Colo" sendiri merupakan kata yang digunakan dalam bahasa sehari-hari di wilayah Indonesia Timur yang memiliki arti sama dengan "celup" atau "mencelupkan".',
      'Dan _"sagu"_ mengacu atau menunjukan pada pohon sagu secara keseluruhan atau hasil saripati dari pengolahan batang sagu. Dalam kebiasaan sehari-hari masyarakat Papua, Colo Sagu merupakan suatu cara mengonsumsi sagu bakar dengan cara dicelupkan ke dalam minuman panas atau hangat.',
      '**"Colo Sagu"** kemudian dijadikan brand untuk gerakan mengajak masyarakat Papua membudidayakan dan mengonsumsi sagu. Dan tidak terbatas hanya pada sagu, namun juga semua kekuatan budaya pangan lokal Papua, seperti umbi-umbian dan lain sebagainya yang tumbuh subur di tanah Papua.',
    ],
    missionTitle: "Misi Kami",
    mission:
      "Menciptakan ketahanan pangan secara lokal dan lebih luas ketahanan pangan secara nasional dengan mengacu pada kearifan budaya lokal di Papua dengan memperhatikan keberlangsungan lingkungan hidup atau alam.",
    // icon: Leaf | Users | Globe | Heart
    values: [
      { icon: "Leaf", title: "Budaya Pangan Lokal", description: "Melestarikan dan mengembangkan kearifan budaya pangan Papua yang berkelanjutan" },
      { icon: "Users", title: "Pemberdayaan Masyarakat", description: "Mengajak masyarakat Papua untuk membudidayakan sagu dan pangan lokal lainnya" },
      { icon: "Globe", title: "Ketahanan Pangan", description: "Menciptakan ketahanan pangan lokal dan nasional yang berkelanjutan" },
      { icon: "Heart", title: "Kelestarian Lingkungan", description: "Memperhatikan keberlangsungan lingkungan hidup dan alam Papua" },
    ],
  },

  programs: {
    subtitle: "Program dan inisiatif kami untuk membangun ketahanan pangan berkelanjutan di Papua",
    // Timeline DISEMBUNYIKAN sampai angkanya dikonfirmasi pihak Colo Sagu.
    // Ubah ke true untuk menampilkannya lagi.
    showTimeline: false,
    // PERLU DICEK: angka-angka di bawah berasal dari kode lama dan belum diverifikasi.
    timeline: [
      { year: "2023", title: "Peluncuran Gerakan Colo Sagu", description: "Memulai gerakan edukasi dan sosialisasi budaya pangan sagu di 5 kabupaten Papua" },
      { year: "2024", title: "Ekspansi Program Budidaya", description: "Mengembangkan program budidaya sagu modern dengan melibatkan 150 petani lokal" },
      { year: "2025", title: "Target Ketahanan Pangan", description: "Mencapai swasembada sagu di 15 kabupaten dan membentuk 50 komunitas petani" },
    ],
  },

  donation: {
    // Pilihan nominal cepat (hanya dipakai saat donasi online aktif).
    options: [
      { amount: 100_000, impact: "1 Keluarga", description: "Mendukung edukasi 1 keluarga tentang budaya pangan sagu" },
      { amount: 500_000, impact: "1 Petani", description: "Membantu pelatihan budidaya sagu untuk 1 petani" },
      { amount: 1_000_000, impact: "1 Kelompok", description: "Mendukung pembentukan 1 kelompok tani sagu" },
    ],
    comingSoonTitle: "Donasi online segera hadir",
    comingSoonText: "Kami sedang menyiapkan pembayaran donasi online. Terima kasih atas niat baik Anda untuk mendukung Colo Sagu.",
  },

  // ---- KONTAK — belum ada data asli, semua kosong = disembunyikan ----
  contact: {
    address: "", // contoh: "Jl. ..., Jayapura, Papua"
    addressNote: "", // contoh: "Kantor Pusat Colo Sagu Nusantara"
    phone: "", // contoh: "+62 812-xxxx-xxxx"
    phoneNote: "", // contoh: "Senin - Jumat, 08:00 - 17:00 WIT"
    email: "", // contoh: "info@colosagu.id"
    emailNote: "", // contoh: "Respon dalam 24 jam"
    hours: "", // contoh: "08:00 - 17:00 WIT"
    hoursNote: "", // contoh: "Senin sampai Jumat"
    // Link "embed" dari Google Maps (Bagikan → Sematkan peta → salin isi src="...")
    mapEmbedUrl: "",
  },

  // ---- SOSIAL MEDIA — kosong = ikon tidak ditampilkan ----
  social: {
    facebook: "", // contoh: "https://facebook.com/..."
    instagram: "", // contoh: "https://instagram.com/..."
    youtube: "https://www.youtube.com/@colosaguofficial",
  },

  footer: {
    description: "Membangun ketahanan pangan Papua yang berkelanjutan melalui pelestarian budaya pangan lokal dan pemberdayaan masyarakat.",
    madeWith: "Dibuat dengan ♥ untuk Papua",
  },
} as const;

/** true kalau minimal satu info kontak / peta sudah diisi. */
export const hasContactInfo = [
  site.contact.address,
  site.contact.phone,
  site.contact.email,
  site.contact.hours,
  site.contact.mapEmbedUrl,
].some((value) => value.trim() !== "");
