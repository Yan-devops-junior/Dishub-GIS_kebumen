import { Link, usePage } from '@inertiajs/react';
import { Lightbulb, MapPin, ShieldCheck } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage().props;

    return (
        <main className="min-h-svh bg-muted/50 p-4 md:p-8">
            <div className="mx-auto grid min-h-[calc(100svh-2rem)] max-w-6xl overflow-hidden rounded-3xl border bg-card shadow-xl shadow-foreground/5 md:min-h-[calc(100svh-4rem)] lg:grid-cols-[1.05fr_0.95fr]">
                <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-emerald-950 via-teal-900 to-teal-700 p-10 text-white lg:flex xl:p-14">
                    <div className="absolute -right-28 -bottom-36 size-[28rem] rounded-full border border-white/10" />
                    <div className="absolute -right-12 -bottom-20 size-[19rem] rounded-full border border-white/10" />
                    <div className="absolute top-1/3 -left-32 size-72 rounded-full bg-teal-300/10 blur-3xl" />

                    <Link
                        href={home()}
                        className="relative z-10 flex w-fit items-center gap-3"
                    >
                        <span className="flex size-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
                            <AppLogoIcon className="size-6" />
                        </span>
                        <span>
                            <span className="block text-base font-semibold">
                                {name}
                            </span>
                            <span className="block text-xs text-teal-100/75">
                                Pelaporan & pemantauan
                            </span>
                        </span>
                    </Link>

                    <div className="relative z-10 max-w-lg space-y-6">
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-teal-50">
                            <Lightbulb className="size-3.5" />
                            Layanan publik Kabupaten Kebumen
                        </div>
                        <h2 className="text-4xl leading-tight font-semibold tracking-tight xl:text-5xl">
                            Terangi jalan,
                            <br />
                            jaga kenyamanan
                            <br />
                            bersama.
                        </h2>
                        <p className="max-w-md text-sm leading-6 text-teal-50/80">
                            Laporkan lampu penerangan jalan umum yang bermasalah
                            dan pantau tindak lanjutnya dengan mudah.
                        </p>
                    </div>

                    <div className="relative z-10 flex items-center gap-2 text-xs text-teal-50/75">
                        <ShieldCheck className="size-4" />
                        Akses aman untuk petugas layanan
                    </div>
                </section>

                <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12">
                    <div className="w-full max-w-sm">
                        <Link
                            href={home()}
                            className="mb-9 flex w-fit items-center gap-3 lg:hidden"
                        >
                            <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
                                <AppLogoIcon className="size-6" />
                            </span>
                            <span>
                                <span className="block text-sm font-semibold">
                                    {name}
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                    Layanan LPJU Kebumen
                                </span>
                            </span>
                        </Link>

                        <div className="mb-8 space-y-2">
                            <p className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-primary uppercase">
                                <MapPin className="size-3.5" />
                                Portal petugas
                            </p>
                            <h1 className="text-2xl font-semibold tracking-tight">
                                {title}
                            </h1>
                            <p className="text-sm leading-6 text-muted-foreground">
                                {description}
                            </p>
                        </div>

                        <div className="rounded-2xl border bg-background p-6 shadow-sm sm:p-8">
                            {children}
                        </div>

                        <p className="mt-8 text-center text-xs text-muted-foreground">
                            Sistem Pelaporan Lampu Penerangan Jalan Umum
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}
