'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Gift,
  Send,
  Shirt,
  Sparkles,
  Train,
  Trophy,
  Users,
  X,
} from 'lucide-react';

interface WinterCarnivalGameProps {
  isOpen: boolean;
  onClose: () => void;
  playerName?: string;
  hackathonId: string;
  directLink: string;
  botHandle: string;
}

interface Costume {
  id: string;
  name: string;
  emoji: string;
  hatColor: string;
  bodyColor: string;
  accentColor: string;
  boardColor: string;
}

const COSTUMES: Costume[] = [
  {
    id: 'santa',
    name: 'Santa Surfer',
    emoji: '🎅',
    hatColor: '#dc2626',
    bodyColor: '#ef4444',
    accentColor: '#fef2f2',
    boardColor: '#f59e0b',
  },
  {
    id: 'elf',
    name: 'Jingle Elf',
    emoji: '🧝',
    hatColor: '#16a34a',
    bodyColor: '#22c55e',
    accentColor: '#fde047',
    boardColor: '#ef4444',
  },
  {
    id: 'snowman',
    name: 'Frosty Surf',
    emoji: '⛄',
    hatColor: '#1e293b',
    bodyColor: '#f8fafc',
    accentColor: '#f97316',
    boardColor: '#38bdf8',
  },
  {
    id: 'reindeer',
    name: 'Rudolph Dash',
    emoji: '🦌',
    hatColor: '#92400e',
    bodyColor: '#b45309',
    accentColor: '#ef4444',
    boardColor: '#10b981',
  },
  {
    id: 'penguin',
    name: 'Arctic Penguin',
    emoji: '🐧',
    hatColor: '#0284c7',
    bodyColor: '#1e293b',
    accentColor: '#facc15',
    boardColor: '#ec4899',
  },
];

const BOT_NAMES = [
  'SnowyAarav',
  'ElfMaya',
  'FrostyLeo',
  'RudolphZara',
  'JingleDev',
  'CandyKiran',
  'ArcticNia',
  'SparkleSam',
  'WinterRiya',
  'TinselMax',
  'BlizzardAnanya',
  'CocoaEthan',
  'StarlightPriya',
  'MistletoeKai',
  'PineconeKabir',
];

const BOT_CHATS = [
  'Merry Christmas! 🎄',
  '3D Ice Surfing! 🏄',
  'Got a gift! 🎁',
  'Choo choo! 🚂',
  'Ferris wheel view! 🎡',
  'Happy New Year! ✨',
  'Love this carnival! ❄️',
  'Support BL-EVT-2683! 🔥',
];

const STORAGE_KEY = 'baylight_winter_carnival_save_v1';

interface SavedGameData {
  costumeId: string;
  highScore: number;
  totalGifts: number;
  ridesTaken: number;
}

const WORLD_W = 1600;
const WORLD_H = 1000;

const TRACK_CX = 800;
const TRACK_CY = 520;
const TRACK_RX = 560;
const TRACK_RY = 320;

const FERRIS_POS = { x: 420, y: 350, r: 96 };
const CAROUSEL_POS = { x: 1180, y: 350, r: 82 };

type RideType = 'none' | 'train' | 'ferris' | 'carousel';

interface Collectible {
  id: number;
  x: number;
  y: number;
  kind: 'gift' | 'star' | 'candy';
  emoji: string;
  points: number;
  bobOffset: number;
}

