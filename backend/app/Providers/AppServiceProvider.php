<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Batas jumlah request (mencegah spam & tebak-tebakan password).
        RateLimiter::for('api', fn (Request $request) => Limit::perMinute(120)->by($request->ip()));

        RateLimiter::for('login', fn (Request $request) => Limit::perMinute(5)
            ->by(mb_strtolower((string) $request->input('email')).'|'.$request->ip())
            ->response(fn () => response()->json([
                'message' => 'Terlalu banyak percobaan login. Coba lagi dalam 1 menit.',
            ], 429)));

        RateLimiter::for('donations', fn (Request $request) => Limit::perMinute(10)->by($request->ip()));

        // Semua respons dibungkus { "data": ... } (perilaku bawaan, ditulis eksplisit).
        JsonResource::wrap('data');
    }
}
