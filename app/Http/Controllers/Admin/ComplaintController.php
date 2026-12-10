<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ComplaintStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Complaint;
use App\Models\User;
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
        $isAdmin = $request->user()->role === UserRole::Admin->value;
        $baseQuery = Complaint::query()
            ->when(! $isAdmin, fn ($q) => $q->where('assigned_to', $request->user()->id));

        $complaints = (clone $baseQuery)
            ->with(['kecamatan:id,nama', 'assignedPetugas:id,name'])
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->when($request->filled('search'), function ($q) use ($request) {
                $term = '%' . $request->string('search') . '%';
                $q->where(fn ($w) => $w->where('ticket_number', 'like', $term)
                    ->orWhere('address', 'like', $term));
            })
            ->latest()
            ->paginate(15)
            ->withQueryString();

        $stats = (clone $baseQuery)
            ->selectRaw('status, COUNT(*) AS total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $overview = [
            'total' => (clone $baseQuery)->count(),
            'active' => (clone $baseQuery)->whereNotIn('status', [
                ComplaintStatus::Selesai->value,
                ComplaintStatus::Ditolak->value,
            ])->count(),
            'completed' => (clone $baseQuery)->where('status', ComplaintStatus::Selesai->value)->count(),
            'unassigned' => $isAdmin
                ? Complaint::query()->whereNull('assigned_to')->whereNotIn('status', [
                    ComplaintStatus::Selesai->value,
                    ComplaintStatus::Ditolak->value,
                ])->count()
                : 0,
            'petugas' => $isAdmin
                ? User::query()->where('role', UserRole::Petugas->value)->count()
                : 0,
        ];

        $staffWorkload = $isAdmin
            ? User::query()
                ->where('role', UserRole::Petugas->value)
                ->withCount([
                    'assignedComplaints as active_assignments_count' => fn ($q) => $q->whereNotIn('status', [
                        ComplaintStatus::Selesai->value,
                        ComplaintStatus::Ditolak->value,
                    ]),
                ])
                ->orderBy('name')
                ->get(['id', 'name'])
            : [];

        return Inertia::render('admin/dashboard', [
            'complaints' => $complaints,
            'stats'      => $stats,
            'overview'   => $overview,
            'isAdmin'    => $isAdmin,
            'staffWorkload' => $staffWorkload,
            'filters'    => $request->only(['status', 'search']),
        ]);
    }

    public function show(Request $request, Complaint $complaint): Response
    {
        $isAdmin = $request->user()->role === UserRole::Admin->value;
        abort_unless($isAdmin || $complaint->assigned_to === $request->user()->id, 403);

        $complaint->load([
            'kecamatan:id,nama',
            'lpju:id,kode,alamat',
            'assignedPetugas:id,name',
            'logs' => fn ($q) => $q->with('user:id,name'),
        ]);

        return Inertia::render('admin/pengaduan/show', [
            'complaint' => $complaint,
            'isAdmin' => $isAdmin,
            'petugas' => $isAdmin
                ? User::query()->where('role', UserRole::Petugas->value)->orderBy('name')->get(['id', 'name'])
                : [],
        ]);
    }

    public function assign(Request $request, Complaint $complaint): RedirectResponse
    {
        abort_unless($request->user()->role === UserRole::Admin->value, 403);

        $data = $request->validate([
            'assigned_to' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where('role', UserRole::Petugas->value),
            ],
        ]);

        $complaint->update(['assigned_to' => $data['assigned_to'] ?? null]);

        return back()->with('success', 'Petugas pengaduan diperbarui.');
    }

    public function updateStatus(Request $request, Complaint $complaint): RedirectResponse
    {
        $data = $request->validate([
            'status'  => ['required', Rule::enum(ComplaintStatus::class)],
            'catatan' => ['nullable', 'string', 'max:500'],
        ]);

        $to   = ComplaintStatus::from($data['status']);

        DB::transaction(function () use ($complaint, $to, $data, $request) {
            $currentComplaint = Complaint::query()
                ->lockForUpdate()
                ->findOrFail($complaint->id);
            abort_unless(
                $request->user()->role === UserRole::Admin->value
                    || $currentComplaint->assigned_to === $request->user()->id,
                403,
            );
            $from = $currentComplaint->status;

            $currentComplaint->update([
                'status'      => $to,
                'handled_by'  => $request->user()->id,
                'resolved_at' => $to === ComplaintStatus::Selesai ? now() : null,
            ]);

            $currentComplaint->logs()->create([
                'user_id'     => $request->user()->id,
                'status_dari' => $from,
                'status_ke'   => $to,
                'catatan'     => $data['catatan'] ?? null,
            ]);
        });

        return back()->with('success', 'Status pengaduan diperbarui.');
    }
}
