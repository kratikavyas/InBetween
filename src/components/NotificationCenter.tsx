'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Bell,
  Settings,
  X,
  Check,
  AlertCircle,
  Volume2,
  VolumeX,
  Send,
  Plane,
} from 'lucide-react';
import { InAppNotification, NotificationSettings } from '@/lib/types';
import {
  getSavedNotifications,
  saveNotifications,
  markNotificationAsRead,
  getNotificationSettings,
  saveNotificationSettings,
} from '@/lib/storage';

export default function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [settings, setSettings] = useState<NotificationSettings>({
    inAppAlerts: true,
    gateReminderMinutes: 15,
    soundEnabled: true,
    browserPushOptIn: false,
  });

  const sync = () => {
    setNotifications(getSavedNotifications());
    setSettings(getNotificationSettings());
  };

  useEffect(() => {
    sync();
    const interval = setInterval(sync, 4000);
    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    const next = notifications.map((n) => ({ ...n, read: true }));
    saveNotifications(next);
    setNotifications(next);
  };

  const handleToggleSound = () => {
    const next = { ...settings, soundEnabled: !settings.soundEnabled };
    setSettings(next);
    saveNotificationSettings(next);
  };

  const handleTogglePush = () => {
    const next = { ...settings, browserPushOptIn: !settings.browserPushOptIn };
    setSettings(next);
    saveNotificationSettings(next);
  };

  const handleReminderChange = (mins: number) => {
    const next = { ...settings, gateReminderMinutes: mins };
    setSettings(next);
    saveNotificationSettings(next);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          setShowSettings(false);
        }}
        className="relative p-2 text-ink-600 hover:text-ink-950 rounded-full hover:bg-sand-200/70 transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-accent text-[10px] font-bold text-white flex items-center justify-center animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed sm:absolute right-4 sm:right-0 top-16 sm:top-full mt-2 w-[calc(100vw-2rem)] sm:w-96 bg-sand-50 border border-sand-300 rounded-3xl shadow-modal z-50 overflow-hidden text-ink-900 animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="p-4 border-b border-sand-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h4 className="font-serif font-semibold text-ink-900 text-base">
                {showSettings ? 'Notification Settings' : 'Activity & Alerts'}
              </h4>
              {!showSettings && unreadCount > 0 && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent font-medium">
                  {unreadCount} new
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowSettings(!showSettings)}
                className={`p-1.5 rounded-lg transition-colors ${
                  showSettings
                    ? 'bg-sand-200 text-ink-900'
                    : 'text-ink-500 hover:text-ink-900 hover:bg-sand-200'
                }`}
                title="Settings"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-ink-400 hover:text-ink-800 rounded-lg hover:bg-sand-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Settings Panel */}
          {showSettings ? (
            <div className="p-4 space-y-4 text-xs sm:text-sm">
              <div className="flex items-center justify-between py-2 border-b border-sand-200">
                <div>
                  <span className="font-medium text-ink-900 block">Audible Alert Chime</span>
                  <p className="text-ink-500 text-xs">Play subtle sound on new invitations</p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleSound}
                  className={`p-2 rounded-xl border transition-colors ${
                    settings.soundEnabled
                      ? 'bg-ink-900 text-sand-50 border-ink-900'
                      : 'bg-sand-100 text-ink-400 border-sand-200'
                  }`}
                >
                  {settings.soundEnabled ? (
                    <Volume2 className="w-4 h-4" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                </button>
              </div>

              <div className="space-y-2 py-2 border-b border-sand-200">
                <span className="font-medium text-ink-900 block">Gate Departure Buffer Alert</span>
                <p className="text-ink-500 text-xs">
                  Alert me before my personal leave-by time:
                </p>
                <div className="flex gap-2">
                  {[10, 15, 25].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => handleReminderChange(m)}
                      className={`flex-1 py-1.5 rounded-xl border text-xs font-medium ${
                        settings.gateReminderMinutes === m
                          ? 'bg-ink-900 text-sand-50 border-ink-900'
                          : 'bg-sand-100 text-ink-700 border-sand-200 hover:bg-sand-200'
                      }`}
                    >
                      {m} min before
                    </button>
                  ))}
                </div>
              </div>

              <div className="py-2 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-medium text-ink-900 block">Browser Push Notifications</span>
                    <p className="text-ink-500 text-xs">Receive updates when browser is in background</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.browserPushOptIn}
                    onChange={handleTogglePush}
                    className="w-4 h-4 accent-ink-900 rounded cursor-pointer"
                  />
                </div>
                <p className="text-[11px] text-ink-400 leading-tight">
                  Note: Web push requires explicit system permission and HTTPS. In this demo,
                  in-app alerts keep you informed while the tab is active.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="w-full py-2 bg-sand-200 hover:bg-sand-300 text-ink-900 rounded-xl text-xs font-medium transition-colors"
              >
                Back to Notifications
              </button>
            </div>
          ) : (
            <>
              {/* Notification list */}
              <div className="max-h-80 overflow-y-auto divide-y divide-sand-200">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-xs text-ink-400">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationAsRead(n.id)}
                      className={`p-3.5 transition-colors cursor-pointer hover:bg-sand-100 flex items-start gap-3 ${
                        !n.read ? 'bg-sand-150/60' : ''
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {n.type === 'gate_reminder' ? (
                          <div className="w-7 h-7 rounded-full bg-accent/15 text-accent flex items-center justify-center">
                            <Plane className="w-3.5 h-3.5" />
                          </div>
                        ) : n.type === 'request_accepted' ? (
                          <div className="w-7 h-7 rounded-full bg-pine/15 text-pine flex items-center justify-center">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-sand-200 text-ink-700 flex items-center justify-center">
                            <Send className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs font-semibold text-ink-900 truncate">{n.title}</p>
                          {!n.read && (
                            <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-ink-600 line-clamp-2 mt-0.5">{n.message}</p>
                        {n.actionUrl && (
                          <Link
                            href={n.actionUrl}
                            onClick={() => setIsOpen(false)}
                            className="inline-block text-[11px] font-medium text-accent hover:underline mt-1"
                          >
                            View details →
                          </Link>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {notifications.length > 0 && (
                <div className="p-3 border-t border-sand-200 bg-sand-100/50 flex justify-between items-center text-xs text-ink-500">
                  <span>{notifications.length} total updates</span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-ink-800 hover:text-ink-950 font-medium"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
