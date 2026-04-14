<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    // Register
    public function register(Request $vito_request)
    {
        $vito_request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users',
            'password' => 'required|min:6|confirmed',
        ]);

        $vito_user = User::create([
            'name'     => $vito_request->name,
            'email'    => $vito_request->email,
            'password' => Hash::make($vito_request->password),
        ]);

        $vito_token = $vito_user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Register berhasil',
            'token'   => $vito_token,
            'user'    => $vito_user,
        ], 201);
    }

    // Login
    public function login(Request $vito_request)
    {
        $vito_request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        $vito_user = User::where('email', $vito_request->email)->first();

        if (! $vito_user || ! Hash::check($vito_request->password, $vito_user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Email atau password salah.'],
            ]);
        }

        $vito_token = $vito_user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login berhasil',
            'token'   => $vito_token,
            'user'    => $vito_user,
        ]);
    }

    // Logout
    public function logout(Request $vito_request)
    {
        $vito_request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logout berhasil',
        ]);
    }
}
