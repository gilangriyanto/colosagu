<?php

namespace App\Http\Requests\Public;

use Illuminate\Foundation\Http\FormRequest;

/** Field minimal yang dibutuhkan dari notifikasi Midtrans. */
class MidtransNotificationRequest extends FormRequest
{
    private const FIELDS = ['order_id', 'status_code', 'gross_amount', 'signature_key', 'transaction_status', 'payment_type', 'fraud_status'];

    /** Midtrans mengirim angka sebagai string ("200", "10000.00"); samakan semua jadi string. */
    protected function prepareForValidation(): void
    {
        $this->merge(collect(self::FIELDS)
            ->filter(fn (string $field) => is_scalar($this->input($field)))
            ->mapWithKeys(fn (string $field) => [$field => (string) $this->input($field)])
            ->all());
    }

    public function rules(): array
    {
        return [
            'order_id' => ['required', 'string', 'max:50'],
            'status_code' => ['required', 'string', 'max:10'],
            'gross_amount' => ['required', 'string', 'max:30'],
            'signature_key' => ['required', 'string', 'max:255'],
            'transaction_status' => ['required', 'string', 'max:30'],
            'payment_type' => ['nullable', 'string', 'max:50'],
            'fraud_status' => ['nullable', 'string', 'max:30'],
        ];
    }
}
