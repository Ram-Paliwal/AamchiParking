import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search, Navigation, QrCode, ShieldCheck } from 'lucide-react';
import { useParkingData } from '@/contexts/ParkingDataContext';
import { NagpurParkingMap } from '@/components/map/NagpurParkingMap';
import { DemoBanner, LanguageSwitcher, ThemeToggle } from '@/components/ui/Controls';
import { computeTrustScore } from '@/utils/trustScore';
import { getExternalDirectionsUrl } from '@/utils/geo';
import type { ParkingZone, VehicleType } from '@/types/parking';

export function PublicExplorePage() {
  const { zones } = useParkingData();
  const [search, setSearch] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState<VehicleType | 'all'>('all');
  const [selectedZone, setSelectedZone] = useState<ParkingZone | null>(null);

  const publicZones = useMemo(() => {
    return zones.filter(
      (z) =>
        z.is_approved &&
        z.is_active &&
        (z.name.toLowerCase().includes(search.toLowerCase()) ||
          z.area.toLowerCase().includes(search.toLowerCase()) ||
          z.lane_name.toLowerCase().includes(search.toLowerCase()))
    );
  }, [zones, search]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text-main)]">
      <DemoBanner />
      <header className="h-14 border-b border-[var(--border-subtle)] bg-[var(--surface)] px-4 sm:px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-sm">
          <MapPin className="h-4 w-4 text-[var(--primary)]" />
          <span>AamchiParking — Explore Nagpur</span>
        </Link>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
          <Link
            to="/auth"
            className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-white text-xs font-medium"
          >
            Sign In
          </Link>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-green)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Sadar, Sitabuldi, Dharampeth..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] text-sm outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div className="flex items-center gap-2">
            {(['all', 'car', 'two_wheeler'] as const).map((vf) => (
              <button
                key={vf}
                type="button"
                onClick={() => setVehicleFilter(vf)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  vehicleFilter === vf
                    ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                    : 'bg-[var(--surface)] border-[var(--border-subtle)]'
                }`}
              >
                {vf === 'all' ? 'All Vehicles' : vf === 'car' ? 'Car' : 'Two-Wheeler'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7">
            <NagpurParkingMap
              zones={publicZones}
              vehicleFilter={vehicleFilter}
              selectedZoneId={selectedZone?.id}
              onSelectZone={setSelectedZone}
              heightClass="h-[480px]"
            />
          </div>

          <div className="lg:col-span-5 space-y-3 max-h-[480px] overflow-y-auto pr-1">
            {publicZones.map((zone) => {
              const trust = computeTrustScore(zone);
              const carCap = zone.capacities.find((c) => c.vehicle_type === 'car');
              const twCap = zone.capacities.find((c) => c.vehicle_type === 'two_wheeler');

              return (
                <div
                  key={zone.id}
                  onClick={() => setSelectedZone(zone)}
                  className={`rounded-xl border p-4 bg-[var(--surface)] cursor-pointer transition-colors ${
                    selectedZone?.id === zone.id
                      ? 'border-[var(--primary)] ring-1 ring-[var(--primary)]'
                      : 'border-[var(--border-subtle)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-sm">{zone.name}</h3>
                      <p className="text-xs text-[var(--text-main)]/70">{zone.lane_name}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-medium shrink-0 ${
                        trust.isStale
                          ? 'bg-[var(--sand)]/20 text-[var(--sand)]'
                          : 'bg-[var(--soft-sage)] text-[var(--primary)]'
                      }`}
                    >
                      {trust.score}% {trust.isStale ? 'Unverified' : 'Verified'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                    {carCap && (
                      <div className="rounded-lg bg-[var(--bg)] px-2.5 py-2">
                        <span className="text-[var(--muted-green)]">Car:</span>{' '}
                        <strong>
                          {carCap.total_spaces - carCap.occupied_spaces}/{carCap.total_spaces}
                        </strong>{' '}
                        (₹{carCap.hourly_rate_inr}/hr)
                      </div>
                    )}
                    {twCap && (
                      <div className="rounded-lg bg-[var(--bg)] px-2.5 py-2">
                        <span className="text-[var(--muted-green)]">2W:</span>{' '}
                        <strong>
                          {twCap.total_spaces - twCap.occupied_spaces}/{twCap.total_spaces}
                        </strong>{' '}
                        (₹{twCap.hourly_rate_inr}/hr)
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-[var(--border-subtle)] text-xs">
                    <span className="flex items-center gap-1 text-[var(--muted-green)]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {zone.is_simulated ? 'Simulated Demo Zone' : 'NMC Approved'}
                    </span>
                    <div className="flex items-center gap-3">
                      <Link
                        to={`/zone/${zone.id}`}
                        className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline"
                      >
                        <QrCode className="h-3.5 w-3.5" />
                        QR Info
                      </Link>
                      <a
                        href={getExternalDirectionsUrl(zone.latitude, zone.longitude)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[var(--primary)] font-medium hover:underline"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        Directions
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
