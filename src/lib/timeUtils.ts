import { getAirportByCode } from './airports';

/**
 * Returns formatted time string in the airport's local timezone.
 * e.g., "3:15 PM"
 */
export function formatAirportTime(isoString: string | Date, airportCode: string): string {
  const date = typeof isoString === 'string' ? new Date(isoString) : isoString;
  const airport = getAirportByCode(airportCode);

  try {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: airport.timezone,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  }
}

/**
 * Returns airport local time label with timezone abbreviation, e.g., "3:15 PM PDT"
 */
export function formatAirportTimeWithZone(isoString: string | Date, airportCode: string): string {
  const date = typeof isoString === 'string' ? new Date(isoString) : isoString;
  const airport = getAirportByCode(airportCode);

  try {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
      timeZone: airport.timezone,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  }
}

/**
 * Calculate usable remaining minutes until leave-by time from a reference time.
 */
export function getRemainingMinutes(leaveByIso: string, referenceTime: Date = new Date()): number {
  const leaveBy = new Date(leaveByIso).getTime();
  const current = referenceTime.getTime();
  const diffMs = leaveBy - current;
  return Math.floor(diffMs / 60000);
}

/**
 * Calculate overlapping usable minutes between two travelers right now.
 * Both users must be able to complete their meetup before either person's leave-by time.
 */
export function getOverlappingUsableMinutes(
  userLeaveByIso: string,
  travelerLeaveByIso: string,
  referenceTime: Date = new Date()
): number {
  const userLeave = new Date(userLeaveByIso).getTime();
  const travelerLeave = new Date(travelerLeaveByIso).getTime();
  const earliestLeave = Math.min(userLeave, travelerLeave);
  const current = referenceTime.getTime();

  const diffMs = earliestLeave - current;
  return Math.max(0, Math.floor(diffMs / 60000));
}

/**
 * Human friendly countdown: "42 min left", "1h 10m left", "Expired"
 */
export function formatRemainingTime(minutes: number): string {
  if (minutes <= 0) return 'Expired';
  if (minutes < 60) return `${minutes} min left`;
  const hours = Math.floor(minutes / 60);
  const remainingMins = minutes % 60;
  if (remainingMins === 0) return `${hours}h left`;
  return `${hours}h ${remainingMins}m left`;
}

/**
 * Precise countdown string with mm:ss for urgency under 10 minutes
 */
export function formatPreciseRemaining(leaveByIso: string, referenceTime: Date = new Date()): {
  minutes: number;
  seconds: number;
  isUrgent: boolean;
  isExpired: boolean;
  display: string;
} {
  const leaveBy = new Date(leaveByIso).getTime();
  const current = referenceTime.getTime();
  const totalSeconds = Math.floor((leaveBy - current) / 1000);

  if (totalSeconds <= 0) {
    return { minutes: 0, seconds: 0, isUrgent: true, isExpired: true, display: 'Expired' };
  }

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const isUrgent = minutes < 15;

  let display: string;
  if (minutes < 10) {
    display = `${minutes}m ${seconds.toString().padStart(2, '0')}s`;
  } else if (minutes < 60) {
    display = `${minutes} min left`;
  } else {
    const hours = Math.floor(minutes / 60);
    const remMins = minutes % 60;
    display = `${hours}h ${remMins}m left`;
  }

  return { minutes, seconds, isUrgent, isExpired: false, display };
}

/**
 * Displays posted / created relative or absolute label.
 * e.g., "Available for 25 min" or "Posted at 3:12 PM"
 */
export function formatCreationLabel(
  createdAtIso: string,
  leaveByIso: string,
  airportCode: string
): string {
  const totalWindowMinutes = Math.round(
    (new Date(leaveByIso).getTime() - new Date(createdAtIso).getTime()) / 60000
  );

  const postedTime = formatAirportTime(createdAtIso, airportCode);

  if (totalWindowMinutes > 0 && totalWindowMinutes <= 120) {
    return `Available for ~${totalWindowMinutes}m • Posted ${postedTime}`;
  }
  return `Posted ${postedTime}`;
}

/**
 * Helper to generate future ISO date strings relative to now (for mock data and quick tests)
 */
export function addMinutesToNow(minutes: number): string {
  return new Date(Date.now() + minutes * 60000).toISOString();
}
