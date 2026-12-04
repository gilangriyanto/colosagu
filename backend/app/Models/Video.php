<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['title', 'description', 'youtube_url', 'thumbnail_url', 'is_featured'])]
class Video extends Model
{
    use HasFactory;

    protected function casts(): array
    {
        return ['is_featured' => 'boolean'];
    }
}
