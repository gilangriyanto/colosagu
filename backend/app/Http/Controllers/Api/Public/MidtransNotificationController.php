<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\MidtransNotificationRequest;
use App\Models\Donation;
use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

/**
 * POST /api/payments/midtrans/notification
 *
 * Dipanggil server Midtrans setiap status pembayaran berubah.
 * Alamat ini harus didaftarkan di dashboard Midtrans (Settings → Payment → Notification URL).
 */
class MidtransNotificationController extends Controller
{
    /** Status yang tidak boleh "turun" lagi ke pending. */
    private const FINAL_STATUSES = ['settlement', 'capture', 'deny', 'cancel', 'expire', 'failure', 'refund', 'partial_refund'];

    public function __invoke(MidtransNotificationRequest $request, MidtransService $midtrans): JsonResponse
    {
        if (! config('payment.enabled')) {
            return response()->json(['message' => 'Pembayaran online tidak aktif.'], 503);
        }

        $payload = $request->validated();

        if (! $midtrans->isValidSignature($payload['order_id'], $payload['status_code'], $payload['gross_amount'], $payload['signature_key'])) {
            return response()->json(['message' => 'Signature tidak valid.'], 403);
        }

        $status = $payload['transaction_status'];

        // Pembayaran kartu yang ditandai "challenge" oleh fraud detection belum dianggap lunas.
        if ($status === 'capture' && ($payload['fraud_status'] ?? 'accept') !== 'accept') {
            $status = 'pending';
        }

        return DB::transaction(function () use ($payload, $status) {
            $donation = Donation::where('order_id', $payload['order_id'])->lockForUpdate()->first();

            if (! $donation) {
                return response()->json(['message' => 'Order tidak ditemukan.'], 404);
            }

            if ((int) round((float) $payload['gross_amount']) !== $donation->amount) {
                return response()->json(['message' => 'Nominal tidak cocok.'], 422);
            }

            // Notifikasi bisa datang tidak berurutan: jangan turunkan status final ke pending.
            $ignore = $status === 'pending' && in_array($donation->status, self::FINAL_STATUSES, true);

            if (! $ignore) {
                $donation->status = $status;
                $donation->payment_type = $payload['payment_type'] ?? $donation->payment_type;

                if ($donation->isPaid() && ! $donation->paid_at) {
                    $donation->paid_at = now();
                }

                $donation->save();
            }

            return response()->json(['message' => 'OK']);
        });
    }
}
