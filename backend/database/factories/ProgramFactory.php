<?php

namespace Database\Factories;

use App\Models\Program;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Program> */
class ProgramFactory extends Factory
{
    public function definition(): array
    {
        return [
            'title' => fake()->sentence(3),
            'description' => fake()->paragraph(),
            'icon' => fake()->randomElement(Program::ICONS),
            'status' => fake()->randomElement(Program::STATUSES),
            'is_active' => true,
        ];
    }
}
