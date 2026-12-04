<?php

namespace Tests\Feature;

use App\Models\BlogPost;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BlogPostTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_list_only_shows_published_posts_without_content(): void
    {
        BlogPost::factory()->count(2)->create();
        BlogPost::factory()->draft()->create();

        $this->getJson('/api/blog-posts')->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonMissingPath('data.0.content');

        $this->getJson('/api/blog-posts?limit=1')->assertOk()->assertJsonCount(1, 'data');
    }

    public function test_public_detail_hides_drafts(): void
    {
        $published = BlogPost::factory()->create();
        $draft = BlogPost::factory()->draft()->create();

        $this->getJson("/api/blog-posts/{$published->id}")->assertOk()->assertJsonPath('data.content', $published->content);
        $this->getJson("/api/blog-posts/{$draft->id}")->assertNotFound();
    }

    public function test_admin_sees_drafts(): void
    {
        $this->actingAsAdmin();
        BlogPost::factory()->create();
        $draft = BlogPost::factory()->draft()->create();

        $this->getJson('/api/admin/blog-posts')->assertOk()->assertJsonCount(2, 'data');
        $this->getJson("/api/admin/blog-posts/{$draft->id}")->assertOk()->assertJsonPath('data.is_published', false);
    }

    public function test_admin_crud_and_html_is_sanitized(): void
    {
        $this->actingAsAdmin();

        $dirty = '<h2>Judul</h2><p onclick="alert(1)">Halo <strong>dunia</strong></p>'
            .'<script>alert("xss")</script><img src="https://example.com/a.jpg" onerror="alert(1)" alt="a">'
            .'<a href="javascript:alert(1)">klik</a><iframe src="https://evil.example"></iframe>';

        $response = $this->postJson('/api/admin/blog-posts', [
            'title' => 'Artikel',
            'excerpt' => 'Ringkas',
            'content' => $dirty,
            'author' => '',
            'is_published' => true,
        ])->assertCreated();

        $content = $response->json('data.content');
        $this->assertStringContainsString('<h2>Judul</h2>', $content);
        $this->assertStringContainsString('<strong>dunia</strong>', $content);
        $this->assertStringContainsString('src="https://example.com/a.jpg"', $content);
        foreach (['<script', 'onclick', 'onerror', 'javascript:', '<iframe'] as $forbidden) {
            $this->assertStringNotContainsString($forbidden, $content);
        }
        $response->assertJsonPath('data.author', 'Colo Sagu Team');

        $id = $response->json('data.id');

        $this->putJson("/api/admin/blog-posts/{$id}", [
            'title' => 'Artikel diubah',
            'excerpt' => 'Ringkas',
            'content' => '<p>Isi baru</p>',
            'author' => 'Tim',
            'is_published' => false,
        ])->assertOk()->assertJsonPath('data.title', 'Artikel diubah');

        $this->deleteJson("/api/admin/blog-posts/{$id}")->assertNoContent();
        $this->assertDatabaseCount('blog_posts', 0);
    }

    public function test_long_content_is_not_truncated(): void
    {
        $this->actingAsAdmin();
        $paragraph = '<p>'.str_repeat('sagu ', 2000).'</p>';
        $content = str_repeat($paragraph, 5); // ± 50.000 karakter

        $saved = $this->postJson('/api/admin/blog-posts', [
            'title' => 'Panjang', 'excerpt' => 'x', 'content' => $content, 'is_published' => true,
        ])->assertCreated()->json('data.content');

        $this->assertSame(substr_count($content, 'sagu'), substr_count($saved, 'sagu'));
    }
}
