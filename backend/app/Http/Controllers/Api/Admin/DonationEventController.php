<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\DonationEventRequest;
use App\Http\Resources\DonationEventResource;
use App\Models\DonationEvent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class DonationEventController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return DonationEventResource::collection(DonationEvent::latest('start_date')->get());
    }

    public function store(DonationEventRequest $request): DonationEventResource
    {
        return new DonationEventResource(DonationEvent::create($request->validated()));
    }

    public function update(DonationEventRequest $request, DonationEvent $donationEvent): DonationEventResource
    {
        $donationEvent->update($request->validated());

        return new DonationEventResource($donationEvent);
    }

    public function destroy(DonationEvent $donationEvent): Response|JsonResponse
    {
        if ($donationEvent->donations()->exists()) {
            return response()->json([
                'message' => 'Event ini sudah punya data donasi, jadi tidak bisa dihapus. Nonaktifkan saja.',
            ], 409);
        }

        $donationEvent->delete();

        return response()->noContent();
    }
}
