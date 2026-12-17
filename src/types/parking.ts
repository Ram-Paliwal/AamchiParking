export type UserRole = 'driver' | 'attendant' | 'admin';
export type VehicleType = 'car' | 'two_wheeler';
export type VerificationStatus = 'verified' | 'unverified' | 'blocked';
export type LanguageCode = 'en' | 'mr' | 'hi';

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  preferred_language: LanguageCode;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ZoneVehicleCapacity {
  id: string;
  zone_id: string;
  vehicle_type: VehicleType;
  total_spaces: number;
  occupied_spaces: number;
  hourly_rate_inr: number;
  updated_at: string;
}

export interface ParkingZone {
  id: string;
  name: string;
  lane_name: string;
  area: string;
  city: string;
  latitude: number;
  longitude: number;
  operating_hours: string;
  is_approved: boolean;
  is_active: boolean;
  is_simulated: boolean;
  verification_status: VerificationStatus;
  last_verified_at: string | null;
  last_verified_by: string | null;
  last_verification_source: string;
  created_at: string;
  updated_at: string;
  capacities: ZoneVehicleCapacity[];
}

export interface AttendantAssignment {
  id: string;
  zone_id: string;
  attendant_id: string;
  is_active: boolean;
  assigned_at: string;
}

export interface OccupancyLog {
  id: string;
  zone_id: string;
  vehicle_type: VehicleType;
  delta: number;
  previous_occupied: number;
  new_occupied: number;
  updated_by: string | null;
  source: string;
  notes: string | null;
  created_at: string;
}

export interface ParkingSession {
  id: string;
  driver_id: string;
  zone_id: string;
  vehicle_type: VehicleType;
  started_at: string;
  ended_at: string | null;
  notes: string | null;
}

export interface Complaint {
  id: string;
  zone_id: string | null;
  submitted_by: string;
  category: string;
  description: string;
  status: 'open' | 'in_review' | 'resolved' | 'dismissed';
  resolution_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface RoadsideObservation {
  id: string;
  area: string;
  road_name: string;
  main_road_parked_count: number;
  side_lane_utilized_count: number;
  observation_type: 'real' | 'estimated' | 'simulated';
  notes: string | null;
  observed_at: string;
}

export interface TrustScoreResult {
  score: number;
  isStale: boolean;
  label: 'Verified Live' | 'Recently Verified' | 'Stale / Unverified' | 'Blocked';
  recencyScore: number;
  verificationQualityScore: number;
  consistencyScore: number;
  minutesSinceUpdate: number | null;
}

export interface RecommendationResult {
  zone: ParkingZone;
  totalScore: number;
  distanceKm: number;
  walkingMinutes: number;
  availableSpaces: number;
  totalSpaces: number;
  hourlyRateInr: number;
  trust: TrustScoreResult;
  reasons: string[];
}
