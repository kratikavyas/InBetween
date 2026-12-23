# irl ✈️

What if a layover could lead to more than just waiting?

**irl** is a platform designed to help travellers connect with interesting people at the same airport, during layovers, delays, and those hours spent waiting for a flight.

Whether you're travelling solo, with friends, as a couple, or with family, irl helps you discover people who share your interests, have time to spare, and might be up for a conversation or a shared experience.

A coffee. A conversation. A spontaneous activity. Maybe even an unexpected friendship.

Because sometimes, the best part of a journey happens between destinations.

---

## ✦ Why irl?

Airports are interesting places.

Every day, thousands of people from different cities, countries, and backgrounds pass through the same spaces. They wait at the same gates, sit in the same lounges, and spend hours under the same roof.

Some might share interests. Some might have similar stories. Others might simply be looking for a little company while waiting for their next flight.

Yet most of these people remain strangers.

**What if the people around you didn't have to remain strangers?**

That's the idea behind irl.

We're reimagining airports as temporary communities rather than just places people pass through. A space where shared interests and overlapping schedules can turn an otherwise ordinary layover into an opportunity for human connection.

## ✦ How It Works

Connecting with someone between flights should be simple.

1. **Create your profile** — Introduce yourself, share a little about who you are, and add your interests.
2. **Set your availability** — Select your airport and let others know how much time you have before departure.
3. **Discover people** — Explore travellers at the same airport with shared interests and compatible schedules.
4. **Connect** — Send a meetup request to someone you'd like to get to know.
5. **Meet in between** — Once they accept, arrange a meetup at a public airport location.

No complicated plans. Just two people with a little time and a reason to connect.

## ✦ Who Is It For?

Anyone who's open to making a connection while travelling.

- **Solo travellers** looking for company, conversation, or a new perspective.
- **Families** interested in meeting other travelling families.
- **Couples** who enjoy connecting with people who share their interests.
- **Friends and groups** looking to meet other travellers.
- **Curious travellers** who have a few spare hours and wouldn't mind making them memorable.

And no, irl isn't a dating app.

It's about making everyday encounters a little less accidental and giving people an opportunity to connect beyond their usual circles.

## ✦ What We're Building

### 01. Time-Aware Discovery

Finding someone interesting is only half the equation. Finding someone who actually has time to meet is just as important.

- Discover travellers at the same airport.
- Find people with overlapping availability.
- Account for departure times and personal gate-walk buffers.
- Prioritize shared interests and compatible activities.
- Make discovery relevant to the time people actually have.

### 02. Traveller Profiles

A little more than a name and a destination.

- Personal introductions, photographs, and interests.
- Preferred activities and meetup formats.
- Profiles that help travellers discover common ground.
- A way to get to know someone beyond their travel itinerary.

### 03. Mutual Meetups

Connections should always be a two-way decision.

- Send and decline connection requests.
- Require mutual acceptance before confirming a meetup.
- Explore suggested public meeting locations.
- Track meetup status and receive departure reminders.

### 04. Safety & Privacy

Meeting someone new should feel exciting, not uncomfortable.

- No public sharing of live GPS coordinates.
- No exposure of sensitive flight or boarding information.
- User-controlled availability and discoverability.
- Blocking and reporting controls.
- Encouragement to meet in public, staffed airport spaces.

Safety isn't an additional feature. It's part of how the product is designed.

We're continuing to develop and strengthen these safeguards as the platform evolves, particularly before any real-world launch.

## ✦ Design Philosophy

irl is designed to feel calm, welcoming, and effortless.

Its visual identity takes inspiration from editorial design, bringing together:

- Warm, understated neutrals.
- Thoughtful typography.
- Subtle terracotta accents.
- An uncluttered, mobile-first interface.
- A conversational experience that feels approachable rather than overwhelming.

The goal is to make irl feel less like another social network and more like opening a door to an unexpected conversation.

## ✦ Current Status

irl is currently an early-stage project with an initial web prototype.

The prototype explores the core product experience, including:

- Traveller profiles.
- Availability setup.
- People discovery.
- Meetup requests.
- Safety and notification interfaces.

The current focus is on strengthening the backend, privacy, and safety foundations before moving towards a real-world launch.

**Initial launch focus:** Mumbai International Airport, India.

The idea is to start small, understand how travellers interact with the experience, and build from there.

## ✦ Tech Stack

The project currently uses the following technologies:

| Technology | Purpose |
|---|---|
| **Next.js** | Frontend framework |
| **TypeScript** | Type safety and maintainable code |
| **Tailwind CSS** | Styling and responsive layouts |
| **Lucide** | Iconography |
| **Browser localStorage** | Current prototype storage |
| **Supabase** | Planned backend and database |
| **Vercel** | Deployment |

## ✦ Architecture

The current prototype uses a type-safe local storage abstraction to manage application data without requiring an external backend.

Key implementation files:

- `src/lib/storage.ts` — Local storage abstraction.
- `src/lib/mockData.ts` — Seeded airport and prototype data.

The application can currently be explored locally without API keys or external credentials.

### Planned Backend Architecture

The proposed Supabase implementation will introduce persistent storage and backend-supported functionality through the following core entities:

| Table | Purpose |
|---|---|
| `profiles` | Traveller profiles, photographs, and interests |
| `availability_sessions` | Airport selection, availability, and meetup preferences |
| `meetup_requests` | Connection invitations and meetup status |

Persistent profiles, secure discovery, authentication, and real-time updates are part of the ongoing development roadmap.

## ✦ Local Development

Want to explore the prototype or run it locally?

### Prerequisites

- Node.js 18.17+ or a compatible newer version.
- npm, pnpm, or yarn.

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/kratikavyas/InBetween-.git
```

**2. Navigate to the project directory**

```bash
cd InBetween-
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

For the intended experience, explore the application using a mobile viewport through your browser's developer tools.

## ✦ Roadmap

Here's what we're working towards:

- [ ] Supabase authentication and persistent traveller profiles.
- [ ] Secure availability and discovery infrastructure.
- [ ] Real-time connection requests and notifications.
- [ ] Airport-specific public meeting-point recommendations.
- [ ] Enhanced privacy, reporting, and trust mechanisms.
- [ ] Pilot launch at Mumbai International Airport.
- [ ] Gather feedback from real travellers and iterate on the experience.
- [ ] Expand to more airports as the product evolves.

## ✦ What's Next?

Start with one airport.

Understand how people actually use the platform. Learn what makes them comfortable connecting with strangers, what gets in the way, and what turns a quick meetup into a worthwhile experience.

Build trust. Improve the experience. Learn from real interactions.

Then take those learnings to more airports, more travellers, and more unexpected connections.

The ambition is simple:

To make airports feel a little less like places where everyone is going somewhere, and a little more like places where something interesting can happen.

To make the world feel a little smaller, one unexpected connection at a time.

---

**irl — Because the best part of a journey doesn't always happen at the destination.**
