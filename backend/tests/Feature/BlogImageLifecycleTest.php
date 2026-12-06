<?php

namespace Tests\Feature;

use App\Models\BlogPost;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\MakesImages;
use Tests\TestCase;

/** Gambar di dalam artikel: URL tahan ganti domain & file tidak menumpuk. */
class BlogImageLifecycleTest extends TestCase
{
    use MakesImages, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public', ['url' => 'http://localhost:8000/uploads']);
        $this->actingAsAdmin();
    }

    private function uploadImage(): string
    {
        return $this->post('/api/admin/blog-images', ['image' => $this->pngUpload()])->assertCreated()->json('data.url');
    }

    private function savePost(string $content, ?int $id = null): array
    {
        $payload = ['title' => 'Artikel', 'excerpt' => 'Ringkas', 'content' => $content, 'is_published' => true];

        return $id
            ? $this->putJson("/api/admin/blog-posts/{$id}", $payload)->assertOk()->json('data')
            : $this->postJson('/api/admin/blog-posts', $payload)->assertCreated()->json('data');
    }

    public function test_own_image_urls_are_stored_relative_and_follow_app_url(): void
    {
        $url = $this->uploadImage();
        $file = basename($url);
        $post = $this->savePost('<p>Teks</p><img src="'.$url.'" alt="a"><img src="https://example.com/luar.jpg" alt="b">');

        // Database: URL milik sendiri relatif, URL luar tetap utuh.
        $stored = BlogPost::findOrFail($post['id'])->content;
        $this->assertStringContainsString('src="/uploads/blog/'.$file.'"', $stored);
        $this->assertStringContainsString('src="https://example.com/luar.jpg"', $stored);

        // API: dilengkapi dengan alamat API saat ini.
        $this->assertStringContainsString('src="http://localhost:8000/uploads/blog/'.$file.'"', $post['content']);

        // Domain API berganti → artikel otomatis memakai domain baru.
        Storage::fake('public', ['url' => 'https://api.domain-baru.test/uploads']);
        $this->getJson("/api/blog-posts/{$post['id']}")
            ->assertOk()
            ->assertJsonPath('data.content', fn (string $html) => str_contains($html, 'src="https://api.domain-baru.test/uploads/blog/'.$file.'"'));
    }

    public function test_images_removed_from_an_article_are_deleted(): void
    {
        $keep = $this->uploadImage();
        $drop = $this->uploadImage();
        $post = $this->savePost('<img src="'.$keep.'" alt="a"><img src="'.$drop.'" alt="b">');

        $this->savePost('<p>Baru</p><img src="'.$keep.'" alt="a">', $post['id']);

        Storage::disk('public')->assertExists('blog/'.basename($keep));
        Storage::disk('public')->assertMissing('blog/'.basename($drop));
    }

    public function test_deleting_an_article_deletes_its_images_only(): void
    {
        $mine = $this->uploadImage();
        $other = $this->uploadImage();
        $post = $this->savePost('<img src="'.$mine.'" alt="a">');
        $this->savePost('<img src="'.$other.'" alt="b">');

        $this->deleteJson("/api/admin/blog-posts/{$post['id']}")->assertNoContent();

        Storage::disk('public')->assertMissing('blog/'.basename($mine));
        Storage::disk('public')->assertExists('blog/'.basename($other));
    }
}
