<?php

namespace App\Http\Controllers;

use App\Enums\ComplaintStatus;
use App\Http\Requests\StoreComplaintRequest;
use App\Models\Complaint;
use App\Models\LpjuTiang;
use App\Support\Geo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\Request;

class PublicComplaintController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('lapor/index', [
            'kategori' => config('lpju.kategori'),
            'jenisLampu' => config('lpju.jenis_lampu'),
        ]);
    }

    public function store(StoreComplaintRequest $request): RedirectResponse
    {
        $data = $request->safe()->except('photo');
        $lat  = (float) $data['latitude'];
        $lng  = (float) $data['longitude'];
        $photoPath = $request->file('photo')?->store('pengaduan', 'public');

        $complaint = DB::transaction(function () use ($data, $lat, $lng, $request, $photoPath) {
            // GIS: cari tiang LPJU terdekat dalam radius yang ditentukan
            $radius   = (int) config('lpju.radius_tiang_meter');
            $bounds = Geo::boundingBox($lat, $lng, $radius);

            $lpju = LpjuTiang::query()
                ->select(['id', 'kecamatan_id', 'latitude', 'longitude'])
                ->whereBetween('latitude', $bounds['latitude'])
                ->whereBetween('longitude', $bounds['longitude'])
                ->get()
                ->map(fn (LpjuTiang $pole) => [
                    'id' => $pole->id,
                    'kecamatan_id' => $pole->kecamatan_id,
                    'jarak' => Geo::distanceMeters($lat, $lng, $pole->latitude, $pole->longitude),
                ])
                ->filter(fn (array $pole) => $pole['jarak'] <= $radius)
                ->sortBy('jarak')
                ->first();

            $complaint = Complaint::create([
                ...$data,
                'status'       => ComplaintStatus::Diterima,
                'user_id'      => $request->user()?->id,
                'lpju_id'      => $lpju['id'] ?? null,
                'kecamatan_id' => $lpju['kecamatan_id'] ?? null,
                'photo_path'   => $photoPath,
            ]);

            $complaint->logs()->create([
                'status_ke' => ComplaintStatus::Diterima,
                'catatan'   => 'Pengaduan diterima dari warga.',
            ]);

            return $complaint;
        });

        return redirect()
            ->route('pengaduan.lacak', $complaint->ticket_number)
            ->with('success', 'Pengaduan berhasil dikirim.');
    }

    public function track(?string $ticket = null): Response
    {
        $complaint = $ticket
            ? Complaint::with(['logs' => fn ($q) => $q->oldest()])
                ->where('ticket_number', $ticket)
                ->first()
                ?->makeHidden(['reporter_name', 'reporter_phone', 'handled_by', 'user_id'])
            : null;

        return Inertia::render('lapor/lacak', [
            'ticket'    => $ticket,
            'complaint' => $complaint,
        ]);
    }
}
