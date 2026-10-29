'use client';

import React, { useState, useEffect } from 'react';
import { Clock, AlertCircle } from 'lucide-react';
import { formatPreciseRemaining, formatAirportTime } from '@/lib/timeUtils';

interface TimeRemainingBadgeProps {
  leaveByIso: string;
  airportCode?: string;
  showLeaveByTime?: boolean;
  size?: 'sm' | 'md' | 'lg';
  compact?: boolean;
  onExpire?: () => void;
}

export default function TimeRemainingBadge({
  leaveByIso,
  airportCode = 'SFO',
  showLeaveByTime = true,
  size = 'md',
  compact = false,
  onExpire,
}: TimeRemainingBadgeProps) {
  const [now, setNow] = useState<Date>(new Date());

  useEffect(() => {
    // Immediate update on focus / visibility change
    const handleSync = () => setNow(new Date());

    window.addEventListener('focus', handleSync);
    document.addEventListener('visibilitychange', handleSync);

    // Fast tick every 1000ms for accurate countdown
    const interval = setInterval(() => {
      const nextNow = new Date();
      setNow(nextNow);
      if (new Date(leaveByIso).getTime() <= nextNow.getTime() && onExpire) {
        onExpire();
      }
    }, 1000);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleSync);
      document.removeEventListener('visibilitychange', handleSync);
    };
  }, [leaveByIso, onExpire]);

  const { minutes, isUrgent, isExpired, display } = formatPreciseRemaining(leaveByIso, now);

  const leaveByLabel = formatAirportTime(leaveByIso, airportCode);

  let badgeColor = 'bg-sand-100 text-ink-800 border-sand-200';
  let iconColor = 'text-ink-500';

  if (isExpired) {
    badgeColor = 'bg-stone-100 text-stone-500 border-stone-200 line-through';
    iconColor = 'text-stone-400';
  } else if (minutes < 10) {
    badgeColor = 'bg-accent-subtle text-accent-dark border-accent-border font-semibold animate-pulse';
    iconColor = 'text-accent';
  } else if (isUrgent) {
    badgeColor = 'bg-amberstatus-subtle text-amber-900 border-amber-200 font-medium';
    iconColor = 'text-amber-700';
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs sm:text-sm px-2.5 py-1 gap-1.5',
    lg: 'text-sm sm:text-base px-3 py-1.5 gap-2 font-medium',
  };

  return (
    <div className="inline-flex items-center gap-2">
      <span
        className={`inline-flex items-center rounded-full border tracking-tight tabular-nums transition-colors ${sizeClasses[size]} ${badgeColor}`}
      >
        {isUrgent && !isExpired ? (
          <AlertCircle className="w-3.5 h-3.5 text-accent shrink-0" />
        ) : (
          <Clock className={`w-3.5 h-3.5 ${iconColor} shrink-0`} />
        )}
        <span>{display}</span>
      </span>

      {showLeaveByTime && !compact && !isExpired && (
        <span className="text-xs text-ink-500 hidden sm:inline-block">
          Leave by {leaveByLabel}
        </span>
      )}
    </div>
  );
}
