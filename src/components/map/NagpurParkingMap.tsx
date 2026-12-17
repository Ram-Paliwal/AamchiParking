import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { NAGPUR_SADAR_CENTER } from '@/data/demoData';
import type { ParkingZone, VehicleType } from '@/types/parking';
import { computeTrustScore } from '@/utils/trustScore';

interface NagpurParkingMapProps {
  zones: ParkingZone[];
  vehicleFilter: VehicleType | 'all';
  selectedZoneId?: string | null;
  onSelectZone?: (zone: ParkingZone) => void;
  heightClass?: string;
}

export function NagpurParkingMap({
  zones,
  vehicleFilter,
  selectedZoneId,
  onSelectZone,
  heightClass = 'h-[460px]',
}: NagpurParkingMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: NAGPUR_SADAR_CENTER,
      zoom: 14,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    markersRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current = null;
    };
  }, []);

  useEffect(() => {
    const layer = markersRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;

    layer.clearLayers();

    zones.forEach((zone) => {
      const relevantCaps =
        vehicleFilter === 'all'
          ? zone.capacities
          : zone.capacities.filter((c) => c.vehicle_type === vehicleFilter);

      const total = relevantCaps.reduce((s, c) => s + c.total_spaces, 0);
      const occupied = relevantCaps.reduce((s, c) => s + c.occupied_spaces, 0);
      const available = Math.max(0, total - occupied);
      const trust = computeTrustScore(zone);

      let color = '#638875'; // muted green (available)
      if (zone.verification_status === 'blocked' || !zone.is_active) color = '#B91C1C';
      else if (available === 0) color = '#9CA3AF';
      else if (trust.isStale) color = '#B99B72'; // sand (unverified/stale)

      const isSelected = zone.id === selectedZoneId;

      const marker = L.circleMarker([zone.latitude, zone.longitude], {
        radius: isSelected ? 12 : 9,
        fillColor: color,
        color: isSelected ? '#263A32' : '#FFFFFF',
        weight: isSelected ? 3 : 2,
        opacity: 1,
        fillOpacity: 0.92,
      });

      marker.bindTooltip(
        `<div style="font-family:Inter,sans-serif;font-size:12px;">
          <strong>${zone.name}</strong><br/>
          <span>${available}/${total} spaces open</span>
        </div>`,
        { direction: 'top', offset: [0, -8] }
      );

      marker.on('click', () => {
        onSelectZone?.(zone);
      });

      marker.addTo(layer);
    });
  }, [zones, vehicleFilter, selectedZoneId, onSelectZone]);

  return (
    <div
      ref={containerRef}
      className={`w-full rounded-xl border border-[var(--border-subtle)] overflow-hidden ${heightClass}`}
    />
  );
}
