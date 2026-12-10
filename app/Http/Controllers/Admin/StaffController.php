<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class StaffController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/petugas/index', [
            'petugas' => User::query()
                ->where('role', UserRole::Petugas->value)
                ->orderBy('name')
                ->paginate(15),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', Password::defaults(), 'confirmed'],
        ]);

        User::query()->create([
            ...$data,
            'role' => UserRole::Petugas->value,
        ]);

        return back()->with('success', 'Akun petugas berhasil dibuat.');
    }

    public function update(Request $request, User $petugas): RedirectResponse
    {
        abort_unless($petugas->role === UserRole::Petugas->value, 404);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($petugas->id),
            ],
            'password' => ['nullable', 'string', Password::defaults(), 'confirmed'],
        ]);

        $petugas->fill([
            'name' => $data['name'],
            'email' => $data['email'],
        ]);

        if (filled($data['password'] ?? null)) {
            $petugas->password = $data['password'];
        }

        $petugas->save();

        return back()->with('success', 'Akun petugas berhasil diperbarui.');
    }

    public function destroy(User $petugas): RedirectResponse
    {
        abort_unless($petugas->role === UserRole::Petugas->value, 404);

        $petugas->delete();

        return back()->with('success', 'Akun petugas berhasil dihapus.');
    }
}
