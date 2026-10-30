'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Clock,
  Plane,
  MapPin,
  Calendar,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Search,
  Sliders,
} from 'lucide-react';
import { MAJOR_AIRPORTS, getAirportByCode } from '@/lib/airports';
import { MeetupActivity, MeetupFormat, MeetupDurationMinutes, AvailabilitySession } from '@/lib/types';
import { getSavedProfile, getSavedSession, saveSession } from '@/lib/storage';
import { ACTIVITY_META } from '@/components/ActivityPill';
import { formatAirportTimeWithZone, formatAirportTime } from '@/lib/timeUtils';

type AvailabilityMode = 'now' | 'schedule';

export default function AvailabilityPage() {
  const router = useRouter();

  // Mode: Right now vs Schedule in advance
  const [mode, setMode] = useState<AvailabilityMode>('now');

  // Airport selection
  const [selectedAirportCode, setSelectedAirportCode] = useState('SFO');
  const [airportSearch, setAirportSearch] = useState('');
  const [showAirportDropdown, setShowAirportDropdown] = useState(false);

  // Flight times
  const now = new Date();
  const defaultDeparture = new Date(now.getTime() + 90 * 60000);
  const defaultLeaveBy = new Date(now.getTime() + 50 * 60000);

  // Format to HTML datetime-local: YYYY-MM-DDTHH:MM
  const formatForInput = (d: Date) => {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  // Immediate mode states
  const [leavePreset, setLeavePreset] = useState<number | 'custom'>(50);
  const [customLeaveMinutes, setCustomLeaveMinutes] = useState<number>(50);

  // Schedule in advance states
  const tomorrowStart = new Date(now.getTime() + 24 * 60 * 60000);
  const tomorrowLeave = new Date(now.getTime() + (24 * 60 + 90) * 60000);
  const tomorrowDep = new Date(now.getTime() + (24 * 60 + 130) * 60000);
  const [scheduleStartString, setScheduleStartString] = useState(formatForInput(tomorrowStart));
  const [scheduleLeaveString, setScheduleLeaveString] = useState(formatForInput(tomorrowLeave));
  const [scheduleDepartureString, setScheduleDepartureString] = useState(formatForInput(tomorrowDep));

  // Shared date strings for "Now" mode
  const [departureString, setDepartureString] = useState(formatForInput(defaultDeparture));
  const [leaveByString, setLeaveByString] = useState(formatForInput(defaultLeaveBy));

  // Meetup Duration
  const [durationPreset, setDurationPreset] = useState<number | 'custom'>(20);
  const [customDuration, setCustomDuration] = useState<number>(20);

  // Activities & Preferences
  const [selectedActivities, setSelectedActivities] = useState<MeetupActivity[]>([
    'coffee',
    'stories',
  ]);
  const [format, setFormat] = useState<MeetupFormat>('either');
  const [travelingFrom, setTravelingFrom] = useState('');
  const [flyingTo, setFlyingTo] = useState('');

  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  // Load existing profile / session if present
  useEffect(() => {
    const profile = getSavedProfile();
    if (profile) {
      if (profile.travelingFrom) setTravelingFrom(profile.travelingFrom);
      if (profile.flyingTo) setFlyingTo(profile.flyingTo);
      if (profile.preferredActivities.length > 0) {
        setSelectedActivities(profile.preferredActivities);
      }
      if (profile.preferredFormat) {
        setFormat(profile.preferredFormat);
      }
    }

    const session = getSavedSession();
    if (session) {
      setSelectedAirportCode(session.airportCode);
      if (session.status === 'scheduled' && session.startTime) {
        setMode('schedule');
        try {
          setScheduleStartString(formatForInput(new Date(session.startTime)));
          setScheduleLeaveString(formatForInput(new Date(session.leaveByTime)));
          setScheduleDepartureString(formatForInput(new Date(session.flightDepartureTime)));
        } catch {}
      } else {
        setMode('now');
        try {
          setDepartureString(formatForInput(new Date(session.flightDepartureTime)));
          setLeaveByString(formatForInput(new Date(session.leaveByTime)));
        } catch {}
      }

      if ([10, 20, 30].includes(session.desiredDuration)) {
        setDurationPreset(session.desiredDuration);
      } else {
        setDurationPreset('custom');
        setCustomDuration(session.desiredDuration);
      }

      setSelectedActivities(session.activities);
      setFormat(session.format);
    }
  }, []);

  const selectedAirport = getAirportByCode(selectedAirportCode);

  const filteredAirports = MAJOR_AIRPORTS.filter(
    (a) =>
      a.code.toLowerCase().includes(airportSearch.toLowerCase()) ||
      a.city.toLowerCase().includes(airportSearch.toLowerCase()) ||
      a.name.toLowerCase().includes(airportSearch.toLowerCase())
  );

  // Active duration number
  const effectiveDuration = durationPreset === 'custom' ? customDuration : durationPreset;

  // Active date objects based on mode
  const isScheduled = mode === 'schedule';
  const effectiveStart = isScheduled ? new Date(scheduleStartString) : new Date();
  const effectiveLeave = isScheduled ? new Date(scheduleLeaveString) : new Date(leaveByString);
  const effectiveDep = isScheduled ? new Date(scheduleDepartureString) : new Date(departureString);

  // Calculations
  const currentWallClock = new Date();
  const remainingMinutesUntilLeave = Math.floor(
    (effectiveLeave.getTime() - currentWallClock.getTime()) / 60000
  );
  const usableSessionWindowMinutes = Math.floor(
    (effectiveLeave.getTime() - effectiveStart.getTime()) / 60000
  );
  const gateBufferMinutes = Math.floor(
    (effectiveDep.getTime() - effectiveLeave.getTime()) / 60000
  );

  // Quick preset buttons for "Now" mode
  const setQuickLeaveBy = (minutesFromNow: number) => {
    setLeavePreset(minutesFromNow);
    const targetLeave = new Date(Date.now() + minutesFromNow * 60000);
    const targetDep = new Date(Date.now() + (minutesFromNow + 40) * 60000);
    setLeaveByString(formatForInput(targetLeave));
    setDepartureString(formatForInput(targetDep));
    setValidationError(null);
  };

  const handleCustomLeaveMinutesChange = (mins: number) => {
    const val = Math.max(10, Math.min(600, mins || 10));
    setCustomLeaveMinutes(val);
    setLeavePreset('custom');
    const targetLeave = new Date(Date.now() + val * 60000);
    const targetDep = new Date(Date.now() + (val + 40) * 60000);
    setLeaveByString(formatForInput(targetLeave));
    setDepartureString(formatForInput(targetDep));
    setValidationError(null);
  };

  const handleCustomDurationChange = (mins: number) => {
    const val = Math.max(5, Math.min(120, mins || 5));
    setCustomDuration(val);
    setValidationError(null);
  };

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

    if (isNaN(effectiveLeave.getTime()) || isNaN(effectiveDep.getTime())) {
      setValidationError('Please specify valid flight and leave-by times.');
      return;
    }

    if (effectiveDep.getTime() <= effectiveLeave.getTime()) {
      setValidationError('Scheduled flight departure must be after your personal leave-by time.');
      return;
    }

    if (isScheduled) {
      if (isNaN(effectiveStart.getTime())) {
        setValidationError('Please specify a valid layover start time.');
        return;
      }
      if (effectiveLeave.getTime() <= effectiveStart.getTime()) {
        setValidationError('Personal leave-by time must be after the layover start time.');
        return;
      }
      if (usableSessionWindowMinutes < effectiveDuration) {
        setValidationError(
          `Usable layover window (${usableSessionWindowMinutes}m) is shorter than your desired meetup duration (${effectiveDuration}m).`
        );
        return;
      }
    } else {
      if (effectiveLeave.getTime() <= Date.now()) {
        setValidationError('Your personal leave-by time must be in the future.');
        return;
      }
      if (remainingMinutesUntilLeave < effectiveDuration) {
        setValidationError(
          `Remaining usable time (${remainingMinutesUntilLeave}m) is shorter than your desired meetup duration (${effectiveDuration}m).`
        );
        return;
      }
    }

    if (effectiveDuration < 5 || effectiveDuration > 120) {
      setValidationError('Meetup duration must be between 5 and 120 minutes.');
      return;
    }

    setValidationError(null);

    const profile = getSavedProfile();
    const userId = profile ? profile.id : `guest-${Date.now()}`;

    // Status: if scheduled start is in the future, status is 'scheduled'. Otherwise 'active'.
    const isFutureStart = isScheduled && effectiveStart.getTime() > Date.now();
    const sessionStatus: AvailabilitySession['status'] = isFutureStart ? 'scheduled' : 'active';

    const newSession: AvailabilitySession = {
      id: `session-${Date.now()}`,
      userId,
      airportCode: selectedAirportCode,
      terminalArea: selectedAirport.terminalAreas[0] || 'Central Concourse',
      startTime: isScheduled ? effectiveStart.toISOString() : undefined,
      flightDepartureTime: effectiveDep.toISOString(),
      leaveByTime: effectiveLeave.toISOString(),
      desiredDuration: effectiveDuration,
      activities: selectedActivities,
      format,
      travelingFrom: travelingFrom.trim() || undefined,
      flyingTo: flyingTo.trim() || undefined,
      createdAt: new Date().toISOString(),
      expiresAt: effectiveLeave.toISOString(),
      status: sessionStatus,
    };

    saveSession(newSession);
    setIsSaved(true);

    setTimeout(() => {
      if (isFutureStart) {
        // Return to dashboard so user can see their scheduled card
        router.push('/');
      } else {
        router.push('/discover');
      }
    }, 600);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-16 space-y-8">
      {/* Title */}
      <div className="space-y-1">
        <span className="text-xs font-mono uppercase tracking-wider text-accent font-semibold">
          Time-Aware Availability
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950">
          Where &amp; When Are You?
        </h1>
        <p className="text-xs sm:text-sm text-ink-600 leading-relaxed">
          Set up immediate layover availability or schedule a connection session in advance.
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-2 p-1 bg-sand-150 rounded-2xl border border-sand-200">
        <button
          type="button"
          onClick={() => {
            setMode('now');
            setValidationError(null);
          }}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-medium transition-all ${
            mode === 'now'
              ? 'bg-ink-950 text-sand-50 shadow-subtle'
              : 'text-ink-600 hover:text-ink-900'
          }`}
        >
          Right Now (Layover in Progress)
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('schedule');
            setValidationError(null);
          }}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-medium transition-all ${
            mode === 'schedule'
              ? 'bg-ink-950 text-sand-50 shadow-subtle'
              : 'text-ink-600 hover:text-ink-900'
          }`}
        >
          Schedule in Advance
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Airport Selection */}
        <div className="p-5 sm:p-6 bg-sand-100/70 rounded-3xl border border-sand-200 space-y-4">
          <label className="text-xs font-mono uppercase tracking-wider text-ink-700 font-semibold flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-accent" />
              Airport Hub
            </span>
            <span className="text-ink-400 font-normal normal-case">
              {selectedAirport.timezone}
            </span>
          </label>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowAirportDropdown(!showAirportDropdown)}
              className="w-full p-4 bg-sand-50 border border-sand-300 rounded-2xl text-left flex items-center justify-between hover:border-ink-900 transition-colors shadow-subtle"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xl sm:text-2xl font-bold text-ink-950 px-2.5 py-1 bg-sand-200 rounded-xl">
                  {selectedAirport.code}
                </span>
                <div>
                  <div className="font-serif font-bold text-ink-900 text-sm sm:text-base">
                    {selectedAirport.city} ({selectedAirport.name})
                  </div>
                  <div className="text-xs text-ink-500">
                    Local Time: {formatAirportTimeWithZone(new Date(), selectedAirport.code)}
                  </div>
                </div>
              </div>
              <span className="text-xs text-ink-500 underline ml-2 shrink-0">Change</span>
            </button>

            {showAirportDropdown && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-sand-50 border border-sand-300 rounded-2xl shadow-modal z-30 p-3 space-y-2 max-h-72 overflow-y-auto">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-ink-400" />
                  <input
                    type="text"
                    value={airportSearch}
                    onChange={(e) => setAirportSearch(e.target.value)}
                    placeholder="Search airport code or city..."
                    className="w-full pl-9 pr-3 py-2 bg-sand-100 border border-sand-200 rounded-xl text-xs sm:text-sm text-ink-900 focus:outline-none focus:ring-1 focus:ring-ink-900"
                  />
                </div>

                <div className="divide-y divide-sand-200">
                  {filteredAirports.map((airport) => (
                    <button
                      key={airport.code}
                      type="button"
                      onClick={() => {
                        setSelectedAirportCode(airport.code);
                        setShowAirportDropdown(false);
                      }}
                      className="w-full text-left py-2.5 px-3 hover:bg-sand-200/80 rounded-xl transition-colors flex items-center justify-between"
                    >
                      <div>
                        <span className="font-mono font-bold text-ink-950 mr-2">
                          {airport.code}
                        </span>
                        <span className="text-xs text-ink-800 font-medium">{airport.city}</span>
                        <span className="text-xs text-ink-400 ml-1 truncate">({airport.name})</span>
                      </div>
                      <span className="text-[11px] text-ink-400 shrink-0">
                        {formatAirportTimeWithZone(new Date(), airport.code)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Schedule & Buffers based on Mode */}
        {mode === 'now' ? (
          /* RIGHT NOW MODE */
          <div className="p-5 sm:p-6 bg-sand-100/70 rounded-3xl border border-sand-200 space-y-5">
            <div>
              <h3 className="font-serif text-lg font-semibold text-ink-950">
                Current Layover &amp; Gate Buffer
              </h3>
              <p className="text-xs text-ink-600 mt-0.5">
                Set when you need to walk to your gate so you are never rushed.
              </p>
            </div>

            {/* Presets + Custom Option */}
            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-ink-500 block">
                Leave In Buffer (Minutes from Now):
              </span>
              <div className="flex flex-wrap gap-2">
                {[25, 45, 60, 90].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setQuickLeaveBy(mins)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      leavePreset === mins
                        ? 'bg-ink-950 text-sand-50 border-ink-950'
                        : 'bg-sand-200 hover:bg-sand-300 border-sand-300 text-ink-800'
                    }`}
                  >
                    Leave in {mins}m
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setLeavePreset('custom')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                    leavePreset === 'custom'
                      ? 'bg-ink-950 text-sand-50 border-ink-950'
                      : 'bg-sand-200 hover:bg-sand-300 border-sand-300 text-ink-800'
                  }`}
                >
                  <Sliders className="w-3 h-3" />
                  <span>Custom Minutes</span>
                </button>
              </div>

              {leavePreset === 'custom' && (
                <div className="pt-2 p-3 bg-sand-50 rounded-2xl border border-sand-300 flex items-center gap-3">
                  <span className="text-xs text-ink-600 font-medium whitespace-nowrap">
                    Leave in:
                  </span>
                  <input
                    type="number"
                    min={10}
                    max={600}
                    step={5}
                    value={customLeaveMinutes}
                    onChange={(e) => handleCustomLeaveMinutesChange(parseInt(e.target.value, 10))}
                    className="w-24 px-3 py-1.5 bg-sand-100 border border-sand-300 rounded-xl text-xs sm:text-sm font-semibold text-ink-900 focus:outline-none focus:ring-1 focus:ring-ink-900"
                  />
                  <span className="text-xs text-ink-500">minutes from now</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-ink-700 font-semibold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-accent" />
                  <span>Personal Leave-By Time *</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={leaveByString}
                  onChange={(e) => {
                    setLeaveByString(e.target.value);
                    setLeavePreset('custom');
                    setValidationError(null);
                  }}
                  className="w-full px-3.5 py-2.5 bg-sand-50 border border-sand-300 rounded-xl text-ink-900 text-xs sm:text-sm font-medium focus:outline-none focus:ring-1 focus:ring-ink-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-ink-700 font-semibold flex items-center gap-1.5">
                  <Plane className="w-3.5 h-3.5 text-ink-500 rotate-45" />
                  <span>Flight Departure Time *</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={departureString}
                  onChange={(e) => {
                    setDepartureString(e.target.value);
                    setValidationError(null);
                  }}
                  className="w-full px-3.5 py-2.5 bg-sand-50 border border-sand-300 rounded-xl text-ink-900 text-xs sm:text-sm font-medium focus:outline-none focus:ring-1 focus:ring-ink-900"
                />
              </div>
            </div>

            {/* Live Preview Box */}
            <div className="p-4 bg-sand-50 rounded-2xl border border-sand-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-semibold text-ink-900 block">
                  Usable Airport Meetup Window:
                </span>
                <span className={`text-sm font-bold font-mono ${remainingMinutesUntilLeave < 15 ? 'text-accent' : 'text-pine'}`}>
                  {remainingMinutesUntilLeave > 0 ? `${remainingMinutesUntilLeave} minutes remaining` : 'Expired or in past'}
                </span>
              </div>

              <div className="text-left sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-sand-200">
                <span className="text-ink-500 block">Gate Walk Buffer:</span>
                <span className="font-semibold text-ink-800">
                  {gateBufferMinutes > 0 ? `${gateBufferMinutes}m before flight` : '0m'}
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* SCHEDULE IN ADVANCE MODE */
          <div className="p-5 sm:p-6 bg-sand-100/70 rounded-3xl border border-sand-200 space-y-5">
            <div>
              <div className="flex items-center gap-2 text-ink-950 font-serif font-semibold text-lg">
                <Calendar className="w-5 h-5 text-accent" />
                <span>Schedule Upcoming Connection</span>
              </div>
              <p className="text-xs text-ink-600 mt-0.5">
                Set a future layover date and time. Your profile will become discoverable only when your scheduled start arrives.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-ink-700 font-semibold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-accent" />
                  <span>Layover Start Time (Arrival / Transit In) *</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={scheduleStartString}
                  onChange={(e) => {
                    setScheduleStartString(e.target.value);
                    setValidationError(null);
                  }}
                  className="w-full px-3.5 py-2.5 bg-sand-50 border border-sand-300 rounded-xl text-ink-900 text-xs sm:text-sm font-medium focus:outline-none focus:ring-1 focus:ring-ink-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase tracking-wider text-ink-700 font-semibold flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-accent" />
                    <span>Personal Leave-By Time *</span>
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={scheduleLeaveString}
                    onChange={(e) => {
                      setScheduleLeaveString(e.target.value);
                      setValidationError(null);
                    }}
                    className="w-full px-3.5 py-2.5 bg-sand-50 border border-sand-300 rounded-xl text-ink-900 text-xs sm:text-sm font-medium focus:outline-none focus:ring-1 focus:ring-ink-900"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase tracking-wider text-ink-700 font-semibold flex items-center gap-1.5">
                    <Plane className="w-3.5 h-3.5 text-ink-500 rotate-45" />
                    <span>Next Flight Departure *</span>
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={scheduleDepartureString}
                    onChange={(e) => {
                      setScheduleDepartureString(e.target.value);
                      setValidationError(null);
                    }}
                    className="w-full px-3.5 py-2.5 bg-sand-50 border border-sand-300 rounded-xl text-ink-900 text-xs sm:text-sm font-medium focus:outline-none focus:ring-1 focus:ring-ink-900"
                  />
                </div>
              </div>

              {/* Schedule Preview Box */}
              <div className="p-4 bg-sand-50 rounded-2xl border border-sand-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-semibold text-ink-900 block">
                    Planned Meetup Window:
                  </span>
                  <span className="text-sm font-bold font-mono text-ink-950">
                    {usableSessionWindowMinutes > 0 ? `${usableSessionWindowMinutes} minutes available` : 'Invalid window'}
                  </span>
                </div>

                <div className="text-left sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-sand-200">
                  <span className="text-ink-500 block">Gate Buffer:</span>
                  <span className="font-semibold text-ink-800">
                    {gateBufferMinutes > 0 ? `${gateBufferMinutes}m before flight` : '0m'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Desired Meetup Duration with Custom Option */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-mono uppercase tracking-wider text-ink-600 font-semibold">
              Desired Meetup Duration
            </label>
            <span className="text-xs text-ink-500">Selected: {effectiveDuration} mins</span>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {[10, 20, 30].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setDurationPreset(d);
                  setValidationError(null);
                }}
                className={`py-3 px-2 sm:px-4 rounded-2xl border text-center transition-all ${
                  durationPreset === d
                    ? 'bg-ink-950 text-sand-50 border-ink-950 shadow-subtle'
                    : 'bg-sand-100 text-ink-800 border-sand-200 hover:bg-sand-200'
                }`}
              >
                <div className="font-serif font-bold text-sm sm:text-base">{d}m</div>
                <div className="text-[10px] text-ink-400 mt-0.5 hidden xs:block">
                  {d === 10 ? 'Espresso' : d === 20 ? 'Standard' : 'Meal'}
                </div>
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setDurationPreset('custom');
                setValidationError(null);
              }}
              className={`py-3 px-2 sm:px-4 rounded-2xl border text-center transition-all ${
                durationPreset === 'custom'
                  ? 'bg-ink-950 text-sand-50 border-ink-950 shadow-subtle'
                  : 'bg-sand-100 text-ink-800 border-sand-200 hover:bg-sand-200'
              }`}
            >
              <div className="font-serif font-bold text-sm sm:text-base">Custom</div>
              <div className="text-[10px] text-ink-400 mt-0.5 hidden xs:block">Any length</div>
            </button>
          </div>

          {durationPreset === 'custom' && (
            <div className="mt-2 p-3.5 bg-sand-50 rounded-2xl border border-sand-300 flex items-center gap-3">
              <span className="text-xs text-ink-700 font-medium">Custom duration:</span>
              <input
                type="number"
                min={5}
                max={120}
                step={5}
                value={customDuration}
                onChange={(e) => handleCustomDurationChange(parseInt(e.target.value, 10))}
                className="w-24 px-3 py-1.5 bg-sand-100 border border-sand-300 rounded-xl text-xs sm:text-sm font-semibold text-ink-900 focus:outline-none focus:ring-1 focus:ring-ink-900"
              />
              <span className="text-xs text-ink-500">minutes (5 to 120 mins)</span>
            </div>
          )}
        </div>

        {/* Activity Cards */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-mono uppercase tracking-wider text-ink-600 font-semibold">
              Select What You&apos;re Up For
            </label>
            <span className="text-xs text-ink-400">Select one or more</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(Object.keys(ACTIVITY_META) as MeetupActivity[]).map((act) => {
              const selected = selectedActivities.includes(act);
              const meta = ACTIVITY_META[act];
              const Icon = meta.icon;
              return (
                <button
                  key={act}
                  type="button"
                  onClick={() => toggleActivity(act)}
                  className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    selected
                      ? 'bg-sand-150 border-ink-950 ring-1 ring-ink-950'
                      : 'bg-sand-100/70 border-sand-200 hover:bg-sand-200/70'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${selected ? 'text-accent' : 'text-ink-600'}`} />
                  <div>
                    <span className="text-xs sm:text-sm font-semibold text-ink-900 block">
                      {meta.label}
                    </span>
                    <span className="text-xs text-ink-500 leading-snug mt-0.5 block">
                      {meta.description}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Meetup Format */}
        <div className="space-y-2">
          <label className="text-xs font-mono uppercase tracking-wider text-ink-600 font-semibold block">
            Meetup Format
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'one_to_one', label: 'One-to-One' },
              { id: 'small_group', label: 'Small Group' },
              { id: 'either', label: 'Either is Great' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormat(f.id as MeetupFormat)}
                className={`py-2.5 px-3 rounded-xl border text-xs font-medium text-center transition-all ${
                  format === f.id
                    ? 'bg-ink-950 text-sand-50 border-ink-950'
                    : 'bg-sand-100 text-ink-700 border-sand-200 hover:bg-sand-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Validation error notice */}
        {validationError && (
          <div className="p-4 bg-accent-subtle rounded-2xl border border-accent-border flex items-start gap-2.5 text-xs text-accent-dark">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-accent" />
            <p>{validationError}</p>
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-4 px-6 rounded-2xl bg-ink-950 hover:bg-ink-900 text-sand-50 font-medium text-base flex items-center justify-center gap-2.5 transition-all shadow-subtle hover:shadow-card group"
          >
            {isSaved ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-pine animate-bounce" />
                <span>{isScheduled ? 'Layover Scheduled!' : 'Availability Activated!'}</span>
              </>
            ) : (
              <>
                <span>
                  {isScheduled
                    ? 'Schedule Connection in Advance'
                    : 'Save & Find People to Meet'}
                </span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
