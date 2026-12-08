<?php

namespace App\Support;

final class Geo
{
    /**
     * Rumus Haversine (meter) untuk kolom latitude & longitude pada tabel yang sedang di-query.
     * Parameter binding: [lat, lng, lat]
     */
    public static function distanceSql(): string
    {
        return '(6371000 * ACOS(LEAST(1,
            COS(RADIANS(?)) * COS(RADIANS(latitude)) * COS(RADIANS(longitude) - RADIANS(?))
            + SIN(RADIANS(?)) * SIN(RADIANS(latitude))
        )))';
    }

    public static function bindings(float $lat, float $lng): array
    {
        return [$lat, $lng, $lat];
    }
}