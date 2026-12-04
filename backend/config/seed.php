<?php

/*
| Data awal yang dibuat oleh `php artisan db:seed`.
| Dibaca lewat config (bukan env() langsung) supaya tetap bekerja setelah
| `php artisan config:cache` di hosting.
*/

return [

    'admin' => [
        'name' => env('ADMIN_NAME', 'Admin Colo Sagu'),
        'email' => env('ADMIN_EMAIL'),
        'password' => env('ADMIN_PASSWORD'),
    ],

    // true = tambahkan contoh konten untuk uji coba (jangan dipakai di production).
    'demo_content' => (bool) env('SEED_DEMO_CONTENT', false),

];
