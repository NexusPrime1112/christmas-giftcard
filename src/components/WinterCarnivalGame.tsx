'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Gift,
  Sparkles,
  Train,
  Users,
  X,
  Trophy,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Shirt,
} from 'lucide-react';

interface WinterCarnivalGameProps {
  isOpen: boolean;
  onClose: () => void;
  playerName?: string;
  hackathonId: string;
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
  'Surfing on ice! 🏄',
  'Got a gift! 🎁',
  'Choo choo! 🚂',
  'Ferris wheel view! 🎡',
  'Happy New Year! ✨',
  'Love this carnival! ❄️',
  'Supporting BL-EVT-2683! 🔥',
];

const WORLD_W = 1600;
const WORLD_H = 1000;

// Train oval track center & radii
const TRACK_CX = 800;
const TRACK_CY = 520;
const TRACK_RX = 560;
const TRACK_RY = 320;

// Carnival rides positions
const FERRIS_POS = { x: 420, y: 340, r: 90 };
const CAROUSEL_POS = { x: 1180, y: 340, r: 78 };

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
  vx: number;
  vy: number;
  costume: Costume;
  score: number;
  targetX: number;
  targetY: number;
  ride: RideType;
  rideTimer: number;
  rideSeatIndex: number;
  chat: string;
  chatTimer: number;
  facing: number;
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
    y: FERRIS_POS.y - 30 + Math.sin(a) * (FERRIS_POS.r - 12),
  };
}

function getCarouselHorsePos(spinAngle: number, seatIdx: number) {
  const a = spinAngle + (seatIdx * Math.PI * 2) / 6;
  return {
    x: CAROUSEL_POS.x + Math.cos(a) * (CAROUSEL_POS.r - 18),
    y: CAROUSEL_POS.y + Math.sin(a) * (CAROUSEL_POS.r - 28) * 0.65,
  };
}

