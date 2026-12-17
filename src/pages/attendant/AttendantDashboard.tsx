import React, { useState } from 'react';
import {
  LayoutDashboard,
  MapPin,
  Plus,
  Minus,
  ShieldCheck,
  History,
  AlertTriangle,
  SlidersHorizontal,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { DashboardLayout, type NavItem } from '@/components/layout/DashboardLayout';
import { useParkingData } from '@/contexts/ParkingDataContext';
import { computeTrustScore } from '@/utils/trustScore';

export function AttendantDashboard() {
  const { t } = useTranslation();
  const { zones, logs, updateOccupancy, verifyZone, submitComplaint } = useParkingData();

  const assignedZones = zones.filter((z) => z.is_approved && z.is_active);
  const [activeTab, setActiveTab] = useState('occupancy');
  const [selectedZoneId, setSelectedZoneId] = useState<string>(assignedZones[0]?.id ?? '');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [issueText, setIssueText] = useState('');

  const navItems: NavItem[] = [
    { id: 'overview', label: t('overview'), icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'zones', label: t('myZones'), icon: <MapPin className="h-4 w-4" /> },
    { id: 'occupancy', label: t('occupancyManagement'), icon: <SlidersHorizontal className="h-4 w-4" /> },
    { id: 'verification', label: t('verification'), icon: <ShieldCheck className="h-4 w-4" /> },
    { id: 'history', label: t('updateHistory'), icon: <History className="h-4 w-4" /> },
    { id: 'report', label: t('reportIssue'), icon: <AlertTriangle className="h-4 w-4" /> },
  ];

  const currentZone = assignedZones.find((z) => z.id === selectedZoneId) ?? assignedZones[0];

  const handleDelta = async (vehicleType: 'car' | 'two_wheeler', delta: number) => {
    if (!currentZone) return;
    const res = await updateOccupancy(currentZone.id, vehicleType, delta);
    if (res.error) setFeedback(res.error);
    else setFeedback(`Updated ${vehicleType === 'car' ? 'Car' : 'Two-Wheeler'} occupancy`);
    setTimeout(() => setFeedback(null), 2500);
  };

  const handleIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueText.trim()) return;
    submitComplaint(currentZone?.id ?? null, 'Blocked / Issue', issueText);
    setIssueText('');
    setFeedback('Issue reported to NMC Admin');
    setTimeout(() => setFeedback(null), 2500);
  };

  return (
    <DashboardLayout
      title="Attendant Dashboard"
      roleLabel="Attendant"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {feedback && (
        <div className="mb-4 rounded-xl bg-[var(--soft-sage)] border border-[var(--primary)]/30 px-4 py-2.5 text-sm font-medium text-[var(--primary)]">
          {feedback}
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
            <div className="text-xs text-[var(--muted-green)]">Assigned Zones</div>
            <div className="text-2xl font-bold mt-1">{assignedZones.length}</div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
            <div className="text-xs text-[var(--muted-green)]">Recent Updates</div>
            <div className="text-2xl font-bold mt-1">{logs.length}</div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
            <div className="text-xs text-[var(--muted-green)]">Active Zone</div>
            <div className="text-sm font-semibold mt-1 truncate">{currentZone?.name ?? 'None'}</div>
          </div>
        </div>
      )}

      {activeTab === 'zones' && (
        <div className="grid sm:grid-cols-2 gap-4">
          {assignedZones.map((z) => {
            const trust = computeTrustScore(z);
            return (
              <div
                key={z.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 space-y-2"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-sm">{z.name}</h3>
                    <p className="text-xs text-[var(--text-main)]/70">{z.lane_name}</p>
                  </div>
                  <span className="text-xs font-medium text-[var(--primary)]">{trust.score}%</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedZoneId(z.id);
                    setActiveTab('occupancy');
                  }}
                  className="w-full py-2 rounded-lg bg-[var(--primary)] text-white text-xs font-semibold cursor-pointer"
                >
                  Manage Occupancy
                </button>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'occupancy' && currentZone && (
        <div className="max-w-xl space-y-5">
          <div>
            <label className="block text-xs font-medium mb-1.5">Select Assigned Zone</label>
            <select
              value={currentZone.id}
              onChange={(e) => setSelectedZoneId(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 py-2.5 text-sm font-medium outline-none"
            >
              {assignedZones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name} ({z.area})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            {currentZone.capacities.map((cap) => {
              const avail = Math.max(0, cap.total_spaces - cap.occupied_spaces);
              return (
                <div
                  key={cap.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs uppercase tracking-wider text-[var(--muted-green)] font-semibold">
                        {cap.vehicle_type === 'car' ? 'Car Spaces' : 'Two-Wheeler Spaces'}
                      </div>
                      <div className="text-3xl font-bold mt-1">
                        {avail} <span className="text-base font-normal">/ {cap.total_spaces} open</span>
                      </div>
                    </div>
                    <div className="text-right text-xs text-[var(--text-main)]/70">
                      Occupied: {cap.occupied_spaces}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleDelta(cap.vehicle_type, 1)}
                      className="flex items-center justify-center gap-2 py-4 rounded-xl bg-[var(--primary)] text-white text-base font-semibold active:scale-95 transition-transform cursor-pointer"
                    >
                      <Plus className="h-5 w-5" />
                      <span>Entry (+1)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelta(cap.vehicle_type, -1)}
                      className="flex items-center justify-center gap-2 py-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg)] text-base font-semibold active:scale-95 transition-transform cursor-pointer"
                    >
                      <Minus className="h-5 w-5" />
                      <span>Exit (-1)</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'verification' && currentZone && (
        <div className="max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 space-y-4">
          <h2 className="font-semibold text-base">Verify Zone Status: {currentZone.name}</h2>
          <p className="text-xs text-[var(--text-main)]/75">
            Confirm actual physical availability or mark as blocked if lane access is obstructed.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                verifyZone(currentZone.id, 'verified');
                setFeedback('Zone marked Verified Live');
              }}
              className="py-3 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold cursor-pointer"
            >
              Confirm Live
            </button>
            <button
              type="button"
              onClick={() => {
                verifyZone(currentZone.id, 'blocked');
                setFeedback('Zone marked Blocked');
              }}
              className="py-3 rounded-xl bg-red-600 text-white text-sm font-semibold cursor-pointer"
            >
              Mark Blocked
            </button>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 space-y-3">
          <h2 className="font-semibold text-base">Update History</h2>
          {logs.map((l) => {
            const z = zones.find((zn) => zn.id === l.zone_id);
            return (
              <div
                key={l.id}
                className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5 last:border-none text-sm"
              >
                <div>
                  <span className="font-medium">{z?.name ?? 'Zone'}</span> —{' '}
                  <span className="capitalize">{l.vehicle_type.replace('_', ' ')}</span>{' '}
                  ({l.delta > 0 ? `+${l.delta}` : l.delta})
                </div>
                <span className="text-xs text-[var(--muted-green)]">
                  {new Date(l.created_at).toLocaleTimeString()}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'report' && (
        <form
          onSubmit={handleIssueSubmit}
          className="max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 space-y-4"
        >
          <h2 className="font-semibold text-base">Report Blocked Parking / Issue</h2>
          <textarea
            rows={4}
            required
            value={issueText}
            onChange={(e) => setIssueText(e.target.value)}
            placeholder="Describe blocked lane, encroachment, or signage issue..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg)] p-3 text-sm outline-none focus:border-[var(--primary)]"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold cursor-pointer"
          >
            Submit Report
          </button>
        </form>
      )}
    </DashboardLayout>
  );
}
