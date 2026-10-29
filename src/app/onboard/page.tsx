'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  Camera,
  Plus,
  Trash2,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  Plane,
  Heart,
  Sparkles,
} from 'lucide-react';
import { UserProfile, MeetupActivity, MeetupFormat } from '@/lib/types';
import { getSavedProfile, saveProfile } from '@/lib/storage';
import ActivityPill, { ACTIVITY_META } from '@/components/ActivityPill';

const SAMPLE_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80',
];

const SUGGESTED_INTERESTS = [
  'Architecture',
  'Startups',
  'Photography',
  'Coffee Roasting',
  'Climate Tech',
  'Design Systems',
  'Indie Games',
  'Podcasting',
  'Trail Running',
  'Aviation Geek',
  'Film & Cinema',
  'Remote Work',
];

export default function OnboardPage() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [photos, setPhotos] = useState<string[]>([SAMPLE_AVATARS[0]]);
  const [customPhotoUrl, setCustomPhotoUrl] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    'Startups',
    'Coffee Roasting',
    'Design Systems',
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
      setPhotos(existing.photos.length > 0 ? existing.photos : [SAMPLE_AVATARS[0]]);
      setSelectedInterests(existing.interests);
      setPreferredActivities(existing.preferredActivities);
      setPreferredFormat(existing.preferredFormat);
      setTravelingFrom(existing.travelingFrom || '');
      setFlyingTo(existing.flyingTo || '');
      setIsEditing(true);
    }
  }, []);

  const handleAddPhoto = (url: string) => {
    if (photos.length >= 4) return;
    if (url && !photos.includes(url)) {
      setPhotos([...photos, url]);
      setCustomPhotoUrl('');
    }
  };

  const handleRemovePhoto = (index: number) => {
    if (photos.length <= 1) return; // at least 1 required
    setPhotos(photos.filter((_, i) => i !== index));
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
    if (clean && !selectedInterests.includes(clean)) {
      setSelectedInterests([...selectedInterests, clean]);
      setCustomInterest('');
    }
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

    const profileData: UserProfile = {
      id: isEditing ? (getSavedProfile()?.id || `user-${Date.now()}`) : `user-${Date.now()}`,
      name: name.trim(),
      headline: headline.trim() || undefined,
      bio: bio.trim() || 'Curious traveler interested in spontaneous conversations between flights.',
      photos: photos.length > 0 ? photos : [SAMPLE_AVATARS[0]],
      interests: selectedInterests,
      preferredActivities,
      preferredFormat,
      travelingFrom: travelingFrom.trim() || undefined,
      flyingTo: flyingTo.trim() || undefined,
      isDemo: false,
      verificationStatus: 'unverified', // Honesty requirement: Never falsely claim verified
      joinedAt: isEditing ? (getSavedProfile()?.joinedAt || new Date().toISOString()) : new Date().toISOString(),
    };

    saveProfile(profileData);
    setIsSaved(true);

    setTimeout(() => {
      // New users route directly into availability setup
      router.push('/availability');
    }, 800);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-12 space-y-8">
      {/* Page Title */}
      <div className="space-y-1">
        <span className="text-xs font-mono uppercase tracking-wider text-ink-400">
          {isEditing ? 'Account Profile' : 'Step 1 of 2'}
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950">
          {isEditing ? 'Edit Traveler Profile' : 'Create Your Profile'}
        </h1>
        <p className="text-xs sm:text-sm text-ink-600 leading-relaxed">
          Tell fellow layover travelers a bit about yourself and what topics you enjoy exploring.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Photos Section */}
        <div className="space-y-4 p-5 sm:p-6 bg-sand-100/80 rounded-3xl border border-sand-200">
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono uppercase tracking-wider text-ink-700 font-semibold">
                Profile Photos (1 required, up to 4)
              </label>
              <span className="text-xs text-ink-500">{photos.length}/4 selected</span>
            </div>

            {/* Authenticity Message */}
            <p className="text-xs text-accent font-medium mt-1">
              Real people. Real connections. Add a clear photo so others know who they&apos;re meeting.
            </p>
          </div>

          {/* Current Photos */}
          <div className="grid grid-cols-4 gap-3">
            {photos.map((url, index) => (
              <div
                key={index}
                className="relative aspect-square rounded-2xl overflow-hidden border border-sand-300 bg-sand-200 group"
              >
                <Image src={url} alt={`Photo ${index + 1}`} fill className="object-cover" />
                {index === 0 && (
                  <span className="absolute bottom-1 left-1 right-1 text-[9px] font-mono text-center bg-ink-950/70 text-sand-50 py-0.5 rounded">
                    Primary
                  </span>
                )}
                {photos.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(index)}
                    className="absolute top-1 right-1 p-1 rounded-full bg-ink-950/70 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Remove photo"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}

            {photos.length < 4 && (
              <div className="aspect-square rounded-2xl border-2 border-dashed border-sand-300 flex flex-col items-center justify-center text-ink-400 p-2 text-center">
                <Camera className="w-5 h-5 mb-1 text-ink-400" />
                <span className="text-[10px]">Add photo</span>
              </div>
            )}
          </div>

          {/* Sample quick-select portraits for easy prototype onboarding */}
          <div className="space-y-2 pt-2 border-t border-sand-200">
            <span className="text-[11px] font-medium text-ink-500 block">
              Quick pick sample traveler photo:
            </span>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {SAMPLE_AVATARS.map((url, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleAddPhoto(url)}
                  disabled={photos.includes(url) || photos.length >= 4}
                  className={`relative w-11 h-11 rounded-xl overflow-hidden shrink-0 border transition-all ${
                    photos.includes(url)
                      ? 'border-accent ring-2 ring-accent opacity-50'
                      : 'border-sand-300 hover:border-ink-900'
                  }`}
                >
                  <Image src={url} alt={`Sample ${i}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Verification disclaimer: Never falsely claim verified */}
          <div className="p-3.5 bg-sand-50 rounded-2xl border border-sand-200/90 flex items-start gap-2.5 text-xs text-ink-600">
            <ShieldAlert className="w-4 h-4 text-ink-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-ink-900">Photo Verification (Future Capability):</strong>
              <p className="mt-0.5">
                In the live release, travelers will complete a live selfie match against their profile
                photo. To preserve trust, all profiles in this prototype are marked as{' '}
                <em>Demo / Unverified</em>.
              </p>
            </div>
          </div>
        </div>

        {/* Basic Information */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase tracking-wider text-ink-600 font-semibold">
              First and Last Name *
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
            <label className="text-xs font-mono uppercase tracking-wider text-ink-600 font-semibold">
              One-line Headline
            </label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Design director & amateur landscape photographer"
              className="w-full px-4 py-3 bg-sand-50 border border-sand-300 rounded-2xl text-ink-900 focus:outline-none focus:ring-1 focus:ring-ink-900 text-sm"
            />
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
          </div>
        </div>

        {/* Travel Context (Optional) */}
        <div className="p-5 sm:p-6 bg-sand-100/70 rounded-3xl border border-sand-200 space-y-4">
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
          <label className="text-xs font-mono uppercase tracking-wider text-ink-600 font-semibold block">
            Topics &amp; Passions
          </label>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_INTERESTS.map((interest) => {
              const selected = selectedInterests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                    selected
                      ? 'bg-ink-900 text-sand-50 border-ink-900'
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
                      ? 'bg-sand-150 border-ink-900 ring-1 ring-ink-900'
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
                    ? 'bg-ink-900 text-sand-50 border-ink-900'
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
    </div>
  );
}
