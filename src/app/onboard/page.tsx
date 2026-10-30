'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import AvatarImage from '@/components/AvatarImage';
import {
  Camera,
  Upload,
  RefreshCw,
  Plus,
  Trash2,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  Plane,
  Heart,
  Sparkles,
  AlertCircle,
  ShieldCheck,
  AlertTriangle,
  Clock,
  RotateCcw,
} from 'lucide-react';
import { UserProfile, MeetupActivity, MeetupFormat, VerificationStatus } from '@/lib/types';
import { getSavedProfile, saveProfile } from '@/lib/storage';
import ActivityPill, { ACTIVITY_META } from '@/components/ActivityPill';
import VerificationModal from '@/components/VerificationModal';

const SUGGESTED_INTERESTS = [
  'Travel',
  'Food',
  'Coffee',
  'Music',
  'Books',
  'Movies',
  'Culture',
  'Fitness',
  'Photography',
  'Art',
  'Nature',
  'Entrepreneurship',
  'Business',
  'Technology',
  'Design',
  'AI',
  'Web3',
  'Startups',
  'Science',
  'Architecture',
  'Writing',
  'Philosophy',
];

export default function OnboardPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [replaceIndex, setReplaceIndex] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('not_verified');

  const [availableTopics, setAvailableTopics] = useState<string[]>(SUGGESTED_INTERESTS);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    'Travel',
    'Coffee',
    'Design',
  ]);
  const [customInterest, setCustomInterest] = useState('');
  const [preferredActivities, setPreferredActivities] = useState<MeetupActivity[]>([
    'coffee',
    'startup',
  ]);
  const [preferredFormat, setPreferredFormat] = useState<MeetupFormat>('either');
  const [travelingFrom, setTravelingFrom] = useState('');
  const [flyingTo, setFlyingTo] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const existing = getSavedProfile();
    if (existing) {
      setName(existing.name);
      setHeadline(existing.headline || '');
      setBio(existing.bio);
      setPhotos(existing.photos || []);
      if (existing.verificationStatus) {
        setVerificationStatus(existing.verificationStatus);
      }

      // Merge saved interests into availableTopics to ensure all saved custom topics are rendered as selectable chips
      const combined = [...SUGGESTED_INTERESTS];
      if (existing.interests) {
        existing.interests.forEach((item) => {
          if (!combined.some((c) => c.toLowerCase() === item.toLowerCase())) {
            combined.push(item);
          }
        });
      }
      setAvailableTopics(combined);
      setSelectedInterests(existing.interests || []);
      setPreferredActivities(existing.preferredActivities || ['coffee']);
      setPreferredFormat(existing.preferredFormat || 'either');
      setTravelingFrom(existing.travelingFrom || '');
      setFlyingTo(existing.flyingTo || '');
      setIsEditing(true);
    }
  }, []);

  const handleVerificationStatusChange = (newStatus: VerificationStatus) => {
    setVerificationStatus(newStatus);
    const existing = getSavedProfile();
    if (existing) {
      saveProfile({
        ...existing,
        verificationStatus: newStatus,
      });
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
    setUploadError(null);
  };

  const triggerUploadNew = () => {
    setReplaceIndex(null);
    setUploadError(null);
    fileInputRef.current?.click();
  };

  const triggerReplacePhoto = (index: number) => {
    setReplaceIndex(index);
    setUploadError(null);
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate supported image types
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      setUploadError('Please select a valid image file (JPEG, PNG, WebP, or GIF).');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // Validate max file size (5MB)
    const maxBytes = 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      setUploadError('Image exceeds 5MB limit. Please choose a smaller photo.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      setUploadError('Failed to read image file. Please try another photo.');
    };

    reader.onload = (event) => {
      const rawDataUrl = event.target?.result as string;
      if (!rawDataUrl) return;

      // Client-side downscale and compress to ensure safe local storage persistence
      const img = new window.Image();
      img.onerror = () => {
        setUploadError('Invalid image data. Please select another image.');
      };
      img.onload = () => {
        const maxDim = 800;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);

          if (replaceIndex !== null && replaceIndex >= 0 && replaceIndex < photos.length) {
            const next = [...photos];
            next[replaceIndex] = compressedDataUrl;
            setPhotos(next);
          } else if (photos.length < 4) {
            setPhotos([...photos, compressedDataUrl]);
          }
          setUploadError(null);
        }
        setReplaceIndex(null);
      };
      img.src = rawDataUrl;
    };

    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const handleAddCustomInterest = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return;
    e.preventDefault();
    const clean = customInterest.trim();
    if (!clean) return;

    // Prevent duplicates (case-insensitive check)
    const existing = availableTopics.find((t) => t.toLowerCase() === clean.toLowerCase());
    if (existing) {
      if (!selectedInterests.includes(existing)) {
        setSelectedInterests([...selectedInterests, existing]);
      }
    } else {
      setAvailableTopics([...availableTopics, clean]);
      setSelectedInterests([...selectedInterests, clean]);
    }
    setCustomInterest('');
  };

  const toggleActivity = (act: MeetupActivity) => {
    if (preferredActivities.includes(act)) {
      if (preferredActivities.length > 1) {
        setPreferredActivities(preferredActivities.filter((a) => a !== act));
      }
    } else {
      setPreferredActivities([...preferredActivities, act]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (photos.length === 0) {
      setUploadError('An authentic profile photo is required so fellow travelers can recognize and find you at the terminal.');
      return;
    }

    const profileData: UserProfile = {
      id: isEditing ? (getSavedProfile()?.id || `user-${Date.now()}`) : `user-${Date.now()}`,
      name: name.trim(),
      headline: headline.trim() || undefined,
      bio: bio.trim() || 'Curious traveler interested in spontaneous conversations between flights.',
      photos,
      interests: selectedInterests,
      preferredActivities,
      preferredFormat,
      travelingFrom: travelingFrom.trim() || undefined,
      flyingTo: flyingTo.trim() || undefined,
      isDemo: false,
      verificationStatus: verificationStatus,
      joinedAt: isEditing ? (getSavedProfile()?.joinedAt || new Date().toISOString()) : new Date().toISOString(),
    };

    saveProfile(profileData);
    setIsSaved(true);

    setTimeout(() => {
      // Route directly into availability setup
      router.push('/availability');
    }, 800);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-16 space-y-8">
      {/* Hidden native file input for gallery uploads */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
      />

      {/* Page Title */}
      <div className="space-y-1">
        <span className="text-[11px] font-mono uppercase tracking-widest text-ink-500 font-semibold block">
          {isEditing ? 'Account Profile' : 'Step 1 of 2'}
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950 tracking-tight">
          {isEditing ? 'Your Traveler Profile' : 'Create Your Profile'}
        </h1>
        <p className="text-xs sm:text-sm text-ink-600 leading-relaxed">
          How fellow layover travelers see you across airport concourses.
        </p>
      </div>

      {/* LIVE TRAVELER PROFILE CARD PREVIEW */}
      <div className="bg-white rounded-3xl border border-sand-300/90 shadow-subtle p-5 sm:p-6 space-y-4 relative overflow-hidden">
        {/* Subtle passport stamp accent */}
        <div className="absolute top-3 right-4 opacity-15 pointer-events-none select-none font-mono text-[9px] uppercase tracking-widest border border-dashed border-ink-900 rounded p-1.5 rotate-6 hidden sm:block">
          INBETWEEN ID • AUTHENTICATED
        </div>

        <div className="flex items-center justify-between border-b border-sand-200 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-accent font-bold bg-sand-100 px-2 py-0.5 rounded-md">
              Traveler Profile Card
            </span>
            <span className="text-xs text-ink-400 font-mono hidden xs:inline">• Live Preview</span>
          </div>

          {/* Verification Pill */}
          {verificationStatus === 'verified' ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-pine bg-pine/10 border border-pine/30 px-2.5 py-0.5 rounded-full">
              <CheckCircle2 className="w-3 h-3" />
              <span>Verified Identity</span>
            </span>
          ) : verificationStatus === 'pending' ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-800 bg-sand-200 border border-sand-300 px-2.5 py-0.5 rounded-full">
              <Clock className="w-3 h-3 text-accent animate-spin" />
              <span>Verification Pending</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setShowVerificationModal(true)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-700 bg-sand-100 hover:bg-sand-200 border border-sand-300 px-2.5 py-0.5 rounded-full transition-colors"
            >
              <ShieldAlert className="w-3 h-3 text-ink-400" />
              <span>Get Verified &rarr;</span>
            </button>
          )}
        </div>

        {/* Card Main Body */}
        <div className="flex items-start gap-4">
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 border border-sand-300 bg-sand-100 shadow-2xs">
            <AvatarImage
              src={photos[0]}
              alt={name || 'Profile'}
              name={name || 'Profile'}
              fill
              className="object-cover"
            />
          </div>

          <div className="flex-1 min-w-0 space-y-1">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink-950 truncate">
              {name || 'Your Name'}
            </h2>
            <p className="text-xs sm:text-sm text-ink-600 font-medium line-clamp-1">
              {headline || 'Your one-line travel headline'}
            </p>

            {(travelingFrom || flyingTo) && (
              <div className="flex items-center gap-1.5 text-xs text-ink-500 font-mono pt-0.5">
                <Plane className="w-3 h-3 text-ink-400 rotate-45 shrink-0" />
                <span className="truncate">
                  {travelingFrom && travelingFrom}
                  {travelingFrom && flyingTo && ' → '}
                  {flyingTo && flyingTo}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Bio Quote */}
        <p className="text-xs sm:text-sm text-ink-700 leading-relaxed bg-sand-50 p-3 rounded-2xl border border-sand-200/80 italic">
          &ldquo;{bio || 'What brings you through the airport? What are you curious to discuss?'}&rdquo;
        </p>

        {/* Interests */}
        {selectedInterests.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <span className="text-[10px] font-mono uppercase tracking-widest text-ink-400 font-semibold block">
              Interests &amp; Topics
            </span>
            <div className="flex flex-wrap gap-1.5">
              {selectedInterests.map((interest) => (
                <span
                  key={interest}
                  className="text-xs px-2.5 py-0.5 rounded-full bg-sand-100 text-ink-800 border border-sand-200"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Meetup Activities */}
        <div className="space-y-1.5 pt-1 border-t border-sand-200/80">
          <span className="text-[10px] font-mono uppercase tracking-widest text-ink-400 font-semibold block">
            Meetup Intentions
          </span>
          <div className="flex flex-wrap gap-1.5">
            {preferredActivities.map((act) => (
              <ActivityPill key={act} activity={act} size="sm" />
            ))}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Photos Section */}
        <div className="space-y-4 p-5 sm:p-6 bg-white rounded-3xl border border-sand-200 shadow-2xs">
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono uppercase tracking-wider text-ink-700 font-semibold">
                Profile Photo (Authentic photo required, up to 4)
              </label>
              <span className="text-xs text-ink-500">{photos.length}/4 added</span>
            </div>

            {/* Clear authenticity explanation */}
            <p className="text-xs text-ink-600 mt-1 leading-relaxed">
              <strong>Why authentic photos matter:</strong> InBetween connects real people in real-world airport terminals. An authentic photo creates mutual trust, ensures you can easily find each other at the gate or cafe, and maintains a respectful community.
            </p>
          </div>

          {/* Upload Error Banner */}
          {uploadError && (
            <div className="p-3 bg-accent-subtle rounded-xl border border-accent-border flex items-start gap-2 text-xs text-accent-dark">
              <AlertCircle className="w-4 h-4 shrink-0 text-accent mt-0.5" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* If no photo uploaded yet: prompt required upload */}
          {photos.length === 0 ? (
            <button
              type="button"
              onClick={triggerUploadNew}
              className="w-full py-8 px-4 rounded-2xl border-2 border-dashed border-sand-300 hover:border-ink-900 bg-sand-50/70 hover:bg-sand-50 transition-all flex flex-col items-center justify-center text-center group cursor-pointer shadow-xs"
            >
              <div className="w-12 h-12 rounded-full bg-sand-200 group-hover:bg-sand-300 flex items-center justify-center mb-2 text-ink-900 transition-colors">
                <Upload className="w-5 h-5 text-accent" />
              </div>
              <span className="text-sm font-semibold text-ink-950">Upload Your Authentic Profile Photo *</span>
              <span className="text-xs text-ink-500 mt-1 max-w-sm">
                Select a clear, real photo from your device gallery so fellow travelers know who they are meeting.
              </span>
              <span className="inline-block mt-3 text-xs font-mono uppercase tracking-wider text-ink-800 font-semibold px-3 py-1 rounded-full bg-sand-200 border border-sand-300">
                Choose Photo (JPG, PNG, WebP)
              </span>
            </button>
          ) : (
            /* Photo Grid with Replace and Remove */
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {photos.map((url, index) => (
                <div
                  key={index}
                  className="relative aspect-square rounded-2xl overflow-hidden border border-sand-300 bg-sand-200 group shadow-subtle"
                >
                  <AvatarImage
                    src={url}
                    alt={`Photo ${index + 1}`}
                    name={name || 'Profile'}
                    fill
                    className="object-cover"
                  />
                  {index === 0 && (
                    <span className="absolute bottom-1.5 left-1.5 text-[9px] font-mono uppercase tracking-wider bg-ink-950/80 text-sand-50 px-1.5 py-0.5 rounded">
                      Primary
                    </span>
                  )}

                  {/* Overlay actions on hover/tap */}
                  <div className="absolute inset-0 bg-ink-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-2">
                    <button
                      type="button"
                      onClick={() => triggerReplacePhoto(index)}
                      className="p-1.5 rounded-xl bg-sand-50/90 text-ink-900 hover:bg-sand-50 transition-colors text-[10px] font-medium flex items-center gap-1"
                      title="Replace photo"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Replace</span>
                    </button>
                    {photos.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(index)}
                        className="p-1.5 rounded-xl bg-accent text-white hover:bg-accent-hover transition-colors"
                        title="Remove photo"
                        aria-label="Remove photo"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {photos.length < 4 && (
                <button
                  type="button"
                  onClick={triggerUploadNew}
                  className="aspect-square rounded-2xl border-2 border-dashed border-sand-300 hover:border-ink-900 bg-sand-50/60 hover:bg-sand-50 transition-all flex flex-col items-center justify-center text-ink-600 p-2 text-center group cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-sand-200 group-hover:bg-sand-300 flex items-center justify-center mb-1 text-ink-800 transition-colors">
                    <Upload className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-medium text-ink-900">+ Add Another</span>
                  <span className="text-[10px] text-ink-400 mt-0.5">Up to 4 photos</span>
                </button>
              )}
            </div>
          )}

          {/* Photo Verification Entry Point */}
          <div className="p-4 sm:p-5 bg-sand-50 rounded-2xl border border-sand-300 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-pine shrink-0 mt-0.5" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-ink-900">
                      Photo &amp; Identity Verification
                    </span>
                    {/* Clear State Badges */}
                    {verificationStatus === 'verified' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-pine bg-pine/10 border border-pine/30 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified
                      </span>
                    )}
                    {verificationStatus === 'pending' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-800 bg-sand-200 border border-sand-300 px-2 py-0.5 rounded-full">
                        <Clock className="w-3 h-3 text-accent animate-spin" />
                        Verification pending
                      </span>
                    )}
                    {verificationStatus === 'unsuccessful' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent-dark bg-accent-subtle border border-accent-border px-2 py-0.5 rounded-full">
                        <AlertTriangle className="w-3 h-3" />
                        Verification unsuccessful
                      </span>
                    )}
                    {verificationStatus === 'not_verified' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 bg-sand-200/80 border border-sand-300/80 px-2 py-0.5 rounded-full">
                        <ShieldAlert className="w-3 h-3 text-ink-400" />
                        Not verified
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-ink-500 leading-relaxed mt-1 max-w-md">
                    {verificationStatus === 'verified'
                      ? 'Live selfie successfully matched your profile photo via identity provider liveness checks.'
                      : verificationStatus === 'pending'
                      ? 'Selfie submitted. Awaiting biometric liveness analysis from the verification provider.'
                      : verificationStatus === 'unsuccessful'
                      ? 'Automated check was inconclusive. You can retry with better lighting or a clearer front-facing selfie.'
                      : 'Uploading a photo does not verify identity. Take a live selfie to compare with your profile photo.'}
                  </p>
                </div>
              </div>

              {/* Action Buttons depending on status */}
              <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                {photos.length === 0 ? (
                  <span className="text-[11px] text-ink-400 italic">
                    Upload a profile photo first
                  </span>
                ) : verificationStatus === 'not_verified' ? (
                  <button
                    type="button"
                    onClick={() => setShowVerificationModal(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-ink-950 text-sand-50 hover:bg-ink-900 text-xs font-semibold transition-all shadow-subtle"
                  >
                    Get verified
                  </button>
                ) : verificationStatus === 'pending' ? (
                  <button
                    type="button"
                    onClick={() => setShowVerificationModal(true)}
                    className="px-3.5 py-1.5 rounded-xl border border-sand-300 hover:bg-sand-200 text-xs font-medium text-ink-800 transition-colors"
                  >
                    Check status
                  </button>
                ) : verificationStatus === 'unsuccessful' ? (
                  <button
                    type="button"
                    onClick={() => setShowVerificationModal(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-ink-950 text-sand-50 hover:bg-ink-900 text-xs font-semibold transition-colors flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Retry Verification</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowVerificationModal(true)}
                    className="px-3.5 py-1.5 rounded-xl border border-sand-300 hover:bg-sand-200 text-xs font-medium text-ink-800 transition-colors"
                  >
                    View details
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Basic Information */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase tracking-wider text-ink-600 font-semibold">
              Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Maya Lin"
              className="w-full px-4 py-3 bg-sand-50 border border-sand-300 rounded-2xl text-ink-900 focus:outline-none focus:ring-1 focus:ring-ink-900 text-sm font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono uppercase tracking-wider text-ink-600 font-semibold">
                One-line Headline
              </label>
              <span className="text-[11px] text-ink-400">Keep it short</span>
            </div>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Solo backpacker, AI founder, architecture student, or jazz enthusiast"
              className="w-full px-4 py-3 bg-sand-50 border border-sand-300 rounded-2xl text-ink-900 focus:outline-none focus:ring-1 focus:ring-ink-900 text-sm"
            />
            <p className="text-[11px] text-ink-500">
              Inclusive examples: solo traveller, founder, creative, student, business professional, or curious explorer.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase tracking-wider text-ink-600 font-semibold">
              Short Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="What brings you through the airport? What are you curious to discuss?"
              className="w-full px-4 py-3 bg-sand-50 border border-sand-300 rounded-2xl text-ink-900 focus:outline-none focus:ring-1 focus:ring-ink-900 text-sm leading-relaxed"
            />
            <p className="text-[11px] text-ink-500">
              Works for solo travellers, founders, students, creatives, professionals, or anyone looking for honest human conversation.
            </p>
          </div>
        </div>

        {/* Travel Context (Optional) */}
        <div className="p-5 sm:p-6 bg-white rounded-3xl border border-sand-200 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <Plane className="w-4 h-4 text-accent rotate-45" />
            <h3 className="font-serif text-base font-semibold text-ink-900">
              Trip Context (Optional)
            </h3>
          </div>
          <p className="text-xs text-ink-500">
            Helps travelers discover common routes or destination recommendations. Never reveals flight numbers or tickets.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-ink-600 font-medium">Traveling From</label>
              <input
                type="text"
                value={travelingFrom}
                onChange={(e) => setTravelingFrom(e.target.value)}
                placeholder="e.g. London (LHR)"
                className="w-full px-3.5 py-2.5 bg-sand-50 border border-sand-300 rounded-xl text-ink-900 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-ink-900"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-ink-600 font-medium">Flying To</label>
              <input
                type="text"
                value={flyingTo}
                onChange={(e) => setFlyingTo(e.target.value)}
                placeholder="e.g. San Francisco (SFO)"
                className="w-full px-3.5 py-2.5 bg-sand-50 border border-sand-300 rounded-xl text-ink-900 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-ink-900"
              />
            </div>
          </div>
        </div>

        {/* Interests */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-mono uppercase tracking-wider text-ink-600 font-semibold block">
              Topics &amp; Passions
            </label>
            <span className="text-xs text-ink-400">{selectedInterests.length} selected</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {availableTopics.map((interest) => {
              const selected = selectedInterests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                    selected
                      ? 'bg-ink-950 text-sand-50 border-ink-950 font-medium'
                      : 'bg-sand-100 text-ink-700 border-sand-200 hover:bg-sand-200'
                  }`}
                >
                  {interest}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2 max-w-sm pt-1">
            <input
              type="text"
              value={customInterest}
              onChange={(e) => setCustomInterest(e.target.value)}
              onKeyDown={handleAddCustomInterest}
              placeholder="Add your own topic..."
              className="flex-1 px-3 py-1.5 bg-sand-50 border border-sand-300 rounded-xl text-xs text-ink-900 focus:outline-none focus:ring-1 focus:ring-ink-900"
            />
            <button
              type="button"
              onClick={handleAddCustomInterest}
              className="px-3 py-1.5 bg-sand-200 hover:bg-sand-300 text-ink-800 text-xs font-medium rounded-xl"
            >
              Add
            </button>
          </div>
        </div>

        {/* Preferred Activities */}
        <div className="space-y-3">
          <label className="text-xs font-mono uppercase tracking-wider text-ink-600 font-semibold block">
            Preferred Meetup Activities
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(Object.keys(ACTIVITY_META) as MeetupActivity[]).map((act) => {
              const selected = preferredActivities.includes(act);
              const meta = ACTIVITY_META[act];
              const Icon = meta.icon;
              return (
                <button
                  key={act}
                  type="button"
                  onClick={() => toggleActivity(act)}
                  className={`p-3 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    selected
                      ? 'bg-sand-150 border-ink-950 ring-1 ring-ink-950'
                      : 'bg-sand-100/70 border-sand-200 hover:bg-sand-200/70'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${selected ? 'text-accent' : 'text-ink-500'}`} />
                  <div>
                    <span className="text-xs font-semibold text-ink-900 block">{meta.label}</span>
                    <span className="text-[11px] text-ink-500 leading-tight block">{meta.description}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Meetup Format */}
        <div className="space-y-2">
          <label className="text-xs font-mono uppercase tracking-wider text-ink-600 font-semibold block">
            Meetup Preference
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'one_to_one', label: 'One-to-One' },
              { id: 'small_group', label: 'Small Group' },
              { id: 'either', label: 'Either is Great' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setPreferredFormat(f.id as MeetupFormat)}
                className={`py-2.5 px-3 rounded-xl border text-xs font-medium text-center transition-all ${
                  preferredFormat === f.id
                    ? 'bg-ink-950 text-sand-50 border-ink-950'
                    : 'bg-sand-100 text-ink-700 border-sand-200 hover:bg-sand-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <button
            type="submit"
            className="w-full py-4 px-6 rounded-2xl bg-ink-950 hover:bg-ink-900 text-sand-50 font-medium text-base flex items-center justify-center gap-2.5 transition-all shadow-subtle hover:shadow-card"
          >
            {isSaved ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-pine animate-bounce" />
                <span>Saved! Proceeding...</span>
              </>
            ) : isEditing ? (
              <span>Save Profile &amp; Update Availability</span>
            ) : (
              <>
                <span>Continue to Availability Setup</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Verification Disclosure Modal */}
      <VerificationModal
        isOpen={showVerificationModal}
        onClose={() => setShowVerificationModal(false)}
        currentStatus={verificationStatus}
        primaryPhotoUrl={photos[0]}
        onStatusChange={handleVerificationStatusChange}
      />
    </div>
  );
}
