import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ComplaintStatusBadge } from '@/components/complaint-status-badge';
import { ComplaintTimeline } from '@/components/complaint-timeline';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { JENIS_LAMPU, KATEGORI } from '@/lib/constants';
import type { ComplaintDetail } from '@/types';

interface Props {
    ticket: string | null;
    complaint: ComplaintDetail | null;
}

export default function Lacak({ ticket, complaint }: Props) {
    const [value, setValue] = useState(ticket ?? '');

    const submit = (e: FormEvent) => {
        e.preventDefault();
        router.get(`/lacak/${value.trim()}`);
    };

    return (
        <>
            <Head title="Lacak Pengaduan" />

            <div className="mx-auto max-w-2xl space-y-6 p-4 py-10">
                <Button variant="ghost" size="sm" asChild>
                    <Link href="/">
                        <ArrowLeft /> Kembali ke peta
                    </Link>
                </Button>

                <Card>
                    <CardHeader>
                        <CardTitle>Lacak Pengaduan</CardTitle>
                        <CardDescription>Masukkan nomor tiket, mis. LPJU-250101-AB12C</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="flex gap-2">
                            <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Nomor tiket" />
                            <Button type="submit">
                                <Search /> Lacak
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {ticket && !complaint && (
                    <Alert>
                        <AlertTitle>Tiket tidak ditemukan</AlertTitle>
                        <AlertDescription>Periksa kembali nomor tiket Anda.</AlertDescription>
                    </Alert>
                )}

                {complaint && (
                    <Card className="shadow-lg">
                        <CardHeader className="flex-row items-start justify-between space-y-0">
                            <div>
                                <p className="font-mono text-xs text-muted-foreground">{complaint.ticket_number}</p>
                                <CardTitle className="mt-1">{KATEGORI[complaint.category] ?? complaint.category}</CardTitle>
                            </div>
                            <ComplaintStatusBadge status={complaint.status} />
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <p className="text-sm">
                                Jenis lampu:{' '}
                                <span className="font-medium">
                                    {JENIS_LAMPU[complaint.lamp_type ?? ''] ??
                                        complaint.lamp_type ??
                                        'Belum diisi'}
                                </span>
                            </p>
                            <p className="text-sm text-muted-foreground">{complaint.address}</p>
                            <ComplaintTimeline logs={complaint.logs} />
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}