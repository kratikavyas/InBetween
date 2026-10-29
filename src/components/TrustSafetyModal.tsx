'use client';

import React, { useState } from 'react';
import { Shield, AlertTriangle, UserX, X, CheckCircle, Flag } from 'lucide-react';
import { submitTrustReport, blockUserId } from '@/lib/storage';

interface TrustSafetyModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUserId?: string;
  targetUserName?: string;
  onUserBlocked?: (userId: string) => void;
}

export default function TrustSafetyModal({
  isOpen,
  onClose,
  targetUserId,
  targetUserName,
  onUserBlocked,
}: TrustSafetyModalProps) {
  const [activeTab, setActiveTab] = useState<'safety' | 'report' | 'block'>('safety');
  const [reportReason, setReportReason] = useState<
    'inappropriate_behavior' | 'commercial' | 'no_show' | 'fake_profile' | 'safety_concern'
  >('inappropriate_behavior');
  const [reportDetails, setReportDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUserId) return;

    submitTrustReport({
      reportedUserId: targetUserId,
      reporterUserId: 'current-user',
      reason: reportReason,
      details: reportDetails,
    });

    if (onUserBlocked) {
      onUserBlocked(targetUserId);
    }

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1800);
  };

  const handleBlockOnly = () => {
    if (!targetUserId) return;
    blockUserId(targetUserId);
    if (onUserBlocked) {
      onUserBlocked(targetUserId);
    }
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-sand-50 border border-sand-300 rounded-3xl max-w-lg w-full p-6 shadow-modal relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-ink-400 hover:text-ink-800 rounded-full hover:bg-sand-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Tab switchers if a specific user is targeted */}
        {targetUserId && (
          <div className="flex border-b border-sand-200 mb-5 pb-2 gap-4 text-xs font-medium uppercase tracking-wider">
            <button
              onClick={() => setActiveTab('safety')}
              className={`pb-1 transition-colors ${
                activeTab === 'safety' ? 'text-ink-900 border-b-2 border-ink-900' : 'text-ink-400'
              }`}
            >
              Public Safety
            </button>
            <button
              onClick={() => setActiveTab('report')}
              className={`pb-1 transition-colors ${
                activeTab === 'report' ? 'text-accent border-b-2 border-accent' : 'text-ink-400'
              }`}
            >
              Report {targetUserName || 'User'}
            </button>
            <button
              onClick={() => setActiveTab('block')}
              className={`pb-1 transition-colors ${
                activeTab === 'block' ? 'text-ink-900 border-b-2 border-ink-900' : 'text-ink-400'
              }`}
            >
              Block
            </button>
          </div>
        )}

        {submitted ? (
          <div className="py-12 text-center space-y-3">
            <CheckCircle className="w-12 h-12 text-pine mx-auto animate-bounce" />
            <h4 className="font-serif text-xl font-medium text-ink-900">
              {activeTab === 'block' ? 'Traveler Blocked' : 'Report Received'}
            </h4>
            <p className="text-xs sm:text-sm text-ink-600 max-w-xs mx-auto">
              This traveler will no longer appear in your discovery feed or active requests.
            </p>
          </div>
        ) : activeTab === 'safety' ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-ink-900">
              <div className="w-10 h-10 rounded-2xl bg-sand-200 flex items-center justify-center">
                <Shield className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-ink-900">
                  Airport Safety &amp; Ground Rules
                </h3>
                <p className="text-xs text-ink-500">Spontaneous meetups with peace of mind</p>
              </div>
            </div>

            <div className="space-y-3 pt-2 text-xs sm:text-sm text-ink-700 leading-relaxed">
              <div className="p-3.5 bg-sand-100/90 rounded-2xl border border-sand-200/80 space-y-1">
                <span className="font-semibold text-ink-900 block">1. Meet only in central public areas</span>
                <p className="text-ink-600">
                  Always choose central concourse coffee shops, food halls, or open charging atriums. Never meet in secluded gates or service corridors.
                </p>
              </div>

              <div className="p-3.5 bg-sand-100/90 rounded-2xl border border-sand-200/80 space-y-1">
                <span className="font-semibold text-ink-900 block">2. Protect your boarding documents &amp; bags</span>
                <p className="text-ink-600">
                  Never watch bags for strangers or leave your luggage with anyone. Never share boarding barcodes or personal booking reference codes.
                </p>
              </div>

              <div className="p-3.5 bg-sand-100/90 rounded-2xl border border-sand-200/80 space-y-1">
                <span className="font-semibold text-ink-900 block">3. Respect your personal leave-by time</span>
                <p className="text-ink-600">
                  Both travelers have flights to catch. InBetween will remind you 15 minutes before your leave-by buffer so you never miss boarding.
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-ink-900 text-sand-50 rounded-xl text-xs sm:text-sm font-medium hover:bg-ink-800 transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        ) : activeTab === 'report' ? (
          <form onSubmit={handleReport} className="space-y-4">
            <div className="flex items-center gap-2.5 text-accent">
              <Flag className="w-5 h-5 shrink-0" />
              <h3 className="font-serif text-lg font-semibold text-ink-900">
                Report {targetUserName || 'Traveler'}
              </h3>
            </div>
            <p className="text-xs text-ink-600">
              Your report is confidential. Submitting will immediately hide this profile from your discovery.
            </p>

            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-ink-500">
                Reason for report
              </label>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value as any)}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-sand-100 border border-sand-300 rounded-xl text-ink-900 focus:outline-none focus:ring-1 focus:ring-ink-900"
              >
                <option value="inappropriate_behavior">Inappropriate or uncomfortable behavior</option>
                <option value="commercial">Commercial solicitation or sales pitch</option>
                <option value="fake_profile">Misleading photo or fake profile</option>
                <option value="no_show">Confirmed meetup no-show</option>
                <option value="safety_concern">Airport security or safety concern</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-ink-500">
                Additional context (optional)
              </label>
              <textarea
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Briefly describe what happened..."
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
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-accent text-white rounded-xl text-xs sm:text-sm font-medium hover:bg-accent-hover transition-colors"
              >
                Submit Report &amp; Block
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 text-ink-900">
              <UserX className="w-5 h-5 text-accent" />
              <h3 className="font-serif text-lg font-semibold text-ink-900">
                Block {targetUserName || 'Traveler'}
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-ink-700 leading-relaxed">
              Are you sure you want to block {targetUserName || 'this traveler'}? You will not be
              able to see each other’s availability cards, send meetup invites, or match in future
              layovers.
            </p>

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs sm:text-sm font-medium text-ink-600 hover:text-ink-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBlockOnly}
                className="px-5 py-2.5 bg-ink-900 text-sand-50 rounded-xl text-xs sm:text-sm font-medium hover:bg-ink-800 transition-colors"
              >
                Confirm Block
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
