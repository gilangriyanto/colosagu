<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

#[Fillable(['title', 'image_path'])]
class GalleryItem extends Model
{
    use HasFactory;

    /** URL lengkap gambar, mis. https://api.colosagu.id/uploads/gallery/abc.jpg */
    public function imageUrl(): string
    {
        return Storage::disk('public')->url($this->image_path);
    }
}
