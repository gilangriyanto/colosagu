<?php

namespace Tests\Feature;

use App\Models\Program;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProgramTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_can_list_programs_and_filter_active(): void
    {
        Program::factory()->count(2)->create();
        Program::factory()->create(['is_active' => false]);

        $this->getJson('/api/programs')->assertOk()->assertJsonCount(3, 'data');
        $this->getJson('/api/programs?active=1')->assertOk()->assertJsonCount(2, 'data');
    }

    public function test_admin_can_create_update_and_delete_a_program(): void
    {
        $this->actingAsAdmin();

        $id = $this->postJson('/api/admin/programs', [
            'title' => 'Budidaya',
            'description' => 'Deskripsi',
            'icon' => 'Sprout',
            'status' => 'Aktif',
            'is_active' => true,
        ])->assertCreated()->assertJsonPath('data.title', 'Budidaya')->json('data.id');

        $this->putJson("/api/admin/programs/{$id}", [
            'title' => 'Budidaya Sagu',
            'description' => 'Deskripsi baru',
            'icon' => 'Leaf',
            'status' => 'Prioritas',
            'is_active' => false,
        ])->assertOk()->assertJsonPath('data.is_active', false)->assertJsonPath('data.icon', 'Leaf');

        $this->deleteJson("/api/admin/programs/{$id}")->assertNoContent();
        $this->assertDatabaseCount('programs', 0);
    }

    public function test_program_validation(): void
    {
        $this->actingAsAdmin();

        $this->postJson('/api/admin/programs', ['icon' => 'Bukan', 'status' => 'Asal'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['title', 'description', 'icon', 'status', 'is_active'])
            ->assertJsonPath('errors.title.0', 'judul wajib diisi.');
    }

    public function test_updating_a_missing_program_returns_json_404(): void
    {
        $this->actingAsAdmin();

        $this->deleteJson('/api/admin/programs/999')->assertNotFound()
            ->assertExactJson(['message' => 'Data atau endpoint tidak ditemukan.']);
    }
}
