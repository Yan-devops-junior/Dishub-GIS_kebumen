import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    ClipboardList,
    Lightbulb,
    MapPin,
    ShieldCheck,
} from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { dashboard, login } from '@/routes';

export default function Welcome() {
    const { auth, name } = usePage().props;

    return (
        <>
            <Head title="Pelaporan Lampu Jalan" />
            <div className="min-h-svh bg-background">
                <header className="border-b bg-background/85 backdrop-blur">
                    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
                        <Link href="/" className="flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                                <AppLogoIcon className="size-5" />
                            </span>
                            <span>
                                <span className="block text-sm font-bold">
                                    {name}
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                    Layanan LPJU Kebumen
                                </span>
                            </span>
                        </Link>
                        <nav className="flex items-center gap-2">
                            <Button variant="ghost" asChild>
                                <Link href="/lacak">Lacak Pengaduan</Link>
                            </Button>
                            <Button variant="outline" asChild>
                                <Link href={auth.user ? dashboard() : login()}>
                                    {auth.user ? 'Dashboard' : 'Masuk Petugas'}
                                </Link>
                            </Button>
                        </nav>
                    </div>
                </header>

                <main>
                    <section className="relative isolate overflow-hidden">
                        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-emerald-950 via-teal-900 to-teal-700" />
                        <div className="absolute -top-40 right-0 -z-10 size-[34rem] rounded-full border border-white/10" />
                        <div className="absolute -top-20 right-20 -z-10 size-[24rem] rounded-full border border-white/10" />
                        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 text-white sm:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:py-32">
                            <div className="max-w-2xl">
                                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-teal-50">
                                    <MapPin className="size-3.5" />
                                    Layanan publik Kabupaten Kebumen
                                </span>
                                <h1 className="mt-7 text-4xl leading-tight font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                                    Jalan terang,
                                    <br />
                                    Kebumen nyaman.
                                </h1>
                                <p className="mt-5 max-w-xl text-base leading-7 text-teal-50/80">
                                    Laporkan lampu penerangan jalan yang rusak
                                    dan bantu kami menjaga perjalanan warga
                                    tetap aman dan nyaman.
                                </p>
                                <div className="mt-8 flex flex-wrap gap-3">
                                    <Button
                                        size="lg"
                                        className="bg-white text-emerald-950 hover:bg-teal-50"
                                        asChild
                                    >
                                        <Link href="/">
                                            Buat Pengaduan
                                            <ArrowRight className="size-4" />
                                        </Link>
                                    </Button>
                                    <Button
                                        size="lg"
                                        variant="outline"
                                        className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                                        asChild
                                    >
                                        <Link href="/lacak">
                                            <ClipboardList className="size-4" />
                                            Lacak Laporan
                                        </Link>
                                    </Button>
                                </div>
                            </div>

                            <div className="relative mx-auto flex aspect-square w-full max-w-sm items-center justify-center rounded-[2rem] border border-white/15 bg-white/[0.08] shadow-2xl shadow-emerald-950/30 backdrop-blur-sm">
                                <div className="absolute inset-6 rounded-[1.5rem] border border-white/10" />
                                <div className="absolute size-56 rounded-full bg-teal-200/20 blur-3xl" />
                                <div className="relative flex size-36 items-center justify-center rounded-[2rem] bg-gradient-to-br from-teal-200 to-emerald-400 text-emerald-950 shadow-xl shadow-emerald-950/30">
                                    <Lightbulb
                                        className="size-16"
                                        strokeWidth={1.5}
                                    />
                                </div>
                                <div className="absolute right-8 bottom-8 flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-teal-50">
                                    <ShieldCheck className="size-4 text-teal-200" />
                                    Layanan transparan
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="mx-auto grid max-w-7xl gap-5 px-5 py-14 md:grid-cols-3 md:py-20">
                        {[
                            {
                                icon: MapPin,
                                title: 'Tandai lokasi',
                                description:
                                    'Pilih titik lampu yang bermasalah langsung di peta.',
                            },
                            {
                                icon: ClipboardList,
                                title: 'Kirim laporan',
                                description:
                                    'Ceritakan kendala dan sertakan foto untuk membantu petugas.',
                            },
                            {
                                icon: ShieldCheck,
                                title: 'Pantau progres',
                                description:
                                    'Gunakan nomor tiket untuk melihat status penanganan laporan.',
                            },
                        ].map(({ icon: Icon, title, description }, index) => (
                            <article
                                key={title}
                                className="rounded-2xl border bg-card p-6 shadow-sm"
                            >
                                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <Icon className="size-5" />
                                </span>
                                <p className="mt-5 text-xs font-semibold tracking-widest text-primary uppercase">
                                    Langkah 0{index + 1}
                                </p>
                                <h2 className="mt-2 text-lg font-semibold">
                                    {title}
                                </h2>
                                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                    {description}
                                </p>
                            </article>
                        ))}
                    </section>
                </main>
            </div>
        </>
    );
}
