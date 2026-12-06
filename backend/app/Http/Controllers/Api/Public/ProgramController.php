<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProgramResource;
use App\Models\Program;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProgramController extends Controller
{
    /** GET /api/programs?active=1 */
    public function index(Request $request): AnonymousResourceCollection
    {
        $programs = Program::query()
            ->when($request->boolean('active'), fn ($q) => $q->where('is_active', true))
            ->latest()
            ->get();

        return ProgramResource::collection($programs);
    }
}
