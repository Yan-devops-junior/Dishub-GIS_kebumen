import { Head, Link, useForm } from '@inertiajs/react';
import { CircleCheck, LoaderCircle, LocateFixed, Lightbulb, Send, TriangleAlert } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import LpjuMap from '@/components/map/lpju-map';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { fetchJson, reverseGeocode } from '@/lib/geo';
import type { MapComplaint } from '@/types';

function FieldError({ message }: { message?: string }) {
    return message ? <p className="text-xs text-destructive">{message}</p> : null;
}

interface Props {
    kategori: Record<string, string>;
    jenisLampu: Record<string, string>;
}

export default function LaporIndex({ kategori, jenisLampu }: Props) {
    const [markers, setMarkers] = useState<MapComplaint[]>([]);
    const [flyTo, setFlyTo] = useState<[number, number] | null>(null);
    const [duplicates, setDuplicates] = useState(0);
    const [locating, setLocating] = useState(false);

    const { data, setData, post, processing, errors, progress } = useForm({
        reporter_name: '',
        reporter_phone: '',
        category: '',
        lamp_type: '',
        description: '',
        address: '',
        latitude: null as number | null,
        longitude: null as number | null,
        photo: null as File | null,
    });

    const loadMarkers = () =>
        fetchJson<MapComplaint[]>('/api/peta/pengaduan').then(setMarkers).catch(() => {});

    useEffect(() => {
        loadMarkers();
    }, []);

    // Cek duplikat setiap kali lokasi/kategori berubah (debounce 400 ms)
    useEffect(() => {
        if (data.latitude === null || data.longitude === null || !data.category) {
            setDuplicates(0);
            return;
        }
        const timer = setTimeout(() => {
            const qs = new URLSearchParams({
                lat: String(data.latitude),
                lng: String(data.longitude),
                category: data.category,
            });
            fetchJson<{ count: number }>(`/api/peta/cek-duplikat?${qs}`)
                .then((r) => setDuplicates(r.count))
                .catch(() => setDuplicates(0));
        }, 400);
        return () => clearTimeout(timer);
    }, [data.latitude, data.longitude, data.category]);

    const handlePick = (lat: number, lng: number) => {
        setData('latitude', lat);
        setData('longitude', lng);
        reverseGeocode(lat, lng).then((addr) => {
            if (addr) setData('address', addr);
        });
    };

    const locateMe = () => {
        if (!navigator.geolocation) return alert('Browser tidak mendukung geolokasi.');
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                handlePick(coords.latitude, coords.longitude);
                setFlyTo([coords.latitude, coords.longitude]);
                setLocating(false);
            },
            () => {
                setLocating(false);
                alert('Izin lokasi ditolak atau tidak tersedia.');
            },
            { enableHighAccuracy: true, timeout: 10000 },
        );
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/pengaduan', { forceFormData: true });
    };

    const picker =
        data.latitude !== null && data.longitude !== null
            ? { lat: data.latitude, lng: data.longitude }
            : null;

    return (
        <>
            <Head title="Lapor LPJU Rusak" />

            <div className="min-h-screen bg-gradient-to-b from-background to-muted/40">
                <header className="sticky top-0 z-[1000] border-b bg-background/80 backdrop-blur">
                    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
                        <div className="flex items-center gap-2 font-semibold">
                            <div className="rounded-lg bg-primary p-2 text-primary-foreground">
                                <Lightbulb className="h-4 w-4" />
                            </div>
                            LPJU Kebumen
                        </div>
                        <nav className="flex gap-2">
                            <Button variant="ghost" asChild>
                                <Link href="/lacak">Lacak Pengaduan</Link>
                            </Button>
                            <Button variant="outline" asChild>
                                <Link href="/admin">Login</Link>
                            </Button>
                        </nav>
                    </div>
                </header>

                <main className="mx-auto grid max-w-7xl gap-6 p-4 lg:grid-cols-5">
                    {/* PETA */}
                    <section className="space-y-3 lg:col-span-3">
                        <div className="flex items-end justify-between">
                            <div>
                                <h1 className="text-2xl font-bold tracking-tight">Peta Pengaduan LPJU</h1>
                                <p className="text-sm text-muted-foreground">
                                    Klik peta untuk menandai lokasi tiang lampu yang bermasalah.
                                </p>
                            </div>
                            <Badge variant="secondary">{markers.length} pengaduan terpantau</Badge>
                        </div>
                        <LpjuMap
                            complaints={markers}
                            picker={picker}
                            onPick={handlePick}
                            flyTo={flyTo}
                            className="h-[70vh]"
                        />
                    </section>

                    {/* FORM */}
                    <aside className="lg:col-span-2">
                        <Card className="shadow-lg">
                            <CardHeader>
                                <CardTitle>Form Pengaduan</CardTitle>
                                <CardDescription>Lengkapi data berikut! Identitas Anda aman.</CardDescription>
                            </CardHeader>

                            <CardContent>
                                <form onSubmit={submit} className="space-y-4">
                                    {/* Lokasi */}
                                    <div className="space-y-2">
                                        <Label>Lokasi</Label>
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 rounded-md border bg-muted/50 px-3 py-2 font-mono text-xs">
                                                {picker
                                                    ? `${picker.lat.toFixed(5)}, ${picker.lng.toFixed(5)}`
                                                    : 'Belum dipilih'}
                                            </div>
                                            <Button type="button" variant="outline" onClick={locateMe} disabled={locating}>
                                                {locating ? <LoaderCircle className="animate-spin" /> : <LocateFixed />}
                                                GPS
                                            </Button>
                                        </div>
                                        <FieldError message={errors.latitude ?? errors.longitude} />
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="category">Kategori Masalah</Label>
                                            <Select value={data.category} onValueChange={(v) => setData('category', v)}>
                                                <SelectTrigger id="category">
                                                    <SelectValue placeholder="Pilih kategori" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Object.entries(kategori).map(([key, label]) => (
                                                        <SelectItem key={key} value={key}>
                                                            {label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FieldError message={errors.category} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="lamp_type">Jenis Lampu</Label>
                                            <Select value={data.lamp_type} onValueChange={(v) => setData('lamp_type', v)}>
                                                <SelectTrigger id="lamp_type">
                                                    <SelectValue placeholder="Pilih jenis lampu" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Object.entries(jenisLampu).map(([key, label]) => (
                                                        <SelectItem key={key} value={key}>
                                                            {label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FieldError message={errors.lamp_type} />
                                        </div>
                                    </div>

                                    {duplicates > 0 && (
                                        <Alert variant="destructive">
                                            <TriangleAlert className="h-4 w-4" />
                                            <AlertTitle>Pengaduan serupa terdeteksi</AlertTitle>
                                            <AlertDescription>
                                                Ada {duplicates} pengaduan kategori sama dalam radius 50 m. Anda tetap
                                                bisa mengirim jika kondisinya berbeda.
                                            </AlertDescription>
                                        </Alert>
                                    )}

                                    <div className="space-y-2">
                                        <Label htmlFor="address">Alamat / Patokan</Label>
                                        <Input
                                            id="address"
                                            value={data.address}
                                            onChange={(e) => setData('address', e.target.value)}
                                            placeholder="Mis. depan SD Negeri 1 Kebumen"
                                        />
                                        <FieldError message={errors.address} />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="description">Deskripsi Kerusakan</Label>
                                        <Textarea
                                            id="description"
                                            rows={3}
                                            value={data.description}
                                            onChange={(e) => setData('description', e.target.value)}
                                        />
                                        <FieldError message={errors.description} />
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">Nama</Label>
                                            <Input
                                                id="name"
                                                value={data.reporter_name}
                                                onChange={(e) => setData('reporter_name', e.target.value)}
                                            />
                                            <FieldError message={errors.reporter_name} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="phone">No. HP (opsional)</Label>
                                            <Input
                                                id="phone"
                                                value={data.reporter_phone}
                                                onChange={(e) => setData('reporter_phone', e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="photo">Foto (opsional, maks 4 MB)</Label>
                                        <Input
                                            id="photo"
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => setData('photo', e.target.files?.[0] ?? null)}
                                        />
                                        {progress && (
                                            <div className="h-1.5 w-full rounded bg-muted">
                                                <div
                                                    className="h-full rounded bg-primary transition-all"
                                                    style={{ width: `${progress.percentage}%` }}
                                                />
                                            </div>
                                        )}
                                        <FieldError message={errors.photo} />
                                    </div>

                                    <Button type="submit" size="lg" className="w-full" disabled={processing}>
                                        {processing ? <LoaderCircle className="animate-spin" /> : <Send />}
                                        Kirim Pengaduan
                                    </Button>

                                    <p className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                                        <CircleCheck className="h-3.5 w-3.5" /> Anda akan diarahkan ke halaman pelacakan
                                    </p>
                                </form>
                            </CardContent>
                        </Card>
                    </aside>
                </main>
            </div>
        </>
    );
}