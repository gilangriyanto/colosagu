<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/**
 * Dijalankan oleh `php artisan migrate --seed` / `php artisan db:seed`.
 * HANYA membuat akun admin — aman untuk production.
 *
 * Contoh konten untuk lokal dijalankan terpisah:
 *   php artisan db:seed --class=DemoContentSeeder
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(AdminUserSeeder::class);
    }
}
