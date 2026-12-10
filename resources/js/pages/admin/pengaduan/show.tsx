import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, LoaderCircle, Save } from 'lucide-react';
import { type FormEvent } from 'react';
import { ComplaintStatusBadge } from '@/components/complaint-status-badge';
import { ComplaintTimeline } from '@/components/complaint-timeline';
import LpjuMap from '@/components/map/lpju-map';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { JENIS_LAMPU, KATEGORI, STATUS_META } from '@/lib/constants';
import type { BreadcrumbItem, ComplaintDetail, ComplaintStatus } from '@/types';

interface Props {
    complaint: ComplaintDetail;
    isAdmin: boolean;
    petugas: { id: number; name: string }[];
}

export default function ShowComplaint({ complaint, isAdmin, petugas }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: isAdmin ? 'Dashboard Admin' : 'Dashboard Petugas',
            href: '/admin',
        },
        {
            title: complaint.ticket_number,
            href: `/admin/pengaduan/${complaint.id}`,
        },
    ];

    const form = useForm({
        status: complaint.status as ComplaintStatus,
        catatan: '',
    });
    const assignmentForm = useForm({
        assigned_to: complaint.assigned_to
            ? String(complaint.assigned_to)
            : 'unassigned',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.patch(`/admin/pengaduan/${complaint.id}/status`, {
            preserveScroll: true,
            onSuccess: () => form.setData('catatan', ''),
        });
    };

    const assign = (e: FormEvent) => {
        e.preventDefault();
        assignmentForm.transform((data) => ({
            assigned_to:
                data.assigned_to === 'unassigned'
                    ? null
                    : Number(data.assigned_to),
        }));
        assignmentForm.patch(`/admin/pengaduan/${complaint.id}/assign`, {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Pengaduan ${complaint.ticket_number}`} />

            <div className="grid gap-6 p-4 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <Button variant="ghost" size="sm" asChild>
                        <Link href="/admin">
                            <ArrowLeft /> Kembali
                        </Link>
                    </Button>

                    <Card>
                        <CardHeader className="flex-row items-start justify-between space-y-0">
                            <div>
                                <p className="font-mono text-xs text-muted-foreground">
                                    {complaint.ticket_number}
                                </p>
                                <CardTitle className="mt-1">
                                    {KATEGORI[complaint.category] ??
                                        complaint.category}
                                </CardTitle>
                            </div>
                            <ComplaintStatusBadge status={complaint.status} />
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <Info
                                label="Pelapor"
                                value={`${complaint.reporter_name} ${complaint.reporter_phone ? `(${complaint.reporter_phone})` : ''}`}
                            />
                            <Info
                                label="Kecamatan"
                                value={complaint.kecamatan?.nama ?? '-'}
                            />
                            <Info
                                label="Jenis lampu"
                                value={
                                    JENIS_LAMPU[complaint.lamp_type ?? ''] ??
                                    complaint.lamp_type ??
                                    '-'
                                }
                            />
                            <Info
                                label="Alamat"
                                value={complaint.address}
                                className="md:col-span-2"
                            />
                            <Info
                                label="Tiang LPJU terkait"
                                value={
                                    complaint.lpju
                                        ? `${complaint.lpju.kode}`
                                        : 'Tidak terdeteksi'
                                }
                            />
                            <Info
                                label="Petugas ditugaskan"
                                value={
                                    complaint.assigned_petugas?.name ??
                                    'Belum ditugaskan'
                                }
                            />
                            <Info
                                label="Deskripsi"
                                value={complaint.description}
                                className="md:col-span-2"
                            />

                            {complaint.photo_path && (
                                <img
                                    src={`/storage/${complaint.photo_path}`}
                                    alt="Foto pengaduan"
                                    className="max-h-80 w-full rounded-lg object-cover md:col-span-2"
                                />
                            )}
                        </CardContent>
                    </Card>

                    <LpjuMap
                        complaints={[complaint]}
                        flyTo={[complaint.latitude, complaint.longitude]}
                        zoom={16}
                        className="h-80"
                    />
                </div>

                <div className="space-y-6">
                    {isAdmin && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Tugaskan Petugas</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={assign} className="space-y-4">
                                    <Select
                                        value={assignmentForm.data.assigned_to}
                                        onValueChange={(value) =>
                                            assignmentForm.setData(
                                                'assigned_to',
                                                value,
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Pilih petugas" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="unassigned">
                                                Belum ditugaskan
                                            </SelectItem>
                                            {petugas.map((staff) => (
                                                <SelectItem
                                                    key={staff.id}
                                                    value={String(staff.id)}
                                                >
                                                    {staff.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {assignmentForm.errors.assigned_to && (
                                        <p className="text-sm text-destructive">
                                            {assignmentForm.errors.assigned_to}
                                        </p>
                                    )}
                                    <Button
                                        type="submit"
                                        className="w-full"
                                        disabled={assignmentForm.processing}
                                    >
                                        Simpan Penugasan
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    )}
                    <Card>
                        <CardHeader>
                            <CardTitle>Perbarui Status</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Status</Label>
                                    <Select
                                        value={form.data.status}
                                        onValueChange={(v) =>
                                            form.setData(
                                                'status',
                                                v as ComplaintStatus,
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {(
                                                Object.keys(
                                                    STATUS_META,
                                                ) as ComplaintStatus[]
                                            ).map((s) => (
                                                <SelectItem key={s} value={s}>
                                                    {STATUS_META[s].label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="catatan">
                                        Catatan (opsional)
                                    </Label>
                                    <Textarea
                                        id="catatan"
                                        rows={3}
                                        value={form.data.catatan}
                                        onChange={(e) =>
                                            form.setData(
                                                'catatan',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Mis. Tim teknis dijadwalkan besok pagi"
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full"
                                    disabled={form.processing}
                                >
                                    {form.processing ? (
                                        <LoaderCircle className="animate-spin" />
                                    ) : (
                                        <Save />
                                    )}
                                    Simpan
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Riwayat</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ComplaintTimeline logs={complaint.logs} />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}

function Info({
    label,
    value,
    className,
}: {
    label: string;
    value: string;
    className?: string;
}) {
    return (
        <div className={className}>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-sm font-medium">{value}</p>
        </div>
    );
}
