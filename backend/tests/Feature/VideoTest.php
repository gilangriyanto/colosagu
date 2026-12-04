<?php

namespace Tests\Feature;

use App\Models\Video;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VideoTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_can_filter_featured_videos(): void
    {
        Video::factory()->count(2)->create(['is_featured' => true]);
        Video::factory()->create();

        $this->getJson('/api/videos')->assertOk()->assertJsonCount(3, 'data');
        $this->getJson('/api/videos?featured=1&limit=1')->assertOk()->assertJsonCount(1, 'data');
    }

    public function test_admin_crud(): void
    {
        $this->actingAsAdmin();

        $id = $this->postJson('/api/admin/videos', [
            'title' => 'Profil',
            'description' => null,
            'youtube_url' => 'https://www.youtube.com/watch?v=abcdefghijk',
            'thumbnail_url' => null,
            'is_featured' => true,
        ])->assertCreated()->json('data.id');

        $this->putJson("/api/admin/videos/{$id}", [
            'title' => 'Profil Baru',
            'youtube_url' => 'https://youtu.be/abcdefghijk',
            'is_featured' => false,
        ])->assertOk()->assertJsonPath('data.title', 'Profil Baru');

        $this->deleteJson("/api/admin/videos/{$id}")->assertNoContent();
    }

    public function test_only_youtube_urls_are_accepted(): void
    {
        $this->actingAsAdmin();

        $this->postJson('/api/admin/videos', [
            'title' => 'x',
            'youtube_url' => 'https://evil.example/watch?v=1',
            'is_featured' => false,
        ])->assertStatus(422)->assertJsonValidationErrors(['youtube_url']);
    }
}
