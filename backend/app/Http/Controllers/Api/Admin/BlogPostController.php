<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BlogPostRequest;
use App\Http\Resources\BlogPostResource;
use App\Models\BlogPost;
use App\Services\HtmlSanitizer;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/** Admin melihat semua artikel, termasuk draft. Isi HTML selalu disanitasi sebelum disimpan. */
class BlogPostController extends Controller
{
    public function __construct(private readonly HtmlSanitizer $sanitizer) {}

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
        $blogPost->update($this->payload($request));

        return new BlogPostResource($blogPost);
    }

    public function destroy(BlogPost $blogPost): Response
    {
        $blogPost->delete();

        return response()->noContent();
    }

    private function payload(BlogPostRequest $request): array
    {
        $data = $request->validated();
        $data['content'] = $this->sanitizer->sanitize($data['content']);
        $data['author'] = filled($data['author'] ?? null) ? $data['author'] : 'Colo Sagu Team';

        return $data;
    }
}
