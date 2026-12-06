<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['order_id', 'donation_event_id', 'name', 'amount', 'status', 'snap_token', 'payment_type', 'paid_at'])]
class Donation extends Model
{
    use HasFactory;

    /** Status Midtrans yang berarti uang sudah diterima. */
    public const SUCCESS_STATUSES = ['settlement', 'capture'];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'paid_at' => 'datetime',
        ];
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(DonationEvent::class, 'donation_event_id');
    }

    public function isPaid(): bool
    {
        return in_array($this->status, self::SUCCESS_STATUSES, true);
    }
}
