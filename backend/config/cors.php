<?php

/*
|--------------------------------------------------------------------------
| CORS (Cross-Origin Resource Sharing)
|--------------------------------------------------------------------------
|
| Frontend (mis. https://colosagu.id) dan API (mis. https://api.colosagu.id)
| ada di domain berbeda, jadi browser butuh izin CORS. Hanya origin yang
| tertulis di FRONTEND_URL yang diizinkan. Bisa lebih dari satu, pisahkan
| dengan koma. Tidak ada domain yang di-hardcode di sini.
|
*/

return [

    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    'allowed_origins' => array_values(array_filter(array_map(
        fn (string $origin) => rtrim(trim($origin), '/'),
        explode(',', (string) env('FRONTEND_URL', '')),
    ))),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 3600,

    // Auth memakai Bearer token (bukan cookie), jadi credentials tidak perlu.
    'supports_credentials' => false,

];
