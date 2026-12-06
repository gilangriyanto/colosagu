<?php

namespace App\Http\Requests\Admin;

/**
 * Aturan upload gambar yang sama untuk galeri & gambar artikel.
 * "image" + "mimes" mengecek ISI file (bukan cuma nama/tipe dari browser),
 * SVG tidak diizinkan. Maksimal 5 MB.
 */
final class ImageUploadRules
{
    public const MAX_KILOBYTES = 5120;

    public static function rules(): array
    {
        return ['image', 'mimes:jpg,jpeg,png,webp', 'max:'.self::MAX_KILOBYTES];
    }
}
