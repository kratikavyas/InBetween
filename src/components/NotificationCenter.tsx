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
  Info,
  MessageSquare,
} from 'lucide-react';
import { InAppNotification, NotificationSettings } from '@/lib/types';
import {
  getSavedNotifications,
  saveNotifications,
  markNotificationAsRead,
  getNotificationSettings,
  saveNotificationSettings,
} from '@/lib/storage';

function playAlertChime() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch (e) {
    // AudioContext fallback
  }
}

export default function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [browserPermission, setBrowserPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [testNotificationFeedback, setTestNotificationFeedback] = useState<string | null>(null);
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

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if ('Notification' in window) {
        setBrowserPermission(Notification.permission);
      } else {
        setBrowserPermission('unsupported');
      }
    }
  }, [showSettings]);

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
    if (next.soundEnabled) {
      playAlertChime();
    }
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

  const handleRequestPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const res = await Notification.requestPermission();
      setBrowserPermission(res);
      if (res === 'granted') {
        const next = { ...settings, browserPushOptIn: true };
        setSettings(next);
        saveNotificationSettings(next);

        if ('serviceWorker' in navigator) {
          navigator.serviceWorker
            .register('/sw.js')
            .catch((err) => console.warn('[ServiceWorker Error]:', err));
        }

        setTestNotificationFeedback('Permission granted! Service worker active for notifications.');
        setTimeout(() => setTestNotificationFeedback(null), 4000);
      } else if (res === 'denied') {
        setTestNotificationFeedback('Permission was denied in your browser settings.');
        setTimeout(() => setTestNotificationFeedback(null), 4000);
      }
    } catch (err) {
      console.error('Failed to request notification permission:', err);
    }
  };

  const handleSendTestNotification = () => {
    if (settings.soundEnabled) {
      playAlertChime();
    }

    if (typeof window === 'undefined' || !('Notification' in window)) {
      setTestNotificationFeedback('Web Notifications are not supported in this browser.');
      setTimeout(() => setTestNotificationFeedback(null), 4000);
      return;
    }

    if (Notification.permission === 'granted') {
      try {
        new Notification('INBETWEEN Meetup Alert', {
          body: 'Elena Vance accepted your meetup request for Terminal 2 Pour-over Bar!',
          icon: '/favicon.ico',
        });
        setTestNotificationFeedback('Test notification triggered! Check your desktop notifications.');
        setTimeout(() => setTestNotificationFeedback(null), 4500);
      } catch (err) {
        setTestNotificationFeedback('Failed to display system notification.');
        setTimeout(() => setTestNotificationFeedback(null), 4000);
      }
    } else {
      setTestNotificationFeedback('Please request permission first before sending a test notification.');
      setTimeout(() => setTestNotificationFeedback(null), 4000);
    }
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
            <div className="p-4 space-y-4 text-xs sm:text-sm max-h-[80vh] overflow-y-auto">
              {/* Audible alert chime */}
              <div className="flex items-center justify-between py-2 border-b border-sand-200">
                <div>
                  <span className="font-medium text-ink-900 block">Audible Alert Chime</span>
                  <p className="text-ink-500 text-xs">Play subtle sound on invitations &amp; reminders</p>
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

              {/* Gate departure buffer */}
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

              {/* Browser notification permission control */}
              <div className="py-2 space-y-3 border-b border-sand-200">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-ink-900 block">Browser Notifications</span>
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full font-semibold border ${
                      browserPermission === 'granted'
                        ? 'bg-pine/15 text-pine border-pine/30'
                        : browserPermission === 'denied'
                        ? 'bg-amberstatus-subtle text-amber-900 border-amber-300'
                        : 'bg-sand-200 text-ink-600 border-sand-300'
                    }`}
                  >
                    {browserPermission === 'granted'
                      ? 'Granted'
                      : browserPermission === 'denied'
                      ? 'Blocked'
                      : browserPermission === 'unsupported'
                      ? 'Unsupported'
                      : 'Default / Not Set'}
                  </span>
                </div>

                {/* State-specific explanatory copy */}
                {browserPermission === 'default' && (
                  <p className="text-xs text-ink-600 leading-relaxed">
                    Browser notification permission has not been requested yet. Grant permission to receive desktop alerts for new meetup invitations while browsing.
                  </p>
                )}

                {browserPermission === 'granted' && (
                  <p className="text-xs text-ink-600 leading-relaxed">
                    Permission is granted. Your browser is configured to show system notification banners when invitations arrive or your gate buffer triggers.
                  </p>
                )}

                {browserPermission === 'denied' && (
                  <div className="p-2.5 bg-amberstatus-subtle rounded-xl border border-amberstatus/30 text-xs text-amber-900">
                    <p className="font-semibold">Notifications are blocked</p>
                    <p className="text-[11px] mt-0.5">
                      To enable alerts, click the lock or site settings icon in your browser address bar and switch Notifications to &ldquo;Allow&rdquo;.
                    </p>
                  </div>
                )}

                {browserPermission === 'unsupported' && (
                  <p className="text-xs text-ink-500">
                    Your current browser does not support the Web Notifications API.
                  </p>
                )}

                {/* Action buttons */}
                <div className="flex flex-col gap-2 pt-1">
                  {browserPermission !== 'granted' && browserPermission !== 'unsupported' && (
                    <button
                      type="button"
                      onClick={handleRequestPermission}
                      className="w-full py-2 px-3 rounded-xl bg-ink-950 hover:bg-ink-900 text-sand-50 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-subtle"
                    >
                      <Bell className="w-3.5 h-3.5" />
                      <span>Request Notification Permission</span>
                    </button>
                  )}

                  {browserPermission === 'granted' && (
                    <button
                      type="button"
                      onClick={handleSendTestNotification}
                      className="w-full py-2 px-3 rounded-xl bg-sand-200 hover:bg-sand-300 text-ink-900 border border-sand-300 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Bell className="w-3.5 h-3.5 text-accent" />
                      <span>Send Test Browser Notification</span>
                    </button>
                  )}

                  {testNotificationFeedback && (
                    <div className="p-2 bg-sand-200/70 rounded-xl text-[11px] text-ink-800 font-medium text-center animate-in fade-in">
                      {testNotificationFeedback}
                    </div>
                  )}
                </div>

                {/* Background push infrastructure disclosure */}
                <div className="p-2.5 bg-sand-100 rounded-xl border border-sand-200 text-[11px] text-ink-500 leading-relaxed space-y-1">
                  <div className="flex items-center gap-1 font-semibold text-ink-700">
                    <Info className="w-3 h-3 text-ink-400" />
                    <span>Background Push Disclosure</span>
                  </div>
                  <p>
                    Desktop notifications operate while InBetween tabs are active. True background push notifications when your browser is completely closed require an active Service Worker and Web Push server infrastructure, planned for our production release.
                  </p>
                </div>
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
                        ) : n.type === 'message_received' ? (
                          <div className="w-7 h-7 rounded-full bg-sand-200 text-ink-900 flex items-center justify-center">
                            <MessageSquare className="w-3.5 h-3.5 text-accent" />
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
