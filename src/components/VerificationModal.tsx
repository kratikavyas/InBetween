'use client';

import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Camera,
  CheckCircle2,
  Lock,
  X,
  AlertTriangle,
  Info,
  Clock,
  RotateCcw,
  Sparkles,
  Server,
  FileKey,
} from 'lucide-react';
import { VerificationStatus } from '@/lib/types';
import AvatarImage from './AvatarImage';

interface VerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStatus: VerificationStatus;
  primaryPhotoUrl?: string;
  userId?: string;
  onStatusChange: (status: VerificationStatus) => void;
}

export default function VerificationModal({
  isOpen,
  onClose,
  currentStatus,
  primaryPhotoUrl,
  userId = 'current-user',
  onStatusChange,
}: VerificationModalProps) {
  const [hasConsented, setHasConsented] = useState(false);
  const [isLoadingSession, setIsLoadingSession] = useState(false);
  const [providerSetupPending, setProviderSetupPending] = useState<{
    provider: string;
    message: string;
    requiredEnv: string[];
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleStartRealVerification = async () => {
    if (!hasConsented) return;

    setIsLoadingSession(true);
    setErrorMessage(null);
    setProviderSetupPending(null);

    try {
      const res = await fetch('/api/verification/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          photoUrl: primaryPhotoUrl,
        }),
      });

      const data = await res.json();

      if (data.status === 'pending_provider_setup') {
        // Honest disclosure: server credentials have not been configured yet
        setProviderSetupPending({
          provider: data.provider || 'Persona Identity',
          message: data.message,
          requiredEnv: data.requiredEnv || ['PERSONA_API_KEY', 'PERSONA_TEMPLATE_ID'],
        });
        setIsLoadingSession(false);
        return;
      }

      if (data.ok && data.sessionToken) {
        // Genuine Persona Inquiry session created
        onStatusChange('pending');
        // If Persona client SDK or hosted inquiry URL is available, redirect or open modal
        if (data.inquiryUrl) {
          window.location.href = data.inquiryUrl;
        }
      } else {
        setErrorMessage(data.error || 'Unable to initialize identity verification session.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Network error communicating with verification server.');
    } finally {
      setIsLoadingSession(false);
    }
  };

  const getStatusBadge = (status: VerificationStatus) => {
    switch (status) {
      case 'verified':
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pine/10 border border-pine/30 text-xs font-semibold text-pine">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Verified</span>
          </div>
        );
      case 'pending':
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-200 border border-sand-300 text-xs font-semibold text-ink-800">
            <Clock className="w-3.5 h-3.5 text-accent animate-spin" />
            <span>Verification pending</span>
          </div>
        );
      case 'unsuccessful':
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-subtle border border-accent-border text-xs font-semibold text-accent-dark">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Verification unsuccessful</span>
          </div>
        );
      case 'not_verified':
      default:
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-100 border border-sand-200 text-xs font-semibold text-ink-600">
            <ShieldAlert className="w-3.5 h-3.5 text-ink-400" />
            <span>Not verified</span>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/45 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white border border-sand-300 rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-modal relative max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-ink-400 hover:text-ink-800 rounded-full hover:bg-sand-100 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-2xl bg-sand-100 flex items-center justify-center text-accent border border-sand-200">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-ink-400 font-semibold block">
              Trust &amp; Safety Architecture
            </span>
            <h3 className="font-serif text-xl font-bold text-ink-950">
              Photo &amp; Identity Verification
            </h3>
          </div>
        </div>

        {/* Current State Indicator */}
        <div className="p-4 bg-sand-50 rounded-2xl border border-sand-200 mb-5 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-ink-400 block mb-1">
              Current Status
            </span>
            {getStatusBadge(currentStatus)}
          </div>
          {primaryPhotoUrl && (
            <div className="flex items-center gap-2">
              <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-sand-300 bg-sand-200 shadow-2xs">
                <AvatarImage src={primaryPhotoUrl} alt="Primary profile" fill className="object-cover" />
              </div>
            </div>
          )}
        </div>

        {/* Status-Specific Feedback */}
        {currentStatus === 'verified' && (
          <div className="p-4 bg-pine/5 rounded-2xl border border-pine/20 space-y-1 text-xs text-pine mb-5">
            <span className="font-semibold block">Identity Confirmed</span>
            <p className="leading-relaxed">
              Your live selfie and profile portrait have been verified by the identity provider. Fellow travelers see a verified badge next to your profile.
            </p>
          </div>
        )}

        {currentStatus === 'pending' && (
          <div className="p-4 bg-sand-100 rounded-2xl border border-sand-200 space-y-1.5 text-xs text-ink-800 mb-5">
            <span className="font-semibold block flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-accent animate-spin" />
              Provider Verification in Progress
            </span>
            <p className="leading-relaxed text-ink-600">
              Your live selfie check is being processed by the accredited verification provider. The status updates automatically upon completion.
            </p>
          </div>
        )}

        {currentStatus === 'unsuccessful' && (
          <div className="p-4 bg-accent-subtle rounded-2xl border border-accent-border space-y-2 text-xs text-accent-dark mb-5">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-accent" />
              <div>
                <span className="font-semibold block">Verification Inconclusive</span>
                <p className="leading-relaxed mt-0.5">
                  The automated face comparison check did not pass. Common reasons include low lighting, sunglasses, or a non-matching angle.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Provider Setup Pending Disclosure (Honest Notice when credentials are not yet configured on server) */}
        {providerSetupPending && (
          <div className="p-5 bg-sand-100 rounded-2xl border border-sand-300 space-y-3 text-xs mb-5 animate-in fade-in">
            <div className="flex items-start gap-2.5">
              <Server className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-ink-950 block">
                  Provider Setup Pending: {providerSetupPending.provider}
                </span>
                <p className="text-ink-600 mt-1 leading-relaxed">
                  {providerSetupPending.message}
                </p>
              </div>
            </div>

            <div className="p-3 bg-white rounded-xl border border-sand-200 space-y-1.5 font-mono text-[11px] text-ink-700">
              <div className="flex items-center gap-1.5 text-ink-900 font-semibold">
                <FileKey className="w-3.5 h-3.5 text-ink-500" />
                <span>Required Server Environment Variables:</span>
              </div>
              <ul className="list-disc pl-5 space-y-0.5 text-ink-500">
                {providerSetupPending.requiredEnv.map((envVar) => (
                  <li key={envVar} className="text-ink-800">
                    <code>{envVar}</code>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-[11px] text-ink-500 italic">
              In accordance with our strict Trust &amp; Safety principles, we do not fake verification or award badges without genuine provider results.
            </p>
          </div>
        )}

        {errorMessage && (
          <div className="p-4 bg-accent-subtle rounded-2xl border border-accent-border text-xs text-accent-dark mb-5 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>{errorMessage}</p>
          </div>
        )}

        {/* Verification Architecture Explanation */}
        <div className="space-y-3 mb-5">
          <span className="text-xs font-mono uppercase tracking-wider text-ink-500 font-semibold block">
            How Live Verification Works
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="p-3 bg-sand-50 rounded-2xl border border-sand-200 space-y-1 text-xs">
              <span className="font-mono text-xs font-bold text-accent block">01</span>
              <span className="font-semibold text-ink-900 block">Baseline Photo</span>
              <p className="text-[11px] text-ink-500 leading-snug">
                Your uploaded profile picture serves as the anchor.
              </p>
            </div>

            <div className="p-3 bg-sand-50 rounded-2xl border border-sand-200 space-y-1 text-xs">
              <span className="font-mono text-xs font-bold text-accent block">02</span>
              <span className="font-semibold text-ink-900 block">Live Selfie</span>
              <p className="text-[11px] text-ink-500 leading-snug">
                Automated 3D liveness scan ensures physical presence.
              </p>
            </div>

            <div className="p-3 bg-sand-50 rounded-2xl border border-sand-200 space-y-1 text-xs">
              <span className="font-mono text-xs font-bold text-accent block">03</span>
              <span className="font-semibold text-ink-900 block">Facial Matching</span>
              <p className="text-[11px] text-ink-500 leading-snug">
                Encrypted provider comparison verifies facial geometry.
              </p>
            </div>
          </div>
        </div>

        {/* Consent & Biometric Data Handling Explanation */}
        <div className="p-4 bg-sand-50 rounded-2xl border border-sand-200 space-y-2.5 text-xs text-ink-700 mb-6">
          <div className="flex items-center gap-1.5 font-semibold text-ink-900">
            <Lock className="w-4 h-4 text-pine" />
            <span>Biometric Consent &amp; Privacy Protocol</span>
          </div>
          <p className="leading-relaxed text-[11px] text-ink-600">
            Before live verification begins, you must grant explicit consent for biometric facial geometry comparison. Biometric data is processed ephemerally in-memory by our accredited verification provider, encrypted in transit, and deleted immediately after comparison is complete. INBETWEEN never stores biometric scans or video streams in browser storage.
          </p>
          <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={hasConsented}
              onChange={(e) => setHasConsented(e.target.checked)}
              className="rounded border-sand-300 text-ink-900 focus:ring-ink-900 mt-0.5"
            />
            <span className="text-[11px] text-ink-800 font-medium select-none">
              I consent to ephemeral biometric facial cross-matching by the verification provider for identity verification.
            </span>
          </label>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-4 rounded-xl border border-sand-300 text-xs font-medium text-ink-700 hover:bg-sand-100 transition-colors"
          >
            Close
          </button>

          {currentStatus !== 'verified' ? (
            <button
              type="button"
              disabled={!hasConsented || isLoadingSession}
              onClick={handleStartRealVerification}
              className="flex-1 py-3 px-5 rounded-xl bg-ink-950 text-sand-50 text-xs sm:text-sm font-semibold hover:bg-ink-900 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-subtle flex items-center justify-center gap-2"
            >
              {isLoadingSession ? (
                <>
                  <Clock className="w-4 h-4 animate-spin text-accent" />
                  <span>Connecting to Provider...</span>
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4" />
                  <span>{currentStatus === 'unsuccessful' ? 'Retry Verification' : 'Get Verified'}</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onStatusChange('not_verified')}
              className="text-xs text-ink-500 hover:text-accent underline"
            >
              Reset Verification Status
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
