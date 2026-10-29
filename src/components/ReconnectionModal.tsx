'use client';

import React, { useState } from 'react';
import { Send, MessageSquare, ShieldCheck, X, CheckCircle2 } from 'lucide-react';
import { MeetupRequest } from '@/lib/types';
import { saveRequests, getSavedRequests } from '@/lib/storage';

interface ReconnectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: MeetupRequest;
  currentUserId: string;
  onUpdated?: () => void;
}

export default function ReconnectionModal({
  isOpen,
  onClose,
  request,
  currentUserId,
  onUpdated,
}: ReconnectionModalProps) {
  const [messageText, setMessageText] = useState('');
  const [optedIn, setOptedIn] = useState(
    request.stayInTouchRequestedBy?.includes(currentUserId) || false
  );
  const [sentSuccess, setSentSuccess] = useState(false);

  if (!isOpen) return null;

  const otherUserName =
    request.fromUserId === currentUserId ? request.toUserName : request.fromUserName;

  const isMutual =
    request.stayInTouchRequestedBy &&
    request.stayInTouchRequestedBy.includes(request.fromUserId) &&
    request.stayInTouchRequestedBy.includes(request.toUserId);

  const handleRequestStayInTouch = () => {
    const all = getSavedRequests();
    const updated = all.map((r) => {
      if (r.id === request.id) {
        const existing = r.stayInTouchRequestedBy || [];
        const nextOptIns = existing.includes(currentUserId) ? existing : [...existing, currentUserId];

        // Also if sending a note:
        const messages = r.postMeetupMessages || [];
        if (messageText.trim()) {
          messages.push({
            id: `msg-${Date.now()}`,
            senderId: currentUserId,
            senderName: 'You',
            text: messageText.trim(),
            sentAt: new Date().toISOString(),
          });
        }

        return {
          ...r,
          stayInTouchRequestedBy: nextOptIns,
          postMeetupMessages: messages,
        };
      }
      return r;
    });

    saveRequests(updated);
    setOptedIn(true);
    setSentSuccess(true);
    if (onUpdated) onUpdated();
    setTimeout(() => {
      setSentSuccess(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-sand-50 border border-sand-300 rounded-3xl max-w-md w-full p-6 shadow-modal relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-ink-400 hover:text-ink-800 rounded-full hover:bg-sand-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 text-ink-900 mb-3">
          <MessageSquare className="w-5 h-5 text-accent" />
          <h3 className="font-serif text-lg font-semibold text-ink-900">
            Post-Meetup Reconnection
          </h3>
        </div>

        <p className="text-xs sm:text-sm text-ink-600 mb-4 leading-relaxed">
          Your airport window has concluded. If you enjoyed meeting with{' '}
          <strong>{otherUserName}</strong>, you can send an optional request to stay in touch.
        </p>

        <div className="p-3.5 bg-sand-100 rounded-2xl border border-sand-200 mb-4 flex items-start gap-2.5 text-xs text-ink-700">
          <ShieldCheck className="w-4 h-4 text-pine shrink-0 mt-0.5" />
          <span>
            <strong>Zero Pressure &amp; Privacy First:</strong> Personal contact info is never
            revealed automatically. Communication unlocks only if both of you opt in.
          </span>
        </div>

        {sentSuccess ? (
          <div className="py-6 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-pine mx-auto" />
            <h4 className="font-serif text-base font-medium text-ink-900">
              Reconnection Note Sent
            </h4>
            <p className="text-xs text-ink-500">
              {isMutual
                ? 'Both of you opted in! You can now exchange safe notes.'
                : `We'll let ${otherUserName} know you'd like to stay in touch.`}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-ink-500">
                Leave a polite departing note or handle (optional)
              </label>
              <textarea
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="e.g. Great hearing about your documentary! Safe flight to Tokyo."
                rows={3}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-sand-100 border border-sand-300 rounded-xl text-ink-900 focus:outline-none focus:ring-1 focus:ring-ink-900 placeholder:text-ink-400"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs sm:text-sm font-medium text-ink-600 hover:text-ink-900"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={handleRequestStayInTouch}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-ink-900 text-sand-50 rounded-xl text-xs sm:text-sm font-medium hover:bg-ink-800 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{optedIn ? 'Send Note' : 'Request to Stay in Touch'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
