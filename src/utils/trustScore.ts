import type { ParkingZone, TrustScoreResult } from '@/types/parking';

/**
 * Computes a deterministic 0-100 availability confidence score:
 * - Update recency: 40%
 * - Verification quality: 35%
 * - Historical consistency: 25%
 *
 * Stale information (> 120 minutes or no timestamp) is marked unverified.
 */
export function computeTrustScore(zone: ParkingZone, nowMs: number = Date.now()): TrustScoreResult {
  if (zone.verification_status === 'blocked') {
    return {
      score: 0,
      isStale: true,
      label: 'Blocked',
      recencyScore: 0,
      verificationQualityScore: 0,
      consistencyScore: 0,
      minutesSinceUpdate: null,
    };
  }

  const lastVerifiedMs = zone.last_verified_at ? new Date(zone.last_verified_at).getTime() : null;
  const minutesSinceUpdate =
    lastVerifiedMs !== null ? Math.max(0, Math.round((nowMs - lastVerifiedMs) / 60000)) : null;

  // 1. Update recency (40%)
  let recencyRaw = 0;
  if (minutesSinceUpdate !== null) {
    if (minutesSinceUpdate <= 15) recencyRaw = 100;
    else if (minutesSinceUpdate <= 45) recencyRaw = 80;
    else if (minutesSinceUpdate <= 90) recencyRaw = 55;
    else if (minutesSinceUpdate <= 120) recencyRaw = 30;
    else recencyRaw = 10;
  }

  // 2. Verification quality (35%)
  let qualityRaw = 25;
  if (zone.verification_status === 'verified') {
    if (zone.last_verification_source === 'attendant') qualityRaw = 100;
    else if (zone.last_verification_source === 'admin') qualityRaw = 95;
    else qualityRaw = 70;
  }

  // 3. Historical consistency (25%)
  // Deterministic baseline based on approved status & active occupancy tracking
  const consistencyRaw = zone.is_approved && zone.capacities.length > 0 ? 85 : 40;

  const score = Math.round(recencyRaw * 0.4 + qualityRaw * 0.35 + consistencyRaw * 0.25);
  const isStale =
    minutesSinceUpdate === null ||
    minutesSinceUpdate > 120 ||
    zone.verification_status === 'unverified';

  let label: TrustScoreResult['label'] = 'Stale / Unverified';
  if (!isStale && score >= 80) label = 'Verified Live';
  else if (!isStale && score >= 55) label = 'Recently Verified';

  return {
    score,
    isStale,
    label,
    recencyScore: recencyRaw,
    verificationQualityScore: qualityRaw,
    consistencyScore: consistencyRaw,
    minutesSinceUpdate,
  };
}
