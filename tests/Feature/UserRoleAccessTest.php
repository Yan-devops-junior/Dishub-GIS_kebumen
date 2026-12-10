<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserRoleAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_petugas_and_admin_can_access_complaint_management(): void
    {
        $this->actingAs(User::factory()->create(['role' => UserRole::Warga->value]))
            ->get(route('admin.dashboard'))
            ->assertForbidden();

        foreach ([UserRole::Petugas, UserRole::Admin] as $role) {
            $this->actingAs(User::factory()->create(['role' => $role->value]))
                ->get(route('admin.dashboard'))
                ->assertOk();
        }
    }

    public function test_unknown_roles_are_denied_access(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'unknown']))
            ->get(route('admin.dashboard'))
            ->assertForbidden();
    }
}
