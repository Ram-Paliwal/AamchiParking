import { useParams, Link } from 'react-router-dom';
import { MapPin, Clock, Navigation, ShieldCheck, ArrowLeft } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useParkingData } from '@/contexts/ParkingDataContext';
import { computeTrustScore } from '@/utils/trustScore';
import { getExternalDirectionsUrl } from '@/utils/geo';
import { DemoBanner } from '@/components/ui/Controls';

export function PublicQRZonePage() {
  const { id } = useParams<{ id: string }>();
  const { zones } = useParkingData();
  const zone = zones.find((z) => z.id === id);

  if (!zone) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg)] text-[var(--text-main)] p-6">
        <h1 className="text-xl font-bold mb-2">Parking Zone Not Found</h1>
        <Link to="/explore" className="text-sm text-[var(--primary)] underline">
          Explore Nagpur Parking
        </Link>
      </div>
    );
  }

  const trust = computeTrustScore(zone);
  const pageUrl = window.location.href;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text-main)]">
      <DemoBanner />
      <main className="max-w-lg w-full mx-auto p-4 sm:p-6 space-y-5">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Nagpur Map
        </Link>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-green)]">
                {zone.area}, {zone.city}
              </div>
              <h1 className="text-xl font-bold mt-0.5">{zone.name}</h1>
              <p className="text-xs text-[var(--text-main)]/75 mt-1 flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {zone.lane_name}
              </p>
            </div>
            <div className="p-2 rounded-xl border border-[var(--border-subtle)] bg-white">
              <QRCodeSVG value={pageUrl} size={64} />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[var(--bg)] px-3.5 py-2.5 text-xs">
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="h-4 w-4 text-[var(--primary)]" />
              {trust.label} ({trust.score}/100)
            </span>
            <span className="text-[var(--text-main)]/70">
              {trust.minutesSinceUpdate !== null
                ? `Updated ${trust.minutesSinceUpdate}m ago`
                : 'No recent update'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {zone.capacities.map((cap) => {
              const avail = Math.max(0, cap.total_spaces - cap.occupied_spaces);
              return (
                <div
                  key={cap.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg)] p-3.5"
                >
                  <div className="text-xs text-[var(--muted-green)] capitalize">
                    {cap.vehicle_type === 'two_wheeler' ? 'Two-Wheeler' : 'Car'}
                  </div>
                  <div className="text-2xl font-bold mt-1">
                    {avail} <span className="text-sm font-normal">/ {cap.total_spaces}</span>
                  </div>
                  <div className="text-xs mt-1">₹{cap.hourly_rate_inr} / hour</div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-[var(--text-main)]/80 pt-1">
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[var(--muted-green)]" />
              Hours: {zone.operating_hours}
            </span>
            <span>{zone.is_simulated ? 'Simulated Demo Zone' : 'NMC Approved'}</span>
          </div>

          <a
            href={getExternalDirectionsUrl(zone.latitude, zone.longitude)}
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold hover:opacity-95 transition-opacity"
          >
            <Navigation className="h-4 w-4" />
            <span>Open Directions</span>
          </a>
        </div>
      </main>
    </div>
  );
}
