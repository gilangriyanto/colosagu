<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\StoreDonationRequest;
use App\Http\Resources\DonationEventResource;
use App\Models\Donation;
use App\Models\DonationEvent;
use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;
use RuntimeException;

class DonationController extends Controller
{
    /**
     * GET /api/donation-info
     * Semua yang dibutuhkan bagian "Donasi" di halaman depan.
     * Saat PAYMENT_ENABLED=false: tidak ada data Midtrans & total donasi tidak dikirim.
     */
    public function info(): JsonResponse
    {
        $enabled = (bool) config('payment.enabled');
        $event = DonationEvent::current()->latest('start_date')->first();

        $data = [
            'payment_enabled' => $enabled,
            'active_event' => $event ? new DonationEventResource($event) : null,
        ];

        if ($enabled) {
            $data['midtrans'] = [
                'client_key' => config('payment.midtrans.client_key'),
                'snap_js_url' => config('payment.midtrans.snap_js_url'),
            ];
            $data['total_collected'] = $event
                ? (int) $event->donations()->whereIn('status', Donation::SUCCESS_STATUSES)->sum('amount')
                : 0;
            $data['min_amount'] = (int) config('payment.min_amount');
        }

        return response()->json(['data' => $data]);
    }

    /**
     * POST /api/donations
     * Membuat donasi berstatus "pending" dan token Snap. Status baru berubah
     * menjadi berhasil lewat webhook Midtrans (lihat MidtransNotificationController).
     */
    public function store(StoreDonationRequest $request, MidtransService $midtrans): JsonResponse
    {
        if (! config('payment.enabled')) {
            return response()->json(['message' => 'Donasi online belum tersedia.'], 503);
        }

        $event = DonationEvent::current()->latest('start_date')->first();

        if (! $event) {
            return response()->json(['message' => 'Saat ini tidak ada event donasi yang aktif.'], 409);
        }

        $donation = $event->donations()->create([
            'order_id' => 'DON-'.now()->format('YmdHis').'-'.Str::upper(Str::random(6)),
            'name' => $request->filled('name') ? $request->string('name')->trim()->toString() : 'Donatur',
            'amount' => $request->integer('amount'),
            'status' => 'pending',
        ]);

        try {
            $token = $midtrans->createSnapToken($donation);
        } catch (RuntimeException $e) {
            report($e);
            $donation->update(['status' => 'failure']);

            return response()->json(['message' => 'Gagal memproses donasi. Silakan coba lagi nanti.'], 502);
        }

        $donation->update(['snap_token' => $token]);

        return response()->json([
            'data' => [
                'order_id' => $donation->order_id,
                'snap_token' => $token,
            ],
        ], 201);
    }
}
