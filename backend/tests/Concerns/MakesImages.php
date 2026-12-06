<?php

namespace Tests\Concerns;

use Illuminate\Http\UploadedFile;

/**
 * Membuat file upload SUNGGUHAN (file sementara di disk), supaya tipe file
 * dideteksi dari isinya — sama seperti upload asli dari browser.
 * (UploadedFile::fake() menebak tipe dari nama file, jadi tidak cocok
 * untuk menguji file berbahaya yang namanya dipalsukan.)
 */
trait MakesImages
{
    protected function uploadWithContent(string $name, string $content): UploadedFile
    {
        $path = tempnam(sys_get_temp_dir(), 'upload');
        file_put_contents($path, $content);

        return new UploadedFile($path, $name, null, null, true);
    }

    /** PNG 1x1 piksel yang valid (tanpa butuh ekstensi GD). */
    protected function pngUpload(string $name = 'foto.png'): UploadedFile
    {
        return $this->uploadWithContent($name, base64_decode(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
        ));
    }
}
