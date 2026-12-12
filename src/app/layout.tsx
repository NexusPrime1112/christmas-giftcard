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
  title: '🎄 Christmas & New Year Giftcard | Baylight Hackathon (BL-EVT-2683)',
  description:
    'Send festive Christmas & New Year wishes and support Hackathon ID BL-EVT-2683 on @DecentralisedCommunity_Bot.',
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
