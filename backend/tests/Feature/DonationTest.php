<?php

namespace Tests\Feature;

use App\Models\Donation;
use App\Models\DonationEvent;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class DonationTest extends TestCase
{
    use RefreshDatabase;

    private function enablePayment(): void
    {
        config(['payment.enabled' => true]);
    }

    /** Payload notifikasi Midtrans dengan signature yang dihitung seperti Midtrans. */
    private function notification(Donation $donation, string $status, array $overrides = []): array
    {
        $payload = array_merge([
            'order_id' => $donation->order_id,
            'status_code' => '200',
            'gross_amount' => number_format($donation->amount, 2, '.', ''),
            'transaction_status' => $status,
            'payment_type' => 'bank_transfer',
        ], $overrides);

        $payload['signature_key'] ??= hash('sha512', $payload['order_id'].$payload['status_code'].$payload['gross_amount'].'test-server-key');

        return $payload;
    }

    // ── Payment DIMATIKAN (default) ─────────────────────────────────────

    public function test_info_hides_totals_and_midtrans_when_payment_is_disabled(): void
    {
        DonationEvent::factory()->create(['name' => 'Event Aktif']);

        $this->getJson('/api/donation-info')->assertOk()
            ->assertJsonPath('data.payment_enabled', false)
            ->assertJsonPath('data.active_event.name', 'Event Aktif')
            ->assertJsonMissingPath('data.total_collected')
            ->assertJsonMissingPath('data.midtrans');
    }

    public function test_creating_a_donation_returns_503_when_disabled(): void
    {
        Http::fake();
        DonationEvent::factory()->create();

        $this->postJson('/api/donations', ['amount' => 50_000])->assertStatus(503);

        Http::assertNothingSent();
        $this->assertDatabaseCount('donations', 0);
    }

    public function test_webhook_returns_503_when_disabled(): void
    {
        $donation = Donation::factory()->create();

        $this->postJson('/api/payments/midtrans/notification', $this->notification($donation, 'settlement'))->assertStatus(503);
        $this->assertSame('pending', $donation->fresh()->status);
    }

    // ── Payment DINYALAKAN ──────────────────────────────────────────────

    public function test_info_shows_total_of_paid_donations_only(): void
    {
        $this->enablePayment();
        $event = DonationEvent::factory()->create();
        Donation::factory()->for($event, 'event')->paid()->create(['amount' => 100_000]);
        Donation::factory()->for($event, 'event')->create(['amount' => 900_000]); // pending, tidak dihitung
        DonationEvent::factory()->ended()->create(); // event lama, tidak aktif

        $this->getJson('/api/donation-info')->assertOk()
            ->assertJsonPath('data.payment_enabled', true)
            ->assertJsonPath('data.total_collected', 100_000)
            ->assertJsonPath('data.midtrans.client_key', 'test-client-key')
            ->assertJsonPath('data.midtrans.snap_js_url', 'https://app.sandbox.midtrans.com/snap/snap.js');
    }

    public function test_donation_is_created_as_pending_with_snap_token(): void
    {
        $this->enablePayment();
        DonationEvent::factory()->create();
        Http::fake(['app.sandbox.midtrans.com/*' => Http::response(['token' => 'snap-token-123'], 201)]);

        $this->postJson('/api/donations', ['name' => 'Budi', 'amount' => 50_000])
            ->assertCreated()
            ->assertJsonPath('data.snap_token', 'snap-token-123');

        $donation = Donation::sole();
        $this->assertSame('pending', $donation->status);
        $this->assertSame('Budi', $donation->name);

        Http::assertSent(fn ($request) => $request['transaction_details']['gross_amount'] === 50_000
            && $request['transaction_details']['order_id'] === $donation->order_id
            && $request->hasHeader('Authorization', 'Basic '.base64_encode('test-server-key:')));
    }

    public function test_donation_validation_and_missing_event(): void
    {
        $this->enablePayment();
        Http::fake();

        $this->postJson('/api/donations', ['amount' => 5_000])->assertStatus(422)->assertJsonValidationErrors(['amount']);
        $this->postJson('/api/donations', ['amount' => 50_000])->assertStatus(409); // belum ada event aktif
    }

    public function test_midtrans_failure_marks_donation_as_failed(): void
    {
        $this->enablePayment();
        DonationEvent::factory()->create();
        Http::fake(['*' => Http::response(['error_messages' => ['unauthorized']], 401)]);

        $this->postJson('/api/donations', ['amount' => 50_000])->assertStatus(502);
        $this->assertSame('failure', Donation::sole()->status);
    }

    public function test_valid_webhook_marks_donation_as_paid(): void
    {
        $this->enablePayment();
        $donation = Donation::factory()->create(['amount' => 75_000]);

        $this->postJson('/api/payments/midtrans/notification', $this->notification($donation, 'settlement'))->assertOk();

        $donation->refresh();
        $this->assertSame('settlement', $donation->status);
        $this->assertSame('bank_transfer', $donation->payment_type);
        $this->assertNotNull($donation->paid_at);
    }

    public function test_webhook_with_invalid_signature_is_rejected(): void
    {
        $this->enablePayment();
        $donation = Donation::factory()->create();

        $this->postJson('/api/payments/midtrans/notification', $this->notification($donation, 'settlement', ['signature_key' => 'palsu']))
            ->assertForbidden();
        $this->assertSame('pending', $donation->fresh()->status);
    }

    public function test_webhook_with_wrong_amount_is_rejected(): void
    {
        $this->enablePayment();
        $donation = Donation::factory()->create(['amount' => 50_000]);

        $this->postJson('/api/payments/midtrans/notification', $this->notification($donation, 'settlement', ['gross_amount' => '1.00']))
            ->assertStatus(422);
        $this->assertSame('pending', $donation->fresh()->status);
    }

    public function test_late_pending_notification_does_not_downgrade_a_paid_donation(): void
    {
        $this->enablePayment();
        $donation = Donation::factory()->paid()->create();

        $this->postJson('/api/payments/midtrans/notification', $this->notification($donation, 'pending', ['status_code' => '201']))->assertOk();
        $this->assertSame('settlement', $donation->fresh()->status);
    }

    public function test_expired_payment_is_recorded(): void
    {
        $this->enablePayment();
        $donation = Donation::factory()->create();

        $this->postJson('/api/payments/midtrans/notification', $this->notification($donation, 'expire', ['status_code' => '407']))->assertOk();
        $this->assertSame('expire', $donation->fresh()->status);
    }

    public function test_admin_can_list_donations_with_event_name(): void
    {
        $this->actingAsAdmin();
        $event = DonationEvent::factory()->create(['name' => 'Event A']);
        Donation::factory()->for($event, 'event')->create();

        $this->getJson('/api/admin/donations')->assertOk()->assertJsonPath('data.0.event_name', 'Event A');
    }
}
