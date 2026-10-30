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
  CheckCircle2,
  ChevronRight,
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
import ConfirmedMeetupModal from '@/components/ConfirmedMeetupModal';
import MeetupChatModal from '@/components/MeetupChatModal';
import { formatAirportTime } from '@/lib/timeUtils';

export default function RequestsPage() {
  const [requests, setRequests] = useState<MeetupRequest[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'accepted' | 'archived'>('all');

  // Modal states
  const [confirmedRequest, setConfirmedRequest] = useState<MeetupRequest | null>(null);
  const [chatRequest, setChatRequest] = useState<MeetupRequest | null>(null);

  const loadData = () => {
    const prof = getSavedProfile();
    setProfile(prof);
    const list = getSavedRequests();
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
      title: 'Meetup Confirmed!',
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
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-20 space-y-7">
      {/* Editorial Title */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-mono uppercase tracking-widest text-ink-500 font-semibold block">
          Terminal Connections
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950 tracking-tight">
          Meetup Journey &amp; Timeline
        </h1>
        <p className="text-xs sm:text-sm text-ink-600 leading-relaxed max-w-lg">
          Track the status of your terminal connections. Mutual acceptance is required before revealing meeting spots and opening live chat.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-sand-200 gap-5 text-xs font-mono uppercase tracking-wider">
        {[
          { id: 'all', label: `All (${requests.length})` },
          {
            id: 'pending',
            label: `Pending (${requests.filter((r) => r.status === 'pending').length})`,
          },
          {
            id: 'accepted',
            label: `Confirmed (${requests.filter((r) => r.status === 'accepted').length})`,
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

      {/* Timeline Layout for Requests */}
      <div className="space-y-6">
        {filteredRequests.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-sand-200 space-y-3 shadow-2xs">
            <Inbox className="w-8 h-8 text-ink-400 mx-auto" />
            <h3 className="font-serif text-base font-semibold text-ink-900">
              No requests in this view
            </h3>
            <p className="text-xs text-ink-600 max-w-xs mx-auto">
              Explore travelers at your terminal and send an invitation to connect.
            </p>
            <Link
              href="/discover"
              className="inline-block px-4 py-2 bg-ink-950 text-sand-50 rounded-xl text-xs font-medium hover:bg-ink-900 transition-colors shadow-subtle"
            >
              Discover Travelers
            </Link>
          </div>
        ) : (
          <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-2.5 sm:before:left-3.5 before:top-4 before:bottom-4 before:w-0.5 before:bg-sand-200">
            {filteredRequests.map((req) => {
              const isIncoming = req.toUserId === (profile?.id || 'current-user');
              const otherName = isIncoming ? req.fromUserName : req.toUserName;
              const otherPhoto = isIncoming ? req.fromUserPhoto : req.toUserPhoto;
              const isConfirmed = req.status === 'accepted';
              const isPending = req.status === 'pending';

              return (
                <div key={req.id} className="relative group">
                  {/* Timeline Dot Indicator */}
                  <div
                    className={`absolute -left-6 sm:-left-8 top-5 w-5 h-5 rounded-full border-2 bg-white flex items-center justify-center transition-transform group-hover:scale-110 ${
                      isConfirmed
                        ? 'border-pine text-pine'
                        : isPending
                        ? 'border-accent text-accent'
                        : 'border-sand-300 text-ink-400'
                    }`}
                  >
                    {isConfirmed ? (
                      <Check className="w-3 h-3 stroke-[3]" />
                    ) : isPending ? (
                      <Clock className="w-2.5 h-2.5 stroke-[2.5]" />
                    ) : (
                      <X className="w-2.5 h-2.5" />
                    )}
                  </div>

                  {/* Card Surface */}
                  <div className="bg-white rounded-3xl border border-sand-200 p-5 sm:p-6 shadow-2xs hover:shadow-card transition-all space-y-4">
                    {/* Header: Status & Route */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand-200/80 pb-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[11px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full font-bold border ${
                            isConfirmed
                              ? 'bg-pine/10 text-pine border-pine/30'
                              : isPending
                              ? 'bg-amberstatus-subtle text-amber-900 border-amber-300'
                              : 'bg-sand-100 text-ink-500 border-sand-200'
                          }`}
                        >
                          {isConfirmed ? 'Confirmed Meetup' : isPending ? 'Pending Response' : req.status}
                        </span>

                        <span className="text-xs text-ink-500 font-mono">
                          {isIncoming ? 'Incoming Request' : 'Sent by You'}
                        </span>
                      </div>

                      <span className="text-[11px] font-mono text-ink-400">
                        {formatAirportTime(req.createdAt, req.airportCode)} • {req.airportCode}
                      </span>
                    </div>

                    {/* Timeline Body: Person, Activity & Meeting Location */}
                    <div className="flex items-start gap-4">
                      <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden shrink-0 border border-sand-300 bg-sand-100 shadow-2xs">
                        <AvatarImage
                          src={otherPhoto}
                          alt={otherName}
                          name={otherName}
                          fill
                          className="object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <h3 className="font-serif text-lg font-bold text-ink-950 truncate">
                          {otherName}
                        </h3>

                        {/* Activity tag */}
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          {((req.activities && req.activities.length > 0) ? req.activities : [req.activity]).map((actKey) => (
                            <span
                              key={actKey}
                              className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-sand-100 text-ink-800 border border-sand-200"
                            >
                              {ACTIVITY_META[actKey]?.label || actKey}
                            </span>
                          ))}
                          <span className="text-[11px] text-ink-500 font-mono">
                            • {req.durationMinutes}m duration
                          </span>
                        </div>

                        {/* Meeting spot */}
                        <div className="flex items-center gap-1.5 text-xs text-ink-600 pt-1">
                          <MapPin className="w-3.5 h-3.5 text-accent shrink-0" />
                          <span className="font-medium text-ink-900 truncate">{req.suggestedLocation}</span>
                        </div>
                      </div>
                    </div>

                    {/* Proposal note if present */}
                    {req.notes && (
                      <p className="text-xs text-ink-700 italic bg-sand-50 p-3 rounded-2xl border border-sand-200/70">
                        &ldquo;{req.notes}&rdquo;
                      </p>
                    )}

                    {/* Timeline Action Strip */}
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-sand-200/80">
                      {isConfirmed ? (
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <button
                            type="button"
                            onClick={() => setChatRequest(req)}
                            className="flex-1 sm:flex-none py-2 px-4 rounded-xl bg-ink-950 hover:bg-ink-900 text-sand-50 text-xs font-semibold flex items-center justify-center gap-1.5 shadow-subtle"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-accent" />
                            <span>Open In-Transit Chat</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmedRequest(req)}
                            className="py-2 px-3 rounded-xl border border-sand-300 text-xs font-medium text-ink-700 hover:bg-sand-100"
                          >
                            View Meeting Hub
                          </button>
                        </div>
                      ) : isPending && isIncoming ? (
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <button
                            type="button"
                            onClick={() => handleAcceptRequest(req.id)}
                            className="flex-1 sm:flex-none py-2.5 px-5 rounded-xl bg-ink-950 hover:bg-ink-900 text-sand-50 text-xs font-semibold flex items-center justify-center gap-1.5 shadow-subtle"
                          >
                            <Check className="w-3.5 h-3.5 text-pine" />
                            <span>Accept Meetup</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeclineRequest(req.id)}
                            className="py-2.5 px-3.5 rounded-xl border border-sand-300 text-xs font-medium text-ink-600 hover:text-ink-950 hover:bg-sand-100"
                          >
                            Decline
                          </button>
                        </div>
                      ) : isPending && !isIncoming ? (
                        <div className="flex items-center justify-between w-full">
                          <span className="text-xs text-ink-500 italic">
                            Waiting for {otherName} to accept...
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCancelRequest(req.id)}
                            className="text-xs text-ink-400 hover:text-accent underline font-medium"
                          >
                            Cancel Invitation
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-ink-400 italic">
                          This connection has ended.
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirmed Meetup Modal */}
      {confirmedRequest && (
        <ConfirmedMeetupModal
          isOpen={!!confirmedRequest}
          onClose={() => setConfirmedRequest(null)}
          request={confirmedRequest}
          currentUserId={profile?.id || 'guest'}
          currentUserName={profile?.name || 'You'}
          currentUserPhoto={profile?.photos[0]}
          onCancelMeetup={(id) => handleCancelRequest(id)}
          onStayInTouch={() => {}}
        />
      )}

      {/* Meetup Chat Modal */}
      {chatRequest && (
        <MeetupChatModal
          isOpen={!!chatRequest}
          onClose={() => setChatRequest(null)}
          onBackToMeetup={() => setChatRequest(null)}
          request={chatRequest}
          currentUserId={profile?.id || 'guest'}
          currentUserName={profile?.name || 'You'}
          currentUserPhoto={profile?.photos[0]}
          onMessageSent={() => loadData()}
        />
      )}
    </div>
  );
}
