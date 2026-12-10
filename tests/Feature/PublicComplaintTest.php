<?php

namespace Tests\Feature;

use App\Enums\ComplaintStatus;
use App\Models\Complaint;
use App\Models\Kecamatan;
use App\Models\LpjuTiang;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicComplaintTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_resident_can_submit_a_complaint_without_logging_in(): void
    {
        $kecamatan = Kecamatan::query()->create([
            'nama' => 'Kebumen',
            'latitude' => -7.6667,
            'longitude' => 109.65,
        ]);
        $pole = LpjuTiang::query()->create([
            'kode' => 'LPJU-TEST-1',
            'kecamatan_id' => $kecamatan->id,
            'alamat' => 'Jalan Merdeka',
            'latitude' => -7.6667,
            'longitude' => 109.65,
        ]);

        $response = $this->post(route('pengaduan.store'), [
            'reporter_name' => 'Warga Kebumen',
            'reporter_phone' => null,
            'category' => 'lampu_mati',
            'lamp_type' => 'led',
            'description' => 'Lampu jalan sudah mati selama beberapa malam.',
            'address' => 'Jalan Merdeka',
            'latitude' => -7.6667,
            'longitude' => 109.65,
        ]);

        $response->assertSessionHasNoErrors();
        $complaint = Complaint::query()->firstOrFail();

        $this->assertGuest();
        $this->assertNull($complaint->user_id);
        $this->assertSame($pole->id, $complaint->lpju_id);
        $this->assertSame('led', $complaint->lamp_type);
        $this->assertSame(ComplaintStatus::Diterima, $complaint->status);
        $this->assertDatabaseHas('complaint_logs', [
            'complaint_id' => $complaint->id,
            'status_ke' => ComplaintStatus::Diterima->value,
        ]);
        $response->assertRedirect(route('pengaduan.lacak', $complaint->ticket_number));
    }

    public function test_a_complaint_requires_a_supported_lamp_type(): void
    {
        $response = $this->post(route('pengaduan.store'), [
            'reporter_name' => 'Warga Kebumen',
            'category' => 'lampu_mati',
            'lamp_type' => 'halogen',
            'description' => 'Lampu jalan sudah mati selama beberapa malam.',
            'address' => 'Jalan Merdeka',
            'latitude' => -7.6667,
            'longitude' => 109.65,
        ]);

        $response->assertSessionHasErrors('lamp_type');
        $this->assertDatabaseCount('complaints', 0);
    }

    public function test_duplicate_check_rejects_coordinates_outside_the_service_area(): void
    {
        $response = $this->getJson(route('api.peta.duplikat', [
            'lat' => 0,
            'lng' => 0,
            'category' => 'lampu_mati',
        ]));

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['lat', 'lng']);
    }

    public function test_duplicate_check_rejects_unknown_categories(): void
    {
        $response = $this->getJson(route('api.peta.duplikat', [
            'lat' => -7.6667,
            'lng' => 109.65,
            'category' => 'unknown',
        ]));

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['category']);
    }

    public function test_duplicate_check_finds_active_complaints_inside_the_radius(): void
    {
        Complaint::query()->create([
            'reporter_name' => 'Warga Kebumen',
            'category' => 'lampu_mati',
            'description' => 'Lampu jalan sudah mati selama beberapa malam.',
            'address' => 'Jalan Merdeka',
            'latitude' => -7.6667,
            'longitude' => 109.6501,
            'status' => ComplaintStatus::Diterima,
        ]);

        $response = $this->getJson(route('api.peta.duplikat', [
            'lat' => -7.6667,
            'lng' => 109.65,
            'category' => 'lampu_mati',
        ]));

        $response->assertOk()
            ->assertJsonPath('count', 1)
            ->assertJsonPath('items.0.jarak', 11);
    }
}
