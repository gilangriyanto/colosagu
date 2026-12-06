<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BlogImageRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;

/** Upload gambar yang disisipkan di dalam isi artikel. */
class BlogImageController extends Controller
{
    public function store(BlogImageRequest $request): JsonResponse
    {
        // Nama file acak + ekstensi sesuai ISI file (bukan nama asli dari pengguna).
        $path = $request->file('image')->store('blog', 'public');

        return response()->json(['data' => ['url' => Storage::disk('public')->url($path)]], 201);
    }
}
