<?php

namespace App\Http\Controllers;

use App\Enums\ComplaintStatus;
use App\Http\Requests\StoreComplaintRequest;
use App\Models\Complaint;
use App\Models\LpjuTiang;
use App\Support\Geo;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\Request;

class PublicComplaintController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('lapor/index', [
            'kategori' => config('lpju.kategori'),
        ]);
    }

    public function store(StoreComplaintRequest $request): RedirectResponse
    {
        $data = $request->safe()->except('photo');
        $lat  = (float) $data['latitude'];
        $lng  = (float) $data['longitude'];

        // GIS: cari tiang LPJU terdekat dalam radius yang ditentukan
        $distance = Geo::distanceSql();
        $bindings = Geo::bindings($lat, $lng);
        $radius   = (int) config('lpju.radius_tiang_meter');

        $lpju = LpjuTiang::query()
            ->selectRaw("id, kecamatan_id, {$distance} AS jarak", $bindings)
            ->whereRaw("{$distance} <= ?", [...$bindings, $radius])
            ->orderBy('jarak')
            ->first();

        $complaint = Complaint::create([
            ...$data,
            'status'       => ComplaintStatus::Diterima,
            'user_id'      => $request->user()?->id,
            'lpju_id'      => $lpju?->id,
            'kecamatan_id' => $lpju?->kecamatan_id,
            'photo_path'   => $request->file('photo')?->store('pengaduan', 'public'),
        ]);

        $complaint->logs()->create([
            'status_ke' => ComplaintStatus::Diterima,
            'catatan'   => 'Pengaduan diterima dari warga.',
        ]);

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
                ?->makeHidden(['reporter_phone', 'handled_by', 'user_id'])
            : null;

        return Inertia::render('lapor/lacak', [
            'ticket'    => $ticket,
            'complaint' => $complaint,
        ]);
    }
}
