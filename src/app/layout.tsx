import type { Metadata, Viewport } from 'next';
import './globals.css';
import Navigation from '@/components/Navigation';

export const metadata: Metadata = {
  title: 'INBETWEEN — Meet Between Destinations',
  description:
    'A minimalist, mobile-first web app for spontaneous connections between travelers at the same airport. Find people for coffee, stories, cowork, or food during spare layover time.',
  keywords: ['airport', 'travel', 'layover', 'meetup', 'connections', 'networking'],
};

export const viewport: Viewport = {
  themeColor: '#FAF8F5',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-sand-50 text-ink-900 antialiased selection:bg-accent-subtle selection:text-ink-900 min-h-screen flex flex-col">
        <Navigation />
        <main className="flex-1 pb-safe-nav md:pb-16">{children}</main>
      </body>
    </html>
  );
}
