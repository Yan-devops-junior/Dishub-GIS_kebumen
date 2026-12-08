<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LpjuTiang extends Model
{
    protected $table = 'lpju_tiangs';

    protected $fillable = [
        'kode', 'kecamatan_id', 'alamat', 'latitude', 'longitude',
        'jenis_lampu', 'daya_watt', 'tahun_pasang', 'kondisi',
    ];

    protected function casts(): array
    {
        return ['latitude' => 'float', 'longitude' => 'float'];
    }

    public function kecamatan(): BelongsTo
    {
        return $this->belongsTo(Kecamatan::class);
    }

    public function complaints(): HasMany
    {
        return $this->hasMany(Complaint::class, 'lpju_id');
    }
}