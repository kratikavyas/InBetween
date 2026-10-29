'use client';

import React from 'react';
import { Coffee, Compass, Laptop, Rocket, UtensilsCrossed, Sparkles } from 'lucide-react';
import { MeetupActivity } from '@/lib/types';

interface ActivityPillProps {
  activity: MeetupActivity;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  selectable?: boolean;
  onClick?: () => void;
}

export const ACTIVITY_META: Record<
  MeetupActivity,
  { label: string; icon: React.ComponentType<{ className?: string }>; description: string }
> = {
  coffee: {
    label: 'Coffee & conversation',
    icon: Coffee,
    description: 'Grab a pour-over or cortado and talk life or travels',
  },
  stories: {
    label: 'Travel stories',
    icon: Compass,
    description: 'Share route recommendations, hidden spots & adventures',
  },
  cowork: {
    label: 'Cowork',
    icon: Laptop,
    description: 'Quiet company, shared power outlet & parallel focus',
  },
  startup: {
    label: 'Startup talk',
    icon: Rocket,
    description: 'Founders, builders, ideas, products & side projects',
  },
  food_games: {
    label: 'Food & games',
    icon: UtensilsCrossed,
    description: 'Share a meal or a quick round of cards / pocket chess',
  },
  surprise: {
    label: 'Surprise me',
    icon: Sparkles,
    description: 'Open to whatever spontaneous airport plan arises',
  },
};

export default function ActivityPill({
  activity,
  size = 'md',
  active = false,
  selectable = false,
  onClick,
}: ActivityPillProps) {
  const meta = ACTIVITY_META[activity];
  if (!meta) return null;
  const Icon = meta.icon;

  const sizeClasses = {
    sm: 'text-xs px-2.5 py-1 gap-1.5',
    md: 'text-xs sm:text-sm px-3.5 py-1.5 gap-2',
    lg: 'text-sm sm:text-base px-4 py-2.5 gap-2.5',
  };

  const interactiveClasses = selectable
    ? 'cursor-pointer transition-all duration-150 select-none'
    : '';

  const activeClasses = active
    ? 'bg-ink-900 text-sand-50 border-ink-900 shadow-sm'
    : 'bg-sand-100 hover:bg-sand-200 text-ink-800 border-sand-200/80';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!selectable}
      className={`inline-flex items-center font-medium rounded-full border ${sizeClasses[size]} ${activeClasses} ${interactiveClasses}`}
    >
      <Icon className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      <span>{meta.label}</span>
    </button>
  );
}
