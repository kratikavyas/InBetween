'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Coffee,
  MapPin,
  Sparkles,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-20 space-y-12 sm:space-y-16">
        {/* HERO CARD BOX: Cultural Textile World Map & Travel Doodles Strictly Contained Inside This Section */}
        <section className="relative rounded-3xl border-2 border-sand-300 bg-sand-50/60 p-5 sm:p-8 md:p-12 shadow-card overflow-hidden text-center">
          {/* 1. VIVID TAPESTRY WORLD MAP BACKDROP (Inside This Box) */}
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
            <img
              src="/images/world-map-tapestry.jpg"
              alt=""
              className="w-full h-full object-contain sm:object-cover object-center opacity-80 sm:opacity-90 mix-blend-multiply dark:mix-blend-screen scale-105"
            />
            {/* Watermark shield in bottom-right */}
            <div className="absolute bottom-0 right-0 w-44 h-16 bg-white/95 dark:bg-ink-950/95 blur-xs" />
          </div>

          {/* 2. HAND-DRAWN TRAVEL DOODLES (Inside This Box — No City/Country Names) */}
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
            {/* Airplane with Looped Trail (Top Left) */}
            <div className="absolute top-2 sm:top-5 left-2 sm:left-6 opacity-80 dark:opacity-40">
              <svg width="100" height="70" viewBox="0 0 110 80" fill="none" stroke="currentColor" className="text-ink-700">
                <path d="M5 65 C25 68, 45 45, 32 28 C22 12, 50 10, 75 24" strokeWidth="1.5" strokeDasharray="3 3" strokeLinecap="round" />
                <g transform="translate(75, 16) rotate(22)">
                  <path d="M0 12 L22 12 C26 12 29 9 31 6 C29 3 26 0 22 0 L15 0 L10 8 L3 8 L1 4 L-2 4 L-1 12 L10 12" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" fill="none" />
                  <path d="M10 8 L16 -4 L19 -4 L16 8" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="16" cy="6" r="0.8" fill="currentColor" />
                  <circle cx="20" cy="6" r="0.8" fill="currentColor" />
                </g>
              </svg>
            </div>

            {/* Global Transit Stamp (Top Right — No City Names) */}
            <div className="absolute top-3 sm:top-5 right-2 sm:right-6 opacity-75 dark:opacity-30 rotate-12">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 border-dashed border-sky-700/70 p-1 flex items-center justify-center bg-white/30 backdrop-blur-xs">
                <div className="w-full h-full rounded-full border border-sky-700/60 flex flex-col items-center justify-center text-center text-sky-900 dark:text-sky-300 font-mono text-[8px] uppercase tracking-wider leading-tight">
                  <span className="font-bold text-[8.5px]">INBETWEEN</span>
                  <span className="text-[10px] font-bold text-accent py-0.5">WORLD</span>
                  <span className="text-[7px] tracking-widest">TRANSIT PASS</span>
                  <span className="text-[6.5px] text-sky-700 font-semibold">GLOBAL</span>
                </div>
              </div>
            </div>

            {/* Vintage Suitcase Doodle (Mid-Left) */}
            <div className="hidden sm:block absolute top-48 left-4 opacity-75 dark:opacity-35 -rotate-6">
              <svg width="60" height="52" viewBox="0 0 74 64" fill="none" stroke="currentColor" className="text-ink-700">
                <rect x="8" y="18" width="54" height="38" rx="6" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="22" y1="18" x2="22" y2="56" strokeWidth="1.3" strokeDasharray="2 2" />
                <line x1="48" y1="18" x2="48" y2="56" strokeWidth="1.3" strokeDasharray="2 2" />
                <path d="M26 18 V10 C26 7 28 6 32 6 H38 C42 6 44 7 44 10 V18" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M48 28 L56 34 L54 38 L46 32 Z" strokeWidth="1.3" fill="none" strokeLinejoin="round" />
                <circle cx="49" cy="30" r="0.75" fill="currentColor" />
              </svg>
            </div>

            {/* Steaming Coffee Cup Doodle (Mid-Right) */}
            <div className="hidden sm:block absolute top-52 right-4 opacity-75 dark:opacity-35 rotate-6">
              <svg width="50" height="50" viewBox="0 0 60 60" fill="none" stroke="currentColor" className="text-ink-700">
                <path d="M12 22 H42 V36 C42 43 36 47 27 47 C18 47 12 43 12 36 Z" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M42 26 C47 26 49 29 49 33 C49 37 45 40 42 40" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M8 50 C18 53 36 53 46 50" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M20 16 Q22 11 20 7" strokeWidth="1.3" strokeLinecap="round" />
                <path d="M27 17 Q30 11 28 6" strokeWidth="1.3" strokeLinecap="round" />
                <path d="M34 16 Q36 11 34 8" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
            </div>

            {/* Sketched Globe Doodle (Bottom Right) */}
            <div className="hidden md:block absolute bottom-3 right-6 opacity-70 dark:opacity-30 rotate-12">
              <svg width="55" height="62" viewBox="0 0 68 76" fill="none" stroke="currentColor" className="text-ink-700">
                <circle cx="34" cy="30" r="22" strokeWidth="1.6" />
                <ellipse cx="34" cy="30" rx="22" ry="7" strokeWidth="1.3" strokeDasharray="3 2" />
                <path d="M34 8 C43 14 43 46 34 52" strokeWidth="1.3" strokeLinecap="round" />
                <path d="M34 8 C25 14 25 46 34 52" strokeWidth="1.3" strokeLinecap="round" />
                <path d="M10 30 C10 44 21 54 34 54 C47 54 58 44 58 30" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M34 54 V66" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M22 66 H46" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>

            {/* Global Dotted Flight Arcs Connecting Continents */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 450" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M120,150 Q280,30 460,120" stroke="rgba(14, 165, 233, 0.6)" strokeWidth="1.8" strokeDasharray="4 4" />
              <path d="M460,120 Q600,60 700,160" stroke="rgba(14, 165, 233, 0.6)" strokeWidth="1.8" strokeDasharray="4 4" />
              <path d="M220,280 Q450,380 680,320" stroke="rgba(245, 158, 11, 0.55)" strokeWidth="1.6" strokeDasharray="4 4" />
            </svg>
          </div>

          {/* 3. CENTRAL HERO CONTENT: Translucent Framed Plaque so both the map and text shine */}
          <div className="relative z-10 max-w-xl mx-auto space-y-6 bg-white/80 dark:bg-ink-950/85 backdrop-blur-md p-6 sm:p-9 rounded-3xl border border-white/70 dark:border-ink-800 shadow-card">
            {/* Category badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-100/90 border border-sand-200/90 text-[11px] font-mono uppercase tracking-wider text-ink-600 shadow-2xs">
              <Sparkles className="w-3 h-3 text-accent" />
              <span>Spontaneous Layover Connections</span>
            </div>

            {/* Bold, prominent and elegant headline */}
            <h1 className="font-serif font-bold text-4xl sm:text-5xl md:text-[3.25rem] tracking-tight text-ink-950 leading-[1.14]">
              Meet your someone in between.
            </h1>

            {/* Supporting line in quotation marks */}
            <p className="font-serif text-lg sm:text-xl md:text-[1.35rem] text-ink-700 font-normal leading-snug tracking-tight max-w-lg mx-auto">
              &ldquo;A friend. A co-founder. A kindred spirit. Or simply someone worth meeting on this big, beautiful planet.&rdquo;
            </p>

            {/* Natural body copy */}
            <div className="space-y-3 pt-1 text-sm sm:text-base text-ink-600 leading-relaxed max-w-lg mx-auto">
              <p>
                Whether you&apos;re travelling solo, building something, or simply curious about the people around you, there&apos;s room for an unexpected connection between destinations.
              </p>
              <p className="text-ink-950 font-medium">
                You never know where a simple hello might lead.
              </p>
            </div>

            {/* Balanced action buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/discover"
                className="w-full sm:w-auto py-3 px-6 rounded-xl bg-ink-950 hover:bg-ink-900 text-sand-50 text-sm font-medium flex items-center justify-center gap-2 transition-all shadow-subtle hover:shadow-card group"
              >
                <span>Find people to meet</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <Link
                href="/availability"
                className="w-full sm:w-auto py-3 px-6 rounded-xl border border-sand-300 hover:bg-sand-100 text-ink-800 text-sm font-medium flex items-center justify-center transition-colors bg-white/90 backdrop-blur-xs"
              >
                <span>Set layover availability</span>
              </Link>
            </div>

            {/* Assurances */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-ink-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                No swiping or dating mechanics
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                Public terminal meetups only
              </span>
            </div>
          </div>
        </section>

        {/* How InBetween Works — Refined Travel Journal Cards */}
        <section className="border-t border-sand-200/90 pt-12 sm:pt-14 space-y-7">
          <div className="text-center space-y-1.5">
            <span className="text-[11px] font-mono uppercase tracking-widest text-ink-400 font-semibold block">
              How It Works
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink-950">
              Connections between destinations
            </h2>
            <p className="text-xs sm:text-sm text-ink-500 max-w-md mx-auto">
              Three simple steps to turning dead airport layover time into meaningful shared moments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {/* Step 1 */}
            <div className="p-5 rounded-2xl border border-sand-200 bg-white shadow-2xs hover:shadow-card hover:border-sand-300 transition-all space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-accent bg-sand-100 px-2 py-0.5 rounded-md">
                    01
                  </span>
                  <Clock className="w-4 h-4 text-ink-400" />
                </div>
                <h3 className="font-serif font-semibold text-base text-ink-900">
                  Set Your Leave-By Time
                </h3>
                <p className="text-xs text-ink-500 leading-relaxed">
                  Enter your departure time and gate buffer. The matching engine only considers travelers whose available layover time fits yours.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-5 rounded-2xl border border-sand-200 bg-white shadow-2xs hover:shadow-card hover:border-sand-300 transition-all space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-accent bg-sand-100 px-2 py-0.5 rounded-md">
                    02
                  </span>
                  <Coffee className="w-4 h-4 text-ink-400" />
                </div>
                <h3 className="font-serif font-semibold text-base text-ink-900">
                  Pick What You&apos;re Up For
                </h3>
                <p className="text-xs text-ink-500 leading-relaxed">
                  Filter by spontaneous conversation, quiet coffee, or startup brainstorming across 10, 20, or 30-minute intervals.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-5 rounded-2xl border border-sand-200 bg-white shadow-2xs hover:shadow-card hover:border-sand-300 transition-all space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-accent bg-sand-100 px-2 py-0.5 rounded-md">
                    03
                  </span>
                  <MapPin className="w-4 h-4 text-ink-400" />
                </div>
                <h3 className="font-serif font-semibold text-base text-ink-900">
                  Meet at a Public Hub
                </h3>
                <p className="text-xs text-ink-500 leading-relaxed">
                  Mutual acceptance unlocks a suggested central cafe or seating atrium. A live countdown and gate reminders keep you on track.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Trust & Safety Highlights */}
        <section className="rounded-2xl border border-sand-200 bg-sand-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-ink-600">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-1.5 rounded-lg bg-pine/10 text-pine shrink-0 mt-0.5 sm:mt-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="font-medium text-ink-900">Public terminal spaces only</p>
              <p className="text-ink-500">
                Never shares boarding passes, precise gate numbers, or real-time location.
              </p>
            </div>
          </div>
          <Link
            href="/safety"
            className="text-ink-900 hover:text-ink-950 underline underline-offset-4 font-medium shrink-0 text-left sm:text-right text-xs"
          >
            Read Safety Guidelines &rarr;
          </Link>
        </section>
      </div>
    </div>
  );
}
