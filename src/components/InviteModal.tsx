'use client';

import React, { useState } from 'react';
import AvatarImage from './AvatarImage';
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
  const [selectedActivities, setSelectedActivities] = useState<MeetupActivity[]>(
    traveler.session.activities.length > 0 ? traveler.session.activities : ['coffee']
  );
  const [selectedFormat, setSelectedFormat] = useState<MeetupFormat>(
    traveler.session.format === 'either' ? 'one_to_one' : traveler.session.format
  );
  const [selectedDuration, setSelectedDuration] = useState<MeetupDurationMinutes>(
    Math.min(traveler.session.desiredDuration || 20, maxDurationAvailable)
  );
  const [location, setLocation] = useState('Central Concourse Cafe / Public Atrium');
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);

  if (!isOpen) return null;

  const toggleActivity = (act: MeetupActivity) => {
    if (selectedActivities.includes(act)) {
      if (selectedActivities.length > 1) {
        setSelectedActivities(selectedActivities.filter((a) => a !== act));
      }
    } else {
      setSelectedActivities([...selectedActivities, act]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const activityList: MeetupActivity[] = selectedActivities.length > 0 ? selectedActivities : ['coffee'];
    const primaryActivity: MeetupActivity = activityList[0] || 'coffee';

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
      activity: primaryActivity,
      activities: activityList,
      durationMinutes: selectedDuration,
      suggestedLocation: location,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      notes: note.trim() || undefined,
    };

    addMeetupRequest(newRequest);

    const activityLabels = activityList.map((a) => ACTIVITY_META[a]?.label || a).join(', ');

    // Also add an in-app notification confirming request sent
    addNotification({
      type: 'request_received',
      title: `Invite sent to ${traveler.profile.name}`,
      message: `Proposed a ${selectedDuration}m meetup for ${activityLabels} at ${location}.`,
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
      <div className="bg-white border border-sand-200 rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-modal relative max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-ink-400 hover:text-ink-800 rounded-full hover:bg-sand-100 transition-colors"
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
                <AvatarImage
                  src={traveler.profile.photos[0]}
                  alt={traveler.profile.name}
                  name={traveler.profile.name}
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
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-mono uppercase tracking-wider text-ink-700 font-semibold">
                  Meetup Duration
                </label>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sand-200 border border-sand-300 font-mono text-[11px] font-bold text-ink-950 shadow-xs">
                  <Clock className="w-3 h-3 text-accent" />
                  <span>Max usable: {maxDurationAvailable}m</span>
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[10, 20, 30].map((d) => {
                  const isAvailable = maxDurationAvailable >= d;
                  return (
                    <button
                      key={d}
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => setSelectedDuration(d)}
                      className={`py-2 px-2 rounded-xl border text-xs font-medium transition-all ${
                        selectedDuration === d
                          ? 'bg-ink-900 text-sand-50 border-ink-900 font-semibold'
                          : isAvailable
                          ? 'bg-sand-100 text-ink-800 border-sand-200 hover:bg-sand-200'
                          : 'bg-sand-100/50 text-ink-300 border-sand-200/50 cursor-not-allowed'
                      }`}
                    >
                      <span>{d}m</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    const fallback = Math.min(15, maxDurationAvailable);
                    setSelectedDuration(fallback);
                  }}
                  className={`py-2 px-2 rounded-xl border text-xs font-medium transition-all ${
                    ![10, 20, 30].includes(selectedDuration)
                      ? 'bg-ink-900 text-sand-50 border-ink-900 font-semibold'
                      : 'bg-sand-100 text-ink-800 border-sand-200 hover:bg-sand-200'
                  }`}
                >
                  <span>Custom</span>
                </button>
              </div>

              {![10, 20, 30].includes(selectedDuration) && (
                <div className="pt-1.5 flex items-center gap-2 text-xs">
                  <span className="text-ink-600 font-medium">Minutes:</span>
                  <input
                    type="number"
                    min={5}
                    max={maxDurationAvailable}
                    step={5}
                    value={selectedDuration}
                    onChange={(e) => {
                      const val = Math.max(5, Math.min(maxDurationAvailable, parseInt(e.target.value, 10) || 5));
                      setSelectedDuration(val);
                    }}
                    className="w-20 px-2 py-1 bg-sand-100 border border-sand-300 rounded-lg text-xs font-semibold text-ink-900"
                  />
                  <span className="text-ink-400 text-[11px]">(up to {maxDurationAvailable}m)</span>
                </div>
              )}
            </div>

            {/* Activity Picker (Multi-select) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono uppercase tracking-wider text-ink-700 font-semibold">
                  What would you like to do?
                </label>
                <span className="text-xs text-ink-500">
                  {selectedActivities.length} selected (multi-select)
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(ACTIVITY_META) as MeetupActivity[]).map((act) => {
                  const meta = ACTIVITY_META[act];
                  const Icon = meta.icon;
                  const isSelected = selectedActivities.includes(act);
                  return (
                    <button
                      key={act}
                      type="button"
                      onClick={() => toggleActivity(act)}
                      className={`p-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-all relative ${
                        isSelected
                          ? 'bg-sand-200 border-ink-950 ring-1 ring-ink-950 shadow-xs'
                          : 'bg-sand-100 border-sand-200 hover:bg-sand-200/80 text-ink-700'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${isSelected ? 'text-accent' : 'text-ink-500'}`} />
                      <div className="flex-1 min-w-0 pr-4">
                        <div className="text-xs font-medium text-ink-900 leading-snug">{meta.label}</div>
                      </div>
                      <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 absolute top-2.5 right-2.5 ${
                        isSelected ? 'bg-ink-950 border-ink-950 text-sand-50' : 'border-sand-400'
                      }`}>
                        {isSelected && <span className="text-[9px] font-bold leading-none">✓</span>}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Display all selected activities clearly in the invitation preview */}
              <div className="p-2.5 bg-sand-100/80 rounded-xl border border-sand-200/80 flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-mono uppercase tracking-wider text-ink-500 font-medium">
                  Activities in Invite:
                </span>
                {selectedActivities.map((act) => (
                  <span
                    key={act}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sand-200 border border-sand-300 text-xs font-semibold text-ink-900"
                  >
                    <span>{ACTIVITY_META[act]?.label || act}</span>
                  </span>
                ))}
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
