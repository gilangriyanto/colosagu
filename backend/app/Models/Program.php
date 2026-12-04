<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['title', 'description', 'icon', 'status', 'is_active'])]
class Program extends Model
{
    use HasFactory;

    /** Nama ikon yang dikenali frontend (lucide-react). */
    public const ICONS = ['Sprout', 'BookOpen', 'Users', 'TreePine', 'Leaf', 'Heart', 'Globe', 'Target'];

    public const STATUSES = ['Aktif', 'Berkelanjutan', 'Ekspansi', 'Prioritas', 'Pengembangan'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }
}
