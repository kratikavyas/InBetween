import { Airport } from './types';

export const MAJOR_AIRPORTS: Airport[] = [
  {
    code: 'SFO',
    name: 'San Francisco International Airport',
    city: 'San Francisco',
    country: 'United States',
    timezone: 'America/Los_Angeles',
    terminalAreas: ['Terminal 1 (Harvey Milk)', 'Terminal 2', 'Terminal 3', 'International Main Hall'],
  },
  {
    code: 'JFK',
    name: 'John F. Kennedy International Airport',
    city: 'New York',
    country: 'United States',
    timezone: 'America/New_York',
    terminalAreas: ['Terminal 1', 'Terminal 4 Marketplace', 'Terminal 5', 'Terminal 7', 'Terminal 8'],
  },
  {
    code: 'LHR',
    name: 'London Heathrow Airport',
    city: 'London',
    country: 'United Kingdom',
    timezone: 'Europe/London',
    terminalAreas: ['Terminal 2 (The Queen’s Terminal)', 'Terminal 3', 'Terminal 4', 'Terminal 5 Central'],
  },
  {
    code: 'SIN',
    name: 'Singapore Changi Airport',
    city: 'Singapore',
    country: 'Singapore',
    timezone: 'Asia/Singapore',
    terminalAreas: ['Terminal 1 Jewel Concourse', 'Terminal 2 Transit', 'Terminal 3 Central', 'Terminal 4'],
  },
  {
    code: 'HND',
    name: 'Tokyo Haneda Airport',
    city: 'Tokyo',
    country: 'Japan',
    timezone: 'Asia/Tokyo',
    terminalAreas: ['Terminal 1 Market Place', 'Terminal 2 Edo Ko-ji', 'Terminal 3 International'],
  },
  {
    code: 'CDG',
    name: 'Paris Charles de Gaulle Airport',
    city: 'Paris',
    country: 'France',
    timezone: 'Europe/Paris',
    terminalAreas: ['Terminal 2E Hall K', 'Terminal 2E Hall L', 'Terminal 2F Hub', 'Terminal 1'],
  },
  {
    code: 'AMS',
    name: 'Amsterdam Airport Schiphol',
    city: 'Amsterdam',
    country: 'Netherlands',
    timezone: 'Europe/Amsterdam',
    terminalAreas: ['Lounge 1 (Schengen)', 'Lounge 2', 'Lounge 3', 'Schiphol Plaza'],
  },
  {
    code: 'DXB',
    name: 'Dubai International Airport',
    city: 'Dubai',
    country: 'United Arab Emirates',
    timezone: 'Asia/Dubai',
    terminalAreas: ['Terminal 1 Concourse D', 'Terminal 3 Concourse A', 'Terminal 3 Concourse B'],
  },
  {
    code: 'ORD',
    name: "Chicago O'Hare International Airport",
    city: 'Chicago',
    country: 'United States',
    timezone: 'America/Chicago',
    terminalAreas: ['Terminal 1 Concourse B/C', 'Terminal 2 Rotunda', 'Terminal 3 H/K Concourse', 'Terminal 5'],
  },
  {
    code: 'FRA',
    name: 'Frankfurt Airport',
    city: 'Frankfurt',
    country: 'Germany',
    timezone: 'Europe/Berlin',
    terminalAreas: ['Terminal 1 Hall A/Z', 'Terminal 1 Hall B', 'Terminal 2 Skyline'],
  },
  {
    code: 'SEA',
    name: 'Seattle-Tacoma International Airport',
    city: 'Seattle',
    country: 'United States',
    timezone: 'America/Los_Angeles',
    terminalAreas: ['Central Terminal Atrium', 'Concourse A', 'Concourse C/D', 'North Satellite'],
  },
];

export function getAirportByCode(code: string): Airport {
  const airport = MAJOR_AIRPORTS.find((a) => a.code.toUpperCase() === code.toUpperCase());
  return airport || MAJOR_AIRPORTS[0];
}
