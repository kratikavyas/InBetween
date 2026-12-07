# irl ✈️
### Meet between destinations.

**You've got time. Meet someone interesting.**

irl is a platform that helps people connect with others at the same airport during layovers and waiting time.

Whether you're travelling solo, with friends, as a couple or with family, irl helps you discover people who share your interests and have time to meet.

A coffee, a conversation, a shared activity or an unexpected friendship. Sometimes the best part of a journey happens between destinations.

## ✦ Why irl?

Airports bring thousands of people together every day. People from different cities, countries and backgrounds spend hours in the same space, often with nothing to do but wait.

Some might share interests, stories or experiences. Some might simply enjoy meeting someone new. Yet most of these people will never cross paths beyond passing each other at a departure gate.

irl explores a simple question:

**What if the people around you didn't have to remain strangers?**

We're reimagining airports as temporary communities, not just places to wait.

## ✦ How It Works

1. **Create your profile** — Introduce yourself, share a little about who you are and add your interests.
2. **Set your availability** — Share your airport and the time you have before your departure.
3. **Discover people** — Find other travellers with shared interests and overlapping free time.
4. **Connect** — Send a request to someone you'd like to meet.
5. **Meet in between** — If they accept, make plans to meet at a public airport space.

## ✦ Who Is It For?

Everyone who is open to a little human connection while travelling.

- Solo travellers looking for a conversation.
- Families who'd enjoy meeting other families.
- Couples looking for people with shared interests.
- Friends and groups who want to meet other travellers.
- Anyone with a few spare hours and a curiosity about the people around them.

irl isn't a dating app. It's about making everyday encounters a little less accidental.

## ✦ What We're Building

### Time-aware discovery
- Discover travellers at the same airport.
- Match based on overlapping availability.
- Account for departure times and personal gate-walk buffers.
- Prioritise shared interests and compatible activities.

### Traveller profiles
- Personal introductions, photos and interests.
- Preferred activities and meetup formats.
- A way to discover people beyond their travel itinerary.

### Mutual meetups
- Send or decline connection requests.
- Mutual acceptance before a meetup is confirmed.
- Suggested public meeting locations.
- Meetup status and departure reminders.

### Safety and privacy
- No public sharing of live GPS coordinates.
- No exposure of sensitive flight or boarding information.
- User-controlled availability and discoverability.
- Blocking and reporting controls.
- Encouragement to meet in public, staffed airport spaces.

Safety is part of the product, not an afterthought. We're continuing to develop these safeguards as the product evolves.

## ✦ Design Philosophy

irl is designed to feel calm, welcoming and effortless.

The visual language takes inspiration from editorial design: warm neutrals, thoughtful typography, subtle terracotta accents and an uncluttered mobile-first interface.

The experience should feel less like browsing another social network and more like opening a door to an unexpected conversation.

## ✦ Current Status

irl is an early-stage project with an initial web prototype.

The prototype explores the core experience:
- Traveller profiles.
- Availability setup.
- People discovery.
- Meetup requests.
- Safety and notification interfaces.

We're currently working on strengthening the backend, privacy and safety foundations before a real-world launch.

**Initial launch focus:** Mumbai International Airport, India.

## ✦ Tech Stack

- **Framework:** Next.js
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Icons:** Lucide
- **Current storage:** Browser localStorage abstraction
- **Planned backend:** Supabase
- **Deployment:** Vercel

## ✦ Architecture

The current prototype uses a type-safe local storage abstraction in `src/lib/storage.ts` and seeded airport data in `src/lib/mockData.ts`.

It can be explored locally without API keys or external credentials.

### Planned backend

The proposed Supabase architecture includes:

- `profiles` — Traveller profiles, photos and interests.
- `availability_sessions` — Airport, availability and meetup preferences.
- `meetup_requests` — Connection invitations and meetup status.

Persistent profiles, secure discovery and real-time updates are part of the ongoing development roadmap.

## ✦ Local Development

### Prerequisites
- Node.js 18.17+ or a compatible newer version.
- npm, pnpm or yarn.

### Installation

```bash
git clone https://github.com/kratikavyas/InBetween-.git
cd InBetween-
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to explore the application.

For the intended experience, use a mobile viewport through browser developer tools.

## ✦ Roadmap

- [ ] Supabase authentication and persistent profiles.
- [ ] Secure availability and discovery infrastructure.
- [ ] Real-time connection requests and notifications.
- [ ] Airport-specific public meeting-point recommendations.
- [ ] Stronger privacy, reporting and trust mechanisms.
- [ ] Pilot launch at Mumbai International Airport.
- [ ] Learn from real travellers and improve the experience.

## ✦ What's Next?

Start with one airport. Understand how people actually use it. Learn what makes them comfortable connecting with strangers, what gets in the way and what makes a meetup worthwhile.

Then take those learnings to more airports.

The ambition is simple: make the world feel a little smaller, one unexpected connection at a time.

---

**irl — Because the best part of a journey doesn't always happen at the destination.**
