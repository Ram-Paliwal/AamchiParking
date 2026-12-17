-- AamchiParking Initial Schema & RLS Policies
-- Nagpur Side-Lane Parking Discovery & Management Platform

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'driver' CHECK (role IN ('driver', 'attendant', 'admin')),
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'mr', 'hi')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Parking Zones
CREATE TABLE IF NOT EXISTS public.parking_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  lane_name TEXT NOT NULL,
  area TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Nagpur',
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  operating_hours TEXT NOT NULL DEFAULT '07:00 - 22:00',
  is_approved BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_simulated BOOLEAN NOT NULL DEFAULT false,
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('verified', 'unverified', 'blocked')),
  last_verified_at TIMESTAMPTZ,
  last_verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  last_verification_source TEXT DEFAULT 'system',
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_parking_zones_area ON public.parking_zones(area);
CREATE INDEX IF NOT EXISTS idx_parking_zones_approved_active ON public.parking_zones(is_approved, is_active);

-- 3. Zone Vehicle Capacity
CREATE TABLE IF NOT EXISTS public.zone_vehicle_capacity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_id UUID NOT NULL REFERENCES public.parking_zones(id) ON DELETE CASCADE,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('car', 'two_wheeler')),
  total_spaces INTEGER NOT NULL CHECK (total_spaces >= 0),
  occupied_spaces INTEGER NOT NULL DEFAULT 0 CHECK (occupied_spaces >= 0 AND occupied_spaces <= total_spaces),
  hourly_rate_inr NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (hourly_rate_inr >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (zone_id, vehicle_type)
);

CREATE INDEX IF NOT EXISTS idx_zone_vehicle_capacity_zone ON public.zone_vehicle_capacity(zone_id);

-- 4. Attendant Assignments
CREATE TABLE IF NOT EXISTS public.attendant_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_id UUID NOT NULL REFERENCES public.parking_zones(id) ON DELETE CASCADE,
  attendant_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (zone_id, attendant_id)
);

CREATE INDEX IF NOT EXISTS idx_attendant_assignments_attendant ON public.attendant_assignments(attendant_id);

-- 5. Occupancy Logs
CREATE TABLE IF NOT EXISTS public.occupancy_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_id UUID NOT NULL REFERENCES public.parking_zones(id) ON DELETE CASCADE,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('car', 'two_wheeler')),
  delta INTEGER NOT NULL,
  previous_occupied INTEGER NOT NULL,
  new_occupied INTEGER NOT NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  source TEXT NOT NULL DEFAULT 'attendant',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_occupancy_logs_zone_time ON public.occupancy_logs(zone_id, created_at DESC);

-- 6. Verification Logs
CREATE TABLE IF NOT EXISTS public.verification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_id UUID NOT NULL REFERENCES public.parking_zones(id) ON DELETE CASCADE,
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  status TEXT NOT NULL CHECK (status IN ('verified', 'unverified', 'blocked')),
  confidence_score INTEGER CHECK (confidence_score >= 0 AND confidence_score <= 100),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_verification_logs_zone_time ON public.verification_logs(zone_id, created_at DESC);

-- 7. Parking Sessions (Driver history)
CREATE TABLE IF NOT EXISTS public.parking_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  zone_id UUID NOT NULL REFERENCES public.parking_zones(id) ON DELETE CASCADE,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('car', 'two_wheeler')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_parking_sessions_driver ON public.parking_sessions(driver_id, started_at DESC);

-- 8. Availability Reports
CREATE TABLE IF NOT EXISTS public.availability_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_id UUID NOT NULL REFERENCES public.parking_zones(id) ON DELETE CASCADE,
  reported_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  report_type TEXT NOT NULL CHECK (report_type IN ('full', 'blocked', 'available', 'inaccurate')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Complaints
CREATE TABLE IF NOT EXISTS public.complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_id UUID REFERENCES public.parking_zones(id) ON DELETE SET NULL,
  submitted_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_review', 'resolved', 'dismissed')),
  resolution_notes TEXT,
  resolved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_complaints_status ON public.complaints(status, created_at DESC);

-- 10. Saved Zones
CREATE TABLE IF NOT EXISTS public.saved_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  zone_id UUID NOT NULL REFERENCES public.parking_zones(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, zone_id)
);

-- 11. Roadside Observations
CREATE TABLE IF NOT EXISTS public.roadside_observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  area TEXT NOT NULL,
  road_name TEXT NOT NULL,
  observed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  main_road_parked_count INTEGER NOT NULL CHECK (main_road_parked_count >= 0),
  side_lane_utilized_count INTEGER NOT NULL CHECK (side_lane_utilized_count >= 0),
  observation_type TEXT NOT NULL DEFAULT 'simulated' CHECK (observation_type IN ('real', 'estimated', 'simulated')),
  notes TEXT,
  observed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helper: Check if current user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_active = true
  );
$$;

-- Helper: Check if current user is assigned attendant for zone
CREATE OR REPLACE FUNCTION public.is_assigned_attendant(p_zone_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.attendant_assignments aa
    JOIN public.profiles p ON p.id = aa.attendant_id
    WHERE aa.zone_id = p_zone_id
      AND aa.attendant_id = auth.uid()
      AND aa.is_active = true
      AND p.role = 'attendant'
      AND p.is_active = true
  );
$$;

-- Trigger: Automatically create driver profile on signup (never trust client role)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    'driver'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Atomic Occupancy Update RPC
CREATE OR REPLACE FUNCTION public.update_zone_occupancy(
  p_zone_id UUID,
  p_vehicle_type TEXT,
  p_delta INTEGER,
  p_source TEXT DEFAULT 'attendant',
  p_notes TEXT DEFAULT NULL
)
RETURNS TABLE (
  zone_id UUID,
  vehicle_type TEXT,
  total_spaces INTEGER,
  occupied_spaces INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cap public.zone_vehicle_capacity%ROWTYPE;
  v_new_occupied INTEGER;
BEGIN
  IF NOT (public.is_admin() OR public.is_assigned_attendant(p_zone_id)) THEN
    RAISE EXCEPTION 'Unauthorized: only assigned attendants or admins can update occupancy';
  END IF;

  SELECT * INTO v_cap
  FROM public.zone_vehicle_capacity zvc
  WHERE zvc.zone_id = p_zone_id AND zvc.vehicle_type = p_vehicle_type
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Vehicle capacity record not found for zone % and type %', p_zone_id, p_vehicle_type;
  END IF;

  v_new_occupied := v_cap.occupied_spaces + p_delta;

  IF v_new_occupied < 0 THEN
    RAISE EXCEPTION 'Occupancy cannot be negative';
  END IF;

  IF v_new_occupied > v_cap.total_spaces THEN
    RAISE EXCEPTION 'Occupancy (%) cannot exceed total capacity (%)', v_new_occupied, v_cap.total_spaces;
  END IF;

  UPDATE public.zone_vehicle_capacity
  SET occupied_spaces = v_new_occupied,
      updated_at = NOW()
  WHERE id = v_cap.id;

  UPDATE public.parking_zones
  SET last_verified_at = NOW(),
      last_verified_by = auth.uid(),
      last_verification_source = p_source,
      verification_status = 'verified',
      updated_at = NOW()
  WHERE id = p_zone_id;

  INSERT INTO public.occupancy_logs (
    zone_id, vehicle_type, delta, previous_occupied, new_occupied, updated_by, source, notes
  ) VALUES (
    p_zone_id, p_vehicle_type, p_delta, v_cap.occupied_spaces, v_new_occupied, auth.uid(), p_source, p_notes
  );

  RETURN QUERY
  SELECT v_cap.zone_id, v_cap.vehicle_type, v_cap.total_spaces, v_new_occupied;
END;
$$;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zone_vehicle_capacity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendant_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.occupancy_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.availability_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roadside_observations ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Profiles
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Users can update own non-role fields" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()));

CREATE POLICY "Admins can manage all profiles" ON public.profiles
  FOR ALL USING (public.is_admin());

-- Parking Zones
CREATE POLICY "Public can view approved active zones" ON public.parking_zones
  FOR SELECT USING ((is_approved = true AND is_active = true) OR public.is_admin() OR public.is_assigned_attendant(id));

CREATE POLICY "Admins can manage parking zones" ON public.parking_zones
  FOR ALL USING (public.is_admin());

CREATE POLICY "Assigned attendants can update verification status" ON public.parking_zones
  FOR UPDATE USING (public.is_assigned_attendant(id))
  WITH CHECK (public.is_assigned_attendant(id));

-- Zone Vehicle Capacity
CREATE POLICY "Public can view capacity of approved active zones" ON public.zone_vehicle_capacity
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.parking_zones pz
      WHERE pz.id = zone_id AND ((pz.is_approved = true AND pz.is_active = true) OR public.is_admin() OR public.is_assigned_attendant(pz.id))
    )
  );

CREATE POLICY "Admins can manage zone capacity" ON public.zone_vehicle_capacity
  FOR ALL USING (public.is_admin());

-- Attendant Assignments
CREATE POLICY "Admins manage assignments, attendants view own" ON public.attendant_assignments
  FOR SELECT USING (attendant_id = auth.uid() OR public.is_admin());

CREATE POLICY "Admins insert/update/delete assignments" ON public.attendant_assignments
  FOR ALL USING (public.is_admin());

-- Occupancy Logs
CREATE POLICY "Admins and assigned attendants view occupancy logs" ON public.occupancy_logs
  FOR SELECT USING (public.is_admin() OR public.is_assigned_attendant(zone_id));

-- Verification Logs
CREATE POLICY "Admins and assigned attendants view verification logs" ON public.verification_logs
  FOR SELECT USING (public.is_admin() OR public.is_assigned_attendant(zone_id));

CREATE POLICY "Admins and assigned attendants insert verification logs" ON public.verification_logs
  FOR INSERT WITH CHECK (public.is_admin() OR public.is_assigned_attendant(zone_id));

-- Parking Sessions
CREATE POLICY "Drivers manage own parking sessions" ON public.parking_sessions
  FOR ALL USING (driver_id = auth.uid() OR public.is_admin());

-- Availability Reports
CREATE POLICY "Authenticated users submit availability reports" ON public.availability_reports
  FOR INSERT WITH CHECK (auth.uid() = reported_by);

CREATE POLICY "Users view own reports, admins view all" ON public.availability_reports
  FOR SELECT USING (reported_by = auth.uid() OR public.is_admin());

-- Complaints
CREATE POLICY "Users submit and view own complaints" ON public.complaints
  FOR INSERT WITH CHECK (auth.uid() = submitted_by);

CREATE POLICY "Users view own complaints, admins view all" ON public.complaints
  FOR SELECT USING (submitted_by = auth.uid() OR public.is_admin());

CREATE POLICY "Admins update complaints" ON public.complaints
  FOR UPDATE USING (public.is_admin());

-- Saved Zones
CREATE POLICY "Drivers manage own saved zones" ON public.saved_zones
  FOR ALL USING (user_id = auth.uid());

-- Roadside Observations
CREATE POLICY "Public can view roadside observations" ON public.roadside_observations
  FOR SELECT USING (true);

CREATE POLICY "Admins manage roadside observations" ON public.roadside_observations
  FOR ALL USING (public.is_admin());
