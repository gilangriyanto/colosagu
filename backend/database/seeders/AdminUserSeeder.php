<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

/**
 * Membuat SATU akun admin dari ADMIN_EMAIL & ADMIN_PASSWORD di .env.
 * Kalau akun dengan email itu sudah ada, password-nya TIDAK ditimpa
 * (supaya password yang sudah diganti dari dashboard tidak hilang).
 */
class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = mb_strtolower(trim((string) config('seed.admin.email')));
        $password = (string) config('seed.admin.password');

        if ($email === '' || mb_strlen($password) < 8) {
            throw new RuntimeException('Isi ADMIN_EMAIL dan ADMIN_PASSWORD (min. 8 karakter) di file .env sebelum menjalankan seeder.');
        }

        $user = User::firstOrCreate(
            ['email' => $email],
            ['name' => config('seed.admin.name'), 'password' => $password],
        );

        $this->command?->info($user->wasRecentlyCreated
            ? "Akun admin dibuat: {$email}"
            : "Akun admin sudah ada, dilewati: {$email}");
    }
}
