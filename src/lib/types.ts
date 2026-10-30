export type MeetupActivity =
  | 'coffee'
  | 'stories'
  | 'cowork'
  | 'startup'
  | 'food_games'
  | 'surprise';

export type MeetupFormat = 'one_to_one' | 'small_group' | 'either';

export type MeetupDurationMinutes = number; // Supports standard 10, 20, 30 and custom minutes

export interface Airport {
  code: string; // e.g., 'SFO'
  name: string; // e.g., 'San Francisco International Airport'
  city: string; // e.g., 'San Francisco'
  country: string; // e.g., 'United States'
  timezone: string; // e.g., 'America/Los_Angeles'
  terminalAreas: string[];
}

export type VerificationStatus =
  | 'not_verified'
  | 'pending'
  | 'verified'
  | 'unsuccessful';

export interface UserProfile {
  id: string;
  name: string;
  headline?: string;
  bio: string;
  interests: string[];
  photos: string[]; // 1 to 4 photos
  preferredActivities: MeetupActivity[];
  preferredFormat: MeetupFormat;
  travelingFrom?: string;
  flyingTo?: string;
  isDemo?: boolean;
  verificationStatus: VerificationStatus;
  joinedAt: string;
}

export interface AvailabilitySession {
  id: string;
  userId: string;
  airportCode: string;
  terminalArea?: string;
  startTime?: string; // ISO string for scheduled future sessions
  flightDepartureTime: string; // ISO string
  leaveByTime: string; // ISO string (personal buffer)
  desiredDuration: MeetupDurationMinutes;
  activities: MeetupActivity[];
  format: MeetupFormat;
  travelingFrom?: string;
  flyingTo?: string;
  createdAt: string; // ISO string
  expiresAt: string; // ISO string (equals leaveByTime minus desiredDuration or leaveByTime)
  status: 'scheduled' | 'active' | 'completed' | 'expired' | 'cancelled';
}

export interface ActiveTraveler {
  profile: UserProfile;
  session: AvailabilitySession;
  distanceMinutes?: number;
  compatibilityScore?: number;
  matchReasons?: string[];
  overlappingMinutes?: number;
}

export type RequestStatus =
  | 'pending'
  | 'accepted'
  | 'declined'
  | 'expired'
  | 'cancelled';

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderPhoto?: string;
  text: string;
  sentAt: string;
  isSelf: boolean;
}

export interface MeetupRequest {
  id: string;
  fromUserId: string;
  fromUserName: string;
  fromUserPhoto: string;
  fromUserBio?: string;
  fromUserHeadline?: string;
  fromUserInterests?: string[];
  fromUserLeaveByTime?: string;
  toUserId: string;
  toUserName: string;
  toUserPhoto: string;
  airportCode: string;
  format: MeetupFormat;
  activity: MeetupActivity; // primary selected activity
  activities?: MeetupActivity[]; // all selected activities
  durationMinutes: MeetupDurationMinutes;
  suggestedLocation: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  acceptedAt?: string;
  notes?: string;
  stayInTouchRequestedBy?: string[]; // user IDs who requested post-meetup reconnection
  postMeetupMessages?: {
    id: string;
    senderId: string;
    senderName: string;
    text: string;
    sentAt: string;
  }[];
  chatMessages?: ChatMessage[];
}

export interface InAppNotification {
  id: string;
  type: 'request_received' | 'request_accepted' | 'request_declined' | 'gate_reminder' | 'session_expiring' | 'message_received';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  requestId?: string;
}

export interface NotificationSettings {
  inAppAlerts: boolean;
  gateReminderMinutes: number; // e.g. 15 minutes before leaveByTime
  soundEnabled: boolean;
  browserPushOptIn: boolean; // placeholder setting
}

export interface TrustReport {
  id: string;
  reportedUserId: string;
  reporterUserId: string;
  reason: 'inappropriate_behavior' | 'commercial' | 'no_show' | 'fake_profile' | 'safety_concern';
  details?: string;
  timestamp: string;
}
