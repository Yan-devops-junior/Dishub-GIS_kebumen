<?php

namespace App\Models;

use App\Enums\ComplaintStatus;
use App\Support\Geo;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Complaint extends Model
{
    protected $fillable = [
        'ticket_number', 'user_id', 'kecamatan_id', 'lpju_id',
        'reporter_name', 'reporter_phone', 'category', 'description',
        'address', 'latitude', 'longitude', 'photo_path',
        'status', 'handled_by', 'resolved_at',
    ];

    protected function casts(): array
    {
        return [
            'status'      => ComplaintStatus::class,
            'latitude'    => 'float',
            'longitude'   => 'float',
            'resolved_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Complaint $complaint) {
            $complaint->ticket_number ??= 'LPJU-' . now()->format('ymd') . '-' . strtoupper(Str::random(5));
        });
    }

    public function kecamatan(): BelongsTo { return $this->belongsTo(Kecamatan::class); }
    public function lpju(): BelongsTo      { return $this->belongsTo(LpjuTiang::class, 'lpju_id'); }
    public function user(): BelongsTo      { return $this->belongsTo(User::class); }
    public function handler(): BelongsTo   { return $this->belongsTo(User::class, 'handled_by'); }
    public function logs(): HasMany        { return $this->hasMany(ComplaintLog::class)->latest(); }

    /**
     * Scope GIS: pengaduan dalam radius tertentu (meter), diurutkan dari yang terdekat.
     * Menambahkan kolom virtual "jarak".
     */
    public function scopeWithinRadius(Builder $query, float $lat, float $lng, int $meters): Builder
    {
        $sql      = Geo::distanceSql();
        $bindings = Geo::bindings($lat, $lng);

        return $query
            ->selectRaw("complaints.*, {$sql} AS jarak", $bindings)
            ->whereRaw("{$sql} <= ?", [...$bindings, $meters])
            ->orderBy('jarak');
    }
}