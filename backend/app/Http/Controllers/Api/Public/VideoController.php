<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\VideoResource;
use App\Models\Video;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class VideoController extends Controller
{
    /** GET /api/videos?featured=1&limit=3 */
    public function index(Request $request): AnonymousResourceCollection
    {
        $videos = Video::query()
            ->when($request->boolean('featured'), fn ($q) => $q->where('is_featured', true))
            ->latest()
            ->when(self::requestedLimit($request), fn ($q, int $limit) => $q->limit($limit))
            ->get();

        return VideoResource::collection($videos);
    }
}
