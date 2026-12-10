<?php

namespace App\Support;

final class Geo
{
    /**
     * Return a bounding box that includes every point within the requested radius.
     *
     * @return array{latitude: array{float, float}, longitude: array{float, float}}
     */
    public static function boundingBox(float $lat, float $lng, int $meters): array
    {
        $latitudeDelta = $meters / 110_000;
        $furthestLatitude = min(89.999999, abs($lat) + $latitudeDelta);
        $longitudeDelta = min(
            180,
            $meters / (110_000 * cos(deg2rad($furthestLatitude))),
        );

        return [
            'latitude' => [max(-90, $lat - $latitudeDelta), min(90, $lat + $latitudeDelta)],
            'longitude' => [max(-180, $lng - $longitudeDelta), min(180, $lng + $longitudeDelta)],
        ];
    }

    public static function distanceMeters(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $lat1 = deg2rad($lat1);
        $lat2 = deg2rad($lat2);
        $deltaLat = $lat2 - $lat1;
        $deltaLng = deg2rad($lng2 - $lng1);

        $a = sin($deltaLat / 2) ** 2
            + cos($lat1) * cos($lat2) * sin($deltaLng / 2) ** 2;

        return 2 * 6_371_000 * asin(min(1, sqrt($a)));
    }
}