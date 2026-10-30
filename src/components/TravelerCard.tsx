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
} from 'lucide-react';
import { ActiveTraveler } from '@/lib/types';
import ActivityPill from './ActivityPill';
import TimeRemainingBadge from './TimeRemainingBadge';
import { formatAirportTime, formatCreationLabel } from '@/lib/timeUtils';

interface TravelerCardProps {
  traveler: ActiveTraveler;
  currentUserId: string;
  onInvite: (traveler: ActiveTraveler) => void;
  onPass: (travelerId: string) => void;
  onReportOrBlock: (travelerId: string, travelerName: string) => void;
  highlighted?: boolean;
}

export default function TravelerCard({
  traveler,
  currentUserId,
  onInvite,
  onPass,
  onReportOrBlock,
  highlighted = false,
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
      className={`group relative bg-sand-50 rounded-3xl border transition-all duration-200 overflow-hidden ${
        highlighted
          ? 'border-accent/40 shadow-card ring-1 ring-accent/30'
          : 'border-sand-300/80 shadow-subtle hover:border-sand-400'
      }`}
    >
      {/* Top Banner / Match reason pill if high score */}
      {matchReasons && matchReasons.length > 0 && (
        <div className="bg-sand-100/90 border-b border-sand-200 px-4 py-2 flex items-center justify-between text-xs text-ink-700">
          <div className="flex items-center gap-1.5 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>{matchReasons[0]}</span>
            {matchReasons[1] && (
              <span className="hidden sm:inline text-ink-400">• {matchReasons[1]}</span>
            )}
          </div>
          {compatibilityScore !== undefined && compatibilityScore > 0 && (
            <span className="text-[11px] font-mono text-ink-500 uppercase tracking-wider">
              {compatibilityScore}% Match
            </span>
          )}
        </div>
      )}

      {/* Main Card Body */}
      <div className="p-5 sm:p-6 space-y-4">
        {/* Header row: Photo, Name, Route Context, Menu */}
        <div className="flex items-start gap-4">
          {/* Photo with carousel controls if multiple */}
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 border border-sand-300 bg-sand-200">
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
                  className="p-1 rounded-full bg-ink-950/60 text-sand-50 hover:bg-ink-950"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={nextPhoto}
                  className="p-1 rounded-full bg-ink-950/60 text-sand-50 hover:bg-ink-950"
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
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg sm:text-xl font-bold text-ink-900 truncate">
                  {profile.name}
                </h3>

                {/* Honest verification status */}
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
                    className="inline-flex items-center gap-1 text-[11px] font-mono tracking-wider text-ink-500 bg-sand-200/60 px-2 py-0.5 rounded-full border border-sand-300/60 shrink-0"
                  >
                    <ShieldAlert className="w-3 h-3 text-ink-400" />
                    <span className="hidden xs:inline">Unverified</span>
                  </span>
                )}
              </div>

              {/* Three dots menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-1 text-ink-400 hover:text-ink-800 rounded-lg hover:bg-sand-200 transition-colors"
                  aria-label="More options"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>

                {showMenu && (
                  <div className="absolute right-0 top-full mt-1 w-36 bg-sand-50 border border-sand-300 rounded-xl shadow-modal py-1 z-30 text-xs text-ink-700">
                    <button
                      type="button"
                      onClick={() => {
                        setShowMenu(false);
                        onReportOrBlock(profile.id, profile.name);
                      }}
                      className="w-full text-left px-3 py-1.5 hover:bg-sand-200 text-accent font-medium"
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

            {/* Travel Route context (no flight numbers) */}
            {(profile.travelingFrom || profile.flyingTo) && (
              <div className="flex items-center gap-1.5 text-xs text-ink-500 mt-1">
                <Plane className="w-3 h-3 text-ink-400 rotate-45 shrink-0" />
                <span className="truncate">
                  {profile.travelingFrom && `From ${profile.travelingFrom}`}
                  {profile.travelingFrom && profile.flyingTo && ' → '}
                  {profile.flyingTo && `To ${profile.flyingTo}`}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Bio */}
        <p className="text-xs sm:text-sm text-ink-700 leading-relaxed line-clamp-3">
          {profile.bio}
        </p>

        {/* Interests */}
        {profile.interests.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {profile.interests.map((interest) => (
              <span
                key={interest}
                className="text-xs px-2.5 py-0.5 rounded-full bg-sand-100 text-ink-600 border border-sand-200/80"
              >
                {interest}
              </span>
            ))}
          </div>
        )}

        {/* Preferred activities */}
        <div className="pt-1">
          <div className="text-[11px] font-mono uppercase tracking-wider text-ink-400 mb-1.5">
            Up for at {session.airportCode}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {session.activities.map((act) => (
              <ActivityPill key={act} activity={act} size="sm" />
            ))}
          </div>
        </div>

        {/* Time Status Strip */}
        <div className="pt-2 border-t border-sand-200 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-600">
          <div className="flex items-center gap-2">
            <TimeRemainingBadge
              leaveByIso={session.leaveByTime}
              airportCode={session.airportCode}
              size="sm"
            />
            {overlappingMinutes !== undefined && (
              <span className="text-[11px] text-ink-500 hidden sm:inline">
                ({overlappingMinutes}m mutual overlap)
              </span>
            )}
          </div>
          <span className="text-[11px] text-ink-400">{postedLabel}</span>
        </div>

        {/* Action Buttons: Invite to meet & Pass */}
        <div className="pt-1 flex items-center gap-3">
          <button
            type="button"
            onClick={() => onPass(profile.id)}
            className="flex-none min-w-[92px] sm:min-w-[104px] py-2.5 px-3.5 rounded-xl border border-sand-300 text-xs sm:text-sm font-medium text-ink-600 hover:text-ink-950 hover:bg-sand-200/80 transition-colors inline-flex items-center justify-center gap-1.5"
          >
            <X className="w-3.5 h-3.5" />
            <span>Pass</span>
          </button>

          <button
            type="button"
            onClick={() => onInvite(traveler)}
            className="flex-1 py-2.5 px-4 rounded-xl bg-ink-950 hover:bg-ink-900 text-sand-50 text-xs sm:text-sm font-semibold transition-all shadow-subtle hover:shadow-card inline-flex items-center justify-center gap-2"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Invite to Meet</span>
          </button>
        </div>
      </div>
    </article>
  );
}
