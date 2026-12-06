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

];
