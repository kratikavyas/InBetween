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
  UserCheck,
  HelpCircle,
} from 'lucide-react';
import { VerificationStatus } from '@/lib/types';
import AvatarImage from './AvatarImage';

interface VerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStatus: VerificationStatus;
  primaryPhotoUrl?: string;
  onStatusChange: (status: VerificationStatus) => void;
}

export default function VerificationModal({
  isOpen,
  onClose,
  currentStatus,
  primaryPhotoUrl,
  onStatusChange,
}: VerificationModalProps) {
  const [step, setStep] = useState<'overview' | 'capture' | 'manual_review'>('overview');
  const [hasConsented, setHasConsented] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleStartCapture = () => {
    setStep('capture');
  };

  const handleSimulateSubmit = (outcome: 'pending' | 'verified' | 'unsuccessful') => {
    onStatusChange(outcome);
    setStep('overview');
  };

  const handleManualReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReviewSubmitted(true);
    onStatusChange('pending');
    setTimeout(() => {
      setStep('overview');
      setReviewSubmitted(false);
    }, 1500);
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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-200 border border-sand-300 text-xs font-semibold text-ink-600">
            <ShieldAlert className="w-3.5 h-3.5 text-ink-400" />
            <span>Not verified</span>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-sand-50 border border-sand-300 rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-modal relative max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-ink-400 hover:text-ink-800 rounded-full hover:bg-sand-200 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-sand-200 flex items-center justify-center text-accent">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-ink-400 font-semibold block">
              Trust &amp; Safety Protocol
            </span>
            <h3 className="font-serif text-xl font-bold text-ink-900">
              Photo &amp; Identity Verification
            </h3>
          </div>
        </div>

        {/* Current State Indicator */}
        <div className="p-4 bg-sand-100/90 rounded-2xl border border-sand-200 mb-5 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-ink-400 block mb-1">
              Current Status
            </span>
            {getStatusBadge(currentStatus)}
          </div>
          {primaryPhotoUrl && (
            <div className="flex items-center gap-2">
              <div className="relative w-11 h-11 rounded-xl overflow-hidden border border-sand-300 bg-sand-200">
                <AvatarImage src={primaryPhotoUrl} alt="Primary profile" fill className="object-cover" />
              </div>
            </div>
          )}
        </div>

        {step === 'overview' && (
          <div className="space-y-5">
            {/* Contextual Status Explanations */}
            {currentStatus === 'verified' && (
              <div className="p-4 bg-pine/5 rounded-2xl border border-pine/20 space-y-1 text-xs text-pine">
                <span className="font-semibold block">Identity Verified</span>
                <p className="leading-relaxed">
                  Your live selfie was successfully cross-referenced with your profile photo by the verification provider. Fellow travelers will see a verified badge next to your profile.
                </p>
              </div>
            )}

            {currentStatus === 'pending' && (
              <div className="p-4 bg-sand-100 rounded-2xl border border-sand-200 space-y-2 text-xs text-ink-700">
                <span className="font-semibold text-ink-900 block">Verification Pending</span>
                <p className="leading-relaxed">
                  Your live selfie has been submitted to the verification provider. Landmark matching and automated liveness checks are currently being processed.
                </p>
                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleSimulateSubmit('verified')}
                    className="px-3 py-1.5 bg-ink-950 text-sand-50 rounded-xl text-xs font-medium hover:bg-ink-900"
                  >
                    Simulate Provider Approval
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulateSubmit('unsuccessful')}
                    className="px-3 py-1.5 border border-sand-300 rounded-xl text-xs font-medium text-ink-700 hover:bg-sand-200"
                  >
                    Simulate Failure
                  </button>
                </div>
              </div>
            )}

            {currentStatus === 'unsuccessful' && (
              <div className="p-4 bg-accent-subtle rounded-2xl border border-accent-border space-y-3 text-xs text-accent-dark">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block">Verification Unsuccessful</span>
                    <p className="leading-relaxed mt-0.5">
                      The automated check could not conclusively verify your live selfie against your primary profile photograph. This typically occurs due to poor lighting, face tilt, sunglasses, or heavy blur.
                    </p>
                  </div>
                </div>

                <div className="pt-1 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleStartCapture}
                    className="px-3.5 py-1.5 bg-ink-950 text-sand-50 rounded-xl text-xs font-medium hover:bg-ink-900 flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retry Live Selfie</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep('manual_review')}
                    className="px-3.5 py-1.5 border border-sand-300 bg-sand-50 text-ink-800 rounded-xl text-xs font-medium hover:bg-sand-200 flex items-center gap-1.5"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Request Manual Review</span>
                  </button>
                </div>
              </div>
            )}

            {/* How It Works (Standard Verification Process) */}
            <div className="space-y-2.5">
              <span className="text-xs font-mono uppercase tracking-wider text-ink-500 font-medium block">
                How Verification Works
              </span>

              <div className="p-3 bg-sand-100/70 rounded-2xl border border-sand-200/80 flex items-start gap-3 text-xs">
                <div className="w-6 h-6 rounded-full bg-sand-200 text-ink-900 font-mono font-bold flex items-center justify-center shrink-0 text-[11px] mt-0.5">
                  1
                </div>
                <div>
                  <span className="font-semibold text-ink-900 block">Baseline Photo</span>
                  <p className="text-ink-600 mt-0.5">
                    Your uploaded profile photo serves as the baseline comparison portrait.
                  </p>
                </div>
              </div>

              <div className="p-3 bg-sand-100/70 rounded-2xl border border-sand-200/80 flex items-start gap-3 text-xs">
                <div className="w-6 h-6 rounded-full bg-sand-200 text-ink-900 font-mono font-bold flex items-center justify-center shrink-0 text-[11px] mt-0.5">
                  2
                </div>
                <div>
                  <span className="font-semibold text-ink-900 block">Live Selfie &amp; Liveness Check</span>
                  <p className="text-ink-600 mt-0.5">
                    You capture a live 3-second selfie to verify physical liveness and ensure no static photos or screen recordings are used.
                  </p>
                </div>
              </div>

              <div className="p-3 bg-sand-100/70 rounded-2xl border border-sand-200/80 flex items-start gap-3 text-xs">
                <div className="w-6 h-6 rounded-full bg-sand-200 text-ink-900 font-mono font-bold flex items-center justify-center shrink-0 text-[11px] mt-0.5">
                  3
                </div>
                <div>
                  <span className="font-semibold text-ink-900 block">Accredited Provider Comparison</span>
                  <p className="text-ink-600 mt-0.5">
                    A dedicated verification provider (e.g. Stripe Identity / Persona) compares geometric facial landmarks between the live selfie and profile photo before awarding a verified badge.
                  </p>
                </div>
              </div>
            </div>

            {/* Consent & Biometric Data Handling Explanation */}
            <div className="p-4 bg-sand-100 rounded-2xl border border-sand-200 space-y-2 text-xs text-ink-700">
              <div className="flex items-center gap-1.5 font-semibold text-ink-900">
                <Lock className="w-4 h-4 text-pine" />
                <span>Biometric Consent &amp; Privacy Protocol</span>
              </div>
              <p className="leading-relaxed text-[11px] text-ink-600">
                Before live verification begins, you must grant explicit consent for biometric facial geometry comparison. Biometric data is processed exclusively in-memory by our accredited verification provider, encrypted in transit, and deleted immediately after comparison is complete. INBETWEEN never stores your biometric scans or raw video files in browser storage.
              </p>
              <label className="flex items-start gap-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasConsented}
                  onChange={(e) => setHasConsented(e.target.checked)}
                  className="rounded border-sand-300 text-ink-900 focus:ring-ink-900 mt-0.5"
                />
                <span className="text-[11px] text-ink-800 font-medium select-none">
                  I understand and consent to biometric facial comparison for identity verification.
                </span>
              </label>
            </div>

            {/* Provider Integration Disclosure */}
            <div className="p-3 bg-sand-100/60 rounded-xl border border-sand-200 text-[11px] text-ink-500 flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-ink-400 shrink-0 mt-0.5" />
              <p className="leading-tight">
                <strong>Prototype Notice:</strong> Production operation will connect to an accredited third-party identity verification provider API. We never claim real verification is operational without an active provider integration, nor do we award fake automated badges.
              </p>
            </div>

            {/* Action Bar */}
            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="py-2.5 px-4 rounded-xl border border-sand-300 text-xs font-medium text-ink-700 hover:bg-sand-200 transition-colors"
              >
                Close
              </button>

              {currentStatus !== 'verified' ? (
                <button
                  type="button"
                  disabled={!hasConsented}
                  onClick={handleStartCapture}
                  className="flex-1 py-2.5 px-5 rounded-xl bg-ink-950 text-sand-50 text-xs sm:text-sm font-semibold hover:bg-ink-900 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-subtle flex items-center justify-center gap-2"
                >
                  <Camera className="w-4 h-4" />
                  <span>{currentStatus === 'unsuccessful' ? 'Retry Verification' : 'Get Verified'}</span>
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
        )}

        {/* Step: Live Selfie Capture Simulation */}
        {step === 'capture' && (
          <div className="space-y-5">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-full bg-sand-200 mx-auto flex items-center justify-center text-ink-900 border border-sand-300">
                <Camera className="w-8 h-8 text-accent" />
              </div>
              <h4 className="font-serif text-lg font-bold text-ink-900">
                Live Selfie &amp; Liveness Scan
              </h4>
              <p className="text-xs text-ink-600 max-w-sm mx-auto">
                Position your face within the frame in good lighting. The verification provider will perform automated 3D liveness detection.
              </p>
            </div>

            <div className="relative aspect-video max-w-sm mx-auto rounded-2xl bg-ink-950/90 border-2 border-dashed border-sand-300 flex flex-col items-center justify-center text-sand-100 p-4 text-center">
              <div className="w-24 h-24 rounded-full border-2 border-white/60 mb-2 flex items-center justify-center">
                <span className="text-[10px] text-white/70 font-mono">Face Outline</span>
              </div>
              <span className="text-xs font-medium text-sand-50">Camera Ready</span>
              <span className="text-[10px] text-sand-400 mt-1">Look directly into the camera</span>
            </div>

            <div className="p-3 bg-sand-100 rounded-xl border border-sand-200 text-xs text-ink-600 space-y-1">
              <span className="font-semibold text-ink-900 block">Integration Interface Simulation:</span>
              <p className="text-[11px] leading-relaxed">
                Choose a simulated provider response to test the prototype verification lifecycle:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleSimulateSubmit('verified')}
                className="p-3 rounded-xl bg-ink-950 text-sand-50 text-xs font-semibold hover:bg-ink-900 transition-colors flex flex-col items-center justify-center text-center gap-1"
              >
                <CheckCircle2 className="w-4 h-4 text-pine" />
                <span>Simulate Match (Verified)</span>
              </button>

              <button
                type="button"
                onClick={() => handleSimulateSubmit('pending')}
                className="p-3 rounded-xl bg-sand-200 text-ink-900 border border-sand-300 text-xs font-semibold hover:bg-sand-300 transition-colors flex flex-col items-center justify-center text-center gap-1"
              >
                <Clock className="w-4 h-4 text-accent" />
                <span>Simulate Pending</span>
              </button>

              <button
                type="button"
                onClick={() => handleSimulateSubmit('unsuccessful')}
                className="p-3 rounded-xl border border-accent-border bg-accent-subtle text-accent-dark text-xs font-semibold hover:bg-accent-subtle/80 transition-colors flex flex-col items-center justify-center text-center gap-1"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>Simulate Unsuccessful</span>
              </button>
            </div>

            <div className="pt-2 flex justify-start">
              <button
                type="button"
                onClick={() => setStep('overview')}
                className="text-xs text-ink-600 hover:text-ink-900 underline"
              >
                ← Back to overview
              </button>
            </div>
          </div>
        )}

        {/* Step: Manual Review Request */}
        {step === 'manual_review' && (
          <form onSubmit={handleManualReviewSubmit} className="space-y-4">
            <div className="space-y-1">
              <h4 className="font-serif text-lg font-bold text-ink-900">
                Request Manual Human Review
              </h4>
              <p className="text-xs text-ink-600">
                If the automated provider check was inconclusive, a Trust &amp; Safety specialist will manually review your profile photo and live selfie within 24 hours.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-700">Reason for manual review request</label>
              <textarea
                rows={3}
                required
                placeholder="e.g. Changed hairstyle or lighting in terminal cafe was dim..."
                className="w-full px-3 py-2 bg-sand-50 border border-sand-300 rounded-xl text-xs text-ink-900 focus:outline-none focus:ring-1 focus:ring-ink-900"
              />
            </div>

            <div className="p-3 bg-sand-100 rounded-xl border border-sand-200 text-[11px] text-ink-600">
              Manual reviews do not grant immediate verified status. Your account will enter &ldquo;Verification pending&rdquo; until approved.
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep('overview')}
                className="py-2 px-3 rounded-xl border border-sand-300 text-xs text-ink-700 hover:bg-sand-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="py-2.5 px-5 bg-ink-950 text-sand-50 rounded-xl text-xs font-medium hover:bg-ink-900 transition-colors"
              >
                Submit for Manual Review
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
