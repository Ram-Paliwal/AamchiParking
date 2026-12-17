-- AamchiParking Simulated Demo Seed Data (Nagpur)
-- Clearly labelled as simulated demo zones for demonstration

INSERT INTO public.parking_zones (
  id, name, lane_name, area, city, latitude, longitude, operating_hours,
  is_approved, is_active, is_simulated, verification_status, last_verified_at, last_verification_source
) VALUES
(
  '11111111-1111-4111-8111-111111111101',
  'Sadar Residency Side-Lane A',
  'Residency Road Back Lane, Behind Liberty Cinema',
  'Sadar',
  'Nagpur',
  21.1578,
  79.0802,
  '07:00 - 22:30',
  true, true, true, 'verified', NOW() - INTERVAL '8 minutes', 'attendant'
),
(
  '11111111-1111-4111-8111-111111111102',
  'Mount Road Side-Lane B',
  'Mount Road Service Lane, Near Sadar Bazaar',
  'Sadar',
  'Nagpur',
  21.1554,
  79.0825,
  '08:00 - 22:00',
  true, true, true, 'verified', NOW() - INTERVAL '18 minutes', 'attendant'
),
(
  '11111111-1111-4111-8111-111111111103',
  'Sitabuldi Temple Lane',
  'Variety Square Side Lane, Sitabuldi',
  'Sitabuldi',
  'Nagpur',
  21.1458,
  79.0846,
  '08:00 - 23:00',
  true, true, true, 'verified', NOW() - INTERVAL '32 minutes', 'attendant'
),
(
  '11111111-1111-4111-8111-111111111104',
  'Dharampeth Shankar Nagar Lane',
  'West High Court Side Lane 2',
  'Dharampeth',
  'Nagpur',
  21.1397,
  79.0645,
  '07:30 - 22:00',
  true, true, true, 'unverified', NOW() - INTERVAL '3 hours', 'system'
),
(
  '11111111-1111-4111-8111-111111111105',
  'Civil Lines GPO Lane',
  'Old Secretariat Side Lane, Civil Lines',
  'Civil Lines',
  'Nagpur',
  21.1525,
  79.0731,
  '07:00 - 20:00',
  true, true, true, 'verified', NOW() - INTERVAL '12 minutes', 'attendant'
),
(
  '11111111-1111-4111-8111-111111111106',
  'Ramdaspeth Central Bazaar Lane',
  'Canal Road Side Lane, Ramdaspeth',
  'Ramdaspeth',
  'Nagpur',
  21.1362,
  79.0758,
  '08:00 - 22:00',
  false, true, true, 'unverified', NULL, 'admin'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.zone_vehicle_capacity (zone_id, vehicle_type, total_spaces, occupied_spaces, hourly_rate_inr) VALUES
('11111111-1111-4111-8111-111111111101', 'car', 24, 9, 20.00),
('11111111-1111-4111-8111-111111111101', 'two_wheeler', 60, 22, 10.00),
('11111111-1111-4111-8111-111111111102', 'car', 18, 14, 20.00),
('11111111-1111-4111-8111-111111111102', 'two_wheeler', 45, 19, 10.00),
('11111111-1111-4111-8111-111111111103', 'car', 30, 28, 30.00),
('11111111-1111-4111-8111-111111111103', 'two_wheeler', 80, 52, 10.00),
('11111111-1111-4111-8111-111111111104', 'car', 20, 6, 20.00),
('11111111-1111-4111-8111-111111111104', 'two_wheeler', 50, 15, 10.00),
('11111111-1111-4111-8111-111111111105', 'car', 25, 8, 15.00),
('11111111-1111-4111-8111-111111111105', 'two_wheeler', 40, 11, 5.00),
('11111111-1111-4111-8111-111111111106', 'car', 16, 0, 20.00),
('11111111-1111-4111-8111-111111111106', 'two_wheeler', 35, 0, 10.00)
ON CONFLICT (zone_id, vehicle_type) DO NOTHING;

INSERT INTO public.roadside_observations (area, road_name, main_road_parked_count, side_lane_utilized_count, observation_type, notes, observed_at) VALUES
('Sadar', 'Residency Road', 34, 31, 'simulated', 'Simulated baseline observation', NOW() - INTERVAL '6 days'),
('Sadar', 'Residency Road', 28, 39, 'simulated', 'Simulated mid-week observation', NOW() - INTERVAL '4 days'),
('Sadar', 'Residency Road', 21, 46, 'simulated', 'Simulated recent observation', NOW() - INTERVAL '1 day'),
('Sitabuldi', 'Variety Square Main Rd', 48, 65, 'simulated', 'Simulated peak hour observation', NOW() - INTERVAL '2 days'),
('Dharampeth', 'West High Court Rd', 19, 21, 'simulated', 'Simulated afternoon observation', NOW() - INTERVAL '1 day');
