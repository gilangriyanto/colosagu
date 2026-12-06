<?php

namespace App\Http\Requests\Public;

use Illuminate\Foundation\Http\FormRequest;

class StoreDonationRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'name' => ['nullable', 'string', 'max:100'],
            'amount' => [
                'required',
                'integer',
                'min:'.config('payment.min_amount'),
                'max:'.config('payment.max_amount'),
            ],
        ];
    }
}
