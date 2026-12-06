<?php

use App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\Public;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Colo Sagu — semua URL di file ini otomatis diawali /api
|--------------------------------------------------------------------------
*/

Route::get('health', HealthController::class);

// ── Publik (tanpa login) ────────────────────────────────────────────────
Route::get('programs', [Public\ProgramController::class, 'index']);
Route::get('blog-posts', [Public\BlogPostController::class, 'index']);
Route::get('blog-posts/{id}', [Public\BlogPostController::class, 'show'])->whereNumber('id');
Route::get('gallery', [Public\GalleryController::class, 'index']);
Route::get('videos', [Public\VideoController::class, 'index']);

Route::get('donation-info', [Public\DonationController::class, 'info']);
Route::post('donations', [Public\DonationController::class, 'store'])->middleware('throttle:donations');
Route::post('payments/midtrans/notification', Public\MidtransNotificationController::class);

// ── Auth admin ──────────────────────────────────────────────────────────
Route::post('auth/login', [AuthController::class, 'login'])->middleware('throttle:login');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::put('auth/password', [AuthController::class, 'updatePassword']);

    // ── Admin (wajib login) ─────────────────────────────────────────────
    Route::prefix('admin')->group(function () {
        Route::apiResource('programs', Admin\ProgramController::class)->except('show');
        Route::apiResource('blog-posts', Admin\BlogPostController::class)->parameters(['blog-posts' => 'blogPost']);
        Route::post('blog-images', [Admin\BlogImageController::class, 'store']);
        Route::apiResource('gallery', Admin\GalleryItemController::class)->except('show')->parameters(['gallery' => 'galleryItem']);
        Route::apiResource('videos', Admin\VideoController::class)->except('show');
        Route::apiResource('donation-events', Admin\DonationEventController::class)->except('show')->parameters(['donation-events' => 'donationEvent']);
        Route::get('donations', [Admin\DonationController::class, 'index']);
    });
});
