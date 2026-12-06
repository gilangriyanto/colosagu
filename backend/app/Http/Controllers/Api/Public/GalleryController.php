<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\GalleryItemResource;
use App\Models\GalleryItem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class GalleryController extends Controller
{
    /** GET /api/gallery?limit=4 */
    public function index(Request $request): AnonymousResourceCollection
    {
        $items = GalleryItem::query()
            ->latest()
            ->when(self::requestedLimit($request), fn ($q, int $limit) => $q->limit($limit))
            ->get();

        return GalleryItemResource::collection($items);
    }
}
