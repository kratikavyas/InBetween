import { ActiveTraveler, AvailabilitySession, UserProfile } from './types';
import { getOverlappingUsableMinutes } from './timeUtils';

export interface ScoredMatch extends ActiveTraveler {
  compatibilityScore: number;
  overlappingMinutes: number;
  matchReasons: string[];
  isSufficientTime: boolean;
}

export function computeMatchScore(
  userProfile: UserProfile,
  userSession: AvailabilitySession,
  traveler: ActiveTraveler,
  referenceTime: Date = new Date()
): ScoredMatch {
  const overlap = getOverlappingUsableMinutes(
    userSession.leaveByTime,
    traveler.session.leaveByTime,
    referenceTime
  );

  // Minimum required duration is the larger of both travelers' minimum meetup desires
  // or at least 10 minutes
  const minRequiredDuration = Math.min(
    userSession.desiredDuration,
    traveler.session.desiredDuration
  );

  const isSufficientTime = overlap >= minRequiredDuration;

  let score = 0;
  const matchReasons: string[] = [];

  if (isSufficientTime) {
    // 1. Time overlap bonus (up to 40 pts)
    const timePoints = Math.min(40, Math.floor(overlap * 0.8));
    score += timePoints;
    matchReasons.push(`${overlap} min overlapping time`);

    // 2. Activity compatibility (up to 30 pts)
    const sharedActivities = userSession.activities.filter((act) =>
      traveler.session.activities.includes(act)
    );
    if (sharedActivities.length > 0) {
      score += Math.min(30, sharedActivities.length * 15);
      const activityLabels: Record<string, string> = {
        coffee: 'Coffee & conversation',
        stories: 'Travel stories',
        cowork: 'Coworking',
        startup: 'Startup talk',
        food_games: 'Food & games',
        surprise: 'Open to anything',
      };
      const actName = activityLabels[sharedActivities[0]] || 'Activities';
      matchReasons.push(`Both up for ${actName}`);
    }

    // 3. Shared interests (up to 20 pts)
    const userInterestsLower = userProfile.interests.map((i) => i.toLowerCase());
    const sharedInterests = traveler.profile.interests.filter((i) =>
      userInterestsLower.includes(i.toLowerCase())
    );
    if (sharedInterests.length > 0) {
      score += Math.min(20, sharedInterests.length * 10);
      matchReasons.push(`Shared: ${sharedInterests.slice(0, 2).join(', ')}`);
    }

    // 4. Meetup format compatibility (up to 10 pts)
    const formatA = userSession.format;
    const formatB = traveler.session.format;
    if (
      formatA === formatB ||
      formatA === 'either' ||
      formatB === 'either'
    ) {
      score += 10;
    }
  }

  return {
    ...traveler,
    compatibilityScore: score,
    overlappingMinutes: overlap,
    matchReasons,
    isSufficientTime,
  };
}

export function rankTravelers(
  userProfile: UserProfile,
  userSession: AvailabilitySession,
  allTravelers: ActiveTraveler[],
  referenceTime: Date = new Date()
): { topMatches: ScoredMatch[]; otherMatches: ScoredMatch[]; allAvailable: ScoredMatch[] } {
  const scored = allTravelers
    .map((traveler) => computeMatchScore(userProfile, userSession, traveler, referenceTime))
    .filter((traveler) => traveler.profile.id !== userProfile.id);

  // Only consider those with sufficient time
  const timeCompatible = scored.filter((t) => t.isSufficientTime);

  // Sort descending by compatibility score, then by overlap minutes
  timeCompatible.sort((a, b) => {
    if (b.compatibilityScore !== a.compatibilityScore) {
      return b.compatibilityScore - a.compatibilityScore;
    }
    return b.overlappingMinutes - a.overlappingMinutes;
  });

  const topMatches = timeCompatible.slice(0, 4);
  const otherMatches = timeCompatible.slice(4);

  return {
    topMatches,
    otherMatches,
    allAvailable: timeCompatible,
  };
}
