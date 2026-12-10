import type { ComplaintStatus } from '@/types';

export const STATUS_META: Record<ComplaintStatus, { label: string; color: string; className: string }> = {
    diterima:   { label: 'Diterima',   color: '#3b82f6', className: 'bg-blue-500/15 text-blue-600 dark:text-blue-400' },
    verifikasi: { label: 'Verifikasi', color: '#f59e0b', className: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
    dikerjakan: { label: 'Dikerjakan', color: '#8b5cf6', className: 'bg-violet-500/15 text-violet-600 dark:text-violet-400' },
    selesai:    { label: 'Selesai',    color: '#10b981', className: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
    ditolak:    { label: 'Ditolak',    color: '#ef4444', className: 'bg-red-500/15 text-red-600 dark:text-red-400' },
};
export const KATEGORI: Record<string, string> = {
    lampu_mati: 'Lampu Mati',
    lampu_redup: 'Lampu Redup / Berkedip',
    tiang_rusak: 'Tiang Miring / Rusak',
    kabel_terbuka: 'Kabel Terbuka / Berbahaya',
    lainnya: 'Lainnya',
};
export const JENIS_LAMPU: Record<string, string> = {
    lhe: 'Lampu LHE',
    led: 'Lampu LED',
    tenaga_surya: 'Tenaga Surya',
};