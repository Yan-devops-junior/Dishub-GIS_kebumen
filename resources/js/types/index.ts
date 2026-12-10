export type * from './auth';
export type * from './navigation';
export type * from './ui';
export type ComplaintStatus =
    | 'diterima'
    | 'verifikasi'
    | 'dikerjakan'
    | 'selesai'
    | 'ditolak';
export interface MapComplaint {
    id: number;
    ticket_number: string;
    category: string;
    status: ComplaintStatus;
    latitude: number;
    longitude: number;
    address: string;
    created_at: string;
}
export interface ComplaintLog {
    id: number;
    status_ke: ComplaintStatus;
    catatan: string | null;
    created_at: string;
    user?: { name: string } | null;
}
export interface ComplaintDetail extends MapComplaint {
    lamp_type: string | null;
    assigned_to?: number | null;
    assigned_petugas?: { id: number; name: string } | null;
    reporter_name: string;
    reporter_phone?: string | null;
    description: string;
    photo_path: string | null;
    kecamatan?: { nama: string } | null;
    lpju?: { kode: string; alamat: string } | null;
    logs: ComplaintLog[];
}
export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}
