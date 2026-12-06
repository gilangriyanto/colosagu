<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BlogPostRequest;
use App\Http\Resources\BlogPostResource;
use App\Models\BlogPost;
use App\Services\BlogContent;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * Admin melihat semua artikel, termasuk draft.
 * Isi HTML selalu disanitasi sebelum disimpan, dan gambar yang tidak lagi
 * dipakai ikut dihapus dari disk.
 */
class BlogPostController extends Controller
{
    public function __construct(private readonly BlogContent $content) {}

    public function index(): AnonymousResourceCollection
    {
        return BlogPostResource::collection(BlogPost::latest()->get());
    }

    public function show(BlogPost $blogPost): BlogPostResource
    {
        return new BlogPostResource($blogPost);
    }

    public function store(BlogPostRequest $request): BlogPostResource
    {
        return new BlogPostResource(BlogPost::create($this->payload($request)));
    }

    public function update(BlogPostRequest $request, BlogPost $blogPost): BlogPostResource
    {
        $oldContent = $blogPost->content;
        $blogPost->update($this->payload($request));
        $this->content->deleteUnusedImages($oldContent, $blogPost->content);

        return new BlogPostResource($blogPost);
    }

    public function destroy(BlogPost $blogPost): Response
    {
        $blogPost->delete();
        $this->content->deleteUnusedImages($blogPost->content);

        return response()->noContent();
    }

    private function payload(BlogPostRequest $request): array
    {
        $data = $request->validated();
        $data['content'] = $this->content->forStorage($data['content']);
        $data['author'] = filled($data['author'] ?? null) ? $data['author'] : 'Colo Sagu Team';

        return $data;
    }
}
