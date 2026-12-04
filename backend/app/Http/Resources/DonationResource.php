<?php

namespace App\Http\Resources;

use App\Models\Donation;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Donation */
class DonationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_id' => $this->order_id,
            'name' => $this->name,
            'amount' => $this->amount,
            'status' => $this->status,
            'payment_type' => $this->payment_type,
            'paid_at' => $this->paid_at,
            'donation_event_id' => $this->donation_event_id,
            'event_name' => $this->whenLoaded('event', fn () => $this->event?->name),
            'created_at' => $this->created_at,
        ];
    }
}
