<?php

namespace Tests\Feature;

use App\Enums\ComplaintStatus;
use App\Enums\UserRole;
use App\Models\Complaint;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ComplaintAssignmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_assign_complaints_only_to_petugas_accounts(): void
    {
        $admin = User::factory()->create(['role' => UserRole::Admin->value]);
        $petugas = User::factory()->create(['role' => UserRole::Petugas->value]);
        $warga = User::factory()->create(['role' => UserRole::Warga->value]);
        $complaint = $this->createComplaint();

        $this->actingAs($admin)
            ->patch(route('admin.pengaduan.assign', $complaint), ['assigned_to' => $petugas->id])
            ->assertRedirect();

        $this->assertDatabaseHas('complaints', [
            'id' => $complaint->id,
            'assigned_to' => $petugas->id,
        ]);

        $this->actingAs($admin)
            ->patch(route('admin.pengaduan.assign', $complaint), ['assigned_to' => $warga->id])
            ->assertRedirect()
            ->assertSessionHasErrors('assigned_to');
    }

    public function test_petugas_can_only_open_and_update_assigned_complaints(): void
    {
        $petugas = User::factory()->create(['role' => UserRole::Petugas->value]);
        $anotherPetugas = User::factory()->create(['role' => UserRole::Petugas->value]);
        $assigned = $this->createComplaint(['assigned_to' => $petugas->id]);
        $notAssigned = $this->createComplaint(['assigned_to' => $anotherPetugas->id]);

        $this->actingAs($petugas)
            ->get(route('admin.pengaduan.show', $assigned))
            ->assertOk();

        $this->actingAs($petugas)
            ->get(route('admin.dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('isAdmin', false)
                ->where('complaints.total', 1));

        $this->actingAs($petugas)
            ->get(route('admin.pengaduan.show', $notAssigned))
            ->assertForbidden();

        $this->actingAs($petugas)
            ->patch(route('admin.pengaduan.status', $notAssigned), [
                'status' => ComplaintStatus::Dikerjakan->value,
            ])
            ->assertForbidden();
    }

    private function createComplaint(array $attributes = []): Complaint
    {
        return Complaint::query()->create([
            'reporter_name' => 'Warga Kebumen',
            'category' => 'lampu_mati',
            'description' => 'Lampu jalan sudah mati selama beberapa malam.',
            'address' => 'Jalan Merdeka',
            'latitude' => -7.6667,
            'longitude' => 109.65,
            ...$attributes,
        ]);
    }
}
