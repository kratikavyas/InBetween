# INBETWEEN ✈️
### Meet Between Destinations.

**You've got time. Meet someone interesting.**

INBETWEEN is a minimalist, mobile-first platform that helps travelers connect with people at the same airport during their layovers.

Whether it's coffee, travel stories, coworking, startup conversations, food or games, INBETWEEN turns otherwise idle airport time into opportunities for spontaneous human connection.

**The idea is simple:** Make the time between destinations worth remembering.

---

## ✦ The Problem

Layovers often mean hours spent alone at departure gates, surrounded by people who might have similar interests but no easy way to connect.

Existing social and dating apps aren't designed around the realities of airport travel.

INBETWEEN approaches this differently. It matches travelers based on their actual usable layover time, shared interests and willingness to meet.

## ✦ How It Works

1. **Create your profile** — Introduce yourself, add interests and choose the experiences you'd enjoy.
2. **Set your availability** — Select your airport, terminal area, departure time and personal gate-walk buffer.
3. **Discover travelers** — Find people with compatible interests and sufficient overlapping free time.
4. **Send an invitation** — Propose a 10, 20 or 30-minute meetup.
5. **Meet in between** — Once both travelers accept, meet at a suggested public airport location.

## ✦ Core Features

### Time-Aware Matching
- Airport and terminal-area based discovery.
- Strict overlap calculations using both travelers' usable layover windows.
- Individual departure and gate-walk buffers.
- Dynamic availability updates and live countdowns.
- Compatibility ranking based on time, interests, activities and meetup preferences.

### Traveler Profiles
- Personal photos, headline and short bio.
- Interests, passions and preferred activities.
- Coffee and conversation, travel stories, coworking, startup talks, food and games.
- Flexible meetup format preferences.

### Mutual Meetups
- Send invitations or pass on suggested connections.
- Pending, accepted, declined, expired and cancelled request states.
- Mutual acceptance required before a meetup is confirmed.
- Suggested public meeting locations and departure reminders.
- Optional post-meetup reconnection without automatically sharing private contact details.

### Safety by Design
- Public airport meeting locations only.
- No exposure of private flight numbers or boarding barcodes.
- No sharing of live GPS coordinates.
- Confidential reporting and blocking.
- Gate departure reminder simulation.
- Transparent disclosure of prototype-only photo verification.

## ✦ Design Philosophy

INBETWEEN is designed to feel calm, human and effortless.

| Element | Design |
|---|---|
| Background | Warm off-white `#FAF8F5` |
| Typography | Near-black `#141413` |
| Accent | Terracotta `#C15535` |
| Highlights | Forest pine |
| Headings | Editorial serif |
| Body | Clean sans-serif |
| Countdown | Tabular monospaced figures |

The interface is mobile-first, with bottom navigation on phones and an editorial header on desktop.

## ✦ Application Structure

| Route | Purpose |
|---|---|
| `/` | Landing page and live layover dashboard |
| `/onboard` | Traveler profile creation |
| `/availability` | Airport and time availability setup |
| `/discover` | Time-aware traveler discovery |
| `/requests` | Meetup invitation management |
| `/safety` | Trust, safety and notification settings |

## ✦ Tech Stack

- **Framework:** Next.js
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Icons:** Lucide
- **Storage:** Browser localStorage abstraction
- **Database (planned):** Supabase
- **Deployment:** Vercel

## ✦ Architecture

The current prototype uses a type-safe localStorage abstraction in `src/lib/storage.ts` and realistic seeded airport data in `src/lib/mockData.ts`.

It can run locally without API keys or external credentials.

### Planned Supabase Integration

The proposed backend architecture includes:

- `profiles` — Traveler identities, photos and interests.
- `availability_sessions` — Airport, departure, availability and meetup preferences.
- `meetup_requests` — Invitations, mutual acceptance and meetup status.

Supabase Realtime can support instant meetup notifications and request updates.

## ✦ Local Development

### Prerequisites
- Node.js 18.17+ or 20+
- npm 9+ (or pnpm / yarn)

### Installation

```bash
git clone https://github.com/your-username/inbetween.git
cd inbetween
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to explore the application.

For the intended experience, use a mobile viewport through browser developer tools.

## ✦ Deployment

INBETWEEN is designed for straightforward deployment on Vercel.

1. Push the repository to GitHub.
2. Import the repository into [Vercel](https://vercel.com/new).
3. Select Next.js as the framework.
4. Keep the default root directory and build settings.
5. Deploy.

## ✦ Roadmap

- [ ] Supabase authentication and persistent profiles.
- [ ] Real-time airport availability and matching.
- [ ] Mutual meetup requests with live notifications.
- [ ] Airport-specific public meeting-point recommendations.
- [ ] Improved traveler trust and identity verification.
- [ ] Pilot launch at Mumbai International Airport.

## License

MIT License.

---

**INBETWEEN — Because the best part of a journey doesn't always happen at the destination.**
