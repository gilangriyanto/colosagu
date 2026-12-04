<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['title', 'excerpt', 'content', 'author', 'is_published'])]
class BlogPost extends Model
{
    use HasFactory;

    protected function casts(): array
    {
        return ['is_published' => 'boolean'];
    }

    /** Hanya artikel yang sudah dipublikasikan (untuk halaman publik). */
    public function scopePublished(Builder $query): void
    {
        $query->where('is_published', true);
    }
}
