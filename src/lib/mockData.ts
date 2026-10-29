import { UserProfile, AvailabilitySession, ActiveTraveler, MeetupActivity, MeetupFormat } from './types';
import { addMinutesToNow } from './timeUtils';

export interface SeededTravelerTemplate {
  id: string;
  name: string;
  headline: string;
  bio: string;
  interests: string[];
  photos: string[];
  preferredActivities: MeetupActivity[];
  preferredFormat: MeetupFormat;
  travelingFrom: string;
  flyingTo: string;
  defaultAirport: string;
  offsetMinutesCreated: number; // created N minutes ago
  leaveByMinutesFromNow: number; // leaves in N minutes
  duration: 10 | 20 | 30;
}

export const SEEDED_TRAVELERS: SeededTravelerTemplate[] = [
  {
    id: 'demo-elena',
    name: 'Elena Vance',
    headline: 'Architectural journalist & design researcher',
    bio: 'Heading to Venice for the Architecture Biennale. Big fan of Scandinavian minimalism, brutalist transit hubs, and pour-over Ethiopian beans.',
    interests: ['Architecture', 'Urban Design', 'Coffee Roasting', 'Photography', 'Travel Notes'],
    photos: [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80',
    ],
    preferredActivities: ['coffee', 'stories'],
    preferredFormat: 'either',
    travelingFrom: 'Stockholm (ARN)',
    flyingTo: 'Venice (VCE)',
    defaultAirport: 'LHR',
    offsetMinutesCreated: 18,
    leaveByMinutesFromNow: 48,
    duration: 20,
  },
  {
    id: 'demo-marcus',
    name: 'Marcus Chen',
    headline: 'Open-source engineer & climate-tech founder',
    bio: 'Building carbon accounting tools. In transit with 2 charged laptops. Happy to talk developer tooling, climate hardware, or just split a quiet cafe table to cowork.',
    interests: ['Climate Tech', 'Rust', 'Startups', 'Cycling', 'Espresso'],
    photos: [
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80',
    ],
    preferredActivities: ['cowork', 'startup', 'coffee'],
    preferredFormat: 'one_to_one',
    travelingFrom: 'Taipei (TPE)',
    flyingTo: 'San Francisco (SFO)',
    defaultAirport: 'SFO',
    offsetMinutesCreated: 12,
    leaveByMinutesFromNow: 55,
    duration: 30,
  },
  {
    id: 'demo-amara',
    name: 'Amara Osei',
    headline: 'Documentary producer & sound designer',
    bio: 'Just wrapped a recording in Nairobi. Looking for a lively conversation about global indie film, podcasting, or obscure airport transit oddities.',
    interests: ['Documentaries', 'Field Audio', 'Sub-Saharan Art', 'Board Games', 'Storytelling'],
    photos: [
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=800&q=80',
    ],
    preferredActivities: ['stories', 'food_games', 'surprise'],
    preferredFormat: 'either',
    travelingFrom: 'Nairobi (NBO)',
    flyingTo: 'Toronto (YYZ)',
    defaultAirport: 'AMS',
    offsetMinutesCreated: 25,
    leaveByMinutesFromNow: 35,
    duration: 20,
  },
  {
    id: 'demo-julian',
    name: 'Julian Thorne',
    headline: 'Aerospace structural analyst & marathoner',
    bio: 'Short connection before flying to Seattle. Quick 15-minute coffee or walk through the terminal concourse. Obsessed with aircraft wing flex and trail running.',
    interests: ['Aviation', 'Trail Running', 'Philosophy', 'Aero Design', 'Coffee'],
    photos: [
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80',
    ],
    preferredActivities: ['coffee', 'stories'],
    preferredFormat: 'one_to_one',
    travelingFrom: 'London (LHR)',
    flyingTo: 'Seattle (SEA)',
    defaultAirport: 'JFK',
    offsetMinutesCreated: 8,
    leaveByMinutesFromNow: 28,
    duration: 10,
  },
  {
    id: 'demo-soraya',
    name: 'Soraya Miller',
    headline: 'Independent game designer & comic artist',
    bio: 'Stuck during a 4-hour layover with a travel edition of Hive and travel sketchbooks. Seeking a game partner or friendly fellow traveler to grab matcha with.',
    interests: ['Tabletop Games', 'Illustration', 'Japanese Tea', 'Sci-Fi', 'Creative Writing'],
    photos: [
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80',
    ],
    preferredActivities: ['food_games', 'coffee', 'stories'],
    preferredFormat: 'small_group',
    travelingFrom: 'Berlin (BER)',
    flyingTo: 'Seoul (ICN)',
    defaultAirport: 'HND',
    offsetMinutesCreated: 32,
    leaveByMinutesFromNow: 65,
    duration: 30,
  },
  {
    id: 'demo-liam',
    name: 'Liam Sterling',
    headline: 'Product designer & analog synthesizer enthusiast',
    bio: 'Heading home to Austin. Up for swapping travel war stories, talking UI systems, or finding the best ramen spot in the terminal.',
    interests: ['Product Design', 'Synthesizers', 'Ramen', 'Typography', 'Aviation Geek'],
    photos: [
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80',
    ],
    preferredActivities: ['coffee', 'startup', 'food_games'],
    preferredFormat: 'either',
    travelingFrom: 'New York (JFK)',
    flyingTo: 'Austin (AUS)',
    defaultAirport: 'ORD',
    offsetMinutesCreated: 15,
    leaveByMinutesFromNow: 42,
    duration: 20,
  },
];

/**
 * Generates active mock travelers for a chosen airport, dynamically calculating
 * their live departure and leave-by times relative to the current wall-clock.
 */
export function getMockTravelersForAirport(targetAirportCode: string): ActiveTraveler[] {
  const airportCode = targetAirportCode.toUpperCase();

  // Distribute templates across chosen airport or make them appear in this airport
  return SEEDED_TRAVELERS.map((t, index) => {
    // Generate realistic dynamic timestamps relative to now
    // Stagger leave times between 18 and 75 minutes from now
    const dynamicMinutesLeft = [45, 58, 35, 24, 72, 40][index % 6];
    const leaveByTime = addMinutesToNow(dynamicMinutesLeft);
    const flightDepartureTime = addMinutesToNow(dynamicMinutesLeft + 35); // 35 min boarding buffer
    const createdAt = new Date(Date.now() - t.offsetMinutesCreated * 60000).toISOString();

    const profile: UserProfile = {
      id: t.id,
      name: t.name,
      headline: t.headline,
      bio: t.bio,
      interests: t.interests,
      photos: t.photos,
      preferredActivities: t.preferredActivities,
      preferredFormat: t.preferredFormat,
      travelingFrom: t.travelingFrom,
      flyingTo: t.flyingTo,
      isDemo: true,
      verificationStatus: 'demo_simulated',
      joinedAt: new Date(Date.now() - 86400000 * (10 + index)).toISOString(),
    };

    const session: AvailabilitySession = {
      id: `session-${t.id}`,
      userId: t.id,
      airportCode: airportCode,
      terminalArea: `Central Terminal Area`,
      flightDepartureTime,
      leaveByTime,
      desiredDuration: t.duration,
      activities: t.preferredActivities,
      format: t.preferredFormat,
      travelingFrom: t.travelingFrom,
      flyingTo: t.flyingTo,
      createdAt,
      expiresAt: leaveByTime,
      status: 'active',
    };

    return {
      profile,
      session,
    };
  });
}
