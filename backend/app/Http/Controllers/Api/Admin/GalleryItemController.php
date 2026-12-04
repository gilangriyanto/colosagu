<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\GalleryItemRequest;
use App\Http\Resources\GalleryItemResource;
use App\Models\GalleryItem;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;

/**
 * Judul + file gambar dikirim sekaligus (multipart/form-data).
 * Untuk edit, frontend mengirim POST dengan field _method=PUT
 * (PHP tidak membaca file pada request PUT multipart).
 */
class GalleryItemController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return GalleryItemResource::collection(GalleryItem::latest()->get());
    }

    public function store(GalleryItemRequest $request): GalleryItemResource
    {
        $item = GalleryItem::create([
            'title' => $request->validated('title'),
            'image_path' => $request->file('image')->store('gallery', 'public'),
        ]);

        return new GalleryItemResource($item);
    }

    public function update(GalleryItemRequest $request, GalleryItem $galleryItem): GalleryItemResource
    {
        $galleryItem->title = $request->validated('title');

        if ($request->hasFile('image')) {
            $oldPath = $galleryItem->image_path;
            $galleryItem->image_path = $request->file('image')->store('gallery', 'public');
            Storage::disk('public')->delete($oldPath);
        }

        $galleryItem->save();

        return new GalleryItemResource($galleryItem);
    }

    public function destroy(GalleryItem $galleryItem): Response
    {
        Storage::disk('public')->delete($galleryItem->image_path);
        $galleryItem->delete();

        return response()->noContent();
    }
}
