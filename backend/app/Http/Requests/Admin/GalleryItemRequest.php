<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class GalleryItemRequest extends FormRequest
{
    public function rules(): array
    {
        // Saat menambah, gambar wajib. Saat mengedit, gambar boleh tidak diganti.
        $presence = $this->route('galleryItem') ? 'nullable' : 'required';

        return [
            'title' => ['required', 'string', 'max:255'],
            'image' => [$presence, 'file', ...ImageUploadRules::rules()],
        ];
    }
}
