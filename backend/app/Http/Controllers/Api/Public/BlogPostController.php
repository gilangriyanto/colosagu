<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\BlogPostResource;
use App\Http\Resources\BlogPostSummaryResource;
use App\Models\BlogPost;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/** Hanya artikel yang sudah dipublikasikan. Draft tidak pernah keluar di sini. */
class BlogPostController extends Controller
{
    /** GET /api/blog-posts?limit=3 */
    public function index(Request $request): AnonymousResourceCollection
    {
        $posts = BlogPost::published()
            ->latest()
            ->when(self::requestedLimit($request), fn ($q, int $limit) => $q->limit($limit))
            ->get();

        return BlogPostSummaryResource::collection($posts);
    }

    /** GET /api/blog-posts/{id} */
    public function show(int $id): BlogPostResource
    {
        return new BlogPostResource(BlogPost::published()->findOrFail($id));
    }
}
