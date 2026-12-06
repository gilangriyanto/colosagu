<?php

namespace Database\Factories;

use App\Models\Donation;
use App\Models\DonationEvent;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<Donation> */
class DonationFactory extends Factory
{
    public function definition(): array
    {
        return [
            'order_id' => 'DON-TEST-'.Str::upper(Str::random(10)),
            'donation_event_id' => DonationEvent::factory(),
            'name' => fake()->name(),
            'amount' => 50_000,
            'status' => 'pending',
        ];
    }

    public function paid(): static
    {
        return $this->state(['status' => 'settlement', 'paid_at' => now()]);
    }
}
