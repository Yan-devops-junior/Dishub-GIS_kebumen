<?php

namespace App\Http\Controllers;

use App\Models\Complaint;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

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
            'lat'      => ['required', 'numeric'],
            'lng'      => ['required', 'numeric'],
            'category' => ['required', 'string'],
        ]);

        $items = Complaint::query()
            ->where('category', $data['category'])
            ->whereNotIn('status', ['selesai', 'ditolak'])
            ->withinRadius(
                (float) $data['lat'],
                (float) $data['lng'],
                (int) config('lpju.radius_duplikat_meter')
            )
            ->get();

        return response()->json([
            'count' => $items->count(),
            'items' => $items->map(fn ($c) => [
                'ticket_number' => $c->ticket_number,
                'jarak'         => round((float) $c->jarak),
            ])->values(),
        ]);
    }
}