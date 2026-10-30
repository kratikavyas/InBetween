'use client';

import React, { useState } from 'react';
import AvatarImage from './AvatarImage';
import {
  Clock,
  MoreVertical,
  ShieldAlert,
  Send,
  X,
  Plane,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  MapPin,
  Calendar,
} from 'lucide-react';
import { ActiveTraveler } from '@/lib/types';
import ActivityPill from './ActivityPill';
import TimeRemainingBadge from './TimeRemainingBadge';
import { formatCreationLabel } from '@/lib/timeUtils';

interface TravelerCardProps {
  traveler: ActiveTraveler;
  currentUserId: string;
  onInvite: (traveler: ActiveTraveler) => void;
  onPass: (travelerId: string) => void;
  onReportOrBlock: (travelerId: string, travelerName: string) => void;
  highlighted?: boolean;
  isPending?: boolean;
}

export default function TravelerCard({
  traveler,
  currentUserId,
  onInvite,
  onPass,
  onReportOrBlock,
  highlighted = false,
  isPending = false,
}: TravelerCardProps) {
  const { profile, session, matchReasons, overlappingMinutes, compatibilityScore } = traveler;
  const [photoIndex, setPhotoIndex] = useState(0);
  const [showMenu, setShowMenu] = useState(false);

  const nextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (profile.photos.length > 1) {
      setPhotoIndex((prev) => (prev + 1) % profile.photos.length);
    }
  };

  const prevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (profile.photos.length > 1) {
      setPhotoIndex((prev) => (prev - 1 + profile.photos.length) % profile.photos.length);
    }
  };

  const postedLabel = formatCreationLabel(
    session.createdAt,
    session.leaveByTime,
    session.airportCode
  );

  return (
    <article
      className={`group relative bg-white rounded-3xl border transition-all duration-200 overflow-hidden shadow-2xs hover:shadow-card ${
        highlighted
          ? 'border-sand-300 ring-1 ring-sand-200'
          : 'border-sand-200 hover:border-sand-300'
      }`}
    >
      {/* SECTION 1: Top Bar with Match Reason & Compatibility */}
      {matchReasons && matchReasons.length > 0 && (
        <div className="bg-sand-100/70 border-b border-sand-200/90 px-4 sm:px-5 py-2.5 flex items-center justify-between text-xs text-ink-700">
          <div className="flex items-center gap-1.5 font-medium truncate">
            <Sparkles className="w-3.5 h-3.5 text-accent shrink-0" />
            <span className="truncate">{matchReasons[0]}</span>
            {matchReasons[1] && (
              <span className="hidden sm:inline text-ink-400 shrink-0">• {matchReasons[1]}</span>
            )}
          </div>
          {compatibilityScore !== undefined && compatibilityScore > 0 && (
            <span className="text-[11px] font-mono text-ink-600 font-semibold uppercase tracking-wider shrink-0 ml-2 bg-sand-200 px-2 py-0.5 rounded-full">
              {compatibilityScore}% Match
            </span>
          )}
        </div>
      )}

      <div className="p-5 sm:p-6 space-y-4">
        {/* SECTION 2: Profile Header (Photo, Name, Verification, Menu) */}
        <div className="flex items-start gap-4">
          {/* Photo carousel */}
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 border border-sand-300 bg-sand-100 shadow-2xs">
            <AvatarImage
              src={profile.photos[photoIndex] || profile.photos[0]}
              alt={profile.name}
              name={profile.name}
              fill
              className="object-cover transition-opacity duration-200"
            />

            {profile.photos.length > 1 && (
              <div className="absolute inset-0 flex items-center justify-between px-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={prevPhoto}
                  className="p-1 rounded-full bg-ink-950/70 text-sand-50 hover:bg-ink-950"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={nextPhoto}
                  className="p-1 rounded-full bg-ink-950/70 text-sand-50 hover:bg-ink-950"
                  aria-label="Next photo"
                >
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            )}

            {profile.photos.length > 1 && (
              <div className="absolute bottom-1.5 inset-x-0 flex justify-center gap-1">
                {profile.photos.map((_, i) => (
                  <span
                    key={i}
                    className={`w-1.5 h-1.5 rounded-full ${
                      i === photoIndex ? 'bg-sand-50' : 'bg-sand-50/50'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 truncate">
                <h3 className="font-serif text-lg sm:text-xl font-bold text-ink-900 truncate">
                  {profile.name}
                </h3>

                {profile.verificationStatus === 'verified' ? (
                  <span
                    title="Identity verified via live selfie provider liveness check."
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-pine bg-pine/10 px-2 py-0.5 rounded-full border border-pine/30 shrink-0"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Verified</span>
                  </span>
                ) : profile.verificationStatus === 'pending' ? (
                  <span
                    title="Verification pending live selfie analysis."
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-600 bg-sand-200 px-2 py-0.5 rounded-full border border-sand-300 shrink-0"
                  >
                    <Clock className="w-3 h-3 text-accent" />
                    <span>Pending</span>
                  </span>
                ) : (
                  <span
                    title="Unverified profile. Live selfie check not yet performed."
                    className="inline-flex items-center gap-1 text-[11px] font-mono tracking-wider text-ink-400 bg-sand-100 px-2 py-0.5 rounded-full border border-sand-200 shrink-0"
                  >
                    <ShieldAlert className="w-3 h-3 text-ink-400" />
                    <span className="hidden xs:inline">Unverified</span>
                  </span>
                )}
              </div>

              {/* Three dots menu */}
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-1 text-ink-400 hover:text-ink-800 rounded-lg hover:bg-sand-100 transition-colors"
                  aria-label="More options"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>

                {showMenu && (
                  <div className="absolute right-0 top-full mt-1 w-36 bg-white border border-sand-300 rounded-xl shadow-modal py-1 z-30 text-xs text-ink-700">
                    <button
                      type="button"
                      onClick={() => {
                        setShowMenu(false);
                        onReportOrBlock(profile.id, profile.name);
                      }}
                      className="w-full text-left px-3 py-1.5 hover:bg-sand-100 text-accent font-medium"
                    >
                      Report / Block
                    </button>
                  </div>
                )}
              </div>
            </div>

            {profile.headline && (
              <p className="text-xs sm:text-sm text-ink-600 line-clamp-1 mt-0.5 font-medium">
                {profile.headline}
              </p>
            )}

            {/* SECTION 3: Route & Terminal Area Strip */}
            <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-ink-500">
              <span className="inline-flex items-center gap-1 font-mono font-bold text-ink-900 bg-sand-100 px-2 py-0.5 rounded-md">
                <MapPin className="w-3 h-3 text-accent" />
                {session.airportCode}
              </span>

              {(profile.travelingFrom || profile.flyingTo) && (
                <span className="inline-flex items-center gap-1 text-ink-600 font-mono text-[11px]">
                  <Plane className="w-3 h-3 text-ink-400 rotate-45 shrink-0" />
                  {profile.travelingFrom && profile.travelingFrom}
                  {profile.travelingFrom && profile.flyingTo && ' → '}
                  {profile.flyingTo && profile.flyingTo}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* SECTION 4: Bio Quote */}
        <p className="text-xs sm:text-sm text-ink-700 leading-relaxed line-clamp-2 bg-sand-50/70 p-3 rounded-2xl border border-sand-200/70">
          &ldquo;{profile.bio}&rdquo;
        </p>

        {/* SECTION 5: Interests Chips */}
        {profile.interests.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono uppercase tracking-widest text-ink-400 block font-semibold">
              Interests &amp; Topics
            </span>
            <div className="flex flex-wrap gap-1.5">
              {profile.interests.map((interest) => (
                <span
                  key={interest}
                  className="text-xs px-2.5 py-0.5 rounded-full bg-sand-100 text-ink-700 border border-sand-200"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 6: Layover Intentions */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-mono uppercase tracking-widest text-ink-400 block font-semibold">
            Up for at {session.airportCode}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {session.activities.map((act) => (
              <ActivityPill key={act} activity={act} size="sm" />
            ))}
          </div>
        </div>

        {/* SECTION 7: Availability & Timing Strip */}
        <div className="pt-2.5 border-t border-sand-200/80 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-600">
          <div className="flex items-center gap-2">
            <TimeRemainingBadge
              leaveByIso={session.leaveByTime}
              airportCode={session.airportCode}
              size="sm"
            />
            {overlappingMinutes !== undefined && (
              <span className="text-[11px] text-ink-600 font-medium hidden sm:inline">
                ({overlappingMinutes}m mutual window)
              </span>
            )}
          </div>
          <span className="text-[11px] text-ink-400">{postedLabel}</span>
        </div>

        {/* SECTION 8: Action Buttons */}
        <div className="pt-1 flex items-center gap-3">
          <button
            type="button"
            onClick={() => onPass(profile.id)}
            className="flex-none min-w-[92px] sm:min-w-[104px] py-2.5 px-3.5 rounded-xl border border-sand-300 text-xs sm:text-sm font-medium text-ink-600 hover:text-ink-950 hover:bg-sand-100 transition-colors inline-flex items-center justify-center gap-1.5"
          >
            <X className="w-3.5 h-3.5" />
            <span>Pass</span>
          </button>

          {isPending ? (
            <button
              type="button"
              disabled
              className="flex-1 py-2.5 px-4 rounded-xl bg-sand-200 text-ink-500 text-xs sm:text-sm font-semibold cursor-not-allowed inline-flex items-center justify-center gap-2 border border-sand-300"
            >
              <Clock className="w-3.5 h-3.5 text-accent" />
              <span>Invite Pending</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onInvite(traveler)}
              className="flex-1 py-2.5 px-4 rounded-xl bg-ink-950 hover:bg-ink-900 text-sand-50 text-xs sm:text-sm font-semibold transition-all shadow-subtle hover:shadow-card inline-flex items-center justify-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Invite to Meet</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
