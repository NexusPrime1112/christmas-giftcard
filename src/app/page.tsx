'use client';

import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Check,
  Copy,
  ExternalLink,
  Gift,
  Send,
  Snowflake,
  Sparkles,
  X,
  ZoomIn,
  Bot,
  Link2,
} from 'lucide-react';
import { isTelegramEnv } from '@/lib/telegramStorage';
import WinterCarnivalGame from '@/components/WinterCarnivalGame';

const HACKATHON_ID = 'BL-EVT-2683';
const BOT_HANDLE = '@DecentralisedCommunity_Bot';
const DIRECT_LINK = 'https://t.me/DecentralisedCommunity_Bot?start=hakathon1';

type ViewMode = 'telegram' | 'direct';

interface GuideStep {
  id: number;
  image: string;
  title: string;
  description: string;
  badge: string;
}

const ALL_GUIDE_STEPS: GuideStep[] = [
  {
    id: 1,
    image: './guide/step1.jpg',
    badge: 'Step 1',
    title: 'Search @DecentralisedCommunity_Bot & Tap Start',
    description:
      'Open Telegram, search for @DecentralisedCommunity_Bot, and tap the blue "Start Bot" button at the bottom.',
  },
  {
    id: 2,
    image: './guide/step2.jpg',
    badge: 'Step 2',
    title: 'Open the Bot Menu',
    description:
      'Tap the blue "Menu" button in the bottom-left corner next to the message input bar.',
  },
  {
    id: 3,
    image: './guide/step3.jpg',
    badge: 'Step 3',
    title: 'Select /hakathon1',
    description:
      'From the command menu, tap "Hackathon 1: Giftcard Networking (/hakathon1)".',
  },
  {
    id: 4,
    image: './guide/step4.jpg',
    badge: 'Step 4',
    title: 'Tap "Enter Someone\'s Hackathon ID"',
    description:
      'In the hackathon card, tap the green "Enter Someone\'s Hackathon ID" button.',
  },
  {
    id: 5,
    image: './guide/step5.jpg',
    badge: 'Step 5',
    title: `Type ${HACKATHON_ID} & Send`,
    description: `Enter "${HACKATHON_ID}" in the message box and tap the Send button.`,
  },
  {
    id: 6,
    image: './guide/step6.jpg',
    badge: 'Step 6',
    title: 'Hackathon ID Recorded!',
    description:
      `You will see "✅ Hackathon ID Recorded!" confirming you supported ${HACKATHON_ID}. Tap Participate to get your own ID!`,
  },
];

const DIRECT_LINK_STEPS: GuideStep[] = [
  {
    id: 0,
    image: './guide/direct-step1.jpg',
    badge: 'Step 1',
    title: 'Tap "Open Direct Link in Telegram"',
    description:
      'First, copy BL-EVT-2683 and tap the blue-green "Open Direct Link in Telegram" button.',
  },
  ...ALL_GUIDE_STEPS.slice(3).map((step, idx) => ({
    ...step,
    badge: `Step ${idx + 2}`,
  })),
];

const CARD_THEMES = [
  {
    id: 'emerald',
    label: '🎄 Emerald Pine',
    cardClass:
      'from-emerald-950 via-[#0b291e] to-emerald-900 border-emerald-500/40 shadow-emerald-950/70',
    accentClass: 'text-emerald-300',
    badgeClass: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30',
  },
  {
    id: 'crimson',
    label: '🎅 Crimson Velvet',
    cardClass:
      'from-rose-950 via-[#2a0b12] to-red-900 border-rose-500/40 shadow-rose-950/70',
    accentClass: 'text-rose-200',
    badgeClass: 'bg-rose-500/15 text-rose-200 border-rose-400/30',
  },
  {
    id: 'gold',
    label: '✨ Midnight Gold',
    cardClass:
      'from-slate-950 via-[#1b180b] to-amber-950 border-amber-400/45 shadow-amber-950/70',
    accentClass: 'text-amber-200',
    badgeClass: 'bg-amber-500/15 text-amber-200 border-amber-400/30',
  },
] as const;

const GREETING_PRESETS = [
  'Wishing you a joyful Christmas & a brilliant New Year 2027 filled with peace, code, and community!',
  'May your holidays sparkle with warmth, laughter, and exciting new breakthroughs in the New Year!',
  'Sending festive cheer from our campus community to yours — Happy Holidays & Happy New Year!',
];

const SNOWFLAKES = [
  { left: '6%', size: 12, duration: '11s', delay: '0s', opacity: 0.35 },
  { left: '16%', size: 16, duration: '14s', delay: '2s', opacity: 0.25 },
  { left: '28%', size: 10, duration: '9.5s', delay: '4s', opacity: 0.4 },
  { left: '42%', size: 14, duration: '13s', delay: '1s', opacity: 0.3 },
  { left: '58%', size: 11, duration: '10.5s', delay: '3.5s', opacity: 0.35 },
  { left: '72%', size: 15, duration: '15s', delay: '0.5s', opacity: 0.25 },
  { left: '84%', size: 12, duration: '12s', delay: '2.5s', opacity: 0.4 },
  { left: '93%', size: 14, duration: '13.5s', delay: '5s', opacity: 0.3 },
];

