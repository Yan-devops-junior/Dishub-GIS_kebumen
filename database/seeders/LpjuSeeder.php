<?php

namespace Database\Seeders;

use App\Models\Kecamatan;
use App\Models\LpjuTiang;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class LpjuSeeder extends Seeder
{
    public function run(): void
    {
        // Akun admin untuk login
        User::firstOrCreate(
            ['email' => 'admin@kebumen.test'],
            ['name' => 'Admin LPJU', 'password' => Hash::make('password'), 'role' => 'admin']
        );

        // Daftar kecamatan (lengkapi dengan data resmi dan koordinat pusat masing-masing)
        $kecamatan = Kecamatan::firstOrCreate(
            ['nama' => 'Kebumen'],
            ['latitude' => -7.6667, 'longitude' => 109.6500]
        );

        // Data dummy tiang LPJU di sekitar pusat Kebumen
        for ($i = 1; $i <= 100; $i++) {
            LpjuTiang::create([
                'kode'         => 'LPJU-KBM-' . str_pad((string) $i, 4, '0', STR_PAD_LEFT),
                'kecamatan_id' => $kecamatan->id,
                'alamat'       => "Jl. Contoh No. {$i}, Kebumen",
                'latitude'     => -7.6667 + (rand(-400, 400) / 10000),
                'longitude'    => 109.6500 + (rand(-400, 400) / 10000),
                'kondisi'      => collect(['normal', 'normal', 'normal', 'rusak', 'mati'])->random(),
            ]);
        }
    }
}