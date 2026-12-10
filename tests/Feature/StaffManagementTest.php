<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StaffManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_update_and_delete_petugas_accounts(): void
    {
        $admin = User::factory()->create(['role' => UserRole::Admin->value]);

        $this->actingAs($admin)
            ->post(route('admin.petugas.store'), [
                'name' => 'Petugas Baru',
                'email' => 'petugas@example.com',
                'password' => 'SecurePassword1!',
                'password_confirmation' => 'SecurePassword1!',
                'role' => UserRole::Admin->value,
            ])
            ->assertRedirect();

        $petugas = User::query()->where('email', 'petugas@example.com')->firstOrFail();
        $this->assertSame(UserRole::Petugas->value, $petugas->role);

        $this->actingAs($admin)
            ->put(route('admin.petugas.update', $petugas), [
                'name' => 'Petugas Diperbarui',
                'email' => 'petugas@example.com',
                'password' => '',
                'password_confirmation' => '',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('users', [
            'id' => $petugas->id,
            'name' => 'Petugas Diperbarui',
            'role' => UserRole::Petugas->value,
        ]);

        $this->actingAs($admin)
            ->delete(route('admin.petugas.destroy', $petugas))
            ->assertRedirect();

        $this->assertDatabaseMissing('users', ['id' => $petugas->id]);
    }

    public function test_petugas_cannot_manage_staff_accounts(): void
    {
        $petugas = User::factory()->create(['role' => UserRole::Petugas->value]);

        $this->actingAs($petugas)
            ->get(route('admin.petugas.index'))
            ->assertForbidden();
    }
}
