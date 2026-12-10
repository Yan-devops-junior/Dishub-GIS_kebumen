import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, Paginated } from '@/types';

interface StaffRow {
    id: number;
    name: string;
    email: string;
    created_at: string;
}

interface Props {
    petugas: Paginated<StaffRow>;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard Admin', href: '/admin' },
    { title: 'Kelola Akun Petugas', href: '/admin/petugas' },
];

export default function ManagePetugas({ petugas }: Props) {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<StaffRow | null>(null);
    const form = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const openCreate = () => {
        setEditing(null);
        form.reset();
        form.clearErrors();
        setDialogOpen(true);
    };

    const openEdit = (staff: StaffRow) => {
        setEditing(staff);
        form.setData({
            name: staff.name,
            email: staff.email,
            password: '',
            password_confirmation: '',
        });
        form.clearErrors();
        setDialogOpen(true);
    };

    const closeDialog = () => {
        setDialogOpen(false);
        setEditing(null);
        form.reset();
        form.clearErrors();
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = { preserveScroll: true, onSuccess: closeDialog };

        if (editing) {
            form.put(`/admin/petugas/${editing.id}`, options);
        } else {
            form.post('/admin/petugas', options);
        }
    };

    const remove = (staff: StaffRow) => {
        if (
            window.confirm(
                `Hapus akun petugas ${staff.name}? Penugasan aktif akan menjadi belum ditugaskan.`,
            )
        ) {
            router.delete(`/admin/petugas/${staff.id}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kelola Akun Petugas" />

            <div className="space-y-6 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <Heading
                        title="Kelola Akun Petugas"
                        description="Buat dan perbarui akun yang dapat menerima penugasan pengaduan."
                    />
                    <Button onClick={openCreate}>
                        <Plus /> Tambah Petugas
                    </Button>
                </div>

                <div className="rounded-xl border bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nama</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Dibuat</TableHead>
                                <TableHead className="text-right">
                                    Aksi
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {petugas.data.map((staff) => (
                                <TableRow key={staff.id}>
                                    <TableCell className="font-medium">
                                        {staff.name}
                                    </TableCell>
                                    <TableCell>{staff.email}</TableCell>
                                    <TableCell>
                                        {new Date(
                                            staff.created_at,
                                        ).toLocaleDateString('id-ID')}
                                    </TableCell>
                                    <TableCell className="space-x-2 text-right">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => openEdit(staff)}
                                        >
                                            <Pencil /> Ubah
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => remove(staff)}
                                        >
                                            <Trash2 /> Hapus
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {petugas.data.length === 0 && (
                                <TableRow>
                                    <TableCell
                                        colSpan={4}
                                        className="py-10 text-center text-muted-foreground"
                                    >
                                        Belum ada akun petugas.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    <div className="flex items-center justify-between border-t p-4 text-sm">
                        <span className="text-muted-foreground">
                            Halaman {petugas.current_page} / {petugas.last_page}{' '}
                            · {petugas.total} akun
                        </span>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={!petugas.prev_page_url}
                                onClick={() =>
                                    petugas.prev_page_url &&
                                    router.get(petugas.prev_page_url)
                                }
                            >
                                Sebelumnya
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={!petugas.next_page_url}
                                onClick={() =>
                                    petugas.next_page_url &&
                                    router.get(petugas.next_page_url)
                                }
                            >
                                Berikutnya
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <Dialog
                open={dialogOpen}
                onOpenChange={(open) =>
                    open ? setDialogOpen(true) : closeDialog()
                }
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editing ? 'Ubah Akun Petugas' : 'Tambah Petugas'}
                        </DialogTitle>
                        <DialogDescription>
                            {editing
                                ? 'Perbarui informasi petugas. Kosongkan kata sandi jika tidak ingin menggantinya.'
                                : 'Akun baru akan langsung memiliki role petugas.'}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="staff-name">Nama</Label>
                            <Input
                                id="staff-name"
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData('name', event.target.value)
                                }
                                autoComplete="name"
                            />
                            <InputError message={form.errors.name} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="staff-email">Email</Label>
                            <Input
                                id="staff-email"
                                type="email"
                                value={form.data.email}
                                onChange={(event) =>
                                    form.setData('email', event.target.value)
                                }
                                autoComplete="email"
                            />
                            <InputError message={form.errors.email} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="staff-password">
                                {editing
                                    ? 'Kata sandi baru (opsional)'
                                    : 'Kata sandi'}
                            </Label>
                            <Input
                                id="staff-password"
                                type="password"
                                value={form.data.password}
                                onChange={(event) =>
                                    form.setData('password', event.target.value)
                                }
                                autoComplete="new-password"
                                required={!editing}
                            />
                            <InputError message={form.errors.password} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="staff-password-confirmation">
                                Konfirmasi kata sandi
                            </Label>
                            <Input
                                id="staff-password-confirmation"
                                type="password"
                                value={form.data.password_confirmation}
                                onChange={(event) =>
                                    form.setData(
                                        'password_confirmation',
                                        event.target.value,
                                    )
                                }
                                autoComplete="new-password"
                                required={
                                    !editing || Boolean(form.data.password)
                                }
                            />
                            <InputError
                                message={form.errors.password_confirmation}
                            />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={closeDialog}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {editing ? 'Simpan Perubahan' : 'Buat Akun'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
