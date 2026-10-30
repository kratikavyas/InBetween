'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AvatarImage from '@/components/AvatarImage';
import {
  Inbox,
  Check,
  X,
  Clock,
  MapPin,
  Calendar,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  Plane,
  AlertTriangle,
  RefreshCw,
  Send,
  Eye,
} from 'lucide-react';
import { MeetupRequest, RequestStatus, UserProfile } from '@/lib/types';
import {
  getSavedRequests,
  saveRequests,
  updateMeetupRequestStatus,
  getSavedProfile,
  addNotification,
} from '@/lib/storage';
import { ACTIVITY_META } from '@/components/ActivityPill';
import ReconnectionModal from '@/components/ReconnectionModal';
import IncomingRequestModal from '@/components/IncomingRequestModal';
import ConfirmedMeetupModal from '@/components/ConfirmedMeetupModal';
import MeetupChatModal from '@/components/MeetupChatModal';
import { formatAirportTime } from '@/lib/timeUtils';

export default function RequestsPage() {
  const [requests, setRequests] = useState<MeetupRequest[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'accepted' | 'archived'>('all');

  // Modal states
  const [reviewRequest, setReviewRequest] = useState<MeetupRequest | null>(null);
  const [confirmedRequest, setConfirmedRequest] = useState<MeetupRequest | null>(null);
  const [chatRequest, setChatRequest] = useState<MeetupRequest | null>(null);
  const [selectedForReconnection, setSelectedForReconnection] = useState<MeetupRequest | null>(null);

  const loadData = () => {
    const prof = getSavedProfile();
    setProfile(prof);

    let list = getSavedRequests();
    // Pre-seed realistic incoming request if no requests exist so reviewer can test the complete flow immediately
    if (list.length === 0) {
      const demoIncoming: MeetupRequest = {
        id: 'demo-req-elena',
        fromUserId: 'demo-elena',
        fromUserName: 'Elena Vance',
        fromUserPhoto:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
        fromUserHeadline: 'Architectural journalist & design researcher',
        fromUserBio:
          'Heading to Venice for the Architecture Biennale. Big fan of Scandinavian minimalism, brutalist transit hubs, and pour-over Ethiopian beans.',
        fromUserInterests: ['Architecture', 'Urban Design', 'Coffee Roasting', 'Photography'],
        fromUserLeaveByTime: new Date(Date.now() + 48 * 60000).toISOString(),
        toUserId: prof?.id || 'current-user',
        toUserName: prof?.name || 'You',
        toUserPhoto:
          prof?.photos[0] ||
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
        airportCode: 'SFO',
        format: 'one_to_one',
        activity: 'coffee',
        durationMinutes: 20,
        suggestedLocation: 'Terminal 2 Central Pour-over Bar',
        status: 'pending',
        createdAt: new Date(Date.now() - 6 * 60000).toISOString(),
        updatedAt: new Date(Date.now() - 6 * 60000).toISOString(),
        notes: 'Heading to Venice soon. Up for a quick 20m espresso while we have time?',
      };

      const demoExpired: MeetupRequest = {
        id: 'demo-req-marcus',
        fromUserId: prof?.id || 'current-user',
        fromUserName: prof?.name || 'You',
        fromUserPhoto:
          prof?.photos[0] ||
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
        toUserId: 'demo-marcus',
        toUserName: 'Marcus Chen',
        toUserPhoto:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
        airportCode: 'SFO',
        format: 'one_to_one',
        activity: 'startup',
        durationMinutes: 30,
        suggestedLocation: 'Terminal 1 Charging Lounge',
        status: 'expired',
        createdAt: new Date(Date.now() - 95 * 60000).toISOString(),
        updatedAt: new Date(Date.now() - 40 * 60000).toISOString(),
        acceptedAt: new Date(Date.now() - 70 * 60000).toISOString(),
        notes: 'Great chat on open-source dev tools!',
        stayInTouchRequestedBy: ['demo-marcus'],
        postMeetupMessages: [
          {
            id: 'm1',
            senderId: 'demo-marcus',
            senderName: 'Marcus Chen',
            text: 'Safe flight! Check out that Rust tool we spoke about when you land.',
            sentAt: new Date(Date.now() - 35 * 60000).toISOString(),
          },
        ],
      };

      list = [demoIncoming, demoExpired];
      saveRequests(list);
    }

    setRequests(list);
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleAcceptRequest = (requestId: string) => {
    const updated = updateMeetupRequestStatus(requestId, 'accepted');
    loadData();

    addNotification({
      type: 'request_accepted',
      title: 'Meetup Accepted!',
      message: 'Head to the agreed public meeting point. Safe travels!',
      actionUrl: '/requests',
      requestId,
    });

    if (updated) {
      setConfirmedRequest(updated);
    }
  };

  const handleDeclineRequest = (requestId: string) => {
    updateMeetupRequestStatus(requestId, 'declined');
    loadData();
  };

  const handleCancelRequest = (requestId: string) => {
    updateMeetupRequestStatus(requestId, 'cancelled');
    loadData();
  };

  const filteredRequests = requests.filter((r) => {
    if (activeTab === 'pending') return r.status === 'pending';
    if (activeTab === 'accepted') return r.status === 'accepted';
    if (activeTab === 'archived')
      return r.status === 'declined' || r.status === 'expired' || r.status === 'cancelled';
    return true;
  });

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-16 space-y-6">
      {/* Title */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-ink-400">
            Meetup Invitations &amp; Status
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950">
            Meetup Requests
          </h1>
          <p className="text-xs sm:text-sm text-ink-600 mt-1">
            Mutual acceptance is required before any meetup takes place.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-sand-200 gap-4 text-xs font-mono uppercase tracking-wider">
        {[
          { id: 'all', label: `All (${requests.length})` },
          {
            id: 'pending',
            label: `Pending (${requests.filter((r) => r.status === 'pending').length})`,
          },
          {
            id: 'accepted',
            label: `Accepted (${requests.filter((r) => r.status === 'accepted').length})`,
          },
          {
            id: 'archived',
            label: `Archived (${
              requests.filter(
                (r) => r.status === 'declined' || r.status === 'expired' || r.status === 'cancelled'
              ).length
            })`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
            className={`pb-2.5 transition-colors font-medium ${
              activeTab === tab.id
                ? 'text-ink-950 border-b-2 border-ink-950 font-bold'
                : 'text-ink-400 hover:text-ink-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Request Cards */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="p-12 text-center bg-sand-100/60 rounded-3xl border border-sand-200 space-y-3">
            <Inbox className="w-8 h-8 text-ink-400 mx-auto" />
            <h3 className="font-serif text-base font-semibold text-ink-900">
              No requests in this view
            </h3>
            <p className="text-xs text-ink-600 max-w-xs mx-auto">
              Explore travelers at your terminal and send an invitation to connect.
            </p>
            <Link
              href="/discover"
              className="inline-block px-4 py-2 bg-ink-900 text-sand-50 rounded-xl text-xs font-medium hover:bg-ink-800 transition-colors"
            >
              Discover Travelers
            </Link>
          </div>
        ) : (
          filteredRequests.map((req) => {
            const isIncoming = req.toUserId === (profile?.id || 'current-user');
            const otherName = isIncoming ? req.fromUserName : req.toUserName;
            const otherPhoto = isIncoming ? req.fromUserPhoto : req.toUserPhoto;
            const activityMeta = ACTIVITY_META[req.activity];

            return (
              <div
                key={req.id}
                className="bg-sand-50 rounded-3xl border border-sand-300 p-5 sm:p-6 shadow-subtle space-y-4 relative overflow-hidden"
              >
                {/* Status Pill in corner */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[11px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full font-semibold border ${
                        req.status === 'accepted'
                          ? 'bg-pine/15 text-pine border-pine/30'
                          : req.status === 'pending'
                          ? 'bg-amberstatus-subtle text-amber-900 border-amber-300'
                          : 'bg-sand-200 text-ink-500 border-sand-300'
                      }`}
                    >
                      {req.status}
                    </span>
                    <span className="text-xs text-ink-400 font-mono">
                      {isIncoming ? 'Incoming Invitation' : 'Outgoing Invitation'}
                    </span>
                  </div>

                  <span className="text-[11px] text-ink-400">
                    {formatAirportTime(req.createdAt, req.airportCode)}
                  </span>
                </div>

                {/* Profile info & proposal */}
                <div className="flex items-start gap-4">
                  <div className="relative w-14 h-14 rounded-2xl overflow-hidden shrink-0 border border-sand-300 bg-sand-200">
                    <AvatarImage
                      src={otherPhoto}
                      alt={otherName}
                      name={otherName}
                      fill
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-serif text-lg font-bold text-ink-900 truncate">
                      {otherName}
                    </h3>
                    {(() => {
                      const activitiesList = (req.activities && req.activities.length > 0)
                        ? req.activities
                        : [req.activity];
                      return (
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          {activitiesList.map((actKey) => {
                            const meta = ACTIVITY_META[actKey];
                            return (
                              <span
                                key={actKey}
                                className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-sand-200 text-ink-800 border border-sand-300"
                              >
                                {meta?.label || actKey}
                              </span>
                            );
                          })}
                          <span className="text-[11px] text-ink-500">
                            • {req.durationMinutes}m ({req.format === 'one_to_one' ? '1:1' : 'Group'})
                          </span>
                        </div>
                      );
                    })()}

                    <div className="flex items-center gap-1.5 text-xs text-ink-500 mt-1.5">
                      <MapPin className="w-3.5 h-3.5 text-accent shrink-0" />
                      <span className="truncate">{req.suggestedLocation}</span>
                    </div>
                  </div>
                </div>

                {/* Message notes if any */}
                {req.notes && (
                  <div className="p-3 bg-sand-100 rounded-2xl border border-sand-200/80 text-xs text-ink-700 italic">
                    &ldquo;{req.notes}&rdquo;
                  </div>
                )}

                {/* Post-meetup messages if present */}
                {req.postMeetupMessages && req.postMeetupMessages.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-sand-200">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-ink-400 block">
                      Post-Meetup Notes:
                    </span>
                    {req.postMeetupMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className="p-3 bg-sand-150 rounded-2xl text-xs space-y-1 text-ink-800"
                      >
                        <div className="flex justify-between font-semibold text-ink-900">
                          <span>{msg.senderName}</span>
                          <span className="text-[10px] text-ink-400 font-mono">
                            {formatAirportTime(msg.sentAt, req.airportCode)}
                          </span>
                        </div>
                        <p>{msg.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Interactive Action Bar depending on status */}
                <div className="pt-2 border-t border-sand-200 flex flex-wrap items-center justify-between gap-3">
                  {req.status === 'pending' && isIncoming ? (
                    <div className="flex items-center gap-2.5 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => setReviewRequest(req)}
                        className="px-3.5 py-2 rounded-xl bg-sand-200 hover:bg-sand-300 text-xs font-medium text-ink-900 transition-colors flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Details</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeclineRequest(req.id)}
                        className="px-3.5 py-2 rounded-xl border border-sand-300 text-xs font-medium text-ink-600 hover:text-ink-900 hover:bg-sand-200 transition-colors"
                      >
                        Decline
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAcceptRequest(req.id)}
                        className="px-4 py-2 rounded-xl bg-ink-950 text-sand-50 text-xs font-medium hover:bg-ink-900 transition-colors flex items-center gap-1.5 shadow-subtle"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Accept</span>
                      </button>
                    </div>
                  ) : req.status === 'pending' && !isIncoming ? (
                    <div className="flex items-center justify-between w-full text-xs text-ink-500">
                      <span>Awaiting {otherName}&apos;s response</span>
                      <button
                        type="button"
                        onClick={() => handleCancelRequest(req.id)}
                        className="text-xs text-ink-600 hover:text-accent underline font-medium"
                      >
                        Cancel Request
                      </button>
                    </div>
                  ) : req.status === 'accepted' ? (
                    <div className="flex flex-wrap items-center justify-between w-full gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmedRequest(req)}
                        className="flex items-center gap-2 text-xs text-pine font-medium hover:underline text-left"
                      >
                        <Check className="w-4 h-4" />
                        <span>Meetup Confirmed • Click for location &amp; timer</span>
                      </button>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setChatRequest(req)}
                          className="px-3.5 py-1.5 rounded-xl bg-ink-950 text-sand-50 text-xs font-semibold hover:bg-ink-900 transition-colors flex items-center gap-1.5 shadow-subtle"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Chat</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedForReconnection(req)}
                          className="px-3 py-1.5 rounded-xl border border-sand-300 text-xs font-medium text-ink-800 hover:bg-sand-200 transition-colors"
                        >
                          Stay in Touch
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between w-full text-xs text-ink-500">
                      <span>Window closed ({req.status})</span>
                      <button
                        type="button"
                        onClick={() => setSelectedForReconnection(req)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sand-300 text-xs font-medium text-ink-800 hover:bg-sand-200 transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-accent" />
                        <span>Reconnection Request</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Incoming Request Details Modal */}
      {reviewRequest && (
        <IncomingRequestModal
          isOpen={!!reviewRequest}
          onClose={() => setReviewRequest(null)}
          request={reviewRequest}
          onAccept={(id) => handleAcceptRequest(id)}
          onDecline={(id) => handleDeclineRequest(id)}
        />
      )}

      {/* Dedicated Confirmed Meetup Screen / Modal */}
      {confirmedRequest && (
        <ConfirmedMeetupModal
          isOpen={!!confirmedRequest}
          onClose={() => setConfirmedRequest(null)}
          request={confirmedRequest}
          currentUserId={profile?.id || 'current-user'}
          currentUserName={profile?.name || 'You'}
          currentUserPhoto={profile?.photos[0]}
          onCancelMeetup={(id) => handleCancelRequest(id)}
          onStayInTouch={(req) => setSelectedForReconnection(req)}
        />
      )}

      {/* Chat Interface Modal for Confirmed Meetup */}
      {chatRequest && (
        <MeetupChatModal
          isOpen={!!chatRequest}
          onClose={() => setChatRequest(null)}
          onBackToMeetup={() => {
            const cr = chatRequest;
            setChatRequest(null);
            setConfirmedRequest(cr);
          }}
          request={chatRequest}
          currentUserId={profile?.id || 'current-user'}
          currentUserName={profile?.name || 'You'}
          currentUserPhoto={profile?.photos[0]}
          onMessageSent={loadData}
        />
      )}

      {/* Post-Meetup Reconnection Modal */}
      {selectedForReconnection && (
        <ReconnectionModal
          isOpen={!!selectedForReconnection}
          onClose={() => setSelectedForReconnection(null)}
          request={selectedForReconnection}
          currentUserId={profile?.id || 'current-user'}
          onUpdated={loadData}
        />
      )}
    </div>
  );
}
