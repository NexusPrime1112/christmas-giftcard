import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: '🎄 Merry Christmas & Happy New Year! | Holiday Giftcard, 3D Carnival & Hackathon Rewards',
  description:
    'Wishing you joy, warmth, and a bright New Year! Unwrap your Holiday Giftcard, play our 3D Winter Carnival, and join the Hackathon with me to earn rewards!',
  openGraph: {
    title: '🎄 Merry Christmas & Happy New Year! | Holiday Giftcard, 3D Carnival & Hackathon Rewards',
    description:
      'Wishing you joy, warmth, and a bright New Year! Unwrap your Holiday Giftcard, play our 3D Winter Carnival, and join the Hackathon with me to earn rewards!',
    type: 'website',
    siteName: 'Holiday Giftcard, 3D Carnival & Hackathon',
  },
  twitter: {
    card: 'summary_large_image',
    title: '🎄 Baylight — Holiday Giftcard & 3D Winter Carnival',
    description:
      'Send a personalized Christmas & New Year Giftcard, play the 3D Winter Carnival, and connect with Baylight’s global student & builder network.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full dark bg-neutral-950">
      <head>
        <script src="https://telegram.org/js/telegram-web-app.js" defer></script>
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-full flex flex-col bg-neutral-950 text-neutral-100 overflow-x-hidden w-full max-w-full`}>
        <main className="flex-1 min-h-screen">{children}</main>
      </body>
    </html>
  );
}
