import type { Metadata, Viewport } from 'next';
import './globals.css';
import Navigation from '@/components/Navigation';

export const metadata: Metadata = {
  title: 'INBETWEEN: Meet your someone in between.',
  description:
    'A friend. A co-founder. A kindred spirit. Or simply someone worth meeting on this big, beautiful planet. Whether you\'re travelling solo, building something, or simply curious about the people around you, there\'s room for an unexpected connection between destinations.',
  keywords: ['airport', 'travel', 'layover', 'meetup', 'connections', 'networking'],
};

export const viewport: Viewport = {
  themeColor: '#FFFFFF',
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
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function() {
              try {
                var raw = localStorage.getItem('inbetween_app_theme');
                var theme = raw ? JSON.parse(raw) : 'light';
                if (theme === 'dark') {
                  document.documentElement.setAttribute('data-theme', 'dark');
                } else {
                  document.documentElement.setAttribute('data-theme', 'light');
                }
              } catch (e) {
                document.documentElement.setAttribute('data-theme', 'light');
              }
            })();`,
          }}
        />
      </head>
      <body className="bg-[var(--background)] text-ink-900 antialiased selection:bg-accent-subtle selection:text-ink-900 min-h-screen flex flex-col">
        <Navigation />
        <main className="flex-1 pb-safe-nav md:pb-16">{children}</main>
      </body>
    </html>
  );
}
