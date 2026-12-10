
<?php

return [
    'batas_koordinat' => [
        'latitude' => [-8.2, -7.3],
        'longitude' => [109.1, 110.1],
    ],

    'kategori' => [
        'lampu_mati'    => 'Lampu Mati',
        'lampu_redup'   => 'Lampu Redup / Berkedip',
        'tiang_rusak'   => 'Tiang Miring / Rusak',
        'kabel_terbuka' => 'Kabel Terbuka / Berbahaya',
        'lainnya'       => 'Lainnya',
    ],

    'jenis_lampu' => [
        'lhe' => 'Lampu LHE',
        'led' => 'Lampu LED',
        'tenaga_surya' => 'Tenaga Surya',
    ],

    // Radius (meter) untuk mendeteksi pengaduan duplikat
    'radius_duplikat_meter' => 50,

    // Radius (meter) untuk menautkan pengaduan ke tiang LPJU terdekat
    'radius_tiang_meter' => 30,
];