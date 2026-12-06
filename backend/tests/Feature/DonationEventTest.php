<?php

namespace Tests\Feature;

use App\Models\Donation;
use App\Models\DonationEvent;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DonationEventTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_crud_with_plain_dates(): void
    {
        $this->actingAsAdmin();

        $id = $this->postJson('/api/admin/donation-events', [
            'name' => 'Donasi Tahun Baru',
            'start_date' => '2027-01-01',
            'end_date' => '2027-12-31',
            'is_active' => true,
        ])->assertCreated()
            ->assertJsonPath('data.start_date', '2027-01-01')
            ->assertJsonPath('data.end_date', '2027-12-31')
            ->json('data.id');

        $this->getJson('/api/admin/donation-events')->assertOk()->assertJsonPath('data.0.start_date', '2027-01-01');

        $this->putJson("/api/admin/donation-events/{$id}", [
            'name' => 'Donasi 2027',
            'start_date' => '2027-02-01',
            'end_date' => '2027-03-01',
            'is_active' => false,
        ])->assertOk()->assertJsonPath('data.start_date', '2027-02-01');

        $this->deleteJson("/api/admin/donation-events/{$id}")->assertNoContent();
    }

    public function test_end_date_must_not_be_before_start_date(): void
    {
        $this->actingAsAdmin();

        $this->postJson('/api/admin/donation-events', [
            'name' => 'x', 'start_date' => '2027-05-01', 'end_date' => '2027-04-01', 'is_active' => true,
        ])->assertStatus(422)->assertJsonValidationErrors(['end_date']);
    }

    public function test_event_with_donations_cannot_be_deleted(): void
    {
        $this->actingAsAdmin();
        $event = DonationEvent::factory()->create();
        Donation::factory()->for($event, 'event')->create();

        $this->deleteJson("/api/admin/donation-events/{$event->id}")->assertStatus(409)->assertJsonStructure(['message']);
        $this->assertModelExists($event);
    }
}
