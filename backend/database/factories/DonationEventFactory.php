<?php

namespace Database\Factories;

use App\Models\DonationEvent;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<DonationEvent> */
class DonationEventFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->sentence(3),
            'start_date' => now()->subDays(5)->toDateString(),
            'end_date' => now()->addDays(30)->toDateString(),
            'is_active' => true,
        ];
    }

    public function ended(): static
    {
        return $this->state([
            'start_date' => now()->subDays(60)->toDateString(),
            'end_date' => now()->subDays(30)->toDateString(),
        ]);
    }
}
