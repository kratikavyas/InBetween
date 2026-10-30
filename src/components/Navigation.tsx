'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Compass,
  Users,
  Inbox,
  ShieldCheck,
  User,
  PlusCircle,
  Clock,
} from 'lucide-react';
import DemoBadge from './DemoBadge';
import ThemeToggle from './ThemeToggle';
import NotificationCenter from './NotificationCenter';
import { getSavedSession, getSavedRequests } from '@/lib/storage';
import { AvailabilitySession, MeetupRequest } from '@/lib/types';
import TimeRemainingBadge from './TimeRemainingBadge';

export default function Navigation() {
  const pathname = usePathname();
  const [activeSession, setActiveSession] = useState<AvailabilitySession | null>(null);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

  useEffect(() => {
    const sync = () => {
      const session = getSavedSession();
      setActiveSession(session && session.status === 'active' ? session : null);

      const requests = getSavedRequests();
      // count pending requests received or sent
      const pending = requests.filter((r) => r.status === 'pending').length;
      setPendingRequestsCount(pending);
    };

    sync();
    const interval = setInterval(sync, 3000);
    return () => clearInterval(interval);
  }, [pathname]);

  const navItems = [
    { label: 'Home', href: '/', icon: Compass },
    { label: 'Discover', href: '/discover', icon: Users },
    {
      label: 'Meetups',
      href: '/requests',
      icon: Inbox,
      badge: pendingRequestsCount > 0 ? pendingRequestsCount : undefined,
    },
    { label: 'Safety', href: '/safety', icon: ShieldCheck },
    { label: 'Profile', href: '/profile', icon: User },
  ];

  return (
    <>
      {/* Top Editorial Header */}
      <header className="sticky top-0 z-40 bg-sand-50/90 backdrop-blur-md border-b border-sand-200/80 transition-colors">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 group"
            >
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-ink-950 group-hover:text-accent transition-colors">
                INBETWEEN
              </span>
              <span className="text-[10px] uppercase font-mono tracking-widest text-ink-400 border border-sand-300 rounded px-1.5 py-0.5 hidden xs:inline-block">
                Layover
              </span>
            </Link>
          </div>

          {/* Active Airport & Countdown Center Status (if user has active session) */}
          {activeSession && (
            <div className="hidden md:flex items-center gap-2.5 px-3 py-1 bg-sand-100 rounded-full border border-sand-200">
              <span className="text-xs font-mono font-bold text-ink-900">
                {activeSession.airportCode}
              </span>
              <span className="text-sand-300">•</span>
              <TimeRemainingBadge
                leaveByIso={activeSession.leaveByTime}
                airportCode={activeSession.airportCode}
                size="sm"
                compact
              />
            </div>
          )}

          {/* Right Header items */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Set Availability CTA if no active session and not on availability page */}
            {!activeSession && pathname !== '/availability' && (
              <Link
                href="/availability"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sand-200/80 hover:bg-sand-300/80 text-xs font-medium text-ink-800 transition-colors"
              >
                <PlusCircle className="w-3.5 h-3.5 text-accent" />
                <span>Set Availability</span>
              </Link>
            )}

            <ThemeToggle />
            <DemoBadge />
            <NotificationCenter />
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-sand-50/95 backdrop-blur-md border-t border-sand-200/90 py-1.5 px-2 shadow-modal"
        aria-label="Mobile Navigation"
      >
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href === '/profile' && pathname === '/onboard');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center py-1.5 px-3 rounded-2xl transition-all ${
                  isActive
                    ? 'text-ink-950 font-semibold'
                    : 'text-ink-500 hover:text-ink-800'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.3]' : 'stroke-[1.7]'}`} />
                  {item.badge !== undefined && (
                    <span className="absolute -top-1 -right-2.5 w-4 h-4 bg-accent text-[10px] font-bold text-white rounded-full flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] tracking-tight mt-1">{item.label}</span>
                {isActive && (
                  <span className="w-1 h-1 rounded-full bg-accent mt-0.5" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Desktop Sub-navigation Header */}
      <div className="hidden md:block bg-sand-100/60 border-b border-sand-200/60">
        <div className="max-w-5xl mx-auto px-6 h-11 flex items-center justify-between text-xs font-medium">
          <div className="flex items-center gap-6">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href === '/profile' && pathname === '/onboard');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-2.5 transition-colors flex items-center gap-1.5 ${
                    isActive
                      ? 'text-ink-950 font-semibold border-b-2 border-ink-950'
                      : 'text-ink-500 hover:text-ink-800'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="px-1.5 py-0.2 bg-accent text-white text-[10px] rounded-full font-bold">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          {activeSession && (
            <div className="flex items-center gap-2 text-ink-500">
              <Clock className="w-3.5 h-3.5 text-accent" />
              <span>
                Active at <strong>{activeSession.airportCode}</strong>
              </span>
              <Link
                href="/availability"
                className="text-accent hover:underline font-medium ml-1"
              >
                Edit
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
