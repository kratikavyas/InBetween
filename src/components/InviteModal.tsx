'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Clock, MapPin, Send, X, CheckCircle2 } from 'lucide-react';
import { ActiveTraveler, MeetupActivity, MeetupFormat, MeetupDurationMinutes, MeetupRequest } from '@/lib/types';
import { ACTIVITY_META } from './ActivityPill';
import { addMeetupRequest, addNotification } from '@/lib/storage';

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  traveler: ActiveTraveler;
  currentUserId: string;
  currentUserName: string;
  currentUserPhoto?: string;
  maxDurationAvailable: number; // calculated overlapping minutes
  onInviteSent?: () => void;
}

export default function InviteModal({
  isOpen,
  onClose,
  traveler,
  currentUserId,
  currentUserName,
  currentUserPhoto = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
  maxDurationAvailable,
  onInviteSent,
}: InviteModalProps) {
  const [selectedActivity, setSelectedActivity] = useState<MeetupActivity>(
    traveler.session.activities[0] || 'coffee'
  );
  const [selectedFormat, setSelectedFormat] = useState<MeetupFormat>(
    traveler.session.format === 'either' ? 'one_to_one' : traveler.session.format
  );
  const [selectedDuration, setSelectedDuration] = useState<MeetupDurationMinutes>(
    traveler.session.desiredDuration || 20
  );
  const [location, setLocation] = useState('Central Concourse Cafe / Public Atrium');
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newRequest: MeetupRequest = {
      id: `req-${Date.now()}`,
      fromUserId: currentUserId,
      fromUserName: currentUserName,
      fromUserPhoto: currentUserPhoto,
      toUserId: traveler.profile.id,
      toUserName: traveler.profile.name,
      toUserPhoto: traveler.profile.photos[0],
      airportCode: traveler.session.airportCode,
      format: selectedFormat,
      activity: selectedActivity,
      durationMinutes: selectedDuration,
      suggestedLocation: location,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      notes: note.trim() || undefined,
    };

    addMeetupRequest(newRequest);

    // Also add an in-app notification confirming request sent
    addNotification({
      type: 'request_received',
      title: `Invite sent to ${traveler.profile.name}`,
      message: `Proposed a ${selectedDuration}m ${ACTIVITY_META[selectedActivity].label} meetup at ${location}.`,
      actionUrl: '/requests',
      requestId: newRequest.id,
    });

    setSent(true);
    if (onInviteSent) onInviteSent();
    setTimeout(() => {
      setSent(false);
      onClose();
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-sand-50 border border-sand-300 rounded-3xl max-w-lg w-full p-6 shadow-modal relative max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-ink-400 hover:text-ink-800 rounded-full hover:bg-sand-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {sent ? (
          <div className="py-12 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-pine mx-auto animate-bounce" />
            <h4 className="font-serif text-xl font-medium text-ink-900">
              Meetup Invitation Sent
            </h4>
            <p className="text-xs sm:text-sm text-ink-600 max-w-xs mx-auto">
              We&apos;ve sent your invitation to {traveler.profile.name}. You&apos;ll be notified as soon as they accept.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Header with traveler preview */}
            <div className="flex items-center gap-3.5 pb-4 border-b border-sand-200">
              <div className="relative w-14 h-14 rounded-2xl overflow-hidden shrink-0 border border-sand-300">
                <Image
                  src={traveler.profile.photos[0]}
                  alt={traveler.profile.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-accent font-medium">
                  Invite to Meet
                </span>
                <h3 className="font-serif text-lg font-semibold text-ink-900">
                  {traveler.profile.name}
                </h3>
                <p className="text-xs text-ink-500">
                  {traveler.overlappingMinutes || maxDurationAvailable} min overlapping airport time
                </p>
              </div>
            </div>

            {/* Duration Selector */}
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-ink-500 flex items-center justify-between">
                <span>Meetup Duration</span>
                <span className="text-ink-400 normal-case font-normal">Max usable: {maxDurationAvailable}m</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {([10, 20, 30] as MeetupDurationMinutes[]).map((d) => {
                  const isAvailable = maxDurationAvailable >= d;
                  return (
                    <button
                      key={d}
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => setSelectedDuration(d)}
                      className={`py-2 px-3 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                        selectedDuration === d
                          ? 'bg-ink-900 text-sand-50 border-ink-900'
                          : isAvailable
                          ? 'bg-sand-100 text-ink-800 border-sand-200 hover:bg-sand-200'
                          : 'bg-sand-100/50 text-ink-300 border-sand-200/50 cursor-not-allowed'
                      }`}
                    >
                      <span className="flex items-center justify-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {d} mins
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Activity Picker */}
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-ink-500">
                What would you like to do?
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(ACTIVITY_META) as MeetupActivity[]).map((act) => {
                  const meta = ACTIVITY_META[act];
                  const Icon = meta.icon;
                  const isSelected = selectedActivity === act;
                  return (
                    <button
                      key={act}
                      type="button"
                      onClick={() => setSelectedActivity(act)}
                      className={`p-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                        isSelected
                          ? 'bg-sand-200 border-ink-900 ring-1 ring-ink-900'
                          : 'bg-sand-100 border-sand-200 hover:bg-sand-200/80'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${isSelected ? 'text-accent' : 'text-ink-600'}`} />
                      <div>
                        <div className="text-xs font-medium text-ink-900 leading-snug">{meta.label}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Format choice */}
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-ink-500">
                Meetup Format
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedFormat('one_to_one')}
                  className={`py-2 px-3 rounded-xl border text-xs font-medium text-center transition-all ${
                    selectedFormat === 'one_to_one'
                      ? 'bg-ink-900 text-sand-50 border-ink-900'
                      : 'bg-sand-100 text-ink-700 border-sand-200 hover:bg-sand-200'
                  }`}
                >
                  One-to-One
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFormat('small_group')}
                  className={`py-2 px-3 rounded-xl border text-xs font-medium text-center transition-all ${
                    selectedFormat === 'small_group'
                      ? 'bg-ink-900 text-sand-50 border-ink-900'
                      : 'bg-sand-100 text-ink-700 border-sand-200 hover:bg-sand-200'
                  }`}
                >
                  Small Group
                </button>
              </div>
            </div>

            {/* Public Meeting Point */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-accent" />
                <span>Suggested Public Meeting Point</span>
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Central Coffee Hub or Gate Area Bar"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-sand-100 border border-sand-300 rounded-xl text-ink-900 focus:outline-none focus:ring-1 focus:ring-ink-900"
              />
              <p className="text-[11px] text-ink-500">
                For safety, always meet at an open concourse cafe or public seating area.
              </p>
            </div>

            {/* Optional note */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-ink-500">
                Greeting Note (optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Saw you love design! Up for a 20m coffee?"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-sand-100 border border-sand-300 rounded-xl text-ink-900 focus:outline-none focus:ring-1 focus:ring-ink-900 placeholder:text-ink-400"
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-3 border-t border-sand-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs sm:text-sm font-medium text-ink-600 hover:text-ink-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-ink-900 text-sand-50 rounded-xl text-xs sm:text-sm font-medium hover:bg-ink-800 transition-colors shadow-subtle"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Invitation</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
