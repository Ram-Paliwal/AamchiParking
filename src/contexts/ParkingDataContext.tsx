import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_DEMO_COMPLAINTS,
  INITIAL_DEMO_LOGS,
  INITIAL_DEMO_OBSERVATIONS,
  INITIAL_DEMO_SESSIONS,
  INITIAL_DEMO_ZONES,
} from '@/data/demoData';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type {
  Complaint,
  OccupancyLog,
  ParkingSession,
  ParkingZone,
  RoadsideObservation,
  VehicleType,
  VerificationStatus,
} from '@/types/parking';
import { useAuth } from './AuthContext';

interface ParkingDataContextValue {
  zones: ParkingZone[];
  logs: OccupancyLog[];
  sessions: ParkingSession[];
  complaints: Complaint[];
  observations: RoadsideObservation[];
  savedZoneIds: string[];
  loading: boolean;
  updateOccupancy: (
    zoneId: string,
    vehicleType: VehicleType,
    delta: number,
    notes?: string
  ) => Promise<{ error: string | null }>;
  verifyZone: (
    zoneId: string,
    status: VerificationStatus,
    notes?: string
  ) => Promise<{ error: string | null }>;
  toggleSaveZone: (zoneId: string) => void;
  toggleZoneApproval: (zoneId: string, approved: boolean) => void;
  toggleZoneActive: (zoneId: string, active: boolean) => void;
  createZone: (
    zone: Omit<ParkingZone, 'id' | 'created_at' | 'updated_at' | 'last_verified_at' | 'last_verified_by'>
  ) => void;
  submitComplaint: (zoneId: string | null, category: string, description: string) => void;
  updateComplaintStatus: (
    complaintId: string,
    status: Complaint['status'],
    resolutionNotes?: string
  ) => void;
  addRoadsideObservation: (
    obs: Omit<RoadsideObservation, 'id' | 'observed_at'>
  ) => void;
}

const ParkingDataContext = createContext<ParkingDataContextValue | undefined>(undefined);

