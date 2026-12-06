<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

abstract class Controller
{
    /** Baca parameter ?limit=N (1–100). Tanpa limit → null (ambil semua). */
    protected static function requestedLimit(Request $request): ?int
    {
        $limit = $request->integer('limit');

        return $limit > 0 ? min($limit, 100) : null;
    }
}
