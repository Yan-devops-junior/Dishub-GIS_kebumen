import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState, type FormEvent } from 'react';
import { ComplaintStatusBadge } from '@/components/complaint-status-badge';
import LpjuMap from '@/components/map/lpju-map';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { KATEGORI, STATUS_META } from '@/lib/constants';
import { fetchJson } from '@/lib/geo';
import type {
    BreadcrumbItem,
    ComplaintStatus,
    MapComplaint,
    Paginated,
} from '@/types';

interface Row {
    id: number;
    ticket_number: string;
    category: string;
    address: string;
    status: ComplaintStatus;
    created_at: string;
    kecamatan?: { nama: string } | null;
    assigned_petugas?: { id: number; name: string } | null;
}

interface Overview {
    total: number;
    active: number;
    completed: number;
    unassigned: number;
    petugas: number;
}

interface Props {
    complaints: Paginated<Row>;
    stats: Partial<Record<ComplaintStatus, number>>;
    overview: Overview;
    isAdmin: boolean;
    staffWorkload: {
        id: number;
        name: string;
        active_assignments_count: number;
    }[];
    filters: { status?: string; search?: string };
}

const STATUSES = Object.keys(STATUS_META) as ComplaintStatus[];

export default function AdminDashboard({
    complaints,
    stats,
    overview,
    isAdmin,
    staffWorkload,
    filters,
}: Props) {
    const [markers, setMarkers] = useState<MapComplaint[]>([]);
    const [search, setSearch] = useState(filters.search ?? '');
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: isAdmin ? 'Dashboard Admin' : 'Dashboard Petugas',
            href: '/admin',
        },
    ];

    // Marker peta ikut berubah saat filter status berubah (tanpa reload halaman)
    useEffect(() => {
        const qs = filters.status ? `?status=${filters.status}` : '';
        fetchJson<MapComplaint[]>(`/api/peta/pengaduan${qs}`)
            .then(setMarkers)
            .catch(() => setMarkers([]));
    }, [filters.status]);

    const go = (params: { status?: string; search?: string }) => {
        const clean = Object.fromEntries(
            Object.entries(params).filter(([, v]) => v),
        );
        router.get('/admin', clean, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const onSearch = (e: FormEvent) => {
        e.preventDefault();
        go({ status: filters.status, search });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={isAdmin ? 'Dashboard Admin' : 'Dashboard Petugas'} />

            <div className="space-y-6 p-4">
                {isAdmin && (
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                        <OverviewCard
                            label="Total Pengaduan"
                            value={overview.total}
                        />
                        <OverviewCard
                            label="Perlu Penanganan"
                            value={overview.active}
                        />
                        <OverviewCard
                            label="Belum Ditugaskan"
                            value={overview.unassigned}
                        />
                        <OverviewCard
                            label="Pengaduan Selesai"
                            value={overview.completed}
                        />
                        <OverviewCard
                            label="Akun Petugas"
                            value={overview.petugas}
                        />
                    </div>
                )}

                {isAdmin && staffWorkload.length > 0 && (
                    <Card>
                        <CardContent className="p-4">
                            <h2 className="mb-3 font-semibold">
                                Beban Tugas Petugas
                            </h2>
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {staffWorkload.map((staff) => (
                                    <div
                                        key={staff.id}
                                        className="flex items-center justify-between rounded-lg border p-3 text-sm"
                                    >
                                        <span>{staff.name}</span>
                                        <span className="font-semibold">
                                            {staff.active_assignments_count}{' '}
                                            tugas aktif
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Statistik */}
                <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                    {STATUSES.map((s) => (
                        <button
                            key={s}
                            onClick={() =>
                                go({ status: s, search: filters.search })
                            }
                            className="rounded-xl border bg-card p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md"
                        >
                            <div className="flex items-center gap-2">
                                <span
                                    className="h-2.5 w-2.5 rounded-full"
                                    style={{ background: STATUS_META[s].color }}
                                />
                                <span className="text-xs text-muted-foreground">
                                    {STATUS_META[s].label}
                                </span>
                            </div>
                            <div className="mt-2 text-2xl font-bold">
                                {stats[s] ?? 0}
                            </div>
                        </button>
                    ))}
                </div>

                {/* Peta */}
                <Card>
                    <CardContent className="p-0">
                        <LpjuMap
                            complaints={markers}
                            detailHref={
                                isAdmin
                                    ? (id) => `/admin/pengaduan/${id}`
                                    : undefined
                            }
                            className="h-[420px] rounded-none border-0"
                        />
                    </CardContent>
                </Card>

                {/* Filter & pencarian */}
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <Tabs
                        value={filters.status ?? 'all'}
                        onValueChange={(v) =>
                            go({
                                status: v === 'all' ? undefined : v,
                                search: filters.search,
                            })
                        }
                    >
                        <TabsList>
                            <TabsTrigger value="all">Semua</TabsTrigger>
                            {STATUSES.map((s) => (
                                <TabsTrigger key={s} value={s}>
                                    {STATUS_META[s].label}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>

                    <form onSubmit={onSearch} className="flex gap-2">
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari tiket / alamat…"
                            className="md:w-64"
                        />
                        <Button type="submit" variant="secondary">
                            Cari
                        </Button>
                    </form>
                </div>

                {/* Tabel */}
                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Tiket</TableHead>
                                    <TableHead>Kategori</TableHead>
                                    <TableHead>Alamat</TableHead>
                                    {isAdmin && <TableHead>Petugas</TableHead>}
                                    <TableHead>Status</TableHead>
                                    <TableHead>Tanggal</TableHead>
                                    <TableHead className="text-right">
                                        Aksi
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {complaints.data.map((row) => (
                                    <TableRow key={row.id}>
                                        <TableCell className="font-mono text-xs">
                                            {row.ticket_number}
                                        </TableCell>
                                        <TableCell>
                                            {KATEGORI[row.category] ??
                                                row.category}
                                        </TableCell>
                                        <TableCell className="max-w-xs truncate">
                                            {row.address}
                                        </TableCell>
                                        {isAdmin && (
                                            <TableCell>
                                                {row.assigned_petugas?.name ??
                                                    'Belum ditugaskan'}
                                            </TableCell>
                                        )}
                                        <TableCell>
                                            <ComplaintStatusBadge
                                                status={row.status}
                                            />
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">
                                            {new Date(
                                                row.created_at,
                                            ).toLocaleDateString('id-ID')}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                asChild
                                            >
                                                <Link
                                                    href={`/admin/pengaduan/${row.id}`}
                                                >
                                                    Detail
                                                </Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {complaints.data.length === 0 && (
                                    <TableRow>
                                        <TableCell
                                            colSpan={isAdmin ? 7 : 6}
                                            className="py-10 text-center text-muted-foreground"
                                        >
                                            Tidak ada data.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>

                        <div className="flex items-center justify-between p-4 text-sm">
                            <span className="text-muted-foreground">
                                Halaman {complaints.current_page} /{' '}
                                {complaints.last_page} · {complaints.total} data
                            </span>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={!complaints.prev_page_url}
                                    onClick={() =>
                                        complaints.prev_page_url &&
                                        router.get(
                                            complaints.prev_page_url,
                                            {},
                                            {
                                                preserveState: true,
                                                preserveScroll: true,
                                            },
                                        )
                                    }
                                >
                                    Sebelumnya
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={!complaints.next_page_url}
                                    onClick={() =>
                                        complaints.next_page_url &&
                                        router.get(
                                            complaints.next_page_url,
                                            {},
                                            {
                                                preserveState: true,
                                                preserveScroll: true,
                                            },
                                        )
                                    }
                                >
                                    Berikutnya
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

function OverviewCard({ label, value }: { label: string; value: number }) {
    return (
        <Card>
            <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-2 text-2xl font-bold">{value}</p>
            </CardContent>
        </Card>
    );
}
