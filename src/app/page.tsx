'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-8 sm:pt-14 pb-16 space-y-12 sm:space-y-16">
      {/* Hero Section — Consistently centre-aligned, bold prominent headline, refined typography */}
      <section className="text-center space-y-5 max-w-xl mx-auto">
        {/* Bold, prominent and elegant headline */}
        <h1 className="font-serif font-bold text-4xl sm:text-5xl md:text-[3.25rem] tracking-tight text-ink-950 leading-[1.14]">
          Meet your someone in between.
        </h1>

        {/* Supporting line in quotation marks, refined typography, slightly lighter than headline */}
        <p className="font-serif text-lg sm:text-xl md:text-[1.35rem] text-ink-700 font-normal leading-snug tracking-tight max-w-lg mx-auto">
          &ldquo;A friend. A co-founder. A kindred spirit. Or simply someone worth meeting on this big, beautiful planet.&rdquo;
        </p>

        {/* Natural, effortless body copy */}
        <div className="space-y-3 pt-1 text-sm sm:text-base text-ink-600 leading-relaxed max-w-lg mx-auto">
          <p>
            Whether you&apos;re travelling solo, building something, or simply curious about the people around you, there&apos;s room for an unexpected connection between destinations.
          </p>
          <p className="text-ink-800 font-medium">
            You never know where a simple hello might lead.
          </p>
        </div>

        {/* Balanced, understated action buttons */}
        <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/discover"
            className="w-full sm:w-auto py-3 px-6 rounded-xl bg-ink-950 hover:bg-ink-900 text-sand-50 text-sm font-medium flex items-center justify-center gap-2 transition-all shadow-subtle hover:shadow-card group"
          >
            <span>Find people to meet</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            href="/availability"
            className="w-full sm:w-auto py-3 px-6 rounded-xl border border-sand-300 hover:bg-sand-100 text-ink-800 text-sm font-medium flex items-center justify-center transition-colors"
          >
            <span>Set layover availability</span>
          </Link>
        </div>

        {/* Understated assurances */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 text-xs text-ink-400">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-ink-400" />
            No swiping or dating mechanics
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-ink-400" />
            Public terminal meetups only
          </span>
        </div>
      </section>

      {/* How InBetween Works — Understated 3-step grid */}
      <section className="border-t border-sand-200/90 pt-10 sm:pt-12 space-y-6">
        <div className="text-center space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-widest text-ink-400 font-semibold block">
            How It Works
          </span>
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-ink-950">
            Connections between destinations
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl border border-sand-200 bg-sand-50/60 space-y-2 text-center sm:text-left">
            <span className="text-[11px] font-mono font-semibold text-ink-400 block">01</span>
            <h3 className="font-serif font-semibold text-sm text-ink-900">
              Set Your Leave-By Time
            </h3>
            <p className="text-xs text-ink-500 leading-relaxed">
              Enter your departure time and gate buffer. The matching engine only considers travelers whose available layover time fits yours.
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-sand-200 bg-sand-50/60 space-y-2 text-center sm:text-left">
            <span className="text-[11px] font-mono font-semibold text-ink-400 block">02</span>
            <h3 className="font-serif font-semibold text-sm text-ink-900">
              Pick What You&apos;re Up For
            </h3>
            <p className="text-xs text-ink-500 leading-relaxed">
              Filter by spontaneous conversation, quiet coffee, or startup brainstorming across 10, 20, or 30-minute intervals.
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-sand-200 bg-sand-50/60 space-y-2 text-center sm:text-left">
            <span className="text-[11px] font-mono font-semibold text-ink-400 block">03</span>
            <h3 className="font-serif font-semibold text-sm text-ink-900">
              Meet at a Public Hub
            </h3>
            <p className="text-xs text-ink-500 leading-relaxed">
              Mutual acceptance unlocks a suggested central cafe or seating atrium. A live countdown and gate reminders keep you on track.
            </p>
          </div>
        </div>
      </section>

      {/* Trust & Safety Highlights */}
      <section className="border-t border-sand-200/90 pt-6 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-ink-500">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-pine shrink-0" />
          <p>
            Public terminal spaces only. Never shares boarding passes or precise gate locations.
          </p>
        </div>
        <Link
          href="/safety"
          className="text-ink-700 hover:text-ink-950 underline underline-offset-4 font-medium shrink-0 text-center sm:text-right"
        >
          Safety guidelines
        </Link>
      </section>
    </div>
  );
}
