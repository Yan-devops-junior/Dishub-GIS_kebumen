<?php

namespace App\Enums;

enum ComplaintStatus: string
{
    case Diterima   = 'diterima';
    case Verifikasi = 'verifikasi';
    case Dikerjakan = 'dikerjakan';
    case Selesai    = 'selesai';
    case Ditolak    = 'ditolak';

    public function label(): string
    {
        return match ($this) {
            self::Diterima   => 'Diterima',
            self::Verifikasi => 'Verifikasi',
            self::Dikerjakan => 'Dikerjakan',
            self::Selesai    => 'Selesai',
            self::Ditolak    => 'Ditolak',
        };
    }
}