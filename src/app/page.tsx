'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Clock,
  ArrowRight,
  Compass,
  ShieldCheck,
  Coffee,
  Sparkles,
  MapPin,
  Users,
  CheckCircle2,
  Plane,
} from 'lucide-react';
import { UserProfile, AvailabilitySession } from '@/lib/types';
import { getSavedProfile, getSavedSession } from '@/lib/storage';
import TimeRemainingBadge from '@/components/TimeRemainingBadge';
import ActivityPill from '@/components/ActivityPill';

export default function HomePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<AvailabilitySession | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setProfile(getSavedProfile());
    setSession(getSavedSession());
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-ink-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Returning user with active layover session
  if (profile && session && session.status === 'active') {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 space-y-6">
        {/* Active Session Dashboard Card */}
        <div className="bg-sand-50 rounded-3xl border border-sand-300 p-6 sm:p-8 shadow-card relative overflow-hidden">
          <div className="flex items-center justify-between gap-4 mb-4">
            <span className="text-xs font-mono uppercase tracking-widest text-accent font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
              Active Airport Session
            </span>
            <Link
              href="/availability"
              className="text-xs font-medium text-ink-600 hover:text-ink-950 underline"
            >
              Update flight times
            </Link>
          </div>

          <div className="space-y-1 mb-6">
            <div className="flex items-baseline gap-2">
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950">
                {session.airportCode}
              </h2>
              <span className="text-xs text-ink-500">Terminal Layover</span>
            </div>
            <p className="text-xs sm:text-sm text-ink-600">
              {session.travelingFrom && `Arrived from ${session.travelingFrom}`}
              {session.travelingFrom && session.flyingTo && ' • '}
              {session.flyingTo && `Flying to ${session.flyingTo}`}
            </p>
          </div>

          {/* Time Remaining Bar */}
          <div className="p-4 bg-sand-100 rounded-2xl border border-sand-200/80 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs text-ink-500 block mb-0.5 font-medium">Usable Meetup Time</span>
              <TimeRemainingBadge
                leaveByIso={session.leaveByTime}
                airportCode={session.airportCode}
                size="lg"
              />
            </div>
            <div className="text-left sm:text-right">
              <span className="text-xs text-ink-500 block mb-0.5">Meetup Duration</span>
              <span className="text-sm font-semibold text-ink-900">{session.desiredDuration} mins</span>
            </div>
          </div>

          {/* Up for activities */}
          <div className="mb-8">
            <span className="text-xs font-mono uppercase tracking-wider text-ink-500 block mb-2">
              You are up for:
            </span>
            <div className="flex flex-wrap gap-2">
              {session.activities.map((act) => (
                <ActivityPill key={act} activity={act} size="sm" />
              ))}
            </div>
          </div>

          {/* Primary Action Button: "Meet someone" */}
          <Link
            href="/discover"
            className="w-full py-4 px-6 rounded-2xl bg-ink-950 hover:bg-ink-900 text-sand-50 font-medium text-base sm:text-lg flex items-center justify-center gap-3 transition-all shadow-subtle hover:shadow-card group"
          >
            <Users className="w-5 h-5 text-sand-50 group-hover:scale-105 transition-transform" />
            <span>Meet someone at {session.airportCode}</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Profile Summary Card */}
        <div className="bg-sand-100/70 rounded-3xl border border-sand-200 p-5 sm:p-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="relative w-12 h-12 rounded-2xl overflow-hidden shrink-0 border border-sand-300">
              <Image
                src={profile.photos[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                alt={profile.name}
                fill
                className="object-cover"
              />
            </div>
            <div>
              <h4 className="font-serif text-base font-bold text-ink-900">{profile.name}</h4>
              <p className="text-xs text-ink-600 line-clamp-1">{profile.headline || profile.bio}</p>
            </div>
          </div>
          <Link
            href="/onboard"
            className="text-xs font-medium text-ink-700 hover:text-ink-950 px-3 py-1.5 rounded-xl border border-sand-300 hover:bg-sand-200 transition-colors shrink-0"
          >
            Edit Profile
          </Link>
        </div>
      </div>
    );
  }

  // Returning user without active session
  if (profile) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 space-y-6">
        <div className="bg-sand-50 rounded-3xl border border-sand-300 p-6 sm:p-8 shadow-subtle space-y-5">
          <div className="flex items-center gap-4">
            <div className="relative w-14 h-14 rounded-2xl overflow-hidden shrink-0 border border-sand-300">
              <Image
                src={profile.photos[0]}
                alt={profile.name}
                fill
                className="object-cover"
              />
            </div>
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-ink-400">Welcome back</span>
              <h2 className="font-serif text-2xl font-bold text-ink-900">{profile.name}</h2>
              <p className="text-xs text-ink-600">{profile.headline || 'Ready for your next journey'}</p>
            </div>
          </div>

          <div className="p-4 bg-sand-100 rounded-2xl border border-sand-200 space-y-2">
            <span className="text-xs font-medium text-ink-900 block">No active airport layover set</span>
            <p className="text-xs text-ink-600 leading-relaxed">
              Set your departure time and personal leave-by buffer to discover fellow travelers with matching available time.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <Link
              href="/availability"
              className="flex-1 py-3.5 px-6 rounded-2xl bg-ink-950 hover:bg-ink-900 text-sand-50 font-medium text-sm sm:text-base flex items-center justify-center gap-2 transition-all shadow-subtle"
            >
              <Clock className="w-4 h-4" />
              <span>Set Airport Availability</span>
            </Link>
            <Link
              href="/discover"
              className="py-3.5 px-6 rounded-2xl border border-sand-300 hover:bg-sand-200 text-ink-800 font-medium text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Users className="w-4 h-4 text-ink-500" />
              <span>Explore Demo Feed</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // New user: Editorial Landing Page
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-14 space-y-12 sm:space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-6 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sand-200/80 border border-sand-300 text-xs font-mono uppercase tracking-wider text-ink-700">
          <Clock className="w-3.5 h-3.5 text-accent" />
          <span>Designed strictly around usable layover time</span>
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight text-ink-950 leading-[1.12]">
          You&apos;ve got time. <br />
          <span className="italic font-normal text-accent font-serif">Meet someone interesting.</span>
        </h1>

        <p className="text-base sm:text-lg text-ink-600 leading-relaxed max-w-xl mx-auto">
          Layovers are wasted sitting at quiet gates. InBetween pairs travelers at the same airport for
          coffee, startup conversations, travel stories, coworking, or games—calculated down to the
          minute so you never risk missing boarding.
        </p>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <Link
            href="/onboard"
            className="w-full sm:w-auto py-4 px-8 rounded-2xl bg-ink-950 hover:bg-ink-900 text-sand-50 font-medium text-base flex items-center justify-center gap-2.5 transition-all shadow-subtle hover:shadow-card group"
          >
            <span>Find people to meet</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href="/discover"
            className="w-full sm:w-auto py-4 px-6 rounded-2xl border border-sand-300 hover:bg-sand-200/80 text-ink-800 font-medium text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <span>Browse active airport feed</span>
          </Link>
        </div>

        <div className="pt-2 flex items-center justify-center gap-6 text-xs text-ink-500">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-pine" />
            No swiping or dating mechanics
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-pine" />
            Public terminal meetups only
          </span>
        </div>
      </section>

      {/* Philosophy & How it works (3 Steps) */}
      <section className="bg-sand-100/70 border border-sand-200/90 rounded-3xl p-6 sm:p-10 space-y-8">
        <div className="text-center space-y-1">
          <span className="text-xs font-mono uppercase tracking-widest text-ink-400">
            How InBetween Works
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950">
            Connections between destinations
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-sand-50 rounded-2xl p-5 border border-sand-200/80 space-y-3">
            <div className="w-9 h-9 rounded-xl bg-sand-200 flex items-center justify-center text-ink-900 font-mono font-bold text-sm">
              01
            </div>
            <h3 className="font-serif font-semibold text-lg text-ink-900">
              Set Your Leave-By Time
            </h3>
            <p className="text-xs sm:text-sm text-ink-600 leading-relaxed">
              Enter your departure time and personal gate buffer. The matching engine only considers
              travelers whose overlapping time comfortably accommodates your meetup.
            </p>
          </div>

          <div className="bg-sand-50 rounded-2xl p-5 border border-sand-200/80 space-y-3">
            <div className="w-9 h-9 rounded-xl bg-sand-200 flex items-center justify-center text-ink-900 font-mono font-bold text-sm">
              02
            </div>
            <h3 className="font-serif font-semibold text-lg text-ink-900">
              Pick What You&apos;re Up For
            </h3>
            <p className="text-xs sm:text-sm text-ink-600 leading-relaxed">
              Whether you need 20 minutes of startup brainstorm, a quiet coffee partner, or a travel
              story swap, filter by your current mood and desired duration (10, 20, or 30m).
            </p>
          </div>

          <div className="bg-sand-50 rounded-2xl p-5 border border-sand-200/80 space-y-3">
            <div className="w-9 h-9 rounded-xl bg-sand-200 flex items-center justify-center text-ink-900 font-mono font-bold text-sm">
              03
            </div>
            <h3 className="font-serif font-semibold text-lg text-ink-900">
              Meet at a Public Hub
            </h3>
            <p className="text-xs sm:text-sm text-ink-600 leading-relaxed">
              Mutual acceptance unlocks a suggested central cafe or public atrium. A live countdown
              and gate reminders keep you on track for boarding.
            </p>
          </div>
        </div>
      </section>

      {/* Trust & Safety Highlights */}
      <section className="border-t border-sand-200 pt-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-ink-600">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-pine shrink-0" />
          <p className="max-w-md">
            <strong>Safety by design:</strong> InBetween never shares boarding passes, seat rows,
            or real-time GPS locations. All meetups happen strictly in open, public airport areas.
          </p>
        </div>
        <Link
          href="/safety"
          className="text-accent hover:underline font-medium shrink-0"
        >
          Read community guidelines →
        </Link>
      </section>
    </div>
  );
}