export default function GiftcardHackathonPage() {
  const [mode, setMode] = useState<ViewMode>('direct');
  const [detectedEnv, setDetectedEnv] = useState<ViewMode>('direct');
  const [copiedId, setCopiedId] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [lightboxStep, setLightboxStep] = useState<GuideStep | null>(null);

  // Giftcard customizer state
  const [recipient, setRecipient] = useState('Friend');
  const [sender, setSender] = useState('Baylight Builder');
  const [message, setMessage] = useState(GREETING_PRESETS[0]);
  const [themeId, setThemeId] = useState<(typeof CARD_THEMES)[number]['id']>('emerald');
  const [giftOpened, setGiftOpened] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const [rewardsTab, setRewardsTab] = useState<'rewards' | 'hack3' | 'hack2'>('rewards');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const forcedMode = params.get('mode');
    const inTelegram = isTelegramEnv();
    const initialMode: ViewMode =
      forcedMode === 'telegram' || forcedMode === 'direct'
        ? forcedMode
        : inTelegram
          ? 'telegram'
          : 'direct';

    setDetectedEnv(inTelegram ? 'telegram' : 'direct');
    setMode(initialMode);

    // Hydrate personalized giftcard from URL query params OR saved localStorage
    try {
      const savedRaw = localStorage.getItem('baylight_giftcard_v1');
      if (savedRaw) {
        const saved = JSON.parse(savedRaw);
        if (saved.recipient) setRecipient(saved.recipient);
        if (saved.sender) setSender(saved.sender);
        if (saved.message) setMessage(saved.message);
        if (saved.themeId && CARD_THEMES.some((t) => t.id === saved.themeId)) {
          setThemeId(saved.themeId);
        }
      }
    } catch {}

    const qTo = params.get('to');
    const qFrom = params.get('from');
    const qMsg = params.get('msg');
    const qTheme = params.get('theme');
    if (qTo) setRecipient(qTo);
    if (qFrom) setSender(qFrom);
    if (qMsg) setMessage(qMsg);
    if (qTheme && CARD_THEMES.some((t) => t.id === qTheme)) {
      setThemeId(qTheme as (typeof CARD_THEMES)[number]['id']);
    }

    // Register offline Service Worker (1-time load, cached for offline visits)
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    // Expand Telegram WebApp viewport if inside Telegram
    try {
      const tg = (window as unknown as { Telegram?: { WebApp?: { ready?: () => void; expand?: () => void } } })
        ?.Telegram?.WebApp;
      tg?.ready?.();
      tg?.expand?.();
    } catch {}
  }, []);

  const activeTheme = useMemo(
    () => CARD_THEMES.find((t) => t.id === themeId) ?? CARD_THEMES[0],
    [themeId]
  );

  // Save giftcard customization locally whenever edited
  useEffect(() => {
    try {
      localStorage.setItem(
        'baylight_giftcard_v1',
        JSON.stringify({ recipient, sender, message, themeId })
      );
    } catch {}
  }, [recipient, sender, message, themeId]);

  const visibleSteps = mode === 'telegram' ? ALL_GUIDE_STEPS : DIRECT_LINK_STEPS;

  const fireFestiveConfetti = () => {
    setGiftOpened(true);
    try {
      confetti({
        particleCount: 75,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#ef4444', '#f59e0b', '#ffffff'],
      });
    } catch {}
    setTimeout(() => {
      setGameOpen(true);
    }, 320);
  };

  const copyText = async (text: string, setter: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 2000);
    } catch {}
  };

  const copyShareableGiftcardUrl = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('to', recipient.trim() || 'Friend');
    url.searchParams.set('from', sender.trim() || 'Baylight Builder');
    url.searchParams.set('msg', message.trim() || GREETING_PRESETS[0]);
    url.searchParams.set('theme', themeId);
    await copyText(url.toString(), setCopiedShare);
  };

  return (
    <div className="relative min-h-screen bg-[#07110d] text-neutral-100 selection:bg-emerald-500/30 selection:text-emerald-100">
      {/* Subtle ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-600/15 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-rose-600/10 blur-3xl" />
      </div>

      {/* Snowflakes */}
      {SNOWFLAKES.map((flake, i) => (
        <div
          key={i}
          className="snowflake text-white/60"
          style={{
            left: flake.left,
            fontSize: `${flake.size}px`,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            opacity: flake.opacity,
          }}
        >
          ❄
        </div>
      ))}

      <div className="relative z-10 mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
        {/* Top Hackathon Banner & Mode Indicator */}
        <div className="mb-8 flex flex-col items-center justify-between gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-950/40 px-4 py-3 backdrop-blur-md sm:flex-row">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-1 font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Baylight Hackathon
            </span>
            <span className="text-neutral-300">
              Christmas &amp; New Year Giftcard Networking
            </span>
          </div>

          {/* Mode Switcher: Telegram (6 images) vs Direct Link (3 images) */}
          <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-black/40 p-1 text-xs">
            <button
              type="button"
              onClick={() => setMode('telegram')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition ${
                mode === 'telegram'
                  ? 'bg-sky-500/25 text-sky-200 border border-sky-400/40'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Bot className="h-3.5 w-3.5" />
              Telegram View (6 Steps)
            </button>
            <button
              type="button"
              onClick={() => setMode('direct')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition ${
                mode === 'direct'
                  ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              Direct Link View (4 Steps)
            </button>
          </div>
        </div>

        {/* Hero Heading */}
        <header className="mb-10 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-amber-200">
            <Snowflake className="h-3.5 w-3.5" />
            Season&apos;s Greetings &amp; Happy New Year 2027
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            🎄 Festive Giftcard &amp;{' '}
            <span className="bg-gradient-to-r from-emerald-300 via-amber-200 to-rose-300 bg-clip-text text-transparent">
              Hackathon Support
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-neutral-300 sm:text-base">
            Send a personalized Christmas &amp; New Year Giftcard to your friends and support our
            Baylight Hackathon entry on Telegram in under 30 seconds!
          </p>
        </header>

        {/* Main Grid: Interactive Giftcard + Hackathon ID / Direct Link Box */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Interactive Christmas / New Year Giftcard */}
          <section className="lg:col-span-7">
            <div
              className={`relative overflow-hidden rounded-3xl border bg-gradient-to-br p-6 shadow-2xl transition-all duration-300 sm:p-8 ${activeTheme.cardClass}`}
            >
              {/* Decorative corner icons */}
              <div className="mb-6 flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${activeTheme.badgeClass}`}
                >
                  <Gift className="h-3.5 w-3.5" />
                  Holiday E-Giftcard
                </span>
                <span className="animate-float-slow text-2xl">🎁✨</span>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
                    To
                  </p>
                  <p className={`text-2xl font-bold sm:text-3xl ${activeTheme.accentClass}`}>
                    {recipient || 'Friend'}
                  </p>
                </div>

                <blockquote className="rounded-2xl border border-white/10 bg-black/25 p-4 text-sm leading-relaxed text-neutral-100 sm:text-base">
                  &ldquo;{message}&rdquo;
                </blockquote>

                <div className="flex flex-wrap items-end justify-between gap-4 pt-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
                      With Warm Wishes From
                    </p>
                    <p className="text-lg font-semibold text-white">
                      {sender || 'Baylight Builder'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={fireFestiveConfetti}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-neutral-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-300 active:scale-95"
                  >
                    <Sparkles className="h-4 w-4" />
                    {giftOpened ? 'Celebrate & Play Carnival 🎮' : 'Unwrap & Celebrate 🎉'}
                  </button>
                </div>
              </div>
            </div>

            {/* Giftcard Customizer Controls */}
            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-white">
                  Personalize Your Giftcard
                </h2>
                <button
                  type="button"
                  onClick={copyShareableGiftcardUrl}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
                >
                  {copiedShare ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Giftcard Link Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Shareable Giftcard Link
                    </>
                  )}
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs text-neutral-400">
                  Recipient Name
                  <input
                    type="text"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder="Friend's name"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400/60"
                  />
                </label>
                <label className="block text-xs text-neutral-400">
                  Your Name
                  <input
                    type="text"
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                    placeholder="Your name"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400/60"
                  />
                </label>
              </div>

              <div className="mt-3">
                <label className="block text-xs text-neutral-400">
                  Holiday Message
                  <textarea
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400/60"
                  />
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {GREETING_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setMessage(preset)}
                      className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-neutral-300 transition hover:bg-white/10"
                    >
                      Preset {idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {CARD_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                      themeId === t.id
                        ? 'border-amber-400/60 bg-amber-400/15 text-amber-200'
                        : 'border-white/10 bg-black/30 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Right: Quick Giftcard Info & Jump to Rewards / Support */}
          <aside className="flex flex-col justify-between gap-5 lg:col-span-5">
            <div className="min-w-0 rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-emerald-950/60 to-black/60 p-5 shadow-xl sm:p-6">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200">
                🌐 Baylight — Decentralised Network
              </div>
              <h2 className="text-xl font-bold text-white">
                Why Participate &amp; Launch Your Coin?
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-neutral-300 sm:text-sm">
                Joining this <strong className="text-white">Giftcard Networking Hackathon</strong> is
                your gateway to <strong className="text-emerald-300">launch your own coin &amp; project</strong> in
                Hackathon 3 with <strong className="text-amber-200">Baylight&apos;s Guaranteed Marketing Team</strong>{' '}
                (no upfront cost — pay only after you earn!).
              </p>

              <div className="mt-3.5 space-y-2 text-xs text-neutral-200">
                <div className="rounded-xl border border-emerald-400/25 bg-black/35 p-3">
                  <strong className="text-emerald-300">👥 Join Any Network to Earn:</strong> You must
                  be a member of a network (any community counts — or join one inside the bot!).
                  Communities also unlock <strong>bigger &amp; centralized rewards</strong> from the
                  decentralised network.
                </div>
                <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-3 text-amber-100">
                  <strong>📱 50+ Followers = Instant Earning:</strong> Anyone with{' '}
                  <strong>50+ social media followers</strong> can earn micro &amp; mini rewards —{' '}
                  <strong>more followers = bigger rewards!</strong>
                </div>
                <div className="rounded-xl border border-sky-400/25 bg-sky-500/10 p-3 text-sky-100">
                  <strong>🚀 How to Join:</strong> Open{' '}
                  <span className="font-mono text-white">{BOT_HANDLE}</span> → tap{' '}
                  <strong>Start</strong> → <strong>open the Mini App &amp; fill your details</strong>,
                  or tap the <strong>Join Network</strong> button directly in the bot!
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <a
                  href="#rewards"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-400/15 px-4 py-2.5 text-xs font-bold text-amber-200 transition hover:bg-amber-400/25"
                >
                  🏆 See All Rewards
                </a>
                <a
                  href="#support"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-neutral-950 transition hover:bg-emerald-400"
                >
                  🆔 Support {HACKATHON_ID}
                </a>
              </div>
            </div>

            <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs leading-relaxed text-neutral-300 sm:p-5">
              <p className="font-semibold text-white">
                📅 Key Dates: Jan 5 Meeting • Jan 10 Winners
              </p>
              <p className="mt-1">
                Every verified connection counts toward Community &amp; Individual leaderboards —
                building your Network Reputation across Baylight&apos;s cross-campus ecosystem.
              </p>
            </div>
          </aside>
        </div>

        {/* Section 2: Baylight Hackathons, Rewards & The Next Big Opportunity */}
        <section id="rewards" className="mt-14 scroll-mt-6">
          <div className="mb-6 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-200">
              🏆 BAYLIGHT — HACKATHONS, REWARDS &amp; THE NEXT BIG OPPORTUNITY
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
              Build Connections. Create Projects. Launch Your Own Coin. Grow Together.
            </h2>
            <p className="mx-auto mt-2 max-w-3xl text-xs leading-relaxed text-neutral-300 sm:text-sm">
              Baylight is building an ecosystem where students, developers, entrepreneurs,
              marketers, influencers and community leaders can turn ideas into real projects.
              We don&apos;t just want you to participate — we want you to build something of your
              own, create your community, grow your project and unlock opportunities.
            </p>
          </div>

          {/* Interactive Tabs for Rewards / Hackathon 3 / Hackathon 2 & Dates */}
          <div className="mb-6 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setRewardsTab('rewards')}
              className={`rounded-2xl border px-4 py-2 text-xs font-bold transition sm:text-sm ${
                rewardsTab === 'rewards'
                  ? 'border-amber-400/60 bg-amber-400/20 text-amber-200 shadow-lg shadow-amber-500/10'
                  : 'border-white/10 bg-white/[0.03] text-neutral-300 hover:bg-white/10'
              }`}
            >
              🏆 Current Rewards (Tracks 1 &amp; 2)
            </button>
            <button
              type="button"
              onClick={() => setRewardsTab('hack3')}
              className={`rounded-2xl border px-4 py-2 text-xs font-bold transition sm:text-sm ${
                rewardsTab === 'hack3'
                  ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200 shadow-lg shadow-emerald-500/10'
                  : 'border-white/10 bg-white/[0.03] text-neutral-300 hover:bg-white/10'
              }`}
            >
              🚀 Hackathon 3: Launch Your Coin
            </button>
            <button
              type="button"
              onClick={() => setRewardsTab('hack2')}
              className={`rounded-2xl border px-4 py-2 text-xs font-bold transition sm:text-sm ${
                rewardsTab === 'hack2'
                  ? 'border-sky-400/60 bg-sky-500/20 text-sky-200 shadow-lg shadow-sky-500/10'
                  : 'border-white/10 bg-white/[0.03] text-neutral-300 hover:bg-white/10'
              }`}
            >
              ⛓️ Hackathon 2 (Crypto) &amp; Dates
            </button>
          </div>

          {/* TAB 1: Current Hackathon Rewards */}
          {rewardsTab === 'rewards' && (
            <div className="grid gap-6 lg:grid-cols-2">
              {/* TRACK 1: Top Communities */}
              <div className="min-w-0 rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-emerald-950/45 to-black/50 p-5 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-emerald-300">
                      🌐 TRACK 1: TOP COMMUNITIES
                    </h3>
                    <p className="text-[11px] text-neutral-400">
                      Ranked by combined verified community connections and engagement.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="rounded-2xl border border-amber-400/30 bg-amber-500/5 p-4">
                    <h4 className="text-sm font-bold text-amber-200">
                      🥇 #1 Winning Community
                    </h4>
                    <ul className="mt-2 space-y-1 text-xs text-neutral-200">
                      <li>• Community Bounty Prize Pool</li>
                      <li>• Official Partner Spotlight across Baylight</li>
                      <li>• Sponsored Campus Event Support</li>
                      <li>• Brand Collaboration Opportunities</li>
                      <li>• Priority Startup Incubation Access</li>
                      <li>• Featured Inter-Campus Status</li>
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <h4 className="text-sm font-bold text-white">
                      🏅 Top 10 Communities
                    </h4>
                    <ul className="mt-2 space-y-1 text-xs text-neutral-300">
                      <li>• Verified Chapter Spotlight</li>
                      <li>• Campus Event Grants</li>
                      <li>• Official Community Recognition</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* TRACK 2: Top Individual Builders */}
              <div className="min-w-0 rounded-3xl border border-sky-500/30 bg-gradient-to-b from-sky-950/35 to-black/50 p-5 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-sky-300">
                      👤 TRACK 2: TOP INDIVIDUAL BUILDERS
                    </h3>
                    <p className="text-[11px] text-neutral-400">
                      Ranked by verified personal connections and meaningful contributions.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="rounded-2xl border border-amber-400/30 bg-amber-500/5 p-3.5">
                    <h4 className="text-sm font-bold text-amber-200">
                      🥇 #1 Grand Network Champion
                    </h4>
                    <ul className="mt-1.5 space-y-1 text-xs text-neutral-200">
                      <li>• Individual Bounty Prize</li>
                      <li>• Official Winner Certificate</li>
                      <li>• Verified Hackathon Champion Badge</li>
                      <li>• Priority Access to Paid Roles</li>
                      <li>• Global Spotlight</li>
                      <li>• Fast-Track Consideration for Regional Coordinator / Central Leadership</li>
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                    <h4 className="text-sm font-bold text-rose-200">
                      🔥 Top 10 Connectors
                    </h4>
                    <ul className="mt-1.5 space-y-1 text-xs text-neutral-300">
                      <li>• Priority Access to Paid Tech Roles</li>
                      <li>• Sponsorship and Bounty Opportunities</li>
                      <li>• Startup, Web3 and AI Mentorship</li>
                      <li>• Official Recognition Certificates</li>
                    </ul>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                      <h4 className="text-xs font-bold text-emerald-200">
                        🚀 Top 100 Builders
                      </h4>
                      <ul className="mt-1.5 space-y-1 text-[11px] text-neutral-300">
                        <li>• Priority Access to Paid Roles and Internships</li>
                        <li>• Verified Top 100 Builder Badge</li>
                        <li>• Exclusive Bounty Board Access</li>
                        <li>• Certificate of Merit</li>
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                      <h4 className="text-xs font-bold text-amber-100">
                        🌟 Top 1,000 Builders
                      </h4>
                      <ul className="mt-1.5 space-y-1 text-[11px] text-neutral-300">
                        <li>• Baylight Contributor Digital Credential</li>
                        <li>• Early Access to Micro-Bounties</li>
                        <li>• Workshop Invitations</li>
                        <li>• Early Hiring Opportunity Notifications</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Hackathon 3 — Coming Soon (Create Your Own Coin & Guaranteed Marketing Team) */}
          {rewardsTab === 'hack3' && (
            <div className="space-y-5">
              <div className="rounded-3xl border border-emerald-400/35 bg-gradient-to-r from-emerald-950/60 via-black/60 to-amber-950/40 p-5 text-center sm:p-6">
                <span className="inline-block rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                  🚀 HACKATHON 3 — COMING SOON!
                </span>
                <h3 className="mt-2 text-xl font-extrabold text-white sm:text-2xl">
                  Your Idea. Your Coin. Your Community. Your Project.
                </h3>
                <p className="mx-auto mt-2 max-w-2xl text-xs text-neutral-300 sm:text-sm">
                  Have an idea for a cryptocurrency, blockchain project, Web3 platform or startup?
                  You don&apos;t need a big team or a huge budget — bring your idea and execution plan!
                </p>
                <div className="mx-auto mt-3 inline-flex items-center gap-2 rounded-2xl border border-amber-400/40 bg-amber-400/15 px-4 py-2 text-xs font-bold text-amber-200 sm:text-sm">
                  💸 Guaranteed Marketing Team — Just Use It, Pay After You Earn! (No Upfront Fee)
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <h4 className="text-sm font-bold text-emerald-300">🛠️ 1. Live Building &amp; Full Team Support</h4>
                  <ul className="mt-2 space-y-1 text-xs text-neutral-300">
                    <li>• Bring your original idea &amp; project plan</li>
                    <li>• Find developers, designers, marketers &amp; Web3 builders</li>
                    <li>• Technical guidance, prototype &amp; launch prep</li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <h4 className="text-sm font-bold text-amber-300">🪙 2. Create Your Own Coin</h4>
                  <ul className="mt-2 space-y-1 text-xs text-neutral-300">
                    <li>• Token concept, utility &amp; ecosystem planning</li>
                    <li>• Blockchain selection, creation &amp; deployment support</li>
                    <li>• Community-building around your new coin</li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <h4 className="text-sm font-bold text-rose-300">🎁 3. Reward Your Community</h4>
                  <ul className="mt-2 space-y-1 text-xs text-neutral-300">
                    <li>• Reward early contributors &amp; task completers</li>
                    <li>• Incentivize marketers, influencers &amp; leaders</li>
                    <li>• Coordinated distribution &amp; campaign guidelines</li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <h4 className="text-sm font-bold text-sky-300">📢 4. Baylight Marketing &amp; Promotion</h4>
                  <ul className="mt-2 space-y-1 text-xs text-neutral-300">
                    <li>• Official announcements, graphics, videos &amp; social campaigns</li>
                    <li>• Influencer &amp; creator collaborations</li>
                    <li>• Cross-community promotions &amp; launch campaigns</li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <h4 className="text-sm font-bold text-emerald-200">💰 5. Marketing Team — Earn via Contribution</h4>
                  <ul className="mt-2 space-y-1 text-xs text-neutral-300">
                    <li>• Eligible if you join Hackathon 1 or are a verified Baylight member</li>
                    <li>• Roles: Promoter, Creator, Designer, Video Editor, Growth Manager</li>
                    <li>• Earn token rewards, content bounties &amp; growth incentives</li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <h4 className="text-sm font-bold text-amber-200">🤝 6. Build, Manage &amp; 💸 Pay After You Earn</h4>
                  <ul className="mt-2 space-y-1 text-xs text-neutral-300">
                    <li>• Team, project, community &amp; campaign management support</li>
                    <li>• Zero upfront Baylight service fee to start building</li>
                    <li>• We provide guaranteed marketing team — pay after you earn!</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Hackathon 2 (Crypto Edition) & Important Dates */}
          {rewardsTab === 'hack2' && (
            <div className="space-y-5">
              <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-3xl border border-sky-500/30 bg-gradient-to-b from-sky-950/40 to-black/50 p-5 sm:p-6">
                  <span className="inline-block rounded-full bg-sky-500/20 px-3 py-1 text-xs font-bold text-sky-300">
                    ⛓️ HACKATHON 2 — CRYPTO EDITION
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-white">
                    Build Your Network. Nominate Creators. Launch Your Crypto Project.
                  </h3>
                  <div className="mt-4 space-y-3 text-xs text-neutral-300">
                    <div className="rounded-2xl border border-white/10 bg-black/35 p-3.5">
                      <p className="font-bold text-sky-200">👥 Who Can Participate?</p>
                      <p className="mt-1">
                        Existing network members, campus/community leaders, founders of new
                        decentralised networks, or nominated creators representing an established network.
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-black/35 p-3.5">
                      <p className="font-bold text-emerald-200">🌱 No Network Yet? Create a Mini-Network!</p>
                      <p className="mt-1">
                        Build a community of 30+ genuine members within 30 days on WhatsApp,
                        Telegram, or Discord (with consent) and apply for Baylight verification.
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-black/35 p-3.5">
                      <p className="font-bold text-amber-200">👑 Big Networks &amp; Network Leaders</p>
                      <p className="mt-1">
                        Large networks can nominate multiple creators &amp; teams. Leaders coordinate
                        builders/marketers and earn project coins, team rewards &amp; bounties.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-3xl border border-amber-400/30 bg-gradient-to-b from-amber-950/35 to-black/50 p-5 sm:p-6">
                  <div>
                    <span className="inline-block rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-200">
                      📅 IMPORTANT ANNOUNCEMENTS &amp; DATES
                    </span>
                    <div className="mt-4 space-y-3 text-xs text-neutral-200">
                      <div className="rounded-2xl border border-amber-400/25 bg-black/40 p-4">
                        <p className="text-sm font-bold text-amber-300">
                          📅 January 5 — Official Baylight Announcement Meeting
                        </p>
                        <p className="mt-1 text-neutral-300">
                          Covers Hackathon 1 closure, Hackathon 2 (Crypto) nominations, Hackathon 3
                          live-building, Marketing team eligibility, and reward structures.
                        </p>
                      </div>
                      <div className="rounded-2xl border border-emerald-400/25 bg-black/40 p-4">
                        <p className="text-sm font-bold text-emerald-300">
                          🏆 January 10 — Hackathon 1 Winners Announcement
                        </p>
                        <p className="mt-1 text-neutral-300">
                          Hackathon 1 closes after Jan 5 and official winners are announced on
                          January 10, transitioning into the next phase of the Baylight ecosystem.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl border border-white/10 bg-black/40 p-4 text-xs text-neutral-300">
                    <p className="font-bold text-white">💡 THE BAYLIGHT PHILOSOPHY</p>
                    <p className="mt-1 font-semibold text-emerald-300">
                      YOU BRING THE IDEA. WE HELP YOU BUILD IT. BUILD TOGETHER. GROW TOGETHER. LAUNCH TOGETHER.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Share & Compete Callout + Compliance Note */}
          <div className="mt-5 rounded-2xl border border-emerald-500/25 bg-emerald-950/35 px-5 py-3.5 text-center text-xs text-neutral-200 sm:text-sm">
            🎁 <strong className="text-emerald-300">Share &amp; Compete Together:</strong> Supporting{' '}
            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-white">{HACKATHON_ID}</code>{' '}
            takes 10 seconds — then tap <strong className="text-white">Participate</strong> in the bot
            to unlock Marketing Team eligibility, Hackathon 2 &amp; 3 access, and your own Unique ID!
          </div>
          <p className="mt-2 text-center text-[10px] leading-relaxed text-neutral-500">
            All rewards, token allocations, project support, marketing campaigns, paid opportunities
            and financial arrangements are subject to verification, availability, eligibility and
            official terms. Token projects must comply with applicable laws; no token listing,
            price appreciation, investment return or guaranteed earnings are promised.
          </p>
        </section>

        {/* Section 3: Support Our Entry (ID + Direct Link + Visitor Motives) */}
        <section id="support" className="mt-12 scroll-mt-6">
          {/* Why Enter ID? Give visitors clear motives */}
          <div className="mb-6 rounded-3xl border border-amber-400/25 bg-gradient-to-r from-amber-500/10 via-emerald-950/40 to-sky-500/10 p-6">
            <h2 className="text-xl font-extrabold text-white sm:text-2xl">
              ✨ Why Enter <span className="font-mono text-emerald-300">{HACKATHON_ID}</span>? Unlock More Than Just a Referral!
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
                <p className="text-sm font-bold text-amber-200">🤝 1. Help a Friend. Make an Impact.</p>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-300">
                  It takes just 10 seconds! Enter {HACKATHON_ID} to support your friend&apos;s
                  participation and help Baylight climb the Hackathon leaderboard. No payment. No
                  complicated sign-up.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
                <p className="text-sm font-bold text-emerald-200">🏆 2. Your Turn to Win!</p>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-300">
                  Curious about the rewards? Explore live hackathon rewards, bounties, certificates
                  and opportunities. Tap <strong className="text-white">Participate</strong> in the
                  bot to generate your own Unique ID and start your journey!
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
                <p className="text-sm font-bold text-sky-200">🌐 3. Become Part of Something Bigger.</p>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-300">
                  Connect with a growing cross-campus ecosystem of students, developers, innovators
                  and independent communities. Discover opportunities to collaborate, access
                  internships, join workshops, explore hiring opportunities and turn your ideas into
                  real projects.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
                <p className="text-sm font-bold text-rose-200">🚀 4. Don&apos;t Just Watch. Build Something!</p>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-300">
                  Your next collaboration, project, opportunity or startup journey could begin with
                  one small step. Enter {HACKATHON_ID} and get started. It&apos;s free to
                  participate!
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="min-w-0 rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-emerald-950/60 to-black/60 p-4 shadow-xl sm:p-6 lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">
                  🆔 Support Our Entry — Unique Hackathon ID
                </span>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                  Giftcard Networking
                </span>
              </div>

              {/* Copyable ID Box */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/30 bg-black/50 p-3.5 sm:p-4">
                <code className="font-mono text-xl font-black tracking-wider text-white sm:text-3xl">
                  {HACKATHON_ID}
                </code>
                <button
                  type="button"
                  onClick={() => copyText(HACKATHON_ID, setCopiedId)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-neutral-950 transition hover:bg-emerald-400 active:scale-95"
                >
                  {copiedId ? (
                    <>
                      <Check className="h-4 w-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy ID
                    </>
                  )}
                </button>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-neutral-300">
                Copy <strong className="text-white">{HACKATHON_ID}</strong>, open{' '}
                <span className="break-all font-mono text-emerald-300">{BOT_HANDLE}</span>, and send it to
                record your support — then tap <strong className="text-white">Participate</strong>{' '}
                to claim your own ID and compete for the prize pool!
              </p>

              {/* Direct Link CTA */}
              <div className="mt-5 min-w-0 space-y-2.5">
                <a
                  href={DIRECT_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-emerald-500 px-4 py-3.5 text-center text-xs font-bold text-neutral-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110 active:scale-[0.99] sm:px-5 sm:text-sm"
                >
                  <Send className="h-4 w-4 shrink-0" />
                  <span>Open Direct Link in Telegram</span>
                  <ExternalLink className="h-4 w-4 shrink-0" />
                </a>

                <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs">
                  <span className="min-w-0 flex-1 truncate font-mono text-sky-300">{DIRECT_LINK}</span>
                  <button
                    type="button"
                    onClick={() => copyText(DIRECT_LINK, setCopiedLink)}
                    className="shrink-0 rounded-lg bg-white/10 px-2.5 py-1 font-medium text-neutral-200 hover:bg-white/20"
                  >
                    {copiedLink ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>

            <div className="min-w-0 flex flex-col justify-center rounded-3xl border border-white/10 bg-white/[0.03] p-4 text-xs leading-relaxed text-neutral-300 sm:p-6 lg:col-span-5">
              <h3 className="mb-3 text-base font-bold text-white">
                How to Enter Our Hackathon ID:
              </h3>
              <ul className="space-y-3">
                <li className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
                  <span className="block font-bold text-emerald-300">Option A — Via Direct Link (4 Steps)</span>
                  <span className="mt-1 block">
                    Click{' '}
                    <a
                      href={DIRECT_LINK}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-emerald-400/60 underline-offset-2 hover:text-white"
                    >
                      the Direct Link
                    </a>{' '}
                    → tap <strong>Enter Someone&apos;s Hackathon ID</strong> → send{' '}
                    <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-white">
                      {HACKATHON_ID}
                    </code>
                    .
                  </span>
                </li>
                <li className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-3">
                  <span className="block font-bold text-sky-300">Option B — Inside Telegram (6 Steps)</span>
                  <span className="mt-1 block">
                    Open Telegram → search{' '}
                    <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-sky-200">
                      {BOT_HANDLE}
                    </code>{' '}
                    → Start → Menu → <strong>/hakathon1</strong> →{' '}
                    <strong>Enter Someone&apos;s Hackathon ID</strong> → send{' '}
                    <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-white">
                      {HACKATHON_ID}
                    </code>
                    .
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Visual Step-by-Step Guide (Separate for Telegram vs Direct Link) */}
        <section className="mt-12">
          <div className="mb-6 flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-1 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                {mode === 'telegram' ? (
                  <>
                    <Bot className="h-4 w-4 text-sky-400" />
                    Opened via Telegram — Full 6-Step Guide
                  </>
                ) : (
                  <>
                    <Link2 className="h-4 w-4 text-emerald-400" />
                    Opened via Direct Link — Quick 4-Step Guide
                  </>
                )}
              </div>
              <h2 className="text-2xl font-bold text-white">
                {mode === 'telegram'
                  ? 'Step-by-Step Telegram Bot Guide (All 6 Screenshots)'
                  : 'Quick Direct Link Guide (4 Screenshots)'}
              </h2>
              <p className="mt-1 text-xs text-neutral-400">
                Detected environment:{' '}
                <span className="font-semibold text-neutral-200">
                  {detectedEnv === 'telegram' ? 'Telegram Mini App' : 'Direct Web Link'}
                </span>
                . Tap any screenshot to zoom in.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-neutral-400">Showing:</span>
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-semibold text-white">
                {visibleSteps.length} {visibleSteps.length === 1 ? 'Image' : 'Images'}
              </span>
            </div>
          </div>

          <div
            className={`grid gap-6 ${
              visibleSteps.length === 3
                ? 'sm:grid-cols-2 lg:grid-cols-3'
                : 'sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {visibleSteps.map((step) => (
              <article
                key={`${mode}-${step.id}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition hover:border-emerald-400/40 hover:bg-white/[0.05]"
              >
                <button
                  type="button"
                  onClick={() => setLightboxStep(step)}
                  className="relative aspect-[9/16] w-full overflow-hidden bg-black/50 text-left"
                >
                  <img
                    src={step.image}
                    alt={step.title}
                    className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
                    loading="lazy"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-black/75 px-3 py-1 text-xs font-bold text-emerald-300 backdrop-blur-sm">
                    {step.badge}
                  </span>
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-medium text-white opacity-90 backdrop-blur-sm">
                    <ZoomIn className="h-3.5 w-3.5" />
                    Zoom
                  </span>
                </button>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="text-sm font-bold text-white">{step.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-300">
                    {step.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-14 border-t border-white/10 pt-6 text-center text-xs text-neutral-400">
          <p>
            🎄 Christmas &amp; New Year Giftcard Networking Hackathon • Unique ID:{' '}
            <span className="font-mono font-semibold text-emerald-300">{HACKATHON_ID}</span> • Bot:{' '}
            <a
              href={DIRECT_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-300 hover:underline"
            >
              {BOT_HANDLE}
            </a>
          </p>
        </footer>
      </div>

      {/* Lightbox Modal for Screenshots */}
      {lightboxStep && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxStep(null)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-[#0c1712] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <span className="text-xs font-bold text-emerald-300">
                {lightboxStep.badge} — {lightboxStep.title}
              </span>
              <button
                type="button"
                onClick={() => setLightboxStep(null)}
                className="rounded-lg p-1 text-neutral-400 hover:bg-white/10 hover:text-white"
                aria-label="Close preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[75vh] overflow-y-auto bg-black p-2">
              <img
                src={lightboxStep.image}
                alt={lightboxStep.title}
                className="mx-auto w-full rounded-xl object-contain"
              />
            </div>
            <p className="border-t border-white/10 px-4 py-3 text-xs text-neutral-300">
              {lightboxStep.description}
            </p>
          </div>
        </div>
      )}
      {/* Playable Winter Carnival Mini-Game */}
      <WinterCarnivalGame
        isOpen={gameOpen}
        onClose={() => setGameOpen(false)}
        playerName={recipient || 'You'}
        hackathonId={HACKATHON_ID}
        directLink={DIRECT_LINK}
        botHandle={BOT_HANDLE}
      />
    </div>
  );
}
