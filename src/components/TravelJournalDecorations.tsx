'use client';

import React from 'react';

export default function TravelJournalDecorations() {
  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Soft Ambient Radial Warmth for Tapestry Backdrop */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[750px] sm:w-[950px] h-[550px] bg-gradient-to-b from-sand-100/80 via-sky-50/50 to-transparent blur-2xl rounded-full" />

      {/* Cultural Textile World Map Collage Backdrop */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[48%] w-[92%] sm:w-[860px] md:w-[1040px] max-w-5xl">
        <div className="relative aspect-[736/480] w-full overflow-hidden [mask-image:radial-gradient(ellipse_at_center,black_70%,transparent_98%)]">
          {/* Main Tapestry World Map Image */}
          <img
            src="/images/world-map-tapestry.jpg"
            alt=""
            className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-screen opacity-70 sm:opacity-80 dark:opacity-30 scale-105"
          />

          {/* Bottom-right watermark shield (cleanly covers any legacy artist tag with matching background) */}
          <div className="absolute bottom-0 right-0 w-44 h-16 bg-sand-50/95 dark:bg-ink-950/95 blur-xs" />
        </div>
      </div>

      {/* Playful Dotted Global Flight Trajectories Across Hemispheres */}
      <svg
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[48%] w-[92%] sm:w-[860px] md:w-[1040px] max-w-5xl h-full"
        viewBox="0 0 1000 520"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Pacific to Atlantic global connection arc */}
        <path
          d="M180,140 Q350,20 540,130"
          stroke="rgba(14, 165, 233, 0.55)"
          strokeWidth="1.75"
          strokeDasharray="5 5"
          strokeLinecap="round"
        />
        {/* Europe to Asia & Australia connection arc */}
        <path
          d="M540,130 Q680,60 800,180"
          stroke="rgba(14, 165, 233, 0.55)"
          strokeWidth="1.75"
          strokeDasharray="5 5"
          strokeLinecap="round"
        />
        {/* Southern Hemisphere cross-connection */}
        <path
          d="M260,310 Q500,430 790,380"
          stroke="rgba(245, 158, 11, 0.5)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
      </svg>

      {/* Purely Global Passport Stamp (Top Right) — No City/Country Names */}
      <div className="absolute top-6 sm:top-10 right-4 sm:right-12 md:right-20 opacity-60 dark:opacity-25 rotate-12">
        <div className="w-24 h-24 rounded-full border-2 border-dashed border-sky-700/60 p-1 flex items-center justify-center">
          <div className="w-full h-full rounded-full border border-sky-700/50 flex flex-col items-center justify-center text-center text-sky-900 dark:text-sky-300 font-mono text-[8.5px] uppercase tracking-wider leading-tight">
            <span className="font-bold text-[9px]">INBETWEEN</span>
            <span className="text-[11px] font-bold text-accent py-0.5">WORLD</span>
            <span className="text-[7.5px] tracking-widest">TRANSIT PASS</span>
            <span className="text-[7px] text-sky-700">GLOBAL</span>
          </div>
        </div>
      </div>

      {/* Purely Global Passport Stamp (Mid-Left) — No City/Country Names */}
      <div className="hidden sm:block absolute top-72 left-6 sm:left-12 opacity-50 dark:opacity-20 -rotate-6">
        <div className="px-3.5 py-2 border-2 border-amber-700/60 rounded-xl text-amber-900 dark:text-amber-300 font-mono text-[9px] uppercase tracking-widest text-center shadow-2xs">
          <span className="block font-bold text-[10px]">CITIZEN OF THE WORLD</span>
          <span className="text-[7.5px] text-amber-700 dark:text-amber-400 block mt-0.5">
            BETWEEN DESTINATIONS
          </span>
        </div>
      </div>

      {/* Airplane with Looped Flight Trail (Top Left) */}
      <div className="absolute top-4 sm:top-8 left-4 sm:left-14 opacity-75 dark:opacity-40">
        <svg
          width="120"
          height="80"
          viewBox="0 0 120 80"
          fill="none"
          stroke="currentColor"
          className="text-ink-600/70"
        >
          <path
            d="M10 65 C30 68, 50 45, 38 28 C25 10, 55 8, 85 24"
            strokeWidth="1.4"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />
          <g transform="translate(85, 16) rotate(25)">
            <path
              d="M0 12 L22 12 C26 12 29 9 31 6 C29 3 26 0 22 0 L15 0 L10 8 L3 8 L1 4 L-2 4 L-1 12 L10 12"
              strokeWidth="1.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              fill="none"
            />
            <path d="M10 8 L16 -4 L19 -4 L16 8" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="16" cy="6" r="0.8" fill="currentColor" />
            <circle cx="20" cy="6" r="0.8" fill="currentColor" />
          </g>
        </svg>
      </div>

      {/* Steaming Coffee Cup (Mid-Right) */}
      <div className="hidden md:block absolute top-80 right-16 opacity-60 dark:opacity-30">
        <svg width="56" height="56" viewBox="0 0 60 60" fill="none" stroke="currentColor" className="text-ink-600/70 rotate-6">
          <path d="M12 22 H42 V36 C42 43 36 47 27 47 C18 47 12 43 12 36 Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M42 26 C47 26 49 29 49 33 C49 37 45 40 42 40" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M8 50 C18 53 36 53 46 50" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M20 16 Q22 11 20 7" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M27 17 Q30 11 28 6" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M34 16 Q36 11 34 8" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
