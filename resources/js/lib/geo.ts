export async function fetchJson<T>(url: string): Promise<T> {
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json() as Promise<T>;
}
/** Reverse geocoding via Nominatim (untuk produksi, gunakan layanan geocoding sendiri). */
export async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
    try {
        const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=id`,
        );
        const json = await res.json();
        return json.display_name ?? null;
    } catch {
        return null;
    }
}