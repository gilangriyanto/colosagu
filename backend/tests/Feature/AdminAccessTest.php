<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** Semua endpoint admin wajib login. */
class AdminAccessTest extends TestCase
{
    use RefreshDatabase;

    public static function adminEndpoints(): array
    {
        return [
            ['GET', '/api/admin/programs'],
            ['POST', '/api/admin/programs'],
            ['PUT', '/api/admin/programs/1'],
            ['DELETE', '/api/admin/programs/1'],
            ['GET', '/api/admin/blog-posts'],
            ['POST', '/api/admin/blog-posts'],
            ['GET', '/api/admin/blog-posts/1'],
            ['PUT', '/api/admin/blog-posts/1'],
            ['DELETE', '/api/admin/blog-posts/1'],
            ['POST', '/api/admin/blog-images'],
            ['GET', '/api/admin/gallery'],
            ['POST', '/api/admin/gallery'],
            ['PUT', '/api/admin/gallery/1'],
            ['DELETE', '/api/admin/gallery/1'],
            ['GET', '/api/admin/videos'],
            ['POST', '/api/admin/videos'],
            ['PUT', '/api/admin/videos/1'],
            ['DELETE', '/api/admin/videos/1'],
            ['GET', '/api/admin/donation-events'],
            ['POST', '/api/admin/donation-events'],
            ['PUT', '/api/admin/donation-events/1'],
            ['DELETE', '/api/admin/donation-events/1'],
            ['GET', '/api/admin/donations'],
            ['GET', '/api/auth/me'],
            ['POST', '/api/auth/logout'],
            ['PUT', '/api/auth/password'],
        ];
    }

    #[DataProvider('adminEndpoints')]
    public function test_endpoint_rejects_guests(string $method, string $uri): void
    {
        $this->json($method, $uri)->assertUnauthorized()->assertJsonStructure(['message']);
    }

    public function test_invalid_token_is_rejected(): void
    {
        $this->withToken('1|token-palsu')->getJson('/api/admin/programs')->assertUnauthorized();
    }
}
