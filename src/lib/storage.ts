'use client';

import {
  UserProfile,
  AvailabilitySession,
  MeetupRequest,
  InAppNotification,
  NotificationSettings,
  TrustReport,
  ChatMessage,
} from './types';

const STORAGE_KEYS = {
  PROFILE: 'inbetween_user_profile',
  SESSION: 'inbetween_active_session',
  REQUESTS: 'inbetween_meetup_requests',
  NOTIFICATIONS: 'inbetween_notifications',
  SETTINGS: 'inbetween_notification_settings',
  BLOCKED: 'inbetween_blocked_user_ids',
  PASSED: 'inbetween_passed_traveler_ids',
  REPORTS: 'inbetween_trust_reports',
  THEME: 'inbetween_app_theme',
};

export type AppTheme = 'light' | 'dark';

function safeGetItem<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    console.error(`Error reading ${key} from localStorage`, e);
    return defaultValue;
  }
}

function safeSetItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error writing ${key} to localStorage`, e);
  }
}

// User Profile
export function getSavedProfile(): UserProfile | null {
  return safeGetItem<UserProfile | null>(STORAGE_KEYS.PROFILE, null);
}

export function saveProfile(profile: UserProfile): void {
  safeSetItem(STORAGE_KEYS.PROFILE, profile);
}

// Theme storage (Default: light)
export function getSavedTheme(): AppTheme {
  const theme = safeGetItem<string>(STORAGE_KEYS.THEME, 'light');
  if (theme === 'dark') return 'dark';
  return 'light';
}

export function saveTheme(theme: AppTheme): void {
  safeSetItem(STORAGE_KEYS.THEME, theme);
}

// Availability Session
export function getSavedSession(): AvailabilitySession | null {
  const session = safeGetItem<AvailabilitySession | null>(STORAGE_KEYS.SESSION, null);
  if (!session) return null;

  // Check scheduled, active, or expired state
  const now = Date.now();
  const startTime = session.startTime ? new Date(session.startTime).getTime() : new Date(session.createdAt).getTime();
  const leaveByTime = new Date(session.leaveByTime).getTime();

  let nextStatus: AvailabilitySession['status'] = session.status;
  if (now < startTime) {
    nextStatus = 'scheduled';
  } else if (now >= leaveByTime) {
    nextStatus = 'expired';
  } else if (session.status !== 'cancelled' && session.status !== 'completed') {
    nextStatus = 'active';
  }

  if (nextStatus !== session.status) {
    session.status = nextStatus;
    saveSession(session);
  }

  return session;
}

export function saveSession(session: AvailabilitySession | null): void {
  safeSetItem(STORAGE_KEYS.SESSION, session);
}

export function clearSession(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEYS.SESSION);
  }
}

// Meetup Requests
export function getSavedRequests(): MeetupRequest[] {
  return safeGetItem<MeetupRequest[]>(STORAGE_KEYS.REQUESTS, []);
}

export function saveRequests(requests: MeetupRequest[]): void {
  safeSetItem(STORAGE_KEYS.REQUESTS, requests);
}

export function addMeetupRequest(request: MeetupRequest): void {
  const current = getSavedRequests();
  // prepend or replace
  const filtered = current.filter((r) => r.id !== request.id);
  saveRequests([request, ...filtered]);
}

export function updateMeetupRequestStatus(requestId: string, status: MeetupRequest['status']): MeetupRequest | null {
  const current = getSavedRequests();
  let updated: MeetupRequest | null = null;
  const next = current.map((r) => {
    if (r.id === requestId) {
      updated = {
        ...r,
        status,
        updatedAt: new Date().toISOString(),
        acceptedAt: status === 'accepted' ? new Date().toISOString() : r.acceptedAt,
      };
      return updated;
    }
    return r;
  });
  saveRequests(next);
  return updated;
}

// Chat Messages for Accepted Meetups
export function getChatMessages(requestId: string): ChatMessage[] {
  const current = getSavedRequests();
  const req = current.find((r) => r.id === requestId);
  return req?.chatMessages || [];
}

export function addChatMessage(requestId: string, message: ChatMessage): void {
  const current = getSavedRequests();
  const next = current.map((r) => {
    if (r.id === requestId) {
      const existing = r.chatMessages || [];
      return {
        ...r,
        chatMessages: [...existing, message],
        updatedAt: new Date().toISOString(),
      };
    }
    return r;
  });
  saveRequests(next);
}

// In-App Notifications — Real records only, never fake
export function getSavedNotifications(): InAppNotification[] {
  return safeGetItem<InAppNotification[]>(STORAGE_KEYS.NOTIFICATIONS, []);
}

export function saveNotifications(notifications: InAppNotification[]): void {
  safeSetItem(STORAGE_KEYS.NOTIFICATIONS, notifications);
}

export function addNotification(notification: Omit<InAppNotification, 'id' | 'timestamp' | 'read'>): void {
  const current = getSavedNotifications();
  const newNotif: InAppNotification = {
    ...notification,
    id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    timestamp: new Date().toISOString(),
    read: false,
  };
  saveNotifications([newNotif, ...current]);
}

export function markNotificationAsRead(id: string): void {
  const current = getSavedNotifications();
  const next = current.map((n) => (n.id === id ? { ...n, read: true } : n));
  saveNotifications(next);
}

export function markAllNotificationsAsRead(): void {
  const current = getSavedNotifications();
  const next = current.map((n) => ({ ...n, read: true }));
  saveNotifications(next);
}

export function clearAllNotifications(): void {
  saveNotifications([]);
}

// Notification Settings
export function getNotificationSettings(): NotificationSettings {
  return safeGetItem<NotificationSettings>(STORAGE_KEYS.SETTINGS, {
    inAppAlerts: true,
    gateReminderMinutes: 15,
    soundEnabled: true,
    browserPushOptIn: false,
  });
}

export function saveNotificationSettings(settings: NotificationSettings): void {
  safeSetItem(STORAGE_KEYS.SETTINGS, settings);
}

// Trust & Safety: Blocked users
export function getBlockedUserIds(): string[] {
  return safeGetItem<string[]>(STORAGE_KEYS.BLOCKED, []);
}

export function blockUserId(userId: string): void {
  const current = getBlockedUserIds();
  if (!current.includes(userId)) {
    safeSetItem(STORAGE_KEYS.BLOCKED, [...current, userId]);
  }
}

// Passed Travelers (for the "Pass" action on cards)
export function getPassedTravelerIds(): string[] {
  return safeGetItem<string[]>(STORAGE_KEYS.PASSED, []);
}

export function passTravelerId(userId: string): void {
  const current = getPassedTravelerIds();
  if (!current.includes(userId)) {
    safeSetItem(STORAGE_KEYS.PASSED, [...current, userId]);
  }
}

export function resetPassedTravelers(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEYS.PASSED);
  }
}

// Trust Reports
export function submitTrustReport(report: Omit<TrustReport, 'id' | 'timestamp'>): void {
  const current = safeGetItem<TrustReport[]>(STORAGE_KEYS.REPORTS, []);
  const newReport: TrustReport = {
    ...report,
    id: `report-${Date.now()}`,
    timestamp: new Date().toISOString(),
  };
  safeSetItem(STORAGE_KEYS.REPORTS, [...current, newReport]);
  // Also block reported user automatically for safety
  blockUserId(report.reportedUserId);
}

// Reset Demo State (helpful for testing)
export function resetDemoState(): void {
  if (typeof window === 'undefined') return;
  Object.values(STORAGE_KEYS).forEach((k) => window.localStorage.removeItem(k));
}
