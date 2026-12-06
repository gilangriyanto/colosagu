<?php

namespace Database\Seeders;

use App\Models\BlogPost;
use App\Models\DonationEvent;
use App\Models\Program;
use App\Models\Video;
use Illuminate\Database\Seeder;
use RuntimeException;

/**
 * Contoh konten untuk uji coba di LOKAL saja. Tidak ikut `migrate --seed`.
 * Jalankan manual: php artisan db:seed --class=DemoContentSeeder
 * Semua judul diberi awalan "[Contoh]" supaya jelas bukan konten asli.
 * Galeri tidak diisi karena butuh file gambar — tambahkan lewat dashboard admin.
 */
class DemoContentSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction()) {
            throw new RuntimeException('Contoh konten tidak boleh dibuat di production (APP_ENV=production).');
        }

        if (Program::exists() || BlogPost::exists()) {
            $this->command?->warn('Konten sudah ada, contoh data dilewati.');

            return;
        }

        $programs = [
            ['Program Budidaya Sagu', 'Membantu masyarakat Papua dalam teknik budidaya sagu yang berkelanjutan dan ramah lingkungan.', 'Sprout', 'Aktif'],
            ['Edukasi Pangan Lokal', 'Workshop dan pelatihan tentang nilai gizi dan cara pengolahan pangan lokal Papua.', 'BookOpen', 'Berkelanjutan'],
            ['Pemberdayaan Komunitas', 'Membentuk kelompok tani dan koperasi untuk memperkuat ekonomi masyarakat lokal.', 'Users', 'Ekspansi'],
            ['Konservasi Hutan Sagu', 'Pelestarian hutan sagu dan ekosistem alam Papua untuk generasi mendatang.', 'TreePine', 'Prioritas'],
        ];
        foreach ($programs as [$title, $description, $icon, $status]) {
            Program::create(['title' => "[Contoh] {$title}", 'description' => $description, 'icon' => $icon, 'status' => $status, 'is_active' => true]);
        }

        $posts = [
            ['Manfaat Sagu untuk Ketahanan Pangan', 'Mengapa sagu menjadi harapan ketahanan pangan berkelanjutan di Papua.', true],
            ['Cara Tradisional Mengolah Sagu', 'Kearifan lokal masyarakat Papua dalam mengolah sagu menjadi makanan bergizi.', true],
            ['Draft: Rencana Program Tahun Depan', 'Artikel ini masih draft dan tidak boleh tampil di halaman publik.', false],
        ];
        foreach ($posts as [$title, $excerpt, $published]) {
            BlogPost::create([
                'title' => "[Contoh] {$title}",
                'excerpt' => $excerpt,
                'content' => "<h2>{$title}</h2><p>{$excerpt}</p><p>Ini adalah <strong>contoh isi artikel</strong> untuk uji coba.</p>",
                'author' => 'Colo Sagu Team',
                'is_published' => $published,
            ]);
        }

        foreach ([['Profil Colo Sagu', true], ['Mengenal Pohon Sagu', true], ['Dokumentasi Kegiatan', false]] as [$title, $featured]) {
            Video::create([
                'title' => "[Contoh] {$title}",
                'description' => 'Contoh video untuk uji coba. Ganti dengan video asli dari dashboard admin.',
                'youtube_url' => 'https://www.youtube.com/watch?v=contoh',
                'thumbnail_url' => null,
                'is_featured' => $featured,
            ]);
        }

        DonationEvent::create([
            'name' => '[Contoh] Donasi Ketahanan Pangan Papua',
            'start_date' => now()->startOfMonth()->toDateString(),
            'end_date' => now()->addMonths(3)->endOfMonth()->toDateString(),
            'is_active' => true,
        ]);

        $this->command?->info('Contoh konten ditambahkan.');
    }
}
