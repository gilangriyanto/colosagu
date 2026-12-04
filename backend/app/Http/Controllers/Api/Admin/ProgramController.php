<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ProgramRequest;
use App\Http\Resources\ProgramResource;
use App\Models\Program;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class ProgramController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return ProgramResource::collection(Program::latest()->get());
    }

    public function store(ProgramRequest $request): ProgramResource
    {
        return new ProgramResource(Program::create($request->validated()));
    }

    public function update(ProgramRequest $request, Program $program): ProgramResource
    {
        $program->update($request->validated());

        return new ProgramResource($program);
    }

    public function destroy(Program $program): Response
    {
        $program->delete();

        return response()->noContent();
    }
}
