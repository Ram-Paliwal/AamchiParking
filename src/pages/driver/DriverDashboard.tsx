import { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  MapPin,
  Sparkles,
  History,
  Bookmark,
  User,
  Settings,
  Navigation,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { DashboardLayout, type NavItem } from '@/components/layout/DashboardLayout';
import { NagpurParkingMap } from '@/components/map/NagpurParkingMap';
import { useParkingData } from '@/contexts/ParkingDataContext';
import { useAuth } from '@/contexts/AuthContext';
import { NAGPUR_SADAR_CENTER } from '@/data/demoData';
import { rankRecommendedZones } from '@/utils/recommendations';
import { computeTrustScore } from '@/utils/trustScore';
import { estimateWalkingMinutes, getExternalDirectionsUrl, haversineDistanceKm } from '@/utils/geo';
import type { ParkingZone, VehicleType } from '@/types/parking';
import { LanguageSwitcher, ThemeToggle } from '@/components/ui/Controls';

export function DriverDashboard() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const { zones, sessions, savedZoneIds, toggleSaveZone } = useParkingData();

  const [activeTab, setActiveTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('car');
  const [selectedZone, setSelectedZone] = useState<ParkingZone | null>(null);

  const navItems: NavItem[] = [
    { id: 'overview', label: t('overview'), icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'find', label: t('findParking'), icon: <MapPin className="h-4 w-4" /> },
    { id: 'recommendations', label: t('smartRecommendations'), icon: <Sparkles className="h-4 w-4" /> },
    { id: 'history', label: t('parkingHistory'), icon: <History className="h-4 w-4" /> },
    { id: 'saved', label: t('savedLocations'), icon: <Bookmark className="h-4 w-4" /> },
    { id: 'profile', label: t('profile'), icon: <User className="h-4 w-4" /> },
    { id: 'settings', label: t('settings'), icon: <Settings className="h-4 w-4" /> },
  ];

  const approvedZones = useMemo(
    () =>
      zones.filter(
        (z) =>
          z.is_approved &&
          z.is_active &&
          (z.name.toLowerCase().includes(search.toLowerCase()) ||
            z.area.toLowerCase().includes(search.toLowerCase()) ||
            z.lane_name.toLowerCase().includes(search.toLowerCase()))
      ),
    [zones, search]
  );

  const recommendations = useMemo(
    () =>
      rankRecommendedZones(
        approvedZones,
        NAGPUR_SADAR_CENTER[0],
        NAGPUR_SADAR_CENTER[1],
        vehicleType
      ),
    [approvedZones, vehicleType]
  );

  const savedZones = useMemo(
    () => zones.filter((z) => savedZoneIds.includes(z.id)),
    [zones, savedZoneIds]
  );

  return (
    <DashboardLayout
      title="Driver Dashboard"
      roleLabel="Driver"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
              <div className="text-xs text-[var(--muted-green)]">Active Approved Zones</div>
              <div className="text-2xl font-bold mt-1">{approvedZones.length}</div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
              <div className="text-xs text-[var(--muted-green)]">Saved Locations</div>
              <div className="text-2xl font-bold mt-1">{savedZones.length}</div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
              <div className="text-xs text-[var(--muted-green)]">Recent Sessions</div>
              <div className="text-2xl font-bold mt-1">{sessions.length}</div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-base">Top Recommended Near Sadar, Nagpur</h2>
              <button
                type="button"
                onClick={() => setActiveTab('recommendations')}
                className="text-xs font-medium text-[var(--primary)] hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>
            <div className="grid md:grid-cols-2 gap-3">
              {recommendations.slice(0, 2).map((rec) => (
                <div
                  key={rec.zone.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg)] p-4 space-y-2"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-semibold text-sm">{rec.zone.name}</div>
                      <div className="text-xs text-[var(--text-main)]/70">{rec.zone.lane_name}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-[var(--soft-sage)] text-[var(--primary)]">
                      Score {rec.totalScore}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--text-main)]/80">
                    {rec.availableSpaces}/{rec.totalSpaces} open • ₹{rec.hourlyRateInr}/hr •{' '}
                    {rec.walkingMinutes} min walk
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'find' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-green)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search destination (Sadar, Sitabuldi, Dharampeth)..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] text-sm outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div className="flex items-center gap-2">
              {(['car', 'two_wheeler'] as const).map((vt) => (
                <button
                  key={vt}
                  type="button"
                  onClick={() => setVehicleType(vt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    vehicleType === vt
                      ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                      : 'bg-[var(--surface)] border-[var(--border-subtle)]'
                  }`}
                >
                  {vt === 'car' ? t('car') : t('twoWheeler')}
                </button>
              ))}
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7">
              <NagpurParkingMap
                zones={approvedZones}
                vehicleFilter={vehicleType}
                selectedZoneId={selectedZone?.id}
                onSelectZone={setSelectedZone}
              />
            </div>

            <div className="lg:col-span-5 space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {approvedZones.map((zone) => {
                const cap = zone.capacities.find((c) => c.vehicle_type === vehicleType);
                const avail = cap ? Math.max(0, cap.total_spaces - cap.occupied_spaces) : 0;
                const trust = computeTrustScore(zone);
                const distKm = haversineDistanceKm(
                  NAGPUR_SADAR_CENTER[0],
                  NAGPUR_SADAR_CENTER[1],
                  zone.latitude,
                  zone.longitude
                );
                const walkMin = estimateWalkingMinutes(distKm);
                const isSaved = savedZoneIds.includes(zone.id);

                return (
                  <div
                    key={zone.id}
                    onClick={() => setSelectedZone(zone)}
                    className={`rounded-xl border p-4 bg-[var(--surface)] cursor-pointer space-y-2.5 ${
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

                    <div className="flex items-center justify-between text-xs">
                      <span>
                        <strong>{avail}</strong> / {cap?.total_spaces ?? 0} open
                      </span>
                      <span>₹{cap?.hourly_rate_inr ?? 0}/hr</span>
                      <span>{walkMin} min walk</span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSaveZone(zone.id);
                        }}
                        className="inline-flex items-center gap-1 text-[var(--primary)] font-medium hover:underline cursor-pointer"
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                        {isSaved ? t('saved') : t('saveZone')}
                      </button>

                      <a
                        href={getExternalDirectionsUrl(zone.latitude, zone.longitude)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-[var(--primary)] font-semibold hover:underline"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        {t('directions')}
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'recommendations' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-base">Smart Recommendations</h2>
              <p className="text-xs text-[var(--text-main)]/70">
                Ranked deterministically by availability (35%), proximity (25%), confidence (20%), convenience (10%), affordability (10%).
              </p>
            </div>
            <div className="flex items-center gap-2">
              {(['car', 'two_wheeler'] as const).map((vt) => (
                <button
                  key={vt}
                  type="button"
                  onClick={() => setVehicleType(vt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    vehicleType === vt
                      ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                      : 'bg-[var(--surface)] border-[var(--border-subtle)]'
                  }`}
                >
                  {vt === 'car' ? t('car') : t('twoWheeler')}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {recommendations.map((rec, idx) => (
              <div
                key={rec.zone.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-[var(--primary)] text-white text-xs font-bold">
                      #{idx + 1}
                    </span>
                    <h3 className="font-semibold text-sm">{rec.zone.name}</h3>
                    <span className="text-xs text-[var(--muted-green)] font-medium">
                      Score: {rec.totalScore}/100
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-main)]/70">{rec.zone.lane_name}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {rec.reasons.map((r) => (
                      <span
                        key={r}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--bg)] border border-[var(--border-subtle)] text-[11px]"
                      >
                        <ShieldCheck className="h-3 w-3 text-[var(--muted-green)]" />
                        {r}
                      </span>
                    ))}
                  </div>
                </div>

                <a
                  href={getExternalDirectionsUrl(rec.zone.latitude, rec.zone.longitude)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--primary)] text-white text-xs font-semibold shrink-0"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Directions
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 space-y-3">
          <h2 className="font-semibold text-base">Parking History</h2>
          {sessions.map((s) => {
            const z = zones.find((zn) => zn.id === s.zone_id);
            return (
              <div
                key={s.id}
                className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3 last:border-none last:pb-0 text-sm"
              >
                <div>
                  <div className="font-medium">{z?.name ?? 'Unknown Zone'}</div>
                  <div className="text-xs text-[var(--text-main)]/70">
                    {s.vehicle_type === 'car' ? 'Car' : 'Two-Wheeler'} • {s.notes}
                  </div>
                </div>
                <div className="text-xs text-[var(--muted-green)]">
                  {new Date(s.started_at).toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'saved' && (
        <div className="grid sm:grid-cols-2 gap-4">
          {savedZones.length === 0 ? (
            <div className="text-sm text-[var(--text-main)]/70">No saved zones yet.</div>
          ) : (
            savedZones.map((zone) => (
              <div
                key={zone.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 space-y-2"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-sm">{zone.name}</h3>
                    <p className="text-xs text-[var(--text-main)]/70">{zone.lane_name}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSaveZone(zone.id)}
                    className="text-xs text-red-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
                <a
                  href={getExternalDirectionsUrl(zone.latitude, zone.longitude)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-[var(--primary)] font-medium hover:underline"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Directions
                </a>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 max-w-lg space-y-3">
          <h2 className="font-semibold text-base">Driver Profile</h2>
          <div className="text-sm">
            <div><span className="text-[var(--muted-green)]">Name:</span> {profile?.full_name}</div>
            <div><span className="text-[var(--muted-green)]">Role:</span> {profile?.role}</div>
            <div><span className="text-[var(--muted-green)]">Phone:</span> {profile?.phone ?? 'Not set'}</div>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 max-w-lg space-y-4">
          <h2 className="font-semibold text-base">Preferences</h2>
          <div className="flex items-center justify-between">
            <span className="text-sm">Language</span>
            <LanguageSwitcher />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Appearance</span>
            <ThemeToggle />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
