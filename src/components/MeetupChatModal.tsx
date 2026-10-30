'use client';

import React, { useState, useEffect, useRef } from 'react';
import AvatarImage from './AvatarImage';
import {
  Send,
  ArrowLeft,
  X,
  MessageSquare,
  ShieldCheck,
  Clock,
  MapPin,
  Sparkles,
  Info,
} from 'lucide-react';
import { MeetupRequest, ChatMessage } from '@/lib/types';
import { getChatMessages, addChatMessage, addNotification } from '@/lib/storage';
import { formatAirportTime } from '@/lib/timeUtils';

interface MeetupChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBackToMeetup: () => void;
  request: MeetupRequest;
  currentUserId: string;
  currentUserName: string;
  currentUserPhoto?: string;
  onMessageSent?: () => void;
}

export default function MeetupChatModal({
  isOpen,
  onClose,
  onBackToMeetup,
  request,
  currentUserId,
  currentUserName,
  currentUserPhoto,
  onMessageSent,
}: MeetupChatModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isSender = request.fromUserId === currentUserId;
  const partnerName = isSender ? request.toUserName : request.fromUserName;
  const partnerPhoto = isSender ? request.toUserPhoto : request.fromUserPhoto;

  const loadMessages = () => {
    const list = getChatMessages(request.id);
    setMessages(list);
  };

  useEffect(() => {
    if (isOpen) {
      loadMessages();
    }
  }, [isOpen, request.id]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  if (!isOpen) return null;

  const handleSend = (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    const newMsg: ChatMessage = {
      id: `chat-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      senderId: currentUserId,
      senderName: currentUserName,
      senderPhoto: currentUserPhoto,
      text,
      sentAt: new Date().toISOString(),
      isSelf: true,
    };

    addChatMessage(request.id, newMsg);
    setMessages((prev) => [...prev, newMsg]);
    setInputText('');
    if (onMessageSent) onMessageSent();

    // Simulate realistic contextual reply from airport partner after ~1.2s for interactive prototype testing
    setIsTyping(true);
    setTimeout(() => {
      const replies = [
        `Sounds great! I'm near the entrance of ${request.suggestedLocation} with a laptop bag. See you shortly!`,
        `Got it! Just grabbed a table near the window. Safe walk over!`,
        `Perfect! I'm wearing a dark jacket by the coffee counter. Looking forward to our chat.`,
      ];
      const replyText = replies[Math.floor(Math.random() * replies.length)];
      const replyMsg: ChatMessage = {
        id: `chat-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        senderId: isSender ? request.toUserId : request.fromUserId,
        senderName: partnerName,
        senderPhoto: partnerPhoto,
        text: replyText,
        sentAt: new Date().toISOString(),
        isSelf: false,
      };

      addChatMessage(request.id, replyMsg);
      setMessages((prev) => [...prev, replyMsg]);
      setIsTyping(false);

      addNotification({
        type: 'message_received',
        title: `Message from ${partnerName}`,
        message: replyText,
        actionUrl: '/requests',
        requestId: request.id,
      });

      if (onMessageSent) onMessageSent();
    }, 1300);
  };

  const formatMessageTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const suggestionChips = [
    `I'm sitting near the window with a grey backpack`,
    `Just grabbed a table near the counter!`,
    `On my way to ${request.suggestedLocation} now`,
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-ink-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-sand-50 border border-sand-300 rounded-3xl max-w-lg w-full h-[88vh] max-h-[680px] shadow-modal flex flex-col overflow-hidden relative">
        {/* Top Header */}
        <div className="p-3.5 sm:p-4 border-b border-sand-200 flex items-center justify-between gap-3 bg-sand-100/90 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onBackToMeetup}
              className="p-1.5 rounded-xl hover:bg-sand-200 text-ink-700 hover:text-ink-950 transition-colors flex items-center gap-1 text-xs font-medium"
              title="Return to Confirmed Meetup Details"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden xs:inline">Details</span>
            </button>

            <div className="flex items-center gap-2.5">
              <div className="relative w-9 h-9 rounded-xl overflow-hidden border border-sand-300 bg-sand-200 shrink-0">
                <AvatarImage
                  src={partnerPhoto}
                  alt={partnerName}
                  name={partnerName}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-serif font-bold text-sm sm:text-base text-ink-950 truncate">
                    {partnerName}
                  </h3>
                  <span className="w-2 h-2 rounded-full bg-pine shrink-0" title="At terminal" />
                </div>
                <span className="text-[11px] text-ink-500 truncate block">
                  {request.airportCode} • Confirmed Meetup
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-ink-400 hover:text-ink-800 rounded-full hover:bg-sand-200 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Prototype Backend Disclosure Notice */}
        <div className="bg-sand-100/70 border-b border-sand-200 px-3.5 py-2 text-[11px] text-ink-600 flex items-start gap-2 shrink-0">
          <Info className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
          <p className="leading-tight">
            <strong>Prototype Chat:</strong> Messages are stored locally on this device. Cross-device messaging and push delivery will connect via the future production backend.
          </p>
        </div>

        {/* Message Thread Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            /* Simple, inviting empty state */
            <div className="h-full flex flex-col items-center justify-center text-center p-4 space-y-4 max-w-sm mx-auto my-auto">
              <div className="w-12 h-12 rounded-2xl bg-sand-200 flex items-center justify-center text-accent">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-serif font-semibold text-base text-ink-900">
                  Say hello to {partnerName}!
                </h4>
                <p className="text-xs text-ink-500 leading-relaxed">
                  Coordinate where to sit or let them know what you&apos;re wearing so you can easily spot each other at {request.suggestedLocation}.
                </p>
              </div>

              {/* Quick suggestion chips */}
              <div className="space-y-1.5 w-full pt-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-ink-400 block">
                  Quick icebreakers:
                </span>
                <div className="flex flex-col gap-1.5 text-left">
                  {suggestionChips.map((chip, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSend(chip)}
                      className="p-2.5 rounded-xl bg-sand-100 hover:bg-sand-200 border border-sand-200 text-xs text-ink-800 transition-colors text-left"
                    >
                      &ldquo;{chip}&rdquo;
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Meeting info reminder pill */}
              <div className="text-center py-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-200/80 border border-sand-300 text-[11px] font-medium text-ink-700">
                  <MapPin className="w-3 h-3 text-accent" />
                  <span>Agreed spot: {request.suggestedLocation}</span>
                </span>
              </div>

              {/* Messages list */}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.isSelf ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[82%] sm:max-w-[75%] px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      msg.isSelf
                        ? 'bg-ink-950 text-sand-50 rounded-br-xs shadow-xs'
                        : 'bg-sand-100 text-ink-900 border border-sand-300 rounded-bl-xs'
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                  </div>
                  <span className="text-[10px] text-ink-400 mt-1 px-1 font-mono">
                    {formatMessageTime(msg.sentAt)}
                  </span>
                </div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex items-center gap-2 text-xs text-ink-500 italic pt-1">
                  <div className="flex gap-1 items-center px-3 py-2 bg-sand-100 rounded-2xl border border-sand-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-ink-400 animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-ink-400 animate-bounce delay-150" />
                    <span className="w-1.5 h-1.5 rounded-full bg-ink-400 animate-bounce delay-300" />
                  </div>
                  <span className="text-[11px]">{partnerName} is typing...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Bottom Input & Send */}
        <div className="p-3 sm:p-4 border-t border-sand-200 bg-sand-50 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Message ${partnerName}...`}
              className="flex-1 px-4 py-2.5 text-xs sm:text-sm bg-sand-100 border border-sand-300 rounded-xl text-ink-900 focus:outline-none focus:ring-1 focus:ring-ink-900 placeholder:text-ink-400"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-2.5 sm:px-4 sm:py-2.5 bg-ink-950 text-sand-50 rounded-xl text-xs sm:text-sm font-semibold hover:bg-ink-900 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-subtle flex items-center justify-center gap-1.5 shrink-0"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
