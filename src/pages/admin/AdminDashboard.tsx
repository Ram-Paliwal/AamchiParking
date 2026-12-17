import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  MapPin,
  Layers,
  BarChart3,
  TrendingDown,
  Users,
  UserCheck,
  MessageSquareWarning,
  Settings,
  Download,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { QRCodeSVG } from 'qrcode.react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { DashboardLayout, type NavItem } from '@/components/layout/DashboardLayout';
import { NagpurParkingMap } from '@/components/map/NagpurParkingMap';
import { useParkingData } from '@/contexts/ParkingDataContext';
import { computeTrustScore } from '@/utils/trustScore';
import { LanguageSwitcher, ThemeToggle } from '@/components/ui/Controls';

export function AdminDashboard() {
  const { t } = useTranslation();
  const {
    zones,
    complaints,
    observations,
    toggleZoneApproval,
    toggleZoneActive,
    createZone,
    updateComplaintStatus,
    addRoadsideObservation,
  } = useParkingData();

  const [activeTab, setActiveTab] = useState('overview');
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneArea, setNewZoneArea] = useState('Sadar');
  const [newZoneLane, setNewZoneLane] = useState('');
  const [newZoneLat, setNewZoneLat] = useState('21.1566');
  const [newZoneLng, setNewZoneLng] = useState('79.0813');

  const [obsArea, setObsArea] = useState('Sadar');
  const [obsRoad, setObsRoad] = useState('Residency Road');
  const [obsMain, setObsMain] = useState('20');
  const [obsSide, setObsSide] = useState('40');

  const navItems: NavItem[] = [
    { id: 'overview', label: t('overview'), icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'map', label: t('parkingMap'), icon: <MapPin className="h-4 w-4" /> },
    { id: 'zones', label: t('zoneManagement'), icon: <Layers className="h-4 w-4" /> },
    { id: 'analytics', label: t('analytics'), icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'congestion', label: t('congestionReports'), icon: <TrendingDown className="h-4 w-4" /> },
    { id: 'users', label: t('userManagement'), icon: <Users className="h-4 w-4" /> },
    { id: 'assignments', label: t('attendantAssignments'), icon: <UserCheck className="h-4 w-4" /> },
    { id: 'complaints', label: t('complaints'), icon: <MessageSquareWarning className="h-4 w-4" /> },
    { id: 'settings', label: t('settings'), icon: <Settings className="h-4 w-4" /> },
  ];

  const zoneChartData = useMemo(
    () =>
      zones.map((z) => {
        const car = z.capacities.find((c) => c.vehicle_type === 'car');
        const tw = z.capacities.find((c) => c.vehicle_type === 'two_wheeler');
        return {
          name: z.area,
          CarOccupied: car?.occupied_spaces ?? 0,
          TwoWheelerOccupied: tw?.occupied_spaces ?? 0,
        };
      }),
    [zones]
  );

  const vehicleSplit = useMemo(() => {
    let cars = 0;
    let tw = 0;
    zones.forEach((z) => {
      z.capacities.forEach((c) => {
        if (c.vehicle_type === 'car') cars += c.occupied_spaces;
        else tw += c.occupied_spaces;
      });
    });
    return [
      { name: 'Cars', value: cars },
      { name: 'Two-Wheelers', value: tw },
    ];
  }, [zones]);

  const handleCreateZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newZoneName.trim() || !newZoneLane.trim()) return;
    createZone({
      name: newZoneName,
      lane_name: newZoneLane,
      area: newZoneArea,
      city: 'Nagpur',
      latitude: parseFloat(newZoneLat) || 21.1566,
      longitude: parseFloat(newZoneLng) || 79.0813,
      operating_hours: '08:00 - 22:00',
      is_approved: false,
      is_active: true,
      is_simulated: true,
      verification_status: 'unverified',
      last_verification_source: 'admin',
      capacities: [
        {
          id: `cap-c-${Date.now()}`,
          zone_id: '',
          vehicle_type: 'car',
          total_spaces: 20,
          occupied_spaces: 0,
          hourly_rate_inr: 20,
          updated_at: new Date().toISOString(),
        },
        {
          id: `cap-t-${Date.now()}`,
          zone_id: '',
          vehicle_type: 'two_wheeler',
          total_spaces: 40,
          occupied_spaces: 0,
          hourly_rate_inr: 10,
          updated_at: new Date().toISOString(),
        },
      ],
    });
    setNewZoneName('');
    setNewZoneLane('');
  };

  const handleDownloadQR = (zoneId: string, zoneName: string) => {
    const svg = document.getElementById(`qr-svg-${zoneId}`);
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${zoneName.toLowerCase().replace(/\s+/g, '-')}-qr.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout
      title="NMC Admin Console"
      roleLabel="NMC Admin"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-4 gap-4">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
              <div className="text-xs text-[var(--muted-green)]">Total Zones</div>
              <div className="text-2xl font-bold mt-1">{zones.length}</div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
              <div className="text-xs text-[var(--muted-green)]">Approved Zones</div>
              <div className="text-2xl font-bold mt-1">
                {zones.filter((z) => z.is_approved).length}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
              <div className="text-xs text-[var(--muted-green)]">Open Complaints</div>
              <div className="text-2xl font-bold mt-1">
                {complaints.filter((c) => c.status === 'open').length}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
              <div className="text-xs text-[var(--muted-green)]">Roadside Observations</div>
              <div className="text-2xl font-bold mt-1">{observations.length}</div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
            <h2 className="font-semibold text-base mb-4">Nagpur Zone Overview</h2>
            <NagpurParkingMap zones={zones} vehicleFilter="all" heightClass="h-[360px]" />
          </div>
        </div>
      )}

      {activeTab === 'map' && (
        <NagpurParkingMap zones={zones} vehicleFilter="all" heightClass="h-[520px]" />
      )}

      {activeTab === 'zones' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateZone}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 space-y-4"
          >
            <h2 className="font-semibold text-base">Create New Side-Lane Zone</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Zone Name"
                value={newZoneName}
                onChange={(e) => setNewZoneName(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Side-Lane Address"
                value={newZoneLane}
                onChange={(e) => setNewZoneLane(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Area (e.g. Sadar)"
                value={newZoneArea}
                onChange={(e) => setNewZoneArea(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Latitude"
                value={newZoneLat}
                onChange={(e) => setNewZoneLat(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Longitude"
                value={newZoneLng}
                onChange={(e) => setNewZoneLng(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-lg bg-[var(--primary)] text-white text-sm font-semibold px-4 py-2 cursor-pointer"
              >
                Add Zone (Pending Approval)
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {zones.map((z) => {
              const trust = computeTrustScore(z);
              const qrUrl = `${window.location.origin}/zone/${z.id}`;
              return (
                <div
                  key={z.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm">{z.name}</h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          z.is_approved
                            ? 'bg-[var(--soft-sage)] text-[var(--primary)]'
                            : 'bg-[var(--sand)]/20 text-[var(--sand)]'
                        }`}
                      >
                        {z.is_approved ? 'Approved' : 'Pending Approval'}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-main)]/70">
                      {z.lane_name} • Confidence: {trust.score}%
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="hidden">
                      <QRCodeSVG id={`qr-svg-${z.id}`} value={qrUrl} size={180} />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadQR(z.id, z.name)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      QR
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleZoneApproval(z.id, !z.is_approved)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--primary)] text-white text-xs font-medium cursor-pointer"
                    >
                      {z.is_approved ? (
                        <>
                          <XCircle className="h-3.5 w-3.5" />
                          Revoke
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-3.5 w-3.5" />
                          Approve
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleZoneActive(z.id, !z.is_active)}
                      className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium cursor-pointer"
                    >
                      {z.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-sm">Zone Occupancy Comparison</h2>
              <span className="text-[11px] px-2 py-0.5 rounded bg-[var(--sand)]/20 text-[var(--sand)]">
                Simulated Demo Data
              </span>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={zoneChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCE1D8" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="CarOccupied" fill="#263A32" name="Cars" radius={[4, 4, 0, 0]} />
                  <Bar
                    dataKey="TwoWheelerOccupied"
                    fill="#638875"
                    name="Two-Wheelers"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-sm">Car vs Two-Wheeler Usage</h2>
              <span className="text-[11px] px-2 py-0.5 rounded bg-[var(--sand)]/20 text-[var(--sand)]">
                Simulated Demo Data
              </span>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={vehicleSplit}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    <Cell fill="#263A32" />
                    <Cell fill="#638875" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'congestion' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addRoadsideObservation({
                area: obsArea,
                road_name: obsRoad,
                main_road_parked_count: parseInt(obsMain, 10) || 0,
                side_lane_utilized_count: parseInt(obsSide, 10) || 0,
                observation_type: 'real',
                notes: 'Field observation logged by NMC Admin',
              });
            }}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 space-y-3"
          >
            <h2 className="font-semibold text-sm">Log Roadside Observation</h2>
            <div className="grid sm:grid-cols-5 gap-3">
              <input
                value={obsArea}
                onChange={(e) => setObsArea(e.target.value)}
                placeholder="Area"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-sm"
              />
              <input
                value={obsRoad}
                onChange={(e) => setObsRoad(e.target.value)}
                placeholder="Main Road Name"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-sm"
              />
              <input
                type="number"
                value={obsMain}
                onChange={(e) => setObsMain(e.target.value)}
                placeholder="Main Road Count"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-sm"
              />
              <input
                type="number"
                value={obsSide}
                onChange={(e) => setObsSide(e.target.value)}
                placeholder="Side-Lane Count"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-lg bg-[var(--primary)] text-white text-sm font-semibold px-4 py-2 cursor-pointer"
              >
                Log Observation
              </button>
            </div>
          </form>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 space-y-3">
            {observations.map((o) => (
              <div
                key={o.id}
                className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5 last:border-none text-sm"
              >
                <div>
                  <span className="font-medium">
                    {o.area} — {o.road_name}
                  </span>
                  <div className="text-xs text-[var(--text-main)]/70">
                    Main road: {o.main_road_parked_count} • Side lane: {o.side_lane_utilized_count}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--soft-sage)] text-[var(--primary)] capitalize">
                  {o.observation_type}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 space-y-3">
          <h2 className="font-semibold text-base">User & Role Management</h2>
          <p className="text-xs text-[var(--text-main)]/75">
            Public registration creates Driver accounts only. Attendant and Admin roles are managed
            by authorized NMC administrators.
          </p>
          <div className="divide-y divide-[var(--border-subtle)] text-sm">
            {[
              { name: 'Aarav Deshmukh', role: 'driver', status: 'Active' },
              { name: 'Ramesh Kulkarni', role: 'attendant', status: 'Active' },
              { name: 'NMC Traffic Officer', role: 'admin', status: 'Active' },
            ].map((u) => (
              <div key={u.name} className="py-2.5 flex items-center justify-between">
                <span>{u.name}</span>
                <span className="capitalize text-xs font-medium text-[var(--muted-green)]">
                  {u.role} • {u.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'assignments' && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 space-y-3">
          <h2 className="font-semibold text-base">Attendant Assignments</h2>
          {zones
            .filter((z) => z.is_approved)
            .map((z) => (
              <div
                key={z.id}
                className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5 last:border-none text-sm"
              >
                <span>{z.name}</span>
                <span className="text-xs text-[var(--muted-green)]">
                  Assigned: Ramesh Kulkarni
                </span>
              </div>
            ))}
        </div>
      )}

      {activeTab === 'complaints' && (
        <div className="space-y-3">
          {complaints.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="font-semibold text-sm">{c.category}</div>
                <p className="text-xs text-[var(--text-main)]/75 mt-0.5">{c.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium capitalize px-2.5 py-1 rounded-full bg-[var(--bg)] border border-[var(--border-subtle)]">
                  {c.status}
                </span>
                {c.status === 'open' && (
                  <button
                    type="button"
                    onClick={() => updateComplaintStatus(c.id, 'resolved', 'Resolved by NMC Admin')}
                    className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-white text-xs font-medium cursor-pointer"
                  >
                    Resolve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 max-w-lg space-y-4">
          <h2 className="font-semibold text-base">Admin Preferences</h2>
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