interface BotPlayer {
  id: number;
  name: string;
  x: number;
  y: number;
  costume: Costume;
  score: number;
  targetX: number;
  targetY: number;
  ride: RideType;
  rideTimer: number;
  rideSeatIndex: number;
  chat: string;
  chatTimer: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

interface SurfTrail {
  x: number;
  y: number;
  color: string;
  life: number;
}

interface SmokePuff {
  x: number;
  y: number;
  r: number;
  life: number;
}

function getTrainCarPos(angle: number, carIndex: number) {
  const carAngle = angle - carIndex * 0.22;
  return {
    x: TRACK_CX + Math.cos(carAngle) * TRACK_RX,
    y: TRACK_CY + Math.sin(carAngle) * TRACK_RY,
    heading: carAngle + Math.PI / 2,
  };
}

function getFerrisGondolaPos(wheelAngle: number, seatIdx: number) {
  const a = wheelAngle + (seatIdx * Math.PI * 2) / 6;
  return {
    x: FERRIS_POS.x + Math.cos(a) * (FERRIS_POS.r - 12),
    y: FERRIS_POS.y - 42 + Math.sin(a) * (FERRIS_POS.r - 12),
  };
}

function getCarouselHorsePos(spinAngle: number, seatIdx: number) {
  const a = spinAngle + (seatIdx * Math.PI * 2) / 6;
  return {
    x: CAROUSEL_POS.x + Math.cos(a) * (CAROUSEL_POS.r - 20),
    y: CAROUSEL_POS.y + Math.sin(a) * (CAROUSEL_POS.r - 28) * 0.62,
  };
}

const IN_GAME_DIRECT_STEPS = [
  {
    step: 'Step 1',
    img: './guide/direct-step1.jpg',
    title: 'Tap "Open Direct Link in Telegram"',
    desc: 'First, copy BL-EVT-2683 and tap "Open Direct Link in Telegram" above.',
  },
  {
    step: 'Step 2',
    img: './guide/step4.jpg',
    title: 'Tap "Enter Someone\'s Hackathon ID"',
    desc: 'In Telegram, tap the green "Enter Someone\'s Hackathon ID" button.',
  },
  {
    step: 'Step 3',
    img: './guide/step5.jpg',
    title: 'Enter BL-EVT-2683 & Send',
    desc: 'Type BL-EVT-2683 in the message box and tap Send.',
  },
  {
    step: 'Step 4',
    img: './guide/step6.jpg',
    title: 'Recorded! Tap Participate',
    desc: 'Your support is recorded! Now tap Participate in the bot to get your own Unique ID & claim hackathon rewards.',
  },
];

const IN_GAME_TELEGRAM_STEPS = [
  {
    step: 'Step 1',
    img: './guide/step1.jpg',
    title: 'Start @DecentralisedCommunity_Bot',
    desc: 'Search @DecentralisedCommunity_Bot in Telegram and tap Start Bot.',
  },
  {
    step: 'Step 2',
    img: './guide/step2.jpg',
    title: 'Open Menu',
    desc: 'Tap the blue Menu button at the bottom-left.',
  },
  {
    step: 'Step 3',
    img: './guide/step3.jpg',
    title: 'Select /hakathon1',
    desc: 'Tap "Hackathon 1: Giftcard Networking (/hakathon1)".',
  },
  {
    step: 'Step 4',
    img: './guide/step4.jpg',
    title: 'Tap "Enter Someone\'s Hackathon ID"',
    desc: 'In Telegram, tap the green "Enter Someone\'s Hackathon ID" button.',
  },
  {
    step: 'Step 5',
    img: './guide/step5.jpg',
    title: 'Enter BL-EVT-2683 & Send',
    desc: 'Type BL-EVT-2683 in the message box and tap Send.',
  },
  {
    step: 'Step 6',
    img: './guide/step6.jpg',
    title: 'Recorded! Tap Participate',
    desc: 'Your support is recorded! Now tap Participate in the bot to get your own Unique ID & claim hackathon rewards.',
  },
];

export default function WinterCarnivalGame({
  isOpen,
  onClose,
  playerName = 'You',
  hackathonId,
  directLink,
  botHandle,
}: WinterCarnivalGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const joystickBaseRef = useRef<HTMLDivElement | null>(null);

  const [selectedCostumeId, setSelectedCostumeId] = useState<string>('santa');
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [giftsCollected, setGiftsCollected] = useState<number>(0);
  const [totalSavedGifts, setTotalSavedGifts] = useState<number>(0);
  const [currentRide, setCurrentRide] = useState<RideType>('none');
  const [nearbyRide, setNearbyRide] = useState<RideType>('none');
  const [leaderboard, setLeaderboard] = useState<
    { name: string; score: number; emoji: string; isYou?: boolean }[]
  >([]);
  const [showCostumePicker, setShowCostumePicker] = useState<boolean>(false);
  const [showSupportModal, setShowSupportModal] = useState<boolean>(false);
  const [guideMode, setGuideMode] = useState<'direct' | 'telegram'>('direct');
  const [copiedId, setCopiedId] = useState<boolean>(false);
  const [joystickKnob, setJoystickKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isOnline, setIsOnline] = useState<boolean>(true);

  const keysRef = useRef<Record<string, boolean>>({});
  const isOnlineRef = useRef<boolean>(true);
  const joyVecRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const joyActiveRef = useRef<boolean>(false);
  const costumeRef = useRef<Costume>(COSTUMES[0]);
  const playerRideRef = useRef<RideType>('none');
  const actionTriggerRef = useRef<boolean>(false);
  const saveRef = useRef<SavedGameData>({
    costumeId: 'santa',
    highScore: 0,
    totalGifts: 0,
    ridesTaken: 0,
  });

  // Track browser online/offline status: show simulated players only when online
  useEffect(() => {
    const syncOnline = () => {
      const online = typeof navigator !== 'undefined' ? navigator.onLine : true;
      isOnlineRef.current = online;
      setIsOnline(online);
    };
    syncOnline();
    window.addEventListener('online', syncOnline);
    window.addEventListener('offline', syncOnline);
    return () => {
      window.removeEventListener('online', syncOnline);
      window.removeEventListener('offline', syncOnline);
    };
  }, []);

  // Load saved local progress once
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedGameData>;
        const cid = parsed.costumeId && COSTUMES.some((c) => c.id === parsed.costumeId) ? parsed.costumeId : 'santa';
        saveRef.current = {
          costumeId: cid,
          highScore: Number(parsed.highScore) || 0,
          totalGifts: Number(parsed.totalGifts) || 0,
          ridesTaken: Number(parsed.ridesTaken) || 0,
        };
        setSelectedCostumeId(cid);
        setHighScore(saveRef.current.highScore);
        setTotalSavedGifts(saveRef.current.totalGifts);
      }
    } catch {}
  }, []);

  const persistSave = (patch: Partial<SavedGameData>) => {
    saveRef.current = { ...saveRef.current, ...patch };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveRef.current));
    } catch {}
  };

  useEffect(() => {
    const found = COSTUMES.find((c) => c.id === selectedCostumeId) || COSTUMES[0];
    costumeRef.current = found;
    persistSave({ costumeId: found.id });
  }, [selectedCostumeId]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current[k] = true;
      if (k === 'e' || k === ' ') {
        actionTriggerRef.current = true;
      }
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();

    const player = {
      x: 800,
      y: 620,
      score: 0,
      gifts: 0,
      rideSeat: 1,
      rideBonusTimer: 0,
      bobPhase: 0,
    };
    playerRideRef.current = 'none';
    setScore(0);
    setGiftsCollected(0);
    setCurrentRide('none');

    let nextGiftId = 1;
    const makeGift = (): Collectible => {
      const roll = Math.random();
      const kind = roll > 0.85 ? 'star' : roll > 0.6 ? 'candy' : 'gift';
      return {
        id: nextGiftId++,
        x: 120 + Math.random() * (WORLD_W - 240),
        y: 120 + Math.random() * (WORLD_H - 240),
        kind,
        emoji: kind === 'star' ? '⭐' : kind === 'candy' ? '🍬' : '🎁',
        points: kind === 'star' ? 25 : kind === 'candy' ? 15 : 10,
        bobOffset: Math.random() * Math.PI * 2,
      };
    };
    const collectibles: Collectible[] = Array.from({ length: 34 }, makeGift);

    const bots: BotPlayer[] = BOT_NAMES.map((name, i) => {
      const startRide: RideType =
        i === 0 || i === 1 ? 'train' : i === 2 ? 'ferris' : i === 3 ? 'carousel' : 'none';
      return {
        id: i + 1,
        name,
        x: 200 + Math.random() * (WORLD_W - 400),
        y: 180 + Math.random() * (WORLD_H - 360),
        costume: COSTUMES[i % COSTUMES.length],
        score: Math.floor(Math.random() * 90) + 20,
        targetX: 200 + Math.random() * (WORLD_W - 400),
        targetY: 180 + Math.random() * (WORLD_H - 360),
        ride: startRide,
        rideTimer: 5 + Math.random() * 10,
        rideSeatIndex: i % 5,
        chat: Math.random() > 0.65 ? BOT_CHATS[i % BOT_CHATS.length] : '',
        chatTimer: 2 + Math.random() * 4,
      };
    });

    const trees = [
      { x: 180, y: 210, scale: 1.15 },
      { x: 250, y: 760, scale: 1.0 },
      { x: 600, y: 220, scale: 1.2 },
      { x: 1000, y: 210, scale: 1.1 },
      { x: 1380, y: 220, scale: 1.25 },
      { x: 1420, y: 760, scale: 1.05 },
      { x: 640, y: 790, scale: 1.1 },
      { x: 960, y: 790, scale: 1.0 },
      { x: 800, y: 340, scale: 1.35 },
    ];

    const speedPads = [
      { x: 800, y: 730 },
      { x: 520, y: 520 },
      { x: 1080, y: 520 },
    ];

    const snowflakes = Array.from({ length: 75 }, () => ({
      x: Math.random() * WORLD_W,
      y: Math.random() * WORLD_H,
      r: 1.5 + Math.random() * 2.8,
      speed: 20 + Math.random() * 30,
    }));

    const trails: SurfTrail[] = [];
    const floats: FloatingText[] = [];
    const smokePuffs: SmokePuff[] = [];

    let trainAngle = 0;
    let ferrisAngle = 0;
    let carouselAngle = 0;
    let hudSyncCounter = 0;
    let smokeTimer = 0;

    // 3D-extruded Christmas tree
    const draw3DTree = (tx: number, ty: number, scale: number, tSec: number) => {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.scale(scale, scale);

      // Ground shadow
      ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
      ctx.beginPath();
      ctx.ellipse(8, 16, 30, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3D Trunk cylinder
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-7, 2, 14, 16);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(0, 2, 7, 16);

      // 3 stacked 3D foliage cones
      const tiers = [
        { y: 6, w: 30, h: 28, light: '#16a34a', dark: '#14532d' },
        { y: -12, w: 24, h: 26, light: '#22c55e', dark: '#15803d' },
        { y: -28, w: 17, h: 24, light: '#4ade80', dark: '#16a34a' },
      ];
      for (const tier of tiers) {
        // Left lit side
        ctx.fillStyle = tier.light;
        ctx.beginPath();
        ctx.moveTo(-tier.w, tier.y);
        ctx.lineTo(0, tier.y - tier.h);
        ctx.lineTo(0, tier.y + 4);
        ctx.closePath();
        ctx.fill();
        // Right shaded side for 3D depth
        ctx.fillStyle = tier.dark;
        ctx.beginPath();
        ctx.moveTo(0, tier.y - tier.h);
        ctx.lineTo(tier.w, tier.y);
        ctx.lineTo(0, tier.y + 4);
        ctx.closePath();
        ctx.fill();
      }

      // Twinkling star on top
      const pulse = 0.85 + Math.sin(tSec * 4 + tx) * 0.2;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, -54, 5.5 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    // 3D-shaded Character with surfboard & depth
    const draw3DCharacter = (
      x: number,
      y: number,
      costume: Costume,
      label: string,
      isYou: boolean,
      onBoard: boolean,
      bobOffset: number,
      chat?: string
    ) => {
      ctx.save();
      ctx.translate(x, y + bobOffset);

      // Ground shadow
      ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
      ctx.beginPath();
      ctx.ellipse(3, 19 - bobOffset, 15, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3D Surfboard with rim & gloss
      if (onBoard) {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.ellipse(0, 16, 22, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = costume.boardColor;
        ctx.beginPath();
        ctx.ellipse(0, 14, 21, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // 3D Torso with shaded right edge
      const bodyGrad = ctx.createLinearGradient(-11, 0, 11, 0);
      bodyGrad.addColorStop(0, costume.bodyColor);
      bodyGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = costume.bodyColor;
      ctx.beginPath();
      ctx.roundRect(-11, -5, 22, 19, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      ctx.roundRect(1, -5, 10, 19, [0, 7, 7, 0]);
      ctx.fill();

      // Belt / Scarf
      ctx.fillStyle = costume.accentColor;
      ctx.fillRect(-11, 3, 22, 4);

      // 3D Sphere Head
      const headGrad = ctx.createRadialGradient(-3, -14, 2, 0, -11, 10);
      headGrad.addColorStop(0, '#fef3c7');
      headGrad.addColorStop(1, '#f59e0b');
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.arc(0, -11, 9.5, 0, Math.PI * 2);
      ctx.fill();

      // 3D Cone Hat
      ctx.fillStyle = costume.hatColor;
      ctx.beginPath();
      ctx.moveTo(-11, -15);
      ctx.lineTo(11, -15);
      ctx.lineTo(2, -28);
      ctx.closePath();
      ctx.fill();

      // Pom-pom
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(2, -29, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Nameplate
      ctx.font = isYou ? 'bold 12px sans-serif' : '600 11px sans-serif';
      ctx.textAlign = 'center';
      const tw = ctx.measureText(label).width + 12;
      ctx.fillStyle = isYou ? 'rgba(16, 185, 129, 0.92)' : 'rgba(15, 23, 42, 0.78)';
      ctx.beginPath();
      ctx.roundRect(-tw / 2, -48, tw, 17, 6);
      ctx.fill();
      ctx.fillStyle = isYou ? '#052e16' : '#f8fafc';
      ctx.fillText(label, 0, -35);

      if (chat) {
        ctx.font = '600 11px sans-serif';
        const cw = ctx.measureText(chat).width + 14;
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.beginPath();
        ctx.roundRect(-cw / 2, -71, cw, 20, 8);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillText(chat, 0, -57);
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== Math.floor(rect.width) || canvas.height !== Math.floor(rect.height)) {
        canvas.width = Math.max(300, Math.floor(rect.width));
        canvas.height = Math.max(240, Math.floor(rect.height));
      }

      trainAngle += dt * 0.42;
      ferrisAngle += dt * 0.55;
      carouselAngle += dt * 1.1;
      player.bobPhase += dt * 6;

      // Train steam puffs
      smokeTimer += dt;
      if (smokeTimer > 0.18) {
        smokeTimer = 0;
        const eng = getTrainCarPos(trainAngle, 0);
        smokePuffs.push({ x: eng.x, y: eng.y - 26, r: 5, life: 1.0 });
      }
      for (let i = smokePuffs.length - 1; i >= 0; i--) {
        smokePuffs[i].y -= 24 * dt;
        smokePuffs[i].r += 8 * dt;
        smokePuffs[i].life -= dt * 0.85;
        if (smokePuffs[i].life <= 0) smokePuffs.splice(i, 1);
      }

      // Combine Keyboard + Analog Joystick vector
      const keys = keysRef.current;
      let moveX = joyVecRef.current.x;
      let moveY = joyVecRef.current.y;
      if (keys['arrowleft'] || keys['a']) moveX -= 1;
      if (keys['arrowright'] || keys['d']) moveX += 1;
      if (keys['arrowup'] || keys['w']) moveY -= 1;
      if (keys['arrowdown'] || keys['s']) moveY += 1;

      const mag = Math.hypot(moveX, moveY);
      if (mag > 1) {
        moveX /= mag;
        moveY /= mag;
      }

      if (playerRideRef.current === 'none') {
        let speed = 275;
        for (const pad of speedPads) {
          if (Math.hypot(player.x - pad.x, player.y - pad.y) < 40) {
            speed = 460;
          }
        }
        if (mag > 0.08) {
          player.x = Math.max(40, Math.min(WORLD_W - 40, player.x + moveX * speed * dt));
          player.y = Math.max(50, Math.min(WORLD_H - 40, player.y + moveY * speed * dt));
          trails.push({
            x: player.x,
            y: player.y + 15,
            color: costumeRef.current.boardColor,
            life: 0.45,
          });
        }
      } else {
        if (playerRideRef.current === 'train') {
          const pos = getTrainCarPos(trainAngle, 1);
          player.x = pos.x;
          player.y = pos.y - 8;
        } else if (playerRideRef.current === 'ferris') {
          const pos = getFerrisGondolaPos(ferrisAngle, player.rideSeat);
          player.x = pos.x;
          player.y = pos.y;
        } else if (playerRideRef.current === 'carousel') {
          const pos = getCarouselHorsePos(carouselAngle, player.rideSeat);
          player.x = pos.x;
          player.y = pos.y;
        }
        player.rideBonusTimer += dt;
        if (player.rideBonusTimer >= 2.0) {
          player.rideBonusTimer = 0;
          player.score += 5;
          setScore(player.score);
          if (player.score > saveRef.current.highScore) {
            setHighScore(player.score);
            persistSave({ highScore: player.score });
          }
          floats.push({
            x: player.x,
            y: player.y - 32,
            text: '+5 Ride Joy!',
            color: '#fde047',
            life: 1.0,
          });
        }
      }

      // Nearby ride detection
      let near: RideType = 'none';
      const trainEnginePos = getTrainCarPos(trainAngle, 0);
      const trainCar1Pos = getTrainCarPos(trainAngle, 1);
      if (
        Math.hypot(player.x - trainEnginePos.x, player.y - trainEnginePos.y) < 100 ||
        Math.hypot(player.x - trainCar1Pos.x, player.y - trainCar1Pos.y) < 100
      ) {
        near = 'train';
      } else if (Math.hypot(player.x - FERRIS_POS.x, player.y - (FERRIS_POS.y + 70)) < 105) {
        near = 'ferris';
      } else if (Math.hypot(player.x - CAROUSEL_POS.x, player.y - (CAROUSEL_POS.y + 50)) < 105) {
        near = 'carousel';
      }

      if (actionTriggerRef.current) {
        actionTriggerRef.current = false;
        if (playerRideRef.current !== 'none') {
          playerRideRef.current = 'none';
          player.y += 45;
          setCurrentRide('none');
        } else if (near !== 'none') {
          playerRideRef.current = near;
          player.rideBonusTimer = 0;
          setCurrentRide(near);
          persistSave({ ridesTaken: saveRef.current.ridesTaken + 1 });
          floats.push({
            x: player.x,
            y: player.y - 36,
            text:
              near === 'train'
                ? '🚂 All Aboard!'
                : near === 'ferris'
                  ? '🎡 Enjoy the View!'
                  : '🎠 Wheee!',
            color: '#6ee7b7',
            life: 1.2,
          });
        }
      }

      // Collectibles
      for (let i = collectibles.length - 1; i >= 0; i--) {
        const c = collectibles[i];
        if (Math.hypot(player.x - c.x, player.y - c.y) < 36) {
          player.score += c.points;
          player.gifts += 1;
          setScore(player.score);
          setGiftsCollected(player.gifts);
          const newTotal = saveRef.current.totalGifts + 1;
          setTotalSavedGifts(newTotal);
          const newBest = Math.max(saveRef.current.highScore, player.score);
          setHighScore(newBest);
          persistSave({ totalGifts: newTotal, highScore: newBest });

          floats.push({
            x: c.x,
            y: c.y - 18,
            text: `+${c.points} ${c.emoji}`,
            color: '#34d399',
            life: 1.0,
          });
          collectibles.splice(i, 1);
          collectibles.push(makeGift());
        }
      }

      // Update bots only when online
      if (isOnlineRef.current) {
        for (const bot of bots) {
          bot.chatTimer -= dt;
          if (bot.chatTimer <= 0) {
            if (bot.chat) {
              bot.chat = '';
              bot.chatTimer = 4 + Math.random() * 6;
            } else {
              bot.chat = BOT_CHATS[Math.floor(Math.random() * BOT_CHATS.length)];
              bot.chatTimer = 2.8;
            }
          }

          if (bot.ride !== 'none') {
            bot.rideTimer -= dt;
            if (bot.ride === 'train') {
              const p = getTrainCarPos(trainAngle, (bot.rideSeatIndex % 3) + 1);
              bot.x = p.x;
              bot.y = p.y - 8;
            } else if (bot.ride === 'ferris') {
              const p = getFerrisGondolaPos(ferrisAngle, bot.rideSeatIndex);
              bot.x = p.x;
              bot.y = p.y;
            } else if (bot.ride === 'carousel') {
              const p = getCarouselHorsePos(carouselAngle, bot.rideSeatIndex);
              bot.x = p.x;
              bot.y = p.y;
            }
            if (bot.rideTimer <= 0) {
              bot.ride = 'none';
              bot.y += 50;
              bot.targetX = 180 + Math.random() * (WORLD_W - 360);
              bot.targetY = 180 + Math.random() * (WORLD_H - 360);
            }
            continue;
          }

          const dx = bot.targetX - bot.x;
          const dy = bot.targetY - bot.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 24) {
            const roll = Math.random();
            if (roll < 0.08) {
              bot.ride = 'train';
              bot.rideTimer = 7 + Math.random() * 7;
            } else if (roll < 0.14) {
              bot.ride = 'ferris';
              bot.rideTimer = 6 + Math.random() * 6;
            } else if (roll < 0.2) {
              bot.ride = 'carousel';
              bot.rideTimer = 6 + Math.random() * 6;
            } else {
              const g = collectibles[Math.floor(Math.random() * collectibles.length)];
              bot.targetX = g ? g.x : 200 + Math.random() * (WORLD_W - 400);
              bot.targetY = g ? g.y : 200 + Math.random() * (WORLD_H - 400);
            }
          } else {
            const bSpeed = 145 + (bot.id % 4) * 16;
            bot.x += (dx / dist) * bSpeed * dt;
            bot.y += (dy / dist) * bSpeed * dt;
            if (Math.random() < 0.3) {
              trails.push({
                x: bot.x,
                y: bot.y + 15,
                color: bot.costume.boardColor,
                life: 0.35,
              });
            }
          }

          for (let i = collectibles.length - 1; i >= 0; i--) {
            const c = collectibles[i];
            if (Math.hypot(bot.x - c.x, bot.y - c.y) < 28) {
              bot.score += c.points;
              collectibles.splice(i, 1);
              collectibles.push(makeGift());
              break;
            }
          }
        }
      }

      for (let i = trails.length - 1; i >= 0; i--) {
        trails[i].life -= dt;
        if (trails[i].life <= 0) trails.splice(i, 1);
      }
      for (let i = floats.length - 1; i >= 0; i--) {
        floats[i].y -= 28 * dt;
        floats[i].life -= dt;
        if (floats[i].life <= 0) floats.splice(i, 1);
      }
      for (const s of snowflakes) {
        s.y += s.speed * dt;
        if (s.y > WORLD_H) {
          s.y = -10;
          s.x = Math.random() * WORLD_W;
        }
      }

      hudSyncCounter += dt;
      if (hudSyncCounter >= 0.2) {
        hudSyncCounter = 0;
        setNearbyRide(near);
        const top = [
          {
            name: playerName || 'You',
            score: player.score,
            emoji: costumeRef.current.emoji,
            isYou: true,
          },
          ...(isOnlineRef.current
            ? bots.map((b) => ({ name: b.name, score: b.score, emoji: b.costume.emoji }))
            : []),
        ]
          .sort((a, b) => b.score - a.score)
          .slice(0, 5);
        setLeaderboard(top);
      }

      // --- 3D-DEPTH RENDERING ---
      const camX = Math.max(0, Math.min(WORLD_W - canvas.width, player.x - canvas.width / 2));
      const camY = Math.max(0, Math.min(WORLD_H - canvas.height, player.y - canvas.height / 2));

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(-camX, -camY);

      // 3D Snowy Horizon & Ground
      const bgGrad = ctx.createLinearGradient(0, 0, 0, WORLD_H);
      bgGrad.addColorStop(0, '#071626');
      bgGrad.addColorStop(0.35, '#0f2942');
      bgGrad.addColorStop(1, '#143854');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);

      // Perspective 3D grid lines on ice
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.06)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= WORLD_W; gx += 120) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, WORLD_H);
        ctx.stroke();
      }
      for (let gy = 0; gy <= WORLD_H; gy += 90) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(WORLD_W, gy);
        ctx.stroke();
      }

      // Glossy 3D Ice Rink center
      const iceGrad = ctx.createRadialGradient(TRACK_CX, TRACK_CY, 60, TRACK_CX, TRACK_CY, TRACK_RX);
      iceGrad.addColorStop(0, 'rgba(125, 211, 252, 0.16)');
      iceGrad.addColorStop(1, 'rgba(125, 211, 252, 0.03)');
      ctx.fillStyle = iceGrad;
      ctx.beginPath();
      ctx.ellipse(TRACK_CX, TRACK_CY, TRACK_RX - 50, TRACK_RY - 45, 0, 0, Math.PI * 2);
      ctx.fill();

      // Speed boost pads
      for (const pad of speedPads) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.beginPath();
        ctx.ellipse(pad.x, pad.y, 36, 19, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚡ BOOST', pad.x, pad.y + 4);
      }

      // 3D Raised Train Track
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.ellipse(TRACK_CX, TRACK_CY + 4, TRACK_RX, TRACK_RY, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.ellipse(TRACK_CX, TRACK_CY, TRACK_RX, TRACK_RY, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 12]);
      ctx.stroke();
      ctx.setLineDash([]);

      // 3D Ferris Wheel
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
      ctx.beginPath();
      ctx.ellipse(FERRIS_POS.x, FERRIS_POS.y + 82, 65, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(FERRIS_POS.x - 48, FERRIS_POS.y + 78);
      ctx.lineTo(FERRIS_POS.x, FERRIS_POS.y - 42);
      ctx.lineTo(FERRIS_POS.x + 48, FERRIS_POS.y + 78);
      ctx.stroke();

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(FERRIS_POS.x, FERRIS_POS.y - 42, FERRIS_POS.r - 12, 0, Math.PI * 2);
      ctx.stroke();

      for (let s = 0; s < 6; s++) {
        const gp = getFerrisGondolaPos(ferrisAngle, s);
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(FERRIS_POS.x, FERRIS_POS.y - 42);
        ctx.lineTo(gp.x, gp.y);
        ctx.stroke();
        ctx.fillStyle = s % 2 === 0 ? '#dc2626' : '#059669';
        ctx.beginPath();
        ctx.roundRect(gp.x - 16, gp.y - 6, 32, 20, 7);
        ctx.fill();
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🎡 North Pole Ferris Wheel', FERRIS_POS.x, FERRIS_POS.y + 102);
      ctx.restore();

      // 3D Carousel
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
      ctx.beginPath();
      ctx.ellipse(CAROUSEL_POS.x, CAROUSEL_POS.y + 22, CAROUSEL_POS.r + 8, CAROUSEL_POS.r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
      ctx.beginPath();
      ctx.ellipse(CAROUSEL_POS.x, CAROUSEL_POS.y + 10, CAROUSEL_POS.r, CAROUSEL_POS.r * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Center 3D pillar
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(CAROUSEL_POS.x - 8, CAROUSEL_POS.y - 45, 16, 55);

      // 3D Cone Roof
      ctx.fillStyle = '#be123c';
      ctx.beginPath();
      ctx.moveTo(CAROUSEL_POS.x - CAROUSEL_POS.r, CAROUSEL_POS.y - 42);
      ctx.lineTo(CAROUSEL_POS.x + CAROUSEL_POS.r, CAROUSEL_POS.y - 42);
      ctx.lineTo(CAROUSEL_POS.x, CAROUSEL_POS.y - 102);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#9f1239';
      ctx.beginPath();
      ctx.moveTo(CAROUSEL_POS.x, CAROUSEL_POS.y - 102);
      ctx.lineTo(CAROUSEL_POS.x + CAROUSEL_POS.r, CAROUSEL_POS.y - 42);
      ctx.lineTo(CAROUSEL_POS.x, CAROUSEL_POS.y - 42);
      ctx.closePath();
      ctx.fill();

      for (let h = 0; h < 6; h++) {
        const hp = getCarouselHorsePos(carouselAngle, h);
        ctx.fillStyle = h % 2 === 0 ? '#fde047' : '#ffffff';
        ctx.beginPath();
        ctx.arc(hp.x, hp.y, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fecdd3';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🎠 Reindeer Carousel', CAROUSEL_POS.x, CAROUSEL_POS.y + 82);
      ctx.restore();

      // Surf trails
      for (const tr of trails) {
        ctx.globalAlpha = Math.max(0, tr.life * 1.4);
        ctx.fillStyle = tr.color;
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 3D Holiday Express Train
      for (let c = 3; c >= 0; c--) {
        const tp = getTrainCarPos(trainAngle, c);
        ctx.save();
        ctx.translate(tp.x, tp.y);
        ctx.rotate(tp.heading);
        // 3D drop shadow
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.roundRect(-14, -20, 34, 50, 9);
        ctx.fill();
        // Car body
        ctx.fillStyle = c === 0 ? '#dc2626' : c % 2 === 1 ? '#16a34a' : '#eab308';
        ctx.beginPath();
        ctx.roundRect(-17, -25, 34, 50, 9);
        ctx.fill();
        // 3D roof highlight
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath();
        ctx.roundRect(-13, -21, 26, 42, 6);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        if (c === 0) {
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(0, -25, 6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Smoke puffs
      for (const sp of smokePuffs) {
        ctx.globalAlpha = Math.max(0, sp.life * 0.55);
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Collectibles
      const timeSec = now / 1000;
      for (const c of collectibles) {
        const bob = Math.sin(timeSec * 3.5 + c.bobOffset) * 5;
        ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
        ctx.beginPath();
        ctx.ellipse(c.x, c.y + 12, 11, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(c.emoji, c.x, c.y + bob);
      }

      // Depth-sort Trees, Bots (only when online), and Player by Y for true 3D occlusion!
      const renderables: { y: number; draw: () => void }[] = [
        ...trees.map((t) => ({
          y: t.y + 12,
          draw: () => draw3DTree(t.x, t.y, t.scale, timeSec),
        })),
        ...(isOnlineRef.current
          ? bots.map((bot) => ({
              y: bot.y,
              draw: () =>
                draw3DCharacter(
                  bot.x,
                  bot.y,
                  bot.costume,
                  bot.name,
                  false,
                  bot.ride === 'none',
                  Math.sin(timeSec * 4 + bot.id) * 2,
                  bot.chat
                ),
            }))
          : []),
        {
          y: player.y,
          draw: () =>
            draw3DCharacter(
              player.x,
              player.y,
              costumeRef.current,
              `${playerName || 'You'} (${costumeRef.current.emoji})`,
              true,
              playerRideRef.current === 'none',
              playerRideRef.current === 'none' ? Math.sin(player.bobPhase) * 2.5 : 0
            ),
        },
      ];
      renderables.sort((a, b) => a.y - b.y);
      for (const r of renderables) r.draw();

      // Floating score text
      for (const f of floats) {
        ctx.globalAlpha = Math.max(0, f.life);
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
      }
      ctx.globalAlpha = 1;

      // Snowflakes
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (const s of snowflakes) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isOpen, playerName]);

  if (!isOpen) return null;

  // Analog Joystick Pointer Handlers
  const updateJoystickFromPointer = (clientX: number, clientY: number) => {
    const base = joystickBaseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width / 2 - 14;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setJoystickKnob({ x: dx, y: dy });
    joyVecRef.current = { x: dx / maxR, y: dy / maxR };
  };

  const resetJoystick = () => {
    joyActiveRef.current = false;
    setJoystickKnob({ x: 0, y: 0 });
    joyVecRef.current = { x: 0, y: 0 };
  };

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(hackathonId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {}
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#061019] text-white select-none">
      {/* Top Game HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-black/70 px-3 py-2 backdrop-blur-md sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300 sm:text-xs">
            🎄 3D Winter Carnival
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-sky-300 sm:text-xs">
            <Users className="h-3.5 w-3.5" />
            {isOnline ? '16 Surfing' : 'Offline Solo'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
          <div className="inline-flex items-center gap-1 rounded-xl border border-amber-400/30 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200 sm:text-xs">
            <Gift className="h-3.5 w-3.5" />
            {giftsCollected} <span className="hidden sm:inline">(Total: {totalSavedGifts})</span>
          </div>
          <div className="inline-flex items-center gap-1 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-200 sm:text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            {score} <span className="hidden sm:inline">(Best: {highScore})</span>
          </div>
          <button
            type="button"
            onClick={() => setShowSupportModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-emerald-400 to-sky-400 px-3 py-1 text-[11px] font-black text-neutral-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110 active:scale-95 sm:text-xs"
          >
            <Trophy className="h-3.5 w-3.5" />
            <span>Claim Reward &amp; Join</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCostumePicker((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold hover:bg-white/20 sm:text-xs"
          >
            <Shirt className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Costume</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-xl bg-rose-500/20 px-2.5 py-1 text-[11px] font-bold text-rose-200 hover:bg-rose-500/35 sm:text-xs"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Playable Canvas Container */}
      <div className="relative flex-1 overflow-hidden">
        <canvas ref={canvasRef} className="block h-full w-full" />

        {/* Costume Picker Drawer */}
        {showCostumePicker && (
          <div className="absolute left-3 top-3 z-20 w-60 rounded-2xl border border-white/15 bg-slate-950/90 p-3 shadow-2xl backdrop-blur-md">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
              Choose Christmas Costume
            </p>
            <div className="space-y-1.5">
              {COSTUMES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedCostumeId(c.id);
                    setShowCostumePicker(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    selectedCostumeId === c.id
                      ? 'bg-emerald-500 text-neutral-950'
                      : 'bg-white/5 text-neutral-200 hover:bg-white/15'
                  }`}
                >
                  <span>
                    {c.emoji} {c.name}
                  </span>
                  {selectedCostumeId === c.id && <span>Saved</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Mini Leaderboard */}
        <div className="pointer-events-none absolute right-3 top-3 hidden w-48 rounded-2xl border border-white/10 bg-black/55 p-3 backdrop-blur-md sm:block">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
            <Trophy className="h-3.5 w-3.5" />
            Park Leaderboard
          </div>
          <div className="space-y-1 text-[11px]">
            {leaderboard.map((entry, idx) => (
              <div
                key={`${entry.name}-${idx}`}
                className={`flex items-center justify-between rounded px-1.5 py-0.5 ${
                  entry.isYou ? 'bg-emerald-500/25 font-bold text-emerald-200' : 'text-neutral-200'
                }`}
              >
                <span className="truncate">
                  {idx + 1}. {entry.emoji} {entry.name}
                </span>
                <span className="font-mono">{entry.score}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Ride / Hop On / Hop Off Button */}
        {(nearbyRide !== 'none' || currentRide !== 'none') && (
          <div className="absolute bottom-6 right-4 z-20 sm:bottom-8 sm:left-1/2 sm:right-auto sm:-translate-x-1/2">
            <button
              type="button"
              onClick={() => {
                actionTriggerRef.current = true;
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-4 py-3 text-xs font-black text-neutral-950 shadow-xl shadow-amber-500/30 transition hover:bg-amber-300 active:scale-95 sm:px-5 sm:text-sm"
            >
              <Train className="h-4 w-4" />
              {currentRide !== 'none'
                ? 'Hop Off Ride'
                : nearbyRide === 'train'
                  ? '🚂 Sit in Train'
                  : nearbyRide === 'ferris'
                    ? '🎡 Ride Ferris'
                    : '🎠 Ride Carousel'}
            </button>
          </div>
        )}

        {/* Analog Virtual Joystick (Touch + Mouse Drag — works on Mobile & Desktop!) */}
        <div
          ref={joystickBaseRef}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            joyActiveRef.current = true;
            updateJoystickFromPointer(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (joyActiveRef.current) {
              updateJoystickFromPointer(e.clientX, e.clientY);
            }
          }}
          onPointerUp={resetJoystick}
          onPointerCancel={resetJoystick}
          className="touch-none absolute bottom-5 left-5 z-20 flex h-28 w-28 items-center justify-center rounded-full border-2 border-white/25 bg-black/45 shadow-2xl backdrop-blur-md"
        >
          <div
            className="pointer-events-none flex h-12 w-12 items-center justify-center rounded-full border border-white/50 bg-gradient-to-br from-emerald-400 to-sky-400 shadow-lg"
            style={{
              transform: `translate(${joystickKnob.x}px, ${joystickKnob.y}px)`,
            }}
          >
            <span className="text-lg">{costumeRef.current.emoji}</span>
          </div>
        </div>

        {/* Controls Hint (Desktop) */}
        <div className="pointer-events-none absolute bottom-3 right-3 hidden rounded-xl border border-white/10 bg-black/55 px-3 py-2 text-[11px] text-neutral-300 backdrop-blur-md sm:block">
          Joystick / WASD to Surf • <strong className="text-amber-300">E / Space</strong> for Rides •
          Saved Locally Offline ✅
        </div>
      </div>

      {/* In-Game Claim Reward, Participate & Support Modal with Screenshots */}
      {showSupportModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-4"
          onClick={() => setShowSupportModal(false)}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-emerald-400/35 bg-[#081711] p-4 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                  🏆 Score: {score} • Gifts: {giftsCollected}
                </span>
                <h3 className="mt-1.5 text-lg font-extrabold text-white sm:text-xl">
                  🎁 Claim Your Reward &amp; Join the Hackathon!
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSupportModal(false)}
                className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs text-neutral-200">
              <p className="leading-relaxed text-neutral-300">
                Support our entry by entering{' '}
                <strong className="text-emerald-300">{hackathonId}</strong> in{' '}
                <span className="font-mono text-sky-300">{botHandle}</span> — then tap{' '}
                <strong className="text-white">Participate</strong> inside the bot to get your own
                Unique Hackathon ID and compete for bounty prize pools, paid tech roles,
                internships, and verified certificates!
              </p>

              {/* Copy ID + Direct Link */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-400/30 bg-black/50 p-3">
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                      Unique Hackathon ID
                    </span>
                    <code className="font-mono text-lg font-black text-white">{hackathonId}</code>
                  </div>
                  <button
                    type="button"
                    onClick={copyId}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-neutral-950"
                  >
                    {copiedId ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedId ? 'Copied!' : 'Copy ID'}
                  </button>
                </div>

                <a
                  href={directLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-emerald-500 px-4 py-3 text-center text-xs font-black text-neutral-950 shadow-lg transition hover:brightness-110 sm:text-sm"
                >
                  <Send className="h-4 w-4 shrink-0" />
                  <span>Open Direct Link in Telegram</span>
                  <ExternalLink className="h-4 w-4 shrink-0" />
                </a>
              </div>

              {/* Direct Link raw copyable display */}
              <div className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-[11px] font-mono text-sky-300 break-all">
                🔗 Direct Link: {directLink}
              </div>

              {/* Screenshot Guide Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <h4 className="text-sm font-bold text-white">
                  📸 Exact Steps to Support &amp; Participate:
                </h4>
                <div className="flex gap-1 rounded-xl border border-white/10 bg-black/40 p-1 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setGuideMode('direct')}
                    className={`rounded-lg px-2.5 py-1 font-semibold ${
                      guideMode === 'direct' ? 'bg-emerald-500/25 text-emerald-200' : 'text-neutral-400'
                    }`}
                  >
                    Direct Link (4 Steps)
                  </button>
                  <button
                    type="button"
                    onClick={() => setGuideMode('telegram')}
                    className={`rounded-lg px-2.5 py-1 font-semibold ${
                      guideMode === 'telegram' ? 'bg-sky-500/25 text-sky-200' : 'text-neutral-400'
                    }`}
                  >
                    Full Telegram (6 Steps)
                  </button>
                </div>
              </div>

              {/* Screenshots Grid */}
              <div className="grid gap-3 sm:grid-cols-3">
                {(guideMode === 'direct' ? IN_GAME_DIRECT_STEPS : IN_GAME_TELEGRAM_STEPS).map((s) => (
                  <div
                    key={`${guideMode}-${s.step}`}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-black/45"
                  >
                    <div className="relative aspect-[9/16] w-full bg-black">
                      <img
                        src={s.img}
                        alt={s.title}
                        className="h-full w-full object-cover object-top"
                        loading="lazy"
                      />
                      <span className="absolute left-2 top-2 rounded-full bg-black/80 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        {s.step}
                      </span>
                    </div>
                    <div className="p-2.5">
                      <p className="text-xs font-bold text-white">{s.title}</p>
                      <p className="mt-1 text-[11px] leading-snug text-neutral-300">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
