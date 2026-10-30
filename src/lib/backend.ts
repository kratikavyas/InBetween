/**
 * Unified Backend Bridge for INBETWEEN
 *
 * Bridges Supabase cloud persistence and local storage fallback.
 * Checks `isSupabaseConfigured()`. When Supabase credentials are present,
 * queries and persists data via PostgREST endpoints under Row Level Security.
 * When not configured, safely defaults to local browser storage with clear
 * diagnostic logs so developers and reviewers know exactly what is configured.
 */

import { isSupabaseConfigured, supabaseRestQuery } from './supabase/client';
import {
  UserProfile,
  AvailabilitySession,
  MeetupRequest,
  InAppNotification,
  VerificationStatus,
} from './types';
import {
  getSavedProfile,
  saveProfile,
  getSavedSession,
  saveSession,
  getSavedRequests,
  saveRequests,
  getSavedNotifications,
  saveNotifications,
} from './storage';

export interface BackendStatus {
  isConfigured: boolean;
  provider: 'supabase' | 'local_demo';
  message: string;
}

export function getBackendStatus(): BackendStatus {
  if (isSupabaseConfigured()) {
    return {
      isConfigured: true,
      provider: 'supabase',
      message: 'Connected to Supabase PostgreSQL database under Row Level Security.',
    };
  }
  return {
    isConfigured: false,
    provider: 'local_demo',
    message: 'Operating in local demo mode. To enable multi-user cloud sync, configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.',
  };
}

// ---------------------------------------------------------------------------
// Profiles
// ---------------------------------------------------------------------------

export async function getProfile(userId?: string): Promise<UserProfile | null> {
  if (isSupabaseConfigured() && userId) {
    const { data, error } = await supabaseRestQuery<any[]>(`profiles?id=eq.${userId}&select=*`);
    if (!error && data && data.length > 0) {
      const p = data[0];
      return {
        id: p.id,
        name: p.name,
        headline: p.headline,
        bio: p.bio,
        interests: p.interests || [],
        photos: p.photos || [],
        preferredActivities: p.preferred_activities || [],
        preferredFormat: p.preferred_format || 'either',
        verificationStatus: p.verification_status || 'not_verified',
        travelingFrom: p.traveling_from,
        flyingTo: p.flying_to,
        joinedAt: p.created_at,
      };
    }
  }
  return getSavedProfile();
}

export async function persistProfile(profile: UserProfile): Promise<boolean> {
  // Always update local cache
  saveProfile(profile);

  if (isSupabaseConfigured()) {
    const payload = {
      id: profile.id,
      name: profile.name,
      headline: profile.headline,
      bio: profile.bio,
      interests: profile.interests,
      photos: profile.photos,
      preferred_activities: profile.preferredActivities,
      preferred_format: profile.preferredFormat,
      verification_status: profile.verificationStatus,
      traveling_from: profile.travelingFrom,
      flying_to: profile.flyingTo,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabaseRestQuery('profiles', {
      method: 'POST',
      body: payload,
      headers: { Prefer: 'resolution=merge-duplicates' },
    });

    if (error) {
      console.warn('[Backend] Failed to upsert profile to Supabase:', error);
      return false;
    }
    return true;
  }

  return true;
}

// ---------------------------------------------------------------------------
// Availability Sessions
// ---------------------------------------------------------------------------

export async function getActiveSession(): Promise<AvailabilitySession | null> {
  if (isSupabaseConfigured()) {
    const profile = getSavedProfile();
    if (profile) {
      const { data, error } = await supabaseRestQuery<any[]>(
        `availability_sessions?user_id=eq.${profile.id}&status=in.(active,scheduled)&order=created_at.desc&limit=1`
      );
      if (!error && data && data.length > 0) {
        const s = data[0];
        return {
          id: s.id,
          userId: s.user_id,
          airportCode: s.airport_code,
          terminalArea: s.terminal_area,
          startTime: s.start_time,
          flightDepartureTime: s.flight_departure_time,
          leaveByTime: s.leave_by_time,
          desiredDuration: s.desired_duration,
          activities: s.activities || [],
          format: s.format,
          status: s.status,
          createdAt: s.created_at,
          expiresAt: s.expires_at,
        };
      }
    }
  }
  return getSavedSession();
}

export async function persistSession(session: AvailabilitySession): Promise<boolean> {
  saveSession(session);

  if (isSupabaseConfigured()) {
    const payload = {
      id: session.id.startsWith('session-') ? undefined : session.id,
      user_id: session.userId,
      airport_code: session.airportCode,
      terminal_area: session.terminalArea,
      start_time: session.startTime,
      flight_departure_time: session.flightDepartureTime,
      leave_by_time: session.leaveByTime,
      desired_duration: session.desiredDuration,
      activities: session.activities,
      format: session.format,
      status: session.status,
      expires_at: session.expiresAt,
    };

    const { error } = await supabaseRestQuery('availability_sessions', {
      method: 'POST',
      body: payload,
    });

    if (error) {
      console.warn('[Backend] Failed to save session to Supabase:', error);
      return false;
    }
    return true;
  }

  return true;
}

// ---------------------------------------------------------------------------
// Meetup Requests
// ---------------------------------------------------------------------------

export async function getRequests(): Promise<MeetupRequest[]> {
  if (isSupabaseConfigured()) {
    const profile = getSavedProfile();
    if (profile) {
      const { data, error } = await supabaseRestQuery<any[]>(
        `meetup_requests?or=(from_user_id.eq.${profile.id},to_user_id.eq.${profile.id})&order=created_at.desc`
      );
      if (!error && data) {
        return data.map((r) => ({
          id: r.id,
          fromUserId: r.from_user_id,
          fromUserName: r.from_user_name || 'Traveler',
          fromUserPhoto: r.from_user_photo,
          toUserId: r.to_user_id,
          toUserName: r.to_user_name || 'Traveler',
          toUserPhoto: r.to_user_photo,
          airportCode: r.airport_code,
          format: r.format,
          activity: r.activity,
          activities: r.activities || [r.activity],
          durationMinutes: r.duration_minutes,
          suggestedLocation: r.suggested_location,
          status: r.status,
          notes: r.notes,
          createdAt: r.created_at,
          updatedAt: r.updated_at,
          acceptedAt: r.accepted_at,
        }));
      }
    }
  }
  return getSavedRequests();
}
