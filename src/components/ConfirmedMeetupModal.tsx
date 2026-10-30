'use client';

import React, { useState } from 'react';
import AvatarImage from './AvatarImage';
import {
  CheckCircle2,
  Clock,
  MapPin,
  AlertTriangle,
  X,
  MessageSquare,
  ShieldCheck,
  Plane,
  ArrowRight,
} from 'lucide-react';
import { MeetupRequest } from '@/lib/types';
import { ACTIVITY_META } from './ActivityPill';
import TimeRemainingBadge from './TimeRemainingBadge';
import { formatAirportTime } from '@/lib/timeUtils';
import MeetupChatModal from './MeetupChatModal';

interface ConfirmedMeetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: MeetupRequest;
  currentUserId: string;
  currentUserName: string;
  currentUserPhoto?: string;
  onCancelMeetup: (requestId: string) => void;
  onStayInTouch: (request: MeetupRequest) => void;
}

export default function ConfirmedMeetupModal({
  isOpen,
  onClose,
  request,
  currentUserId,
  currentUserName,
  currentUserPhoto,
  onCancelMeetup,
  onStayInTouch,
}: ConfirmedMeetupModalProps) {
  const [isChatOpen, setIsChatOpen] = useState(false);

  if (!isOpen) return null;

  const isSender = request.fromUserId === currentUserId;
  const partnerName = isSender ? request.toUserName : request.fromUserName;
  const partnerPhoto = isSender ? request.toUserPhoto : request.fromUserPhoto;
  const myPhoto = currentUserPhoto || (isSender ? request.fromUserPhoto : request.toUserPhoto);

  const activitiesList = (request.activities && request.activities.length > 0)
    ? request.activities
    : [request.activity];

  const primaryActivityMeta = ACTIVITY_META[request.activity] || ACTIVITY_META[activitiesList[0]];

  // Gate reminder time (e.g. 35 mins from now or from request's leave-by)
  const leaveByIso = request.fromUserLeaveByTime || new Date(Date.now() + 40 * 60000).toISOString();
  const leaveByFormatted = formatAirportTime(leaveByIso, request.airportCode);

  if (isChatOpen) {
    return (
      <MeetupChatModal
        isOpen={true}
        onClose={() => {
          setIsChatOpen(false);
          onClose();
        }}
        onBackToMeetup={() => setIsChatOpen(false)}
        request={request}
        currentUserId={currentUserId}
        currentUserName={currentUserName}
        currentUserPhoto={myPhoto}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/45 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-sand-50 border border-sand-300 rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-modal relative max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-ink-400 hover:text-ink-800 rounded-full hover:bg-sand-200 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Success Header */}
        <div className="text-center space-y-2 mb-6">
          <div className="w-12 h-12 rounded-full bg-pine/15 text-pine mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-pine font-bold block">
            Meetup Confirmed
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950">
            You&apos;re Meeting {partnerName}
          </h2>
          <p className="text-xs text-ink-600 max-w-xs mx-auto">
            Head to the agreed public meeting point in {request.airportCode}. Safe travels!
          </p>
        </div>

        {/* Participants Connection Pill */}
        <div className="p-4 bg-sand-100 rounded-2xl border border-sand-200 flex items-center justify-center gap-4 sm:gap-6 mb-4">
          {/* User Photo */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="relative w-14 h-14 rounded-2xl overflow-hidden border-2 border-sand-300 bg-sand-200">
              <AvatarImage
                src={myPhoto}
                alt={currentUserName}
                name={currentUserName}
                fill
                className="object-cover"
              />
            </div>
            <span className="text-xs font-semibold text-ink-900">You</span>
          </div>

          {/* Connection Indicator */}
          <div className="flex flex-col items-center gap-1">
            <div className="px-3 py-1 bg-sand-200 rounded-full text-[11px] font-mono font-bold text-ink-800 border border-sand-300">
              {request.durationMinutes}m Meetup
            </div>
            <div className="w-12 h-0.5 bg-sand-300" />
          </div>

          {/* Partner Photo */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="relative w-14 h-14 rounded-2xl overflow-hidden border-2 border-sand-300 bg-sand-200">
              <AvatarImage
                src={partnerPhoto}
                alt={partnerName}
                name={partnerName}
                fill
                className="object-cover"
              />
            </div>
            <span className="text-xs font-semibold text-ink-900">{partnerName}</span>
          </div>
        </div>

        {/* Agreed Activities Card */}
        <div className="p-3.5 bg-sand-100 rounded-2xl border border-sand-200 mb-4">
          <span className="text-[11px] font-mono uppercase tracking-wider text-ink-500 font-semibold block mb-2">
            {activitiesList.length > 1 ? 'Agreed Activities' : 'Agreed Activity'}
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
        </div>

        {/* Location & Details Card */}
        <div className="p-4 bg-sand-100 rounded-2xl border border-sand-200 space-y-3 mb-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-sand-200 flex items-center justify-center text-accent shrink-0 mt-0.5">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-ink-500 font-semibold block">
                Agreed Public Meeting Point
              </span>
              <span className="text-sm sm:text-base font-bold text-ink-900 block mt-0.5">
                {request.suggestedLocation}
              </span>
              <p className="text-[11px] text-ink-500 mt-0.5">
                Always meet at an open, visible cafe or seating atrium inside the concourse.
              </p>
            </div>
          </div>
        </div>

        {/* Live Meetup Countdown */}
        <div className="p-4 bg-sand-50 rounded-2xl border border-sand-200 flex items-center justify-between gap-3 mb-4 text-xs">
          <div>
            <span className="font-semibold text-ink-900 block">Remaining Meetup Time:</span>
            <span className="text-ink-500 text-[11px]">Counts down to leave-by buffer</span>
          </div>
          <TimeRemainingBadge
            leaveByIso={leaveByIso}
            airportCode={request.airportCode}
            size="md"
          />
        </div>

        {/* Gate Return Reminder */}
        <div className="p-3.5 bg-amberstatus-subtle rounded-2xl border border-amberstatus/30 flex items-start gap-2.5 text-xs text-amber-900 mb-6">
          <Plane className="w-4 h-4 text-amberstatus shrink-0 mt-0.5 rotate-45" />
          <div>
            <span className="font-semibold block">Flight Boarding Reminder:</span>
            <p className="text-[11px] text-amber-800 mt-0.5">
              Conclude your conversation and return to your departure gate by <strong>{leaveByFormatted}</strong>. InBetween will remind you 15 minutes prior.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          {/* Primary Chat Button */}
          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            className="w-full py-3 px-5 rounded-xl bg-ink-950 hover:bg-ink-900 text-sand-50 text-xs sm:text-sm font-semibold transition-all shadow-subtle flex items-center justify-center gap-2"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat with {partnerName}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (confirm('Are you sure you want to cancel this confirmed meetup?')) {
                  onCancelMeetup(request.id);
                  onClose();
                }
              }}
              className="flex-1 py-2.5 px-3 rounded-xl border border-sand-300 hover:bg-sand-200 text-xs font-medium text-ink-600 transition-colors text-center"
            >
              Cancel Meetup
            </button>

            <button
              type="button"
              onClick={() => {
                onStayInTouch(request);
                onClose();
              }}
              className="flex-1 py-2.5 px-3 rounded-xl border border-sand-300 hover:bg-sand-200 text-xs font-medium text-ink-800 transition-colors text-center"
            >
              Stay in Touch
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
