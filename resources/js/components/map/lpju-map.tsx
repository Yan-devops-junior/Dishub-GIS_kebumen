import 'leaflet/dist/leaflet.css';
import { Link } from '@inertiajs/react';
import L from 'leaflet';
import { useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { ComplaintStatusBadge } from '@/components/complaint-status-badge';
import { KATEGORI, STATUS_META } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { ComplaintStatus, MapComplaint } from '@/types';

const KEBUMEN_CENTER: [number, number] = [-7.6667, 109.65];

/* ---------- Ikon marker (divIcon, tanpa aset gambar) ---------- */
const makeIcon = (color: string) =>
    L.divIcon({
        className: '',
        html: `
      <div style="background:${color}"
           class="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white shadow-lg transition-transform hover:scale-110">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
             stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/>
          <path d="M9 18h6"/><path d="M10 22h4"/>
        </svg>
      </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16],
    });

const statusIcons = Object.fromEntries(
    (Object.keys(STATUS_META) as ComplaintStatus[]).map((s) => [s, makeIcon(STATUS_META[s].color)]),
) as Record<ComplaintStatus, L.DivIcon>;

const pickerIcon = L.divIcon({
    className: '',
    html: `<div class="h-5 w-5 animate-pulse rounded-full border-4 border-white bg-primary shadow-lg"></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
});

/* ---------- Helper behaviour ---------- */
function FlyTo({ target }: { target: [number, number] | null }) {
    const map = useMap();
    useEffect(() => {
        if (target) map.flyTo(target, 17, { duration: 0.8 });
    }, [target, map]);
    return null;
}

function ClickHandler({ onPick }: { onPick?: (lat: number, lng: number) => void }) {
    useMapEvents({
        click: (e) => onPick?.(e.latlng.lat, e.latlng.lng),
    });
    return null;
}

function Legend() {
    return (
        <div className="absolute bottom-3 left-3 z-[500] rounded-lg border bg-background/90 p-2 text-xs shadow backdrop-blur">
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                {(Object.keys(STATUS_META) as ComplaintStatus[]).map((s) => (
                    <div key={s} className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_META[s].color }} />
                        {STATUS_META[s].label}
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ---------- Komponen utama ---------- */
export interface LpjuMapProps {
    complaints?: MapComplaint[];
    picker?: { lat: number; lng: number } | null;
    onPick?: (lat: number, lng: number) => void;
    flyTo?: [number, number] | null;
    detailHref?: (id: number) => string;
    className?: string;
    zoom?: number;
}

export default function LpjuMap({
    complaints = [],
    picker,
    onPick,
    flyTo,
    detailHref,
    className,
    zoom = 12,
}: LpjuMapProps) {
    return (
        <div className={cn('relative overflow-hidden rounded-xl border bg-muted', className)}>
            <MapContainer center={KEBUMEN_CENTER} zoom={zoom} scrollWheelZoom className="h-full w-full">
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                />

                <ClickHandler onPick={onPick} />
                <FlyTo target={flyTo ?? null} />

                {complaints.map((c) => (
                    <Marker key={c.id} position={[c.latitude, c.longitude]} icon={statusIcons[c.status]}>
                        <Popup>
                            <div className="w-56 space-y-2 text-sm">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-xs font-semibold">{c.ticket_number}</span>
                                    <ComplaintStatusBadge status={c.status} />
                                </div>
                                <p className="font-medium">{KATEGORI[c.category] ?? c.category}</p>
                                <p className="text-xs text-muted-foreground">{c.address}</p>
                                {detailHref && (
                                    <Link
                                        href={detailHref(c.id)}
                                        className="text-xs font-medium text-primary underline-offset-4 hover:underline"
                                    >
                                        Buka detail →
                                    </Link>
                                )}
                            </div>
                        </Popup>
                    </Marker>
                ))}

                {picker && <Marker position={[picker.lat, picker.lng]} icon={pickerIcon} />}
            </MapContainer>

            <Legend />
        </div>
    );
}