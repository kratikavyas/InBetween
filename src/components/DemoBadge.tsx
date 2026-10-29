'use client';

import React, { useState } from 'react';
import { Info, ShieldAlert, X } from 'lucide-react';

export default function DemoBadge() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono tracking-wider uppercase text-ink-600 bg-sand-200/60 hover:bg-sand-200 border border-sand-300/80 rounded-full transition-colors"
        title="Click to view Demo & Safety disclosure"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
        <span>Demo Environment</span>
        <Info className="w-3 h-3 text-ink-500" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/40 backdrop-blur-xs">
          <div className="bg-sand-50 border border-sand-300 rounded-2xl max-w-md w-full p-6 shadow-modal relative">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-ink-400 hover:text-ink-800 rounded-full hover:bg-sand-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 text-accent mb-3">
              <ShieldAlert className="w-5 h-5 shrink-0" />
              <h3 className="font-serif text-lg font-semibold text-ink-900">
                INBETWEEN Prototype Notice
              </h3>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-ink-700 leading-relaxed">
              <p>
                <strong>Simulated Travelers:</strong> All profile cards currently shown in this
                working prototype are realistic demo accounts with simulated timeframes. They do not
                represent real individuals at this terminal.
              </p>
              <p>
                <strong>Verification Clarification:</strong> Badges displayed as “Demo Profile”
                illustrate future verification mechanisms. In the full production app, identity and
                flight verification will require active biometric or boarding verification.
              </p>
              <p>
                <strong>Privacy &amp; Safety:</strong> InBetween never broadcasts exact real-time GPS
                coordinates, flight ticket numbers, or boarding barcodes. All suggested meetups are
                in visible, open public terminal areas.
              </p>
              <p className="text-ink-500 text-xs pt-1 border-t border-sand-200">
                State is stored strictly in your browser’s localStorage for this session and can be reset anytime.
              </p>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 bg-ink-900 text-sand-50 rounded-xl text-xs sm:text-sm font-medium hover:bg-ink-800 transition-colors"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
