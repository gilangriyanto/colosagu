<?php

namespace App\Services;

use App\Models\Donation;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Integrasi Midtrans Snap tanpa SDK: cukup panggil REST API-nya.
 *
 * Dokumentasi: https://docs.midtrans.com/reference/snap-api
 */
class MidtransService
{
    /**
     * Minta token Snap untuk sebuah donasi (status donasi tetap "pending").
     *
     * @throws RuntimeException kalau Midtrans menolak / tidak bisa dihubungi.
     */
    public function createSnapToken(Donation $donation): string
    {
        try {
            $response = Http::withBasicAuth((string) config('payment.midtrans.server_key'), '')
                ->acceptJson()
                ->timeout(15)
                ->post(config('payment.midtrans.snap_api_url'), [
                    'transaction_details' => [
                        'order_id' => $donation->order_id,
                        'gross_amount' => $donation->amount,
                    ],
                    'item_details' => [[
                        'id' => 'DONASI',
                        'price' => $donation->amount,
                        'quantity' => 1,
                        'name' => 'Donasi Colo Sagu',
                    ]],
                    'customer_details' => [
                        'first_name' => $donation->name,
                    ],
                ])
                ->throw();
        } catch (RequestException $e) {
            throw new RuntimeException('Midtrans menolak permintaan: '.$e->response->status(), previous: $e);
        } catch (\Throwable $e) {
            throw new RuntimeException('Midtrans tidak bisa dihubungi.', previous: $e);
        }

        $token = $response->json('token');

        if (! is_string($token) || $token === '') {
            throw new RuntimeException('Respons Midtrans tidak berisi token.');
        }

        return $token;
    }

    /**
     * Cek keaslian notifikasi (webhook) dari Midtrans.
     * signature_key = SHA512(order_id + status_code + gross_amount + server_key)
     */
    public function isValidSignature(string $orderId, string $statusCode, string $grossAmount, string $signature): bool
    {
        $serverKey = (string) config('payment.midtrans.server_key');

        if ($serverKey === '') {
            return false;
        }

        $expected = hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);

        return hash_equals($expected, $signature);
    }
}
