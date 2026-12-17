import type {
  ParkingZone,
  RecommendationResult,
  VehicleType,
} from '@/types/parking';
import { estimateWalkingMinutes, haversineDistanceKm } from './geo';
import { computeTrustScore } from './trustScore';

/**
 * Deterministic Smart Recommendation Engine:
 * - Availability: 35%
 * - Destination proximity: 25%
 * - Availability confidence: 20%
 * - Driving convenience: 10%
 * - Affordability: 10%
 *
 * Excludes full, inactive, unapproved, and vehicle-incompatible zones.
 */
export function rankRecommendedZones(
  zones: ParkingZone[],
  destinationLat: number,
  destinationLng: number,
  vehicleType: VehicleType
): RecommendationResult[] {
  const results: RecommendationResult[] = [];

  for (const zone of zones) {
    if (!zone.is_approved || !zone.is_active || zone.verification_status === 'blocked') {
      continue;
    }

    const cap = zone.capacities.find((c) => c.vehicle_type === vehicleType);
    if (!cap || cap.total_spaces <= 0) continue;

    const availableSpaces = Math.max(0, cap.total_spaces - cap.occupied_spaces);
    if (availableSpaces === 0) continue;

    const availabilityRatio = availableSpaces / cap.total_spaces;
    const availabilityScore = Math.min(100, Math.round(availabilityRatio * 100));

    const distanceKm = haversineDistanceKm(
      destinationLat,
      destinationLng,
      zone.latitude,
      zone.longitude
    );
    const walkingMinutes = estimateWalkingMinutes(distanceKm);

    // Proximity: 0 km -> 100, >= 4 km -> 0
    const proximityScore = Math.max(0, Math.min(100, Math.round((1 - distanceKm / 4) * 100)));

    const trust = computeTrustScore(zone);
    const confidenceScore = trust.score;

    // Driving convenience: side-lane access with good remaining buffer
    const convenienceScore = availableSpaces >= 5 ? 90 : availableSpaces >= 2 ? 70 : 50;

    // Affordability: <= ₹10/hr -> 100, ₹50/hr -> 20
    const affordabilityScore = Math.max(
      20,
      Math.min(100, Math.round(100 - (cap.hourly_rate_inr - 10) * 2))
    );

    const totalScore = Math.round(
      availabilityScore * 0.35 +
        proximityScore * 0.25 +
        confidenceScore * 0.2 +
        convenienceScore * 0.1 +
        affordabilityScore * 0.1
    );

    const reasons: string[] = [];
    if (availableSpaces >= 5) reasons.push(`${availableSpaces} ${vehicleType === 'car' ? 'car' : 'two-wheeler'} spaces open`);
    if (distanceKm <= 1.0) reasons.push(`${walkingMinutes} min walk to destination`);
    if (!trust.isStale) reasons.push(`Verified ${trust.minutesSinceUpdate ?? 0}m ago (${trust.score}% confidence)`);
    else reasons.push('Unverified / stale update — check on arrival');
    if (cap.hourly_rate_inr <= 20) reasons.push(`Affordable ₹${cap.hourly_rate_inr}/hr`);

    results.push({
      zone,
      totalScore,
      distanceKm,
      walkingMinutes,
      availableSpaces,
      totalSpaces: cap.total_spaces,
      hourlyRateInr: cap.hourly_rate_inr,
      trust,
      reasons,
    });
  }

  return results.sort((a, b) => b.totalScore - a.totalScore);
}
