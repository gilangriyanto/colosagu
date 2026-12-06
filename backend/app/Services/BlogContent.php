<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;

/**
 * Mengelola isi HTML artikel blog:
 *  - Disimpan dengan URL gambar milik sendiri dalam bentuk RELATIF
 *    (/uploads/blog/abc.png), supaya artikel tidak rusak kalau domain API
 *    (APP_URL) berganti.
 *  - Saat dikirim ke frontend, URL relatif itu dilengkapi lagi dengan APP_URL
 *    yang sedang berlaku.
 *  - Menghapus file gambar yang sudah tidak dipakai artikel.
 */
class BlogContent
{
    private const RELATIVE_PREFIX = '/uploads/';

    public function __construct(private readonly HtmlSanitizer $sanitizer) {}

    /** Sanitasi + ubah URL gambar milik sendiri menjadi relatif. */
    public function forStorage(string $html): string
    {
        $clean = $this->sanitizer->sanitize($html);

        return str_replace('src="'.$this->publicBaseUrl(), 'src="'.self::RELATIVE_PREFIX, $clean);
    }

    /** Lengkapi URL gambar relatif dengan alamat API yang berlaku sekarang. */
    public function forOutput(string $html): string
    {
        return str_replace('src="'.self::RELATIVE_PREFIX, 'src="'.$this->publicBaseUrl(), $html);
    }

    /**
     * Path file gambar artikel (relatif terhadap disk "public") yang dipakai di HTML.
     *
     * @return list<string>
     */
    public function imagePaths(string $storedHtml): array
    {
        preg_match_all('#src="'.preg_quote(self::RELATIVE_PREFIX, '#').'(blog/[A-Za-z0-9._-]+)"#', $storedHtml, $matches);

        return array_values(array_unique($matches[1]));
    }

    /** Hapus gambar yang ada di HTML lama tapi tidak lagi dipakai di HTML baru. */
    public function deleteUnusedImages(string $oldHtml, string $newHtml = ''): void
    {
        $unused = array_diff($this->imagePaths($oldHtml), $this->imagePaths($newHtml));

        if ($unused !== []) {
            Storage::disk('public')->delete(array_values($unused));
        }
    }

    /** Contoh: https://api.colosagu.id/uploads/ */
    private function publicBaseUrl(): string
    {
        return rtrim(Storage::disk('public')->url(''), '/').'/';
    }
}
