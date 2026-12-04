<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['email' => 'admin@example.com', 'password' => 'rahasia-123']);
    }

    public function test_admin_can_login_and_receives_a_token(): void
    {
        $this->admin();

        $response = $this->postJson('/api/auth/login', ['email' => 'admin@example.com', 'password' => 'rahasia-123']);

        $response->assertOk()
            ->assertJsonStructure(['data' => ['token', 'user' => ['id', 'name', 'email']]])
            ->assertJsonMissingPath('data.user.password');
    }

    public function test_login_fails_with_wrong_password(): void
    {
        $this->admin();

        $this->postJson('/api/auth/login', ['email' => 'admin@example.com', 'password' => 'salah'])
            ->assertStatus(422)
            ->assertJsonPath('errors.email.0', 'Email atau password salah.');
    }

    public function test_login_is_rate_limited(): void
    {
        $this->admin();

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/auth/login', ['email' => 'admin@example.com', 'password' => 'salah'])->assertStatus(422);
        }

        $this->postJson('/api/auth/login', ['email' => 'admin@example.com', 'password' => 'salah'])->assertStatus(429);
    }

    public function test_me_requires_a_valid_token(): void
    {
        $this->getJson('/api/auth/me')->assertUnauthorized()->assertJsonStructure(['message']);

        $token = $this->admin()->createToken('t')->plainTextToken;

        $this->withToken($token)->getJson('/api/auth/me')->assertOk()->assertJsonPath('data.email', 'admin@example.com');
    }

    public function test_logout_revokes_the_token(): void
    {
        $user = $this->admin();
        $token = $user->createToken('t')->plainTextToken;

        $this->withToken($token)->postJson('/api/auth/logout')->assertOk();

        $this->assertSame(0, $user->tokens()->count());
    }

    public function test_admin_can_change_password(): void
    {
        $user = $this->admin();
        $current = $user->createToken('sekarang')->plainTextToken;
        $user->createToken('perangkat-lain');

        $this->withToken($current)->putJson('/api/auth/password', [
            'current_password' => 'rahasia-123',
            'password' => 'password-baru-456',
            'password_confirmation' => 'password-baru-456',
        ])->assertOk();

        // Token perangkat lain dicabut, token yang sedang dipakai tetap ada.
        $this->assertSame(1, $user->tokens()->count());

        $this->postJson('/api/auth/login', ['email' => 'admin@example.com', 'password' => 'password-baru-456'])->assertOk();
    }

    public function test_change_password_validates_current_password_and_confirmation(): void
    {
        $token = $this->admin()->createToken('t')->plainTextToken;

        $this->withToken($token)->putJson('/api/auth/password', [
            'current_password' => 'keliru',
            'password' => 'pendek',
            'password_confirmation' => 'beda',
        ])->assertStatus(422)->assertJsonValidationErrors(['current_password', 'password']);
    }
}
