<?php

namespace Tests\Feature;

use App\Models\GalleryItem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\MakesImages;
use Tests\TestCase;

class GalleryTest extends TestCase
{
    use MakesImages, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // Disk palsu untuk test, tapi URL-nya tetap sama dengan konfigurasi asli.
        Storage::fake('public', ['url' => config('filesystems.disks.public.url')]);
    }

    public function test_public_gallery_returns_absolute_image_urls(): void
    {
        GalleryItem::factory()->count(5)->create();

        $response = $this->getJson('/api/gallery?limit=4')->assertOk()->assertJsonCount(4, 'data');
        $this->assertStringStartsWith('http://localhost:8000/uploads/gallery/', $response->json('data.0.url'));
    }

    public function test_admin_can_upload_replace_and_delete_a_photo(): void
    {
        $this->actingAsAdmin();

        $created = $this->post('/api/admin/gallery', ['title' => 'Panen', 'image' => $this->pngUpload()])
            ->assertCreated()->json('data');
        $item = GalleryItem::findOrFail($created['id']);
        Storage::disk('public')->assertExists($item->image_path);
        $this->assertStringStartsWith('gallery/', $item->image_path);
        $this->assertStringEndsWith('.png', $item->image_path);

        // Edit tanpa ganti gambar.
        $this->post("/api/admin/gallery/{$item->id}", ['_method' => 'PUT', 'title' => 'Panen Raya'])
            ->assertOk()->assertJsonPath('data.title', 'Panen Raya');
        Storage::disk('public')->assertExists($item->image_path);

        // Ganti gambar → file lama dihapus.
        $oldPath = $item->image_path;
        $this->post("/api/admin/gallery/{$item->id}", ['_method' => 'PUT', 'title' => 'Panen Raya', 'image' => $this->pngUpload('baru.png')])
            ->assertOk();
        Storage::disk('public')->assertMissing($oldPath);
        $newPath = $item->fresh()->image_path;
        Storage::disk('public')->assertExists($newPath);

        $this->deleteJson("/api/admin/gallery/{$item->id}")->assertNoContent();
        Storage::disk('public')->assertMissing($newPath);
        $this->assertDatabaseCount('gallery_items', 0);
    }

    public function test_image_is_required_when_creating(): void
    {
        $this->actingAsAdmin();

        $this->postJson('/api/admin/gallery', ['title' => 'Tanpa gambar'])
            ->assertStatus(422)->assertJsonValidationErrors(['image']);
    }

    public function test_non_image_files_are_rejected_even_if_renamed(): void
    {
        $this->actingAsAdmin();

        $html = $this->uploadWithContent('jahat.png', '<html><script>alert(1)</script></html>');
        $svg = $this->uploadWithContent('logo.svg', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');

        $this->post('/api/admin/gallery', ['title' => 'x', 'image' => $html], ['Accept' => 'application/json'])
            ->assertStatus(422)->assertJsonValidationErrors(['image']);
        $this->post('/api/admin/gallery', ['title' => 'x', 'image' => $svg], ['Accept' => 'application/json'])
            ->assertStatus(422)->assertJsonValidationErrors(['image']);
    }

    public function test_images_over_5mb_are_rejected(): void
    {
        $this->actingAsAdmin();

        $big = UploadedFile::fake()->create('besar.png', 6000, 'image/png');

        $this->post('/api/admin/gallery', ['title' => 'x', 'image' => $big])
            ->assertStatus(422)->assertJsonValidationErrors(['image']);
    }

    public function test_admin_can_upload_blog_images(): void
    {
        $this->actingAsAdmin();

        $url = $this->post('/api/admin/blog-images', ['image' => $this->pngUpload()])
            ->assertCreated()->json('data.url');

        $this->assertStringContainsString('/uploads/blog/', $url);
        Storage::disk('public')->assertExists('blog/'.basename($url));
    }
}
