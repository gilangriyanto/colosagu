<?php

use Illuminate\Support\Facades\Route;

// Backend ini hanya API. Halaman depan cukup menampilkan status singkat.
Route::get('/', fn () => response()->json([
    'name' => config('app.name'),
    'status' => 'ok',
    'api' => url('/api'),
]));
