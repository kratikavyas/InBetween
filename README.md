# INBETWEEN — Meet Between Destinations

> A minimalist, mobile-first web app for spontaneous connections between travelers at the same airport. Find people for coffee, travel stories, coworking, startup conversations, food, or games during spare layover time.

---

## Product Concept

Layovers are often wasted sitting at quiet departure gates. **INBETWEEN** is designed strictly around travelers’ **actual usable layover time**. 

Unlike dating or endless-swiping apps, INBETWEEN pairs travelers based on:
1. **Airport Location & Terminal Area** (e.g. SFO, JFK, LHR, HND, SIN)
2. **Strict Time Overlap**: Both travelers must have sufficient overlapping usable time after deducting their individual personal gate boarding buffers.
3. **Intent & Duration**: 10, 20, or 30-minute meetups for coffee, stories, cowork, startup discussions, or food/games.
4. **Mutual Acceptance**: Both travelers must explicitly accept before any meetup happens.
5. **Safety by Design**: All meetups are in open, public airport locations (central cafes, public concourses). No private flight numbers, barcodes, or live GPS coordinates are ever exposed.

---

## Design System

- **Palette**: Editorial warm off-white background (`#FAF8F5`), near-black typography (`#141413`), restrained terracotta accent (`#C15535`), and forest pine highlights.
- **Typography**: Clean serif headings paired with crisp sans-serif body copy and tabular monospaced countdown figures.
- **Form Factor**: Mobile-first responsive UI with bottom navigation on phones and top editorial header on desktop.

---

## Screens & Functionality

1. **Landing Page (`/`)**:
   - Headline: *“You’ve got time. Meet someone interesting.”*
   - Explains the time-aware matching philosophy and 3-step airport flow.
   - For returning users with active sessions, dynamically switches to the Live Layover Dashboard.

2. **Onboarding & Profile (`/onboard`)**:
   - Name, headline, short bio, topics/passions tags, preferred activities, and meetup format.
   - Profile photo selection (1 required, up to 4).
   - Friendly authenticity notice: *“Real people. Real connections. Add a clear photo so others know who they’re meeting.”*
   - Clear disclosure that photo verification is simulated in the prototype and never falsely claims users are verified.
   - Saves profile state to browser local storage.

3. **Availability Setup (`/availability`)**:
   - Searchable airport hub selector with local timezones.
   - Flight departure schedule and personal leave-by gate walk buffer.
   - Live preview calculating usable meetup minutes.
   - Desired meetup duration: 10, 20, or 30 minutes.
   - Activity selection: Coffee & conversation, Travel stories, Cowork, Startup talk, Food & games, Surprise me.
   - Prevents invalid or expired sessions.

4. **Time-Aware Matching & Discovery (`/discover`)**:
   - Calculates overlapping usable minutes taking both travelers’ leave-by buffers into account.
   - Recalculates dynamically every few seconds and immediately on window/tab focus (`visibilitychange`).
   - Ranks top 3–5 matches by compatibility score (time overlap, shared activities, topics, format), with secondary *“Browse Everyone”* drawer.
   - Live countdowns on all cards: *“35 min left”*, *“Leave by 4:00 PM”*, and *“Posted at 3:12 PM”*.
   - “Invite to Meet” and “Pass” actions.

5. **Meetup Requests (`/requests`)**:
   - Manages Pending, Accepted, Declined, Expired, and Cancelled requests.
   - Mutual acceptance model.
   - When accepted: displays public meeting point (e.g. *Central Pour-Over Bar*), duration, and gate time reminders.
   - Post-meetup reconnection: mutual opt-in text chat / notes without automatically sharing private contact info.

6. **Trust, Safety & Notifications (`/safety`)**:
   - Public meeting guidelines and baggage security rules.
   - Gate departure chime simulator (15 minutes before leave-by time).
   - Confidential report & block system.
   - In-app notification center bell with unread badge and settings drawer.

---

## Local Setup

### Prerequisites
- Node.js 18.17+ or 20+
- npm 9+ or pnpm / yarn

### Installation
```bash
# Clone the repository
git clone https://github.com/your-username/inbetween.git
cd inbetween

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. (Switch to mobile device preview in browser DevTools for the intended mobile-first experience).

---

## Architecture & Future Supabase Integration

The current working prototype uses a type-safe `localStorage` abstraction layer (`src/lib/storage.ts`) and realistic seeded airport data (`src/lib/mockData.ts`), requiring **no API keys or credentials** to run immediately.

When ready to connect **Supabase**, plug in the following schema:

### 1. Database Tables (PostgreSQL / Supabase)
```sql
-- Profiles
create table public.profiles (
  id uuid references auth.users primary key,
  name text not null,
  headline text,
  bio text,
  photos text[] default '{}',
  interests text[] default '{}',
  preferred_activities text[] default '{}',
  preferred_format text default 'either',
  traveling_from text,
  flying_to text,
  is_verified boolean default false,
  created_at timestamptz default now()
);

-- Active Layover Sessions
create table public.availability_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  airport_code text not null,
  terminal_area text,
  flight_departure_time timestamptz not null,
  leave_by_time timestamptz not null,
  desired_duration int not null,
  activities text[] not null,
  format text not null,
  status text default 'active',
  created_at timestamptz default now()
);

-- Meetup Requests
create table public.meetup_requests (
  id uuid default gen_random_uuid() primary key,
  from_user_id uuid references public.profiles(id),
  to_user_id uuid references public.profiles(id),
  airport_code text not null,
  format text not null,
  activity text not null,
  duration_minutes int not null,
  suggested_location text not null,
  status text default 'pending', -- pending, accepted, declined, expired, cancelled
  notes text,
  stay_in_touch_requested_by text[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

### 2. Realtime Subscriptions
Enable Supabase Realtime on `meetup_requests` so travelers receive instant notifications when an invite is received or accepted.

---

## Vercel Deployment

Deploying INBETWEEN to Vercel takes less than a minute:

1. Push your repository to GitHub or GitLab.
2. In the [Vercel Dashboard](https://vercel.com/new), select **Import Git Repository**.
3. Framework Preset: **Next.js**.
4. Root Directory: `./` (leave default).
5. Build Command: `next build`.
6. Output Directory: `.next` (automatically detected).
7. Click **Deploy**.

---

## License
MIT License. Built with Next.js, TypeScript, Tailwind CSS, and Lucide.
