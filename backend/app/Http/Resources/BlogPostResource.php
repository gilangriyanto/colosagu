<?php

namespace App\Http\Resources;

use App\Models\BlogPost;
use App\Services\BlogContent;
use Illuminate\Http\Request;

/**
 * Artikel lengkap, termasuk isi HTML (sudah disanitasi saat disimpan).
 *
 * @mixin BlogPost
 */
class BlogPostResource extends BlogPostSummaryResource
{
    public function toArray(Request $request): array
    {
        return [
            ...parent::toArray($request),
            // URL gambar relatif dilengkapi dengan APP_URL yang berlaku sekarang.
            'content' => app(BlogContent::class)->forOutput($this->content),
        ];
    }
}
