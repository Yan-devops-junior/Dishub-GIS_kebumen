<?php

namespace App\Http\Controllers;

use App\Models\Complaint;
use App\Support\Geo;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MapController extends Controller
{
    /** Data marker peta (tanpa data pribadi pelapor). */
    public function complaints(Request $request): JsonResponse
    {
        $rows = Complaint::query()
            ->select(['id', 'ticket_number', 'category', 'status', 'latitude', 'longitude', 'address', 'created_at'])
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->latest()
            ->limit(500)
            ->get();

        return response()->json($rows);
    }

    /** Cek pengaduan serupa di sekitar titik yang dipilih. */
    public function duplicates(Request $request): JsonResponse
    {
        $data = $request->validate([
            'lat'      => ['required', 'numeric', 'between:'.implode(',', config('lpju.batas_koordinat.latitude'))],
            'lng'      => ['required', 'numeric', 'between:'.implode(',', config('lpju.batas_koordinat.longitude'))],
            'category' => ['required', Rule::in(array_keys(config('lpju.kategori')))],
        ]);

        $radius = (int) config('lpju.radius_duplikat_meter');
        $bounds = Geo::boundingBox((float) $data['lat'], (float) $data['lng'], $radius);

        $items = Complaint::query()
            ->where('category', $data['category'])
            ->whereNotIn('status', ['selesai', 'ditolak'])
            ->whereBetween('latitude', $bounds['latitude'])
            ->whereBetween('longitude', $bounds['longitude'])
            ->get()
            ->map(fn (Complaint $complaint) => [
                'ticket_number' => $complaint->ticket_number,
                'jarak' => Geo::distanceMeters(
                    (float) $data['lat'],
                    (float) $data['lng'],
                    $complaint->latitude,
                    $complaint->longitude,
                ),
            ])
            ->filter(fn (array $complaint) => $complaint['jarak'] <= $radius)
            ->values();

        return response()->json([
            'count' => $items->count(),
            'items' => $items->map(fn (array $complaint) => [
                'ticket_number' => $complaint['ticket_number'],
                'jarak'         => round($complaint['jarak']),
            ]),
        ]);
    }
}