<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\VideoRequest;
use App\Http\Resources\VideoResource;
use App\Models\Video;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class VideoController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return VideoResource::collection(Video::latest()->get());
    }

    public function store(VideoRequest $request): VideoResource
    {
        return new VideoResource(Video::create($request->validated()));
    }

    public function update(VideoRequest $request, Video $video): VideoResource
    {
        $video->update($request->validated());

        return new VideoResource($video);
    }

    public function destroy(Video $video): Response
    {
        $video->delete();

        return response()->noContent();
    }
}
