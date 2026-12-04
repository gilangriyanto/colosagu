<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\UpdatePasswordRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

/**
 * Login admin berbasis token (Laravel Sanctum).
 * Frontend mengirim token di header: Authorization: Bearer <token>
 */
class AuthController extends Controller
{
    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->string('email')->lower()->toString())->first();

        if (! $user || ! Hash::check($request->string('password')->toString(), $user->password)) {
            throw ValidationException::withMessages([
                'email' => 'Email atau password salah.',
            ]);
        }

        // Bersihkan token lama yang sudah kedaluwarsa (pengganti cron "sanctum:prune-expired").
        $expiration = (int) config('sanctum.expiration');
        if ($expiration > 0) {
            $user->tokens()->where('created_at', '<', now()->subMinutes($expiration))->delete();
        }

        return response()->json([
            'data' => [
                'token' => $user->createToken('admin-panel')->plainTextToken,
                'user' => new UserResource($user),
            ],
        ]);
    }

    public function me(Request $request): UserResource
    {
        return new UserResource($request->user());
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Berhasil logout.']);
    }

    public function updatePassword(UpdatePasswordRequest $request): JsonResponse
    {
        $user = $request->user();
        $user->update(['password' => $request->string('password')->toString()]);

        // Keluarkan sesi login di perangkat lain; sesi yang sekarang tetap aktif.
        $user->tokens()->whereKeyNot($user->currentAccessToken()->getKey())->delete();

        return response()->json(['message' => 'Password berhasil diganti.']);
    }
}
