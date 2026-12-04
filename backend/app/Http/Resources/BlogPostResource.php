<?php

namespace App\Http\Resources;

use App\Models\BlogPost;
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
            'content' => $this->content,
        ];
    }
}
