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
} from '@/lib/types';
import {
  getSavedProfile,
  getSavedSession,
  getBlockedUserIds,
  getPassedTravelerIds,
  passTravelerId,
  resetPassedTravelers,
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

    // Filter out blocked, passed, future scheduled, and expired travelers
    const candidateTravelers = mockTravelers.filter((t) => {
      if (blockedIds.includes(t.profile.id) || passedIds.includes(t.profile.id)) {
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
  }, [profile, session, airportCode, mockTravelers, blockedIds, passedIds, now]);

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
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-16 space-y-6">
      {/* Airport & Layover Banner */}
      <div className="bg-sand-100/80 border border-sand-200/90 rounded-3xl p-5 sm:p-6 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs uppercase tracking-widest text-accent font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
              Live Airport Radar
            </span>
            <span className="text-sand-300">•</span>
            <span className="text-xs text-ink-500">
              {formatAirportTimeWithZone(now, airportCode)}
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950">
              {airportCode} Terminal Discovery
            </h1>
          </div>

          {session ? (
            session.status === 'scheduled' ? (
              <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-ink-600">
                <span className="px-2 py-0.5 rounded-full bg-sand-200 text-ink-800 font-mono font-medium">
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
              <div className="flex items-center gap-2 mt-1.5 text-xs text-ink-600">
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
                  Change
                </Link>
              </div>
            )
          ) : (
            <p className="text-xs text-ink-600 mt-1">
              Browsing demo feed. Set your flight departure to unlock personalized overlapping matches.
            </p>
          )}
        </div>

        {!session && (
          <Link
            href="/availability"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-ink-950 text-sand-50 text-xs sm:text-sm font-medium hover:bg-ink-800 transition-colors shadow-subtle shrink-0"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Set My Layover Time</span>
          </Link>
        )}
      </div>

      {/* Filter Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono uppercase tracking-wider text-ink-500 font-medium flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-accent" />
            Filter by Mood
          </span>

          {passedIds.length > 0 && (
            <button
              type="button"
              onClick={handleResetPassed}
              className="text-xs text-ink-500 hover:text-ink-950 underline font-medium"
            >
              Reset {passedIds.length} passed
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-none">
          <button
            type="button"
            onClick={() => setActivityFilter('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors shrink-0 ${
              activityFilter === 'all'
                ? 'bg-ink-900 text-sand-50 border-ink-900'
                : 'bg-sand-100 text-ink-700 border-sand-200 hover:bg-sand-200'
            }`}
          >
            All Activities ({allAvailable.length})
          </button>

          {(Object.keys(ACTIVITY_META) as MeetupActivity[]).map((act) => {
            const meta = ACTIVITY_META[act];
            const isSelected = activityFilter === act;
            return (
              <button
                key={act}
                type="button"
                onClick={() => setActivityFilter(isSelected ? 'all' : act)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors shrink-0 flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-ink-900 text-sand-50 border-ink-900'
                    : 'bg-sand-100 text-ink-700 border-sand-200 hover:bg-sand-200'
                }`}
              >
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Top Matches Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent" />
            <h2 className="font-serif text-lg font-bold text-ink-900">
              Best Overlapping Matches
            </h2>
          </div>
          <span className="text-xs text-ink-400">
            {filteredTopMatches.length} suggested
          </span>
        </div>

        {filteredTopMatches.length === 0 ? (
          <div className="bg-sand-100/60 rounded-3xl border border-sand-200 p-8 text-center space-y-3">
            <Clock className="w-8 h-8 text-ink-400 mx-auto" />
            <h3 className="font-serif text-base font-semibold text-ink-900">
              No Overlapping Matches Found
            </h3>
            <p className="text-xs sm:text-sm text-ink-600 max-w-sm mx-auto leading-relaxed">
              Either all travelers at this terminal have departure times that don&apos;t leave enough
              mutual meetup buffer, or you have passed them.
            </p>
            {passedIds.length > 0 && (
              <button
                type="button"
                onClick={handleResetPassed}
                className="px-4 py-2 bg-sand-200 text-ink-900 text-xs font-medium rounded-xl hover:bg-sand-300"
              >
                Restore {passedIds.length} passed profiles
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5">
            {filteredTopMatches.map((traveler) => (
              <TravelerCard
                key={traveler.profile.id}
                traveler={traveler}
                currentUserId={profile?.id || 'guest'}
                highlighted={true}
                onInvite={(t) => setInviteTraveler(t)}
                onPass={handlePass}
                onReportOrBlock={(id, name) => handleOpenSafety(id, name)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Secondary "Browse Everyone" Section */}
      {filteredOtherMatches.length > 0 && (
        <section className="pt-4 space-y-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowAllMatches(!showAllMatches)}
              className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-ink-700 hover:text-ink-950 font-semibold py-2 px-3 rounded-xl bg-sand-200/70 hover:bg-sand-200 transition-colors"
            >
              <span>{showAllMatches ? 'Hide Extended Matches' : `Browse Everyone (${filteredOtherMatches.length} more)`}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showAllMatches ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {showAllMatches && (
            <div className="grid grid-cols-1 gap-5 animate-in fade-in duration-200">
              {filteredOtherMatches.map((traveler) => (
                <TravelerCard
                  key={traveler.profile.id}
                  traveler={traveler}
                  currentUserId={profile?.id || 'guest'}
                  highlighted={false}
                  onInvite={(t) => setInviteTraveler(t)}
                  onPass={handlePass}
                  onReportOrBlock={(id, name) => handleOpenSafety(id, name)}
                />
              ))}
            </div>
          )}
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
