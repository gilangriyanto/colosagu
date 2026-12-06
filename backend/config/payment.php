<?php

/*
|--------------------------------------------------------------------------
| Pembayaran donasi online (Midtrans Snap)
|--------------------------------------------------------------------------
|
| PAYMENT_ENABLED=false  → donasi online dimatikan. API tidak memanggil
|                          Midtrans sama sekali, frontend menampilkan
|                          "Donasi online segera hadir".
| PAYMENT_ENABLED=true   → wajib mengisi MIDTRANS_SERVER_KEY & MIDTRANS_CLIENT_KEY.
|
*/

$isProduction = (bool) env('MIDTRANS_IS_PRODUCTION', false);

return [

    'enabled' => (bool) env('PAYMENT_ENABLED', false),

    'midtrans' => [
        'is_production' => $isProduction,
        'server_key' => env('MIDTRANS_SERVER_KEY'),
        'client_key' => env('MIDTRANS_CLIENT_KEY'),

        // Alamat resmi Midtrans (bukan domain kita), dipilih otomatis sesuai mode.
        'snap_api_url' => $isProduction
            ? 'https://app.midtrans.com/snap/v1/transactions'
            : 'https://app.sandbox.midtrans.com/snap/v1/transactions',
        'snap_js_url' => $isProduction
            ? 'https://app.midtrans.com/snap/snap.js'
            : 'https://app.sandbox.midtrans.com/snap/snap.js',
    ],

    // Batas nominal donasi (Rupiah).
    'min_amount' => 10_000,
    'max_amount' => 100_000_000,

];
