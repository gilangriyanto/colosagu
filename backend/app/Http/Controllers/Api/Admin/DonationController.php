<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\DonationResource;
use App\Models\Donation;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/** Daftar donasi (hanya baca). Status hanya diubah oleh webhook Midtrans. */
class DonationController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return DonationResource::collection(Donation::with('event')->latest()->get());
    }
}
