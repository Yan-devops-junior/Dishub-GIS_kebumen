<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ComplaintStatus;
use App\Http\Controllers\Controller;
use App\Models\Complaint;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ComplaintController extends Controller
{
    public function index(Request $request): Response
    {
        $complaints = Complaint::query()
            ->with('kecamatan:id,nama')
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->when($request->filled('search'), function ($q) use ($request) {
                $term = '%' . $request->string('search') . '%';
                $q->where(fn ($w) => $w->where('ticket_number', 'like', $term)
                    ->orWhere('address', 'like', $term));
            })
            ->latest()
            ->paginate(15)
            ->withQueryString();

        $stats = Complaint::query()
            ->selectRaw('status, COUNT(*) AS total')
            ->groupBy('status')
            ->pluck('total', 'status');

        return Inertia::render('admin/dashboard', [
            'complaints' => $complaints,
            'stats'      => $stats,
            'filters'    => $request->only(['status', 'search']),
        ]);
    }

    public function show(Complaint $complaint): Response
    {
        $complaint->load([
            'kecamatan:id,nama',
            'lpju:id,kode,alamat',
            'logs' => fn ($q) => $q->with('user:id,name'),
        ]);

        return Inertia::render('admin/pengaduan/show', ['complaint' => $complaint]);
    }

    public function updateStatus(Request $request, Complaint $complaint): RedirectResponse
    {
        $data = $request->validate([
            'status'  => ['required', Rule::enum(ComplaintStatus::class)],
            'catatan' => ['nullable', 'string', 'max:500'],
        ]);

        $from = $complaint->status;
        $to   = ComplaintStatus::from($data['status']);

        DB::transaction(function () use ($complaint, $from, $to, $data, $request) {
            $complaint->update([
                'status'      => $to,
                'handled_by'  => $request->user()->id,
                'resolved_at' => $to === ComplaintStatus::Selesai ? now() : null,
            ]);

            $complaint->logs()->create([
                'user_id'     => $request->user()->id,
                'status_dari' => $from,
                'status_ke'   => $to,
                'catatan'     => $data['catatan'] ?? null,
            ]);
        });

        return back()->with('success', 'Status pengaduan diperbarui.');
    }
}
