'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Plane,
  EyeOff,
  UserX,
  Volume2,
  Trash2,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import {
  getBlockedUserIds,
  resetPassedTravelers,
  resetDemoState,
  getNotificationSettings,
  saveNotificationSettings,
} from '@/lib/storage';
import { NotificationSettings } from '@/lib/types';

export default function SafetyPage() {
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const [settings, setSettings] = useState<NotificationSettings>({
    inAppAlerts: true,
    gateReminderMinutes: 15,
    soundEnabled: true,
    browserPushOptIn: false,
  });
  const [resetDone, setResetDone] = useState(false);
  const [alarmTested, setAlarmTested] = useState(false);

  useEffect(() => {
    setBlockedIds(getBlockedUserIds());
    setSettings(getNotificationSettings());
  }, []);

  const handleTestAlarm = () => {
    setAlarmTested(true);
    // Subtle web audio synthetic chime
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.3); // A5
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.6);
    } catch {}

    setTimeout(() => setAlarmTested(false), 2500);
  };

  const handleResetAllData = () => {
    if (confirm('Reset all demo profiles, sessions, and request history in local storage?')) {
      resetDemoState();
      setResetDone(true);
      setTimeout(() => {
        window.location.href = '/';
      }, 1000);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-16 space-y-8">
      {/* Page Header */}
      <div className="space-y-1">
        <span className="text-xs font-mono uppercase tracking-wider text-accent font-semibold">
          Trust, Safety &amp; Ground Rules
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950">
          Airport Safety First
        </h1>
        <p className="text-xs sm:text-sm text-ink-600 leading-relaxed">
          InBetween is engineered specifically for transparent, public airport environments where both
          travelers have flights to catch.
        </p>
      </div>

      {/* Safety Guidance Cards */}
      <div className="space-y-4">
        <div className="p-5 sm:p-6 bg-white rounded-3xl border border-sand-200 shadow-2xs space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sand-100 flex items-center justify-center text-accent border border-sand-200">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-ink-900">
                1. Central Public Areas Exclusively
              </h3>
              <p className="text-xs text-ink-500">Visible, staffed, bustling concourses</p>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-ink-700 leading-relaxed">
            All proposed meetup locations must be in open terminal cafes, central dining halls, or
            high-traffic concourse seating areas. Never agree to meet in secluded service corridors,
            remote empty gates, or outside security checkpoints during short connections.
          </p>
        </div>

        <div className="p-5 sm:p-6 bg-white rounded-3xl border border-sand-200 shadow-2xs space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sand-100 flex items-center justify-center text-accent border border-sand-200">
              <EyeOff className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-ink-900">
                2. Protect Your Luggage &amp; Documents
              </h3>
              <p className="text-xs text-ink-500">Universal airport security protocol</p>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-ink-700 leading-relaxed">
            Never watch baggage for strangers, accept packages, or ask a fellow traveler to hold your
            bags. Never display boarding pass QR codes, booking references (PNR), or passport numbers
            in profile photos or chats.
          </p>
        </div>

        <div className="p-5 sm:p-6 bg-white rounded-3xl border border-sand-200 shadow-2xs space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sand-100 flex items-center justify-center text-accent border border-sand-200">
              <Plane className="w-5 h-5 rotate-45" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-ink-900">
                3. Gate Departure Countdown Alert
              </h3>
              <p className="text-xs text-ink-500">Never miss your flight</p>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-ink-700 leading-relaxed">
            Your personal leave-by buffer accounts for terminal transit times. InBetween triggers an
            in-app alert 15 minutes before your leave-by time so you can conclude conversations
            courteously and walk to your gate.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={handleTestAlarm}
              className="inline-flex items-center gap-2 px-4 py-2 bg-sand-200 hover:bg-sand-300 rounded-xl text-xs font-medium text-ink-900 transition-colors"
            >
              <Volume2 className="w-4 h-4 text-accent" />
              <span>{alarmTested ? 'Chime played! (Simulated reminder)' : 'Test Gate Alert Chime'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Honest Verification Disclosure */}
      <div className="p-5 sm:p-6 bg-sand-50 rounded-3xl border border-sand-300 space-y-3">
        <div className="flex items-center gap-2 text-ink-900 font-serif font-bold text-base">
          <ShieldAlert className="w-5 h-5 text-accent" />
          <span>Verification Standards &amp; Prototype Transparency</span>
        </div>
        <p className="text-xs sm:text-sm text-ink-700 leading-relaxed">
          In our upcoming production build, traveler accounts will feature photo-ID verification and
          real boarding pass passkey authentication. To maintain integrity, all profiles in this
          working prototype are clearly identified as <strong>Demo • Unverified</strong>. We never
          claim simulated users are verified.
        </p>
      </div>

      {/* Blocked Users Section */}
      <div className="p-5 sm:p-6 bg-sand-100/70 rounded-3xl border border-sand-200 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-base font-bold text-ink-900">
            Blocked Profiles ({blockedIds.length})
          </h3>
          <span className="text-xs text-ink-400">Strict isolation</span>
        </div>
        {blockedIds.length === 0 ? (
          <p className="text-xs text-ink-500">You haven&apos;t blocked any travelers.</p>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-ink-600">
              Blocked travelers cannot view your availability or send meetup requests:
            </p>
            <div className="flex flex-wrap gap-2">
              {blockedIds.map((id) => (
                <span
                  key={id}
                  className="px-3 py-1 bg-sand-200 rounded-xl text-xs font-mono text-ink-800"
                >
                  {id}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Demo State Controls */}
      <div className="p-5 sm:p-6 bg-sand-100/70 rounded-3xl border border-sand-200 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-base font-bold text-ink-900">
            Demo Reset &amp; Local Storage
          </h3>
          <RotateCcw className="w-4 h-4 text-ink-400" />
        </div>
        <p className="text-xs text-ink-600 leading-relaxed">
          All prototype state (profile, active session, requests, and notifications) lives strictly in
          your browser&apos;s local storage. You can reset to a fresh clean state at any time.
        </p>
        <div className="pt-1">
          <button
            type="button"
            onClick={handleResetAllData}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-accent/40 bg-accent-subtle hover:bg-accent-subtle/80 text-xs font-medium text-accent-dark transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{resetDone ? 'Resetting...' : 'Reset Demo State to Defaults'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