export default function WinterCarnivalGame({
  isOpen,
  onClose,
  playerName = 'You',
  hackathonId,
}: WinterCarnivalGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedCostumeId, setSelectedCostumeId] = useState<string>('santa');
  const [score, setScore] = useState<number>(0);
  const [giftsCollected, setGiftsCollected] = useState<number>(0);
  const [currentRide, setCurrentRide] = useState<RideType>('none');
  const [nearbyRide, setNearbyRide] = useState<RideType>('none');
  const [leaderboard, setLeaderboard] = useState<{ name: string; score: number; emoji: string; isYou?: boolean }[]>([]);
  const [showCostumePicker, setShowCostumePicker] = useState<boolean>(false);

  const keysRef = useRef<Record<string, boolean>>({});
  const costumeRef = useRef<Costume>(COSTUMES[0]);
  const playerRideRef = useRef<RideType>('none');
  const actionTriggerRef = useRef<boolean>(false);

  useEffect(() => {
    const found = COSTUMES.find((c) => c.id === selectedCostumeId) || COSTUMES[0];
    costumeRef.current = found;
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

    // Player state
    const player = {
      x: 800,
      y: 620,
      vx: 0,
      vy: 0,
      score: 0,
      gifts: 0,
      facing: 0,
      rideSeat: 1,
      rideBonusTimer: 0,
    };
    playerRideRef.current = 'none';
    setScore(0);
    setGiftsCollected(0);
    setCurrentRide('none');

    // Initialize gifts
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

    // Initialize simulated offline bots with random names & costumes
    const bots: BotPlayer[] = BOT_NAMES.map((name, i) => {
      const startRide: RideType =
        i === 0 || i === 1
          ? 'train'
          : i === 2
            ? 'ferris'
            : i === 3
              ? 'carousel'
              : 'none';
      return {
        id: i + 1,
        name,
        x: 200 + Math.random() * (WORLD_W - 400),
        y: 180 + Math.random() * (WORLD_H - 360),
        vx: 0,
        vy: 0,
        costume: COSTUMES[i % COSTUMES.length],
        score: Math.floor(Math.random() * 90) + 20,
        targetX: 200 + Math.random() * (WORLD_W - 400),
        targetY: 180 + Math.random() * (WORLD_H - 360),
        ride: startRide,
        rideTimer: 5 + Math.random() * 10,
        rideSeatIndex: i % 5,
        chat: Math.random() > 0.65 ? BOT_CHATS[i % BOT_CHATS.length] : '',
        chatTimer: 2 + Math.random() * 4,
        facing: 0,
      };
    });

    // Decorative trees & snowmen
    const trees = [
      { x: 180, y: 200 },
      { x: 250, y: 760 },
      { x: 600, y: 220 },
      { x: 1000, y: 210 },
      { x: 1380, y: 220 },
      { x: 1420, y: 760 },
      { x: 640, y: 790 },
      { x: 960, y: 790 },
      { x: 800, y: 360 },
    ];

    const speedPads = [
      { x: 800, y: 730 },
      { x: 520, y: 520 },
      { x: 1080, y: 520 },
    ];

    const snowflakes = Array.from({ length: 65 }, () => ({
      x: Math.random() * WORLD_W,
      y: Math.random() * WORLD_H,
      r: 1.5 + Math.random() * 2.5,
      speed: 18 + Math.random() * 28,
    }));

    const trails: SurfTrail[] = [];
    const floats: FloatingText[] = [];

    let trainAngle = 0;
    let ferrisAngle = 0;
    let carouselAngle = 0;
    let hudSyncCounter = 0;

    const drawCharacter = (
      x: number,
      y: number,
      costume: Costume,
      label: string,
      isYou: boolean,
      onBoard: boolean,
      chat?: string
    ) => {
      ctx.save();
      ctx.translate(x, y);

      // Surfboard when surfing
      if (onBoard) {
        ctx.fillStyle = costume.boardColor;
        ctx.beginPath();
        ctx.ellipse(0, 14, 20, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 18, 13, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Body
      ctx.fillStyle = costume.bodyColor;
      ctx.beginPath();
      ctx.roundRect(-10, -4, 20, 18, 6);
      ctx.fill();

      // Accent belt / scarf
      ctx.fillStyle = costume.accentColor;
      ctx.fillRect(-10, 3, 20, 4);

      // Head
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(0, -11, 9, 0, Math.PI * 2);
      ctx.fill();

      // Hat
      ctx.fillStyle = costume.hatColor;
      ctx.beginPath();
      ctx.moveTo(-10, -14);
      ctx.lineTo(10, -14);
      ctx.lineTo(2, -26);
      ctx.closePath();
      ctx.fill();

      // Pom-pom
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(2, -27, 3, 0, Math.PI * 2);
      ctx.fill();

      // Nameplate
      ctx.font = isYou ? 'bold 12px sans-serif' : '600 11px sans-serif';
      ctx.textAlign = 'center';
      const tw = ctx.measureText(label).width + 10;
      ctx.fillStyle = isYou ? 'rgba(16, 185, 129, 0.9)' : 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath();
      ctx.roundRect(-tw / 2, -45, tw, 16, 6);
      ctx.fill();
      ctx.fillStyle = isYou ? '#052e16' : '#f8fafc';
      ctx.fillText(label, 0, -33);

      // Chat bubble
      if (chat) {
        ctx.font = '600 11px sans-serif';
        const cw = ctx.measureText(chat).width + 14;
        ctx.fillStyle = 'rgba(255,255,255,0.94)';
        ctx.beginPath();
        ctx.roundRect(-cw / 2, -68, cw, 19, 8);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillText(chat, 0, -55);
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Resize canvas cleanly to container
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== Math.floor(rect.width) || canvas.height !== Math.floor(rect.height)) {
        canvas.width = Math.max(320, Math.floor(rect.width));
        canvas.height = Math.max(240, Math.floor(rect.height));
      }

      // Advance rides
      trainAngle += dt * 0.42;
      ferrisAngle += dt * 0.55;
      carouselAngle += dt * 1.1;

      // Handle player movement or ride
      const keys = keysRef.current;
      let moveX = 0;
      let moveY = 0;
      if (keys['arrowleft'] || keys['a']) moveX -= 1;
      if (keys['arrowright'] || keys['d']) moveX += 1;
      if (keys['arrowup'] || keys['w']) moveY -= 1;
      if (keys['arrowdown'] || keys['s']) moveY += 1;

      if (playerRideRef.current === 'none') {
        const len = Math.hypot(moveX, moveY) || 1;
        let speed = 265;
        // Boost on speed pads
        for (const pad of speedPads) {
          if (Math.hypot(player.x - pad.x, player.y - pad.y) < 38) {
            speed = 440;
          }
        }
        if (moveX !== 0 || moveY !== 0) {
          player.vx = (moveX / len) * speed;
          player.vy = (moveY / len) * speed;
          player.x = Math.max(40, Math.min(WORLD_W - 40, player.x + player.vx * dt));
          player.y = Math.max(50, Math.min(WORLD_H - 40, player.y + player.vy * dt));
          trails.push({
            x: player.x,
            y: player.y + 15,
            color: costumeRef.current.boardColor,
            life: 0.45,
          });
        }
      } else {
        // Player is sitting on a ride!
        if (playerRideRef.current === 'train') {
          const pos = getTrainCarPos(trainAngle, 1);
          player.x = pos.x;
          player.y = pos.y - 6;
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
          floats.push({
            x: player.x,
            y: player.y - 30,
            text: '+5 Ride Joy!',
            color: '#fde047',
            life: 1.0,
          });
        }
      }

      // Check nearby ride
      let near: RideType = 'none';
      const trainEnginePos = getTrainCarPos(trainAngle, 0);
      const trainCar1Pos = getTrainCarPos(trainAngle, 1);
      if (
        Math.hypot(player.x - trainEnginePos.x, player.y - trainEnginePos.y) < 95 ||
        Math.hypot(player.x - trainCar1Pos.x, player.y - trainCar1Pos.y) < 95
      ) {
        near = 'train';
      } else if (Math.hypot(player.x - FERRIS_POS.x, player.y - (FERRIS_POS.y + 70)) < 95) {
        near = 'ferris';
      } else if (Math.hypot(player.x - CAROUSEL_POS.x, player.y - (CAROUSEL_POS.y + 50)) < 95) {
        near = 'carousel';
      }

      // Toggle ride if action triggered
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
          floats.push({
            x: player.x,
            y: player.y - 35,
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

      // Collectibles check for player
      for (let i = collectibles.length - 1; i >= 0; i--) {
        const c = collectibles[i];
        if (Math.hypot(player.x - c.x, player.y - c.y) < 34) {
          player.score += c.points;
          player.gifts += 1;
          setScore(player.score);
          setGiftsCollected(player.gifts);
          floats.push({
            x: c.x,
            y: c.y - 16,
            text: `+${c.points} ${c.emoji}`,
            color: '#34d399',
            life: 1.0,
          });
          collectibles.splice(i, 1);
          collectibles.push(makeGift());
        }
      }

      // Update bots (surfing, collecting gifts, riding train/ferris/carousel)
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
            bot.y = p.y - 6;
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
          // Pick nearest gift or random ride/spot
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
          const bSpeed = 140 + (bot.id % 4) * 18;
          bot.x += (dx / dist) * bSpeed * dt;
          bot.y += (dy / dist) * bSpeed * dt;
          if (Math.random() < 0.35) {
            trails.push({
              x: bot.x,
              y: bot.y + 15,
              color: bot.costume.boardColor,
              life: 0.35,
            });
          }
        }

        // Bot collects gifts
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

      // Update trails & floats
      for (let i = trails.length - 1; i >= 0; i--) {
        trails[i].life -= dt;
        if (trails[i].life <= 0) trails.splice(i, 1);
      }
      for (let i = floats.length - 1; i >= 0; i--) {
        floats[i].y -= 28 * dt;
        floats[i].life -= dt;
        if (floats[i].life <= 0) floats.splice(i, 1);
      }

      // Snowflakes
      for (const s of snowflakes) {
        s.y += s.speed * dt;
        if (s.y > WORLD_H) {
          s.y = -10;
          s.x = Math.random() * WORLD_W;
        }
      }

      // Sync React HUD periodically (~5 times/sec)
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
          ...bots.map((b) => ({ name: b.name, score: b.score, emoji: b.costume.emoji })),
        ]
          .sort((a, b) => b.score - a.score)
          .slice(0, 5);
        setLeaderboard(top);
      }

      // --- RENDER ---
      const camX = Math.max(0, Math.min(WORLD_W - canvas.width, player.x - canvas.width / 2));
      const camY = Math.max(0, Math.min(WORLD_H - canvas.height, player.y - canvas.height / 2));

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(-camX, -camY);

      // Snowy ground gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, WORLD_H);
      bgGrad.addColorStop(0, '#0c2135');
      bgGrad.addColorStop(0.5, '#122c44');
      bgGrad.addColorStop(1, '#0d2336');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);

      // Frozen ice rink / snow highlights
      ctx.fillStyle = 'rgba(186, 230, 253, 0.08)';
      ctx.beginPath();
      ctx.ellipse(TRACK_CX, TRACK_CY, TRACK_RX - 60, TRACK_RY - 50, 0, 0, Math.PI * 2);
      ctx.fill();

      // Speed boost pads
      for (const pad of speedPads) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.beginPath();
        ctx.ellipse(pad.x, pad.y, 34, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚡ BOOST', pad.x, pad.y + 4);
      }

      // Train track oval
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.ellipse(TRACK_CX, TRACK_CY, TRACK_RX, TRACK_RY, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 12]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Ferris Wheel
      ctx.save();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(FERRIS_POS.x - 45, FERRIS_POS.y + 75);
      ctx.lineTo(FERRIS_POS.x, FERRIS_POS.y - 30);
      ctx.lineTo(FERRIS_POS.x + 45, FERRIS_POS.y + 75);
      ctx.stroke();

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(FERRIS_POS.x, FERRIS_POS.y - 30, FERRIS_POS.r - 12, 0, Math.PI * 2);
      ctx.stroke();

      for (let s = 0; s < 6; s++) {
        const gp = getFerrisGondolaPos(ferrisAngle, s);
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(FERRIS_POS.x, FERRIS_POS.y - 30);
        ctx.lineTo(gp.x, gp.y);
        ctx.stroke();

        ctx.fillStyle = s % 2 === 0 ? '#ef4444' : '#10b981';
        ctx.beginPath();
        ctx.roundRect(gp.x - 14, gp.y - 6, 28, 18, 6);
        ctx.fill();
      }
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🎡 North Pole Ferris Wheel', FERRIS_POS.x, FERRIS_POS.y + 96);
      ctx.restore();

      // Carousel
      ctx.save();
      ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
      ctx.beginPath();
      ctx.ellipse(CAROUSEL_POS.x, CAROUSEL_POS.y + 10, CAROUSEL_POS.r, CAROUSEL_POS.r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Carousel roof
      ctx.fillStyle = '#be123c';
      ctx.beginPath();
      ctx.moveTo(CAROUSEL_POS.x - CAROUSEL_POS.r, CAROUSEL_POS.y - 38);
      ctx.lineTo(CAROUSEL_POS.x + CAROUSEL_POS.r, CAROUSEL_POS.y - 38);
      ctx.lineTo(CAROUSEL_POS.x, CAROUSEL_POS.y - 92);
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
      ctx.fillText('🎠 Reindeer Carousel', CAROUSEL_POS.x, CAROUSEL_POS.y + 78);
      ctx.restore();

      // Trees
      for (const t of trees) {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(t.x - 5, t.y + 10, 10, 14);
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.moveTo(t.x - 24, t.y + 12);
        ctx.lineTo(t.x + 24, t.y + 12);
        ctx.lineTo(t.x, t.y - 34);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(t.x, t.y - 36, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Surf trails
      for (const tr of trails) {
        ctx.globalAlpha = Math.max(0, tr.life * 1.4);
        ctx.fillStyle = tr.color;
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Holiday Express Train (Engine + 3 passenger cars)
      for (let c = 3; c >= 0; c--) {
        const tp = getTrainCarPos(trainAngle, c);
        ctx.save();
        ctx.translate(tp.x, tp.y);
        ctx.rotate(tp.heading);
        ctx.fillStyle = c === 0 ? '#dc2626' : c % 2 === 1 ? '#16a34a' : '#eab308';
        ctx.beginPath();
        ctx.roundRect(-16, -24, 32, 48, 8);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        if (c === 0) {
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(0, -24, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Collectibles
      const timeSec = now / 1000;
      for (const c of collectibles) {
        const bob = Math.sin(timeSec * 3.5 + c.bobOffset) * 4;
        ctx.font = '24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(c.emoji, c.x, c.y + bob);
      }

      // Bots
      for (const bot of bots) {
        drawCharacter(
          bot.x,
          bot.y,
          bot.costume,
          bot.name,
          false,
          bot.ride === 'none',
          bot.chat
        );
      }

      // Player
      drawCharacter(
        player.x,
        player.y,
        costumeRef.current,
        `${playerName || 'You'} (${costumeRef.current.emoji})`,
        true,
        playerRideRef.current === 'none'
      );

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

  const setVirtualKey = (key: string, active: boolean) => {
    keysRef.current[key] = active;
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#061019] text-white">
      {/* Top Game HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-black/60 px-3 py-2.5 backdrop-blur-md sm:px-5">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
            🎄 Winter Carnival Surf
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-sky-300">
            <Users className="h-3.5 w-3.5" />
            16 Players Surfing
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-200">
            <Gift className="h-3.5 w-3.5" />
            Gifts: {giftsCollected}
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-200">
            <Sparkles className="h-3.5 w-3.5" />
            Score: {score}
          </div>
          <button
            type="button"
            onClick={() => setShowCostumePicker((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold hover:bg-white/20"
          >
            <Shirt className="h-3.5 w-3.5" />
            Costume
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-xl bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-200 hover:bg-rose-500/35"
          >
            <X className="h-4 w-4" />
            Exit
          </button>
        </div>
      </div>

      {/* Main Playable Canvas Container */}
      <div className="relative flex-1 overflow-hidden">
        <canvas ref={canvasRef} className="h-full w-full block" />

        {/* Costume Picker Drawer */}
        {showCostumePicker && (
          <div className="absolute left-3 top-3 z-20 w-64 rounded-2xl border border-white/15 bg-slate-950/90 p-3 shadow-2xl backdrop-blur-md">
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
                  {selectedCostumeId === c.id && <span>Active</span>}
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
          <div className="absolute bottom-24 left-1/2 z-20 -translate-x-1/2 sm:bottom-8">
            <button
              type="button"
              onClick={() => {
                actionTriggerRef.current = true;
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-sm font-black text-neutral-950 shadow-xl shadow-amber-500/30 transition hover:bg-amber-300 active:scale-95"
            >
              <Train className="h-4 w-4" />
              {currentRide !== 'none'
                ? 'Hop Off Ride (Space / E)'
                : nearbyRide === 'train'
                  ? '🚂 Sit in Holiday Train (E)'
                  : nearbyRide === 'ferris'
                    ? '🎡 Ride Ferris Wheel (E)'
                    : '🎠 Ride Carousel (E)'}
            </button>
          </div>
        )}

        {/* Controls Hint (Desktop) */}
        <div className="pointer-events-none absolute bottom-3 left-3 hidden rounded-xl border border-white/10 bg-black/55 px-3 py-2 text-[11px] text-neutral-300 backdrop-blur-md sm:block">
          Move: <strong className="text-white">WASD / Arrows</strong> • Ride Train &amp; Carnival:{' '}
          <strong className="text-amber-300">E / Space</strong> • Support ID:{' '}
          <span className="font-mono text-emerald-300">{hackathonId}</span>
        </div>

        {/* Touch D-Pad for Mobile */}
        <div className="absolute bottom-4 left-4 z-20 grid grid-cols-3 gap-1 sm:hidden">
          <div />
          <button
            type="button"
            onPointerDown={() => setVirtualKey('arrowup', true)}
            onPointerUp={() => setVirtualKey('arrowup', false)}
            onPointerLeave={() => setVirtualKey('arrowup', false)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-black/60 active:bg-emerald-500/40"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
          <div />
          <button
            type="button"
            onPointerDown={() => setVirtualKey('arrowleft', true)}
            onPointerUp={() => setVirtualKey('arrowleft', false)}
            onPointerLeave={() => setVirtualKey('arrowleft', false)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-black/60 active:bg-emerald-500/40"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onPointerDown={() => setVirtualKey('arrowdown', true)}
            onPointerUp={() => setVirtualKey('arrowdown', false)}
            onPointerLeave={() => setVirtualKey('arrowdown', false)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-black/60 active:bg-emerald-500/40"
          >
            <ArrowDown className="h-5 w-5" />
          </button>
          <button
            type="button"
            onPointerDown={() => setVirtualKey('arrowright', true)}
            onPointerUp={() => setVirtualKey('arrowright', false)}
            onPointerLeave={() => setVirtualKey('arrowright', false)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-black/60 active:bg-emerald-500/40"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
