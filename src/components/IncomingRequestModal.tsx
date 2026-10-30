'use client';

import React from 'react';
import AvatarImage from './AvatarImage';
import {
  Clock,
  MapPin,
  Check,
  X,
  Sparkles,
  Info,
  ShieldCheck,
  User,
  Plane,
} from 'lucide-react';
import { MeetupRequest } from '@/lib/types';
import { ACTIVITY_META } from './ActivityPill';
import TimeRemainingBadge from './TimeRemainingBadge';
import { formatAirportTime } from '@/lib/timeUtils';

interface IncomingRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: MeetupRequest;
  onAccept: (requestId: string) => void;
  onDecline: (requestId: string) => void;
}

export default function IncomingRequestModal({
  isOpen,
  onClose,
  request,
  onAccept,
  onDecline,
}: IncomingRequestModalProps) {
  if (!isOpen) return null;

  const activitiesList = (request.activities && request.activities.length > 0)
    ? request.activities
    : [request.activity];

  const primaryActivityMeta = ACTIVITY_META[request.activity] || ACTIVITY_META[activitiesList[0]];

  // Sender details fallback if not populated directly on request
  const headline = request.fromUserHeadline || 'Architectural journalist & design researcher';
  const bio = request.fromUserBio || 'Heading to Venice for the Architecture Biennale. Big fan of Scandinavian minimalism, brutalist transit hubs, and pour-over Ethiopian beans.';
  const interests = request.fromUserInterests || ['Architecture', 'Urban Design', 'Coffee Roasting', 'Photography'];
  const leaveByTime = request.fromUserLeaveByTime || new Date(Date.now() + 45 * 60000).toISOString();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-sand-50 border border-sand-300 rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-modal relative max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-ink-400 hover:text-ink-800 rounded-full hover:bg-sand-200 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Header Tag */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-[11px] font-mono uppercase tracking-widest text-accent font-semibold px-2.5 py-0.5 rounded-full bg-accent-subtle border border-accent-border">
            Incoming Meetup Request
          </span>
          <span className="text-xs text-ink-400 font-mono">
            {request.airportCode}
          </span>
        </div>

        {/* Sender Profile Header */}
        <div className="flex items-start gap-4 pb-4 border-b border-sand-200">
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden shrink-0 border border-sand-300 bg-sand-200">
            <AvatarImage
              src={request.fromUserPhoto}
              alt={request.fromUserName}
              name={request.fromUserName}
              fill
              className="object-cover"
            />
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-ink-900 truncate">
              {request.fromUserName}
            </h3>
            <p className="text-xs sm:text-sm text-ink-600 font-medium line-clamp-1 mt-0.5">
              {headline}
            </p>
            <div className="flex items-center gap-2 mt-1.5 text-xs text-ink-500">
              <span className="text-ink-400">Leave by: {formatAirportTime(leaveByTime, request.airportCode)}</span>
            </div>
          </div>
        </div>

        {/* Sender Bio */}
        <div className="py-3.5 space-y-2">
          <p className="text-xs sm:text-sm text-ink-700 leading-relaxed italic">
            &ldquo;{bio}&rdquo;
          </p>

          {/* Interests Pills */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {interests.map((interest) => (
              <span
                key={interest}
                className="text-[11px] px-2.5 py-0.5 rounded-full bg-sand-100 text-ink-600 border border-sand-200"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>

        {/* Proposed Meetup Details Card */}
        <div className="p-4 bg-sand-100 rounded-2xl border border-sand-200 space-y-3 mb-4">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-ink-500 font-medium">
            <span>Proposed Plan</span>
            <span>{request.durationMinutes} Minutes</span>
          </div>

          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-ink-500 font-semibold block mb-2">
              {activitiesList.length > 1 ? 'Selected Activities' : 'Activity'}
            </span>
            <div className="flex flex-wrap gap-2">
              {activitiesList.map((actKey) => {
                const meta = ACTIVITY_META[actKey];
                const Icon = meta?.icon || Clock;
                return (
                  <span
                    key={actKey}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sand-200 border border-sand-300 text-xs font-semibold text-ink-900"
                  >
                    <Icon className="w-3.5 h-3.5 text-accent" />
                    <span>{meta?.label || actKey}</span>
                  </span>
                );
              })}
            </div>
            <span className="text-xs text-ink-500 block mt-2">
              Format: {request.format === 'one_to_one' ? 'One-to-One' : 'Small Group'}
            </span>
          </div>

          <div className="flex items-start gap-2 pt-2 border-t border-sand-200 text-xs text-ink-700">
            <MapPin className="w-4 h-4 text-accent shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-ink-900 block">Suggested Meeting Spot:</span>
              <span>{request.suggestedLocation}</span>
            </div>
          </div>

          {request.notes && (
            <div className="p-2.5 bg-sand-50 rounded-xl border border-sand-200 text-xs text-ink-700">
              <span className="font-semibold text-ink-900 block mb-0.5">Note from {request.fromUserName}:</span>
              <span>{request.notes}</span>
            </div>
          )}
        </div>

        {/* Time Remaining Bar */}
        <div className="p-3 bg-sand-50 rounded-2xl border border-sand-200 flex items-center justify-between text-xs mb-4">
          <span className="text-ink-600 font-medium">Available Window:</span>
          <TimeRemainingBadge
            leaveByIso={leaveByTime}
            airportCode={request.airportCode}
            size="sm"
          />
        </div>

        {/* Transparent Demo Notice */}
        <div className="p-3 bg-sand-100/80 rounded-2xl border border-sand-200/80 flex items-start gap-2 text-[11px] text-ink-500 mb-6">
          <Info className="w-3.5 h-3.5 text-ink-400 shrink-0 mt-0.5" />
          <span>
            <strong>Simulated Demo Request:</strong> Elena Vance is a seeded prototype traveler. Real-time multi-device notifications will utilize Supabase Realtime in production.
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onDecline(request.id);
              onClose();
            }}
            className="flex-none min-w-[100px] py-3 px-4 rounded-xl border border-sand-300 text-xs sm:text-sm font-medium text-ink-700 hover:text-ink-900 hover:bg-sand-200 transition-colors text-center"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => {
              onAccept(request.id);
              onClose();
            }}
            className="flex-1 py-3 px-5 rounded-xl bg-ink-950 hover:bg-ink-900 text-sand-50 text-xs sm:text-sm font-semibold transition-all shadow-subtle flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>Accept Meetup</span>
          </button>
        </div>
      </div>
    </div>
  );
}
