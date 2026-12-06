<?php

namespace Tests\Feature;

use App\Models\BlogPost;
use App\Models\DonationEvent;
use App\Models\Program;
use App\Models\User;
use App\Models\Video;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\DemoContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Hal-hal umum: health check, CORS, format error, seeder. */
class PlatformTest extends TestCase
{
    use RefreshDatabase;

    public function test_health_check(): void
    {
        $this->getJson('/api/health')->assertOk()->assertExactJson(['status' => 'ok', 'database' => 'ok']);
    }

    public function test_cors_allows_only_the_frontend_origin(): void
    {
        $this->getJson('/api/programs', ['Origin' => 'http://localhost:8080'])
            ->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:8080');

        // Origin lain tidak pernah "dipantulkan" balik, jadi browser memblokirnya.
        $evil = $this->getJson('/api/programs', ['Origin' => 'https://evil.example'])->assertOk();
        $this->assertNotSame('https://evil.example', $evil->headers->get('Access-Control-Allow-Origin'));
        $this->assertNotSame('*', $evil->headers->get('Access-Control-Allow-Origin'));
    }

    public function test_unknown_api_routes_return_json_404(): void
    {
        $this->get('/api/tidak-ada')->assertNotFound()->assertExactJson(['message' => 'Data atau endpoint tidak ditemukan.']);
    }

    public function test_errors_never_return_html_even_without_accept_header(): void
    {
        $this->get('/api/admin/programs')->assertUnauthorized()
            ->assertHeader('Content-Type', 'application/json')
            ->assertExactJson(['message' => 'Silakan login terlebih dahulu.']);

        $this->deleteJson('/api/programs')->assertStatus(405)->assertJsonPath('message', 'Metode request tidak diizinkan.');
    }

    public function test_seeder_creates_single_admin_and_does_not_overwrite_password(): void
    {
        config(['seed.admin' => ['name' => 'Admin', 'email' => 'Admin@Example.com', 'password' => 'password-awal']]);

        $this->seed(DatabaseSeeder::class);
        $this->postJson('/api/auth/login', ['email' => 'admin@example.com', 'password' => 'password-awal'])->assertOk();

        User::sole()->update(['password' => 'sudah-diganti']);
        $this->seed(DatabaseSeeder::class);

        $this->assertSame(1, User::count());
        $this->postJson('/api/auth/login', ['email' => 'admin@example.com', 'password' => 'sudah-diganti'])->assertOk();
    }

    public function test_default_seeder_never_creates_demo_content(): void
    {
        config(['seed.admin' => ['name' => 'Admin', 'email' => 'admin@example.com', 'password' => 'password-awal']]);

        $this->seed(DatabaseSeeder::class);

        $this->assertSame(0, Program::count() + BlogPost::count() + Video::count() + DonationEvent::count());
    }

    public function test_demo_seeder_works_locally_but_refuses_in_production(): void
    {
        $this->seed(DemoContentSeeder::class);
        $this->assertGreaterThan(0, Program::count());

        $this->app['env'] = 'production';
        $this->expectException(\RuntimeException::class);
        $this->app->make(DemoContentSeeder::class)->run();
    }

    public function test_seeder_refuses_to_run_without_admin_password(): void
    {
        config(['seed.admin' => ['name' => 'Admin', 'email' => 'admin@example.com', 'password' => '']]);

        $this->expectException(\RuntimeException::class);
        $this->seed(DatabaseSeeder::class);
    }
}
