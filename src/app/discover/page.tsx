'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  Users,
  Clock,
  Sparkles,
  Filter,
  PlusCircle,
  AlertCircle,
  RefreshCw,
  Compass,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';
import {
  UserProfile,
  AvailabilitySession,
  ActiveTraveler,
  MeetupActivity,
  MeetupFormat,
  MeetupRequest,
} from '@/lib/types';
import {
  getSavedProfile,
  getSavedSession,
  getBlockedUserIds,
  getPassedTravelerIds,
  passTravelerId,
  resetPassedTravelers,
  getSavedRequests,
} from '@/lib/storage';
import { getMockTravelersForAirport } from '@/lib/mockData';
import { rankTravelers, ScoredMatch } from '@/lib/matching';
import TravelerCard from '@/components/TravelerCard';
import InviteModal from '@/components/InviteModal';
import TrustSafetyModal from '@/components/TrustSafetyModal';
import TimeRemainingBadge from '@/components/TimeRemainingBadge';
import { ACTIVITY_META } from '@/components/ActivityPill';
import { formatAirportTimeWithZone, formatAirportTime } from '@/lib/timeUtils';

export default function DiscoverPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<AvailabilitySession | null>(null);
  const [requests, setRequests] = useState<MeetupRequest[]>([]);
  const [now, setNow] = useState<Date>(new Date());
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const [passedIds, setPassedIds] = useState<string[]>([]);
  const [activityFilter, setActivityFilter] = useState<MeetupActivity | 'all'>('all');
  const [formatFilter, setFormatFilter] = useState<MeetupFormat | 'all'>('all');
  const [showAllMatches, setShowAllMatches] = useState(false);

  // Modals state
  const [inviteTraveler, setInviteTraveler] = useState<ActiveTraveler | null>(null);
  const [safetyModalOpen, setSafetyModalOpen] = useState(false);
  const [safetyTarget, setSafetyTarget] = useState<{ id: string; name: string } | null>(null);

  // Live timer & focus listener to recalculate overlaps in real time
  const syncTimeAndStorage = useCallback(() => {
    setNow(new Date());
    setProfile(getSavedProfile());
    setSession(getSavedSession());
    setRequests(getSavedRequests());
    setBlockedIds(getBlockedUserIds());
    setPassedIds(getPassedTravelerIds());
  }, []);

  useEffect(() => {
    syncTimeAndStorage();

    const handleFocus = () => syncTimeAndStorage();
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);

    // Refresh match calculations every 5 seconds
    const interval = setInterval(() => {
      setNow(new Date());
      setRequests(getSavedRequests());
    }, 5000);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
    };
  }, [syncTimeAndStorage]);

  // Determine current active airport code (or default to SFO if guest exploring demo feed)
  const airportCode = session?.airportCode || 'SFO';

  // Seeded travelers dynamically adjusted for the current airport
  const mockTravelers = useMemo(() => {
    return getMockTravelersForAirport(airportCode);
  }, [airportCode]);

  // Set of user IDs with active pending or accepted requests (must NOT show in discover feed)
  const pendingOrAcceptedUserIds = useMemo(() => {
    const ids = new Set<string>();
    const currentUserId = profile?.id || 'guest';
    requests.forEach((req) => {
      if (req.status === 'pending' || req.status === 'accepted') {
        if (req.fromUserId === currentUserId) ids.add(req.toUserId);
        if (req.toUserId === currentUserId) ids.add(req.fromUserId);
      }
    });
    return ids;
  }, [requests, profile]);

  // Compute matches and ranking
  const { topMatches, otherMatches, allAvailable } = useMemo(() => {
    // If user has not set a profile yet, create a simulated demo profile for scoring
    const effectiveProfile: UserProfile = profile || {
      id: 'guest-profile',
      name: 'Traveler',
      bio: 'Exploring terminal layover opportunities.',
      interests: ['Architecture', 'Startups', 'Coffee Roasting'],
      photos: [
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      ],
      preferredActivities: ['coffee', 'stories'],
      preferredFormat: 'either',
      verificationStatus: 'not_verified',
      joinedAt: new Date().toISOString(),
    };

    // If user has no active session, create a default 60-minute window from now
    const effectiveSession: AvailabilitySession = session || {
      id: 'guest-session',
      userId: effectiveProfile.id,
      airportCode,
      flightDepartureTime: new Date(now.getTime() + 90 * 60000).toISOString(),
      leaveByTime: new Date(now.getTime() + 50 * 60000).toISOString(),
      desiredDuration: 20,
      activities: ['coffee', 'stories', 'startup'],
      format: 'either',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(now.getTime() + 50 * 60000).toISOString(),
      status: 'active',
    };

    // Filter out:
    // 1. Blocked travelers
    // 2. Passed travelers
    // 3. Travelers with active pending or accepted invitations (requirement 3)
    // 4. Future scheduled travelers whose layover has not begun
    // 5. Expired travelers
    const candidateTravelers = mockTravelers.filter((t) => {
      if (blockedIds.includes(t.profile.id) || passedIds.includes(t.profile.id)) {
        return false;
      }
      if (pendingOrAcceptedUserIds.has(t.profile.id)) {
        return false;
      }
      if (t.session.startTime && new Date(t.session.startTime).getTime() > now.getTime()) {
        return false;
      }
      if (new Date(t.session.leaveByTime).getTime() <= now.getTime()) {
        return false;
      }
      return true;
    });

    return rankTravelers(effectiveProfile, effectiveSession, candidateTravelers, now);
  }, [profile, session, airportCode, mockTravelers, blockedIds, passedIds, pendingOrAcceptedUserIds, now]);

  // Apply filters
  const applyFilters = (travelers: ScoredMatch[]) => {
    return travelers.filter((t) => {
      if (activityFilter !== 'all' && !t.session.activities.includes(activityFilter)) {
        return false;
      }
      if (formatFilter !== 'all' && t.session.format !== formatFilter && t.session.format !== 'either') {
        return false;
      }
      return true;
    });
  };

  const filteredTopMatches = applyFilters(topMatches);
  const filteredOtherMatches = applyFilters(otherMatches);

  // Actions
  const handlePass = (travelerId: string) => {
    passTravelerId(travelerId);
    setPassedIds((prev) => [...prev, travelerId]);
  };

  const handleResetPassed = () => {
    resetPassedTravelers();
    setPassedIds([]);
  };

  const handleOpenSafety = (id: string, name: string) => {
    setSafetyTarget({ id, name });
    setSafetyModalOpen(true);
  };

  const handleUserBlocked = (userId: string) => {
    setBlockedIds((prev) => [...prev, userId]);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-20 space-y-7">
      {/* Airport & Layover Banner */}
      <div className="bg-white border border-sand-200 rounded-3xl p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs uppercase tracking-widest text-accent font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
              Live Terminal Radar
            </span>
            <span className="text-sand-300">•</span>
            <span className="text-xs text-ink-500 font-mono">
              {formatAirportTimeWithZone(now, airportCode)}
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950">
              {session ? `${session.airportCode} Layover Connections` : 'Global Layover Connections'}
            </h1>
          </div>

          {session ? (
            session.status === 'scheduled' ? (
              <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-ink-600">
                <span className="px-2 py-0.5 rounded-full bg-sand-100 text-ink-800 font-mono font-medium border border-sand-200">
                  Scheduled Layover
                </span>
                <span>
                  Starts {session.startTime ? formatAirportTimeWithZone(session.startTime, airportCode) : 'in advance'} • Leave by {formatAirportTime(session.leaveByTime, airportCode)}
                </span>
                <Link
                  href="/availability"
                  className="text-accent underline font-medium ml-1 hover:text-accent-dark"
                >
                  Edit
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-2 mt-2 text-xs text-ink-600">
                <span>Your window:</span>
                <TimeRemainingBadge
                  leaveByIso={session.leaveByTime}
                  airportCode={airportCode}
                  size="sm"
                />
                <Link
                  href="/availability"
                  className="text-accent underline font-medium ml-1 hover:text-accent-dark"
                >
                  Adjust time
                </Link>
              </div>
            )
          ) : (
            <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-ink-600">
              <span className="text-amber-800 bg-amberstatus-subtle px-2 py-0.5 rounded-md font-medium border border-amber-200">
                Demo Window (60m)
              </span>
              <span>Set your real flight times for precise mutual overlap matching.</span>
              <Link
                href="/availability"
                className="text-ink-900 font-semibold underline underline-offset-2 ml-1"
              >
                Set Availability →
              </Link>
            </div>
          )}
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 border-t sm:border-t-0 pt-3 sm:pt-0 border-sand-200">
          <Link
            href="/availability"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ink-950 hover:bg-ink-900 text-sand-50 text-xs font-medium transition-colors shadow-subtle shrink-0"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Update Availability</span>
          </Link>
          <span className="text-[11px] font-mono text-ink-400">
            {allAvailable.length} nearby in terminal
          </span>
        </div>
      </div>

      {/* Filter Controls Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-sand-100/70 rounded-2xl border border-sand-200 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-ink-400 uppercase tracking-wider text-[11px] font-semibold flex items-center gap-1 mr-1">
            <Filter className="w-3 h-3 text-ink-500" />
            Filter:
          </span>

          {/* Activity dropdown */}
          <select
            value={activityFilter}
            onChange={(e) => setActivityFilter(e.target.value as MeetupActivity | 'all')}
            className="py-1 px-2.5 bg-white border border-sand-300 rounded-lg text-xs font-medium text-ink-800 focus:outline-none focus:ring-1 focus:ring-ink-900"
          >
            <option value="all">All Activities</option>
            {Object.keys(ACTIVITY_META).map((k) => (
              <option key={k} value={k}>
                {ACTIVITY_META[k as MeetupActivity].label}
              </option>
            ))}
          </select>

          {/* Format filter */}
          <select
            value={formatFilter}
            onChange={(e) => setFormatFilter(e.target.value as MeetupFormat | 'all')}
            className="py-1 px-2.5 bg-white border border-sand-300 rounded-lg text-xs font-medium text-ink-800 focus:outline-none focus:ring-1 focus:ring-ink-900"
          >
            <option value="all">Any Format</option>
            <option value="one_to_one">One-to-One Only</option>
            <option value="small_group">Small Group</option>
          </select>
        </div>

        {passedIds.length > 0 && (
          <button
            type="button"
            onClick={handleResetPassed}
            className="text-[11px] text-ink-600 hover:text-ink-950 font-medium underline flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Restore {passedIds.length} passed profiles</span>
          </button>
        )}
      </div>

      {/* Top Scored Matches Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent" />
            <h2 className="font-serif text-lg sm:text-xl font-bold text-ink-950">
              Highest Compatibility
            </h2>
          </div>
          <span className="text-xs text-ink-500">
            {filteredTopMatches.length} recommended
          </span>
        </div>

        {filteredTopMatches.length === 0 ? (
          <div className="p-8 bg-white rounded-3xl border border-sand-200 text-center space-y-3">
            <Users className="w-8 h-8 text-ink-300 mx-auto" />
            <p className="text-sm text-ink-600 font-medium">
              No top matches match your current filters.
            </p>
            <p className="text-xs text-ink-400 max-w-sm mx-auto">
              Try switching your activity filter or expanding your layover time window in availability settings.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5">
            {filteredTopMatches.map((traveler) => (
              <TravelerCard
                key={traveler.profile.id}
                traveler={traveler}
                currentUserId={profile?.id || 'guest'}
                highlighted={true}
                isPending={pendingOrAcceptedUserIds.has(traveler.profile.id)}
                onInvite={(t) => setInviteTraveler(t)}
                onPass={handlePass}
                onReportOrBlock={(id, name) => handleOpenSafety(id, name)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Other Travelers in Terminal */}
      {filteredOtherMatches.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-sand-200">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg sm:text-xl font-bold text-ink-950">
              {session ? `Also Around ${session.airportCode}` : 'More Global Connections'}
            </h2>
            <button
              type="button"
              onClick={() => setShowAllMatches(!showAllMatches)}
              className="text-xs text-ink-600 hover:text-ink-950 font-medium flex items-center gap-1"
            >
              <span>{showAllMatches ? 'Collapse list' : `Show all (${filteredOtherMatches.length})`}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showAllMatches ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {(showAllMatches ? filteredOtherMatches : filteredOtherMatches.slice(0, 2)).map((traveler) => (
            <TravelerCard
              key={traveler.profile.id}
              traveler={traveler}
              currentUserId={profile?.id || 'guest'}
              highlighted={false}
              isPending={pendingOrAcceptedUserIds.has(traveler.profile.id)}
              onInvite={(t) => setInviteTraveler(t)}
              onPass={handlePass}
              onReportOrBlock={(id, name) => handleOpenSafety(id, name)}
            />
          ))}
        </section>
      )}

      {/* Invite Modal */}
      {inviteTraveler && (
        <InviteModal
          isOpen={!!inviteTraveler}
          onClose={() => setInviteTraveler(null)}
          traveler={inviteTraveler}
          currentUserId={profile?.id || 'guest'}
          currentUserName={profile?.name || 'Traveler'}
          currentUserPhoto={profile?.photos[0]}
          maxDurationAvailable={inviteTraveler.overlappingMinutes || 20}
          onInviteSent={() => {
            syncTimeAndStorage();
          }}
        />
      )}

      {/* Safety & Report Modal */}
      <TrustSafetyModal
        isOpen={safetyModalOpen}
        onClose={() => {
          setSafetyModalOpen(false);
          setSafetyTarget(null);
        }}
        targetUserId={safetyTarget?.id}
        targetUserName={safetyTarget?.name}
        onUserBlocked={handleUserBlocked}
      />
    </div>
  );
}