export function ParkingDataProvider({ children }: { children: React.ReactNode }) {
  const { profile } = useAuth();
  const [zones, setZones] = useState<ParkingZone[]>(INITIAL_DEMO_ZONES);
  const [logs, setLogs] = useState<OccupancyLog[]>(INITIAL_DEMO_LOGS);
  const [sessions] = useState<ParkingSession[]>(INITIAL_DEMO_SESSIONS);
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_DEMO_COMPLAINTS);
  const [observations, setObservations] = useState<RoadsideObservation[]>(INITIAL_DEMO_OBSERVATIONS);
  const [savedZoneIds, setSavedZoneIds] = useState<string[]>([
    '11111111-1111-4111-8111-111111111101',
  ]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let mounted = true;
    const fetchInitial = async () => {
      setLoading(true);
      const { data: zData } = await supabase!
        .from('parking_zones')
        .select('*, capacities:zone_vehicle_capacity(*)');
      if (zData && zData.length > 0 && mounted) {
        setZones(zData as unknown as ParkingZone[]);
      }
      setLoading(false);
    };
    fetchInitial();
    return () => {
      mounted = false;
    };
  }, []);

  const updateOccupancy = async (
    zoneId: string,
    vehicleType: VehicleType,
    delta: number,
    notes?: string
  ): Promise<{ error: string | null }> => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.rpc('update_zone_occupancy', {
        p_zone_id: zoneId,
        p_vehicle_type: vehicleType,
        p_delta: delta,
        p_source: profile?.role ?? 'attendant',
        p_notes: notes ?? null,
      });
      if (error) return { error: error.message };
    }

    let errMsg: string | null = null;
    const nowIso = new Date().toISOString();

    setZones((prev) =>
      prev.map((z) => {
        if (z.id !== zoneId) return z;
        const cap = z.capacities.find((c) => c.vehicle_type === vehicleType);
        if (!cap) {
          errMsg = 'Vehicle capacity not found';
          return z;
        }
        const nextOcc = cap.occupied_spaces + delta;
        if (nextOcc < 0) {
          errMsg = 'Occupancy cannot be negative';
          return z;
        }
        if (nextOcc > cap.total_spaces) {
          errMsg = 'Occupancy cannot exceed total spaces';
          return z;
        }

        setLogs((prevLogs) => [
          {
            id: `log-${Date.now()}`,
            zone_id: zoneId,
            vehicle_type: vehicleType,
            delta,
            previous_occupied: cap.occupied_spaces,
            new_occupied: nextOcc,
            updated_by: profile?.id ?? null,
            source: profile?.role ?? 'attendant',
            notes: notes ?? (delta > 0 ? 'Vehicle entry' : 'Vehicle exit'),
            created_at: nowIso,
          },
          ...prevLogs,
        ]);

        return {
          ...z,
          verification_status: 'verified',
          last_verified_at: nowIso,
          last_verification_source: profile?.role ?? 'attendant',
          updated_at: nowIso,
          capacities: z.capacities.map((c) =>
            c.vehicle_type === vehicleType
              ? { ...c, occupied_spaces: nextOcc, updated_at: nowIso }
              : c
          ),
        };
      })
    );

    return { error: errMsg };
  };

  const verifyZone = async (
    zoneId: string,
    status: VerificationStatus,
    _notes?: string
  ): Promise<{ error: string | null }> => {
    const nowIso = new Date().toISOString();
    setZones((prev) =>
      prev.map((z) =>
        z.id === zoneId
          ? {
              ...z,
              verification_status: status,
              last_verified_at: nowIso,
              last_verification_source: profile?.role ?? 'attendant',
              updated_at: nowIso,
            }
          : z
      )
    );
    return { error: null };
  };

  const toggleSaveZone = (zoneId: string) => {
    setSavedZoneIds((prev) =>
      prev.includes(zoneId) ? prev.filter((id) => id !== zoneId) : [...prev, zoneId]
    );
  };

  const toggleZoneApproval = (zoneId: string, approved: boolean) => {
    setZones((prev) =>
      prev.map((z) =>
        z.id === zoneId ? { ...z, is_approved: approved, updated_at: new Date().toISOString() } : z
      )
    );
  };

  const toggleZoneActive = (zoneId: string, active: boolean) => {
    setZones((prev) =>
      prev.map((z) =>
        z.id === zoneId ? { ...z, is_active: active, updated_at: new Date().toISOString() } : z
      )
    );
  };

  const createZone = (
    zone: Omit<ParkingZone, 'id' | 'created_at' | 'updated_at' | 'last_verified_at' | 'last_verified_by'>
  ) => {
    const nowIso = new Date().toISOString();
    const id = crypto.randomUUID ? crypto.randomUUID() : `zone-${Date.now()}`;
    setZones((prev) => [
      {
        ...zone,
        id,
        last_verified_at: nowIso,
        last_verified_by: profile?.id ?? null,
        created_at: nowIso,
        updated_at: nowIso,
        capacities: zone.capacities.map((c) => ({ ...c, zone_id: id })),
      },
      ...prev,
    ]);
  };

  const submitComplaint = (zoneId: string | null, category: string, description: string) => {
    const nowIso = new Date().toISOString();
    setComplaints((prev) => [
      {
        id: `comp-${Date.now()}`,
        zone_id: zoneId,
        submitted_by: profile?.id ?? 'anonymous',
        category,
        description,
        status: 'open',
        resolution_notes: null,
        created_at: nowIso,
        updated_at: nowIso,
      },
      ...prev,
    ]);
  };

  const updateComplaintStatus = (
    complaintId: string,
    status: Complaint['status'],
    resolutionNotes?: string
  ) => {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId
          ? {
              ...c,
              status,
              resolution_notes: resolutionNotes ?? c.resolution_notes,
              updated_at: new Date().toISOString(),
            }
          : c
      )
    );
  };

  const addRoadsideObservation = (obs: Omit<RoadsideObservation, 'id' | 'observed_at'>) => {
    setObservations((prev) => [
      {
        ...obs,
        id: `obs-${Date.now()}`,
        observed_at: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  return (
    <ParkingDataContext.Provider
      value={{
        zones,
        logs,
        sessions,
        complaints,
        observations,
        savedZoneIds,
        loading,
        updateOccupancy,
        verifyZone,
        toggleSaveZone,
        toggleZoneApproval,
        toggleZoneActive,
        createZone,
        submitComplaint,
        updateComplaintStatus,
        addRoadsideObservation,
      }}
    >
      {children}
    </ParkingDataContext.Provider>
  );
}

export function useParkingData() {
  const ctx = useContext(ParkingDataContext);
  if (!ctx) throw new Error('useParkingData must be used within ParkingDataProvider');
  return ctx;
}
