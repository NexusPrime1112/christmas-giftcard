'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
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

const STORAGE_KEY = 'baylight_winter_carnival_save_v1';

interface SavedGameData {
  costumeId: string;
  highScore: number;
  totalGifts: number;
  ridesTaken: number;
}

type RideType = 'none' | 'train' | 'ferris' | 'carousel';

// 3D World coordinates (centered at 0,0)
const ARENA_LIMIT = 56;
const TRACK_RX = 36;
const TRACK_RZ = 24;
const FERRIS_POS = new THREE.Vector3(-22, 0, -10);
const CAROUSEL_POS = new THREE.Vector3(22, 0, -10);

function makeTextSprite(text: string, bgColor: string, textColor: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  ctx.font = 'bold 28px sans-serif';
  const tw = ctx.measureText(text).width;
  canvas.width = Math.max(128, Math.ceil(tw + 32));
  canvas.height = 56;

  ctx.font = 'bold 28px sans-serif';
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(4, 4, canvas.width - 8, canvas.height - 8, 16);
  ctx.fill();
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(canvas.width / 32, canvas.height / 32, 1);
  return sprite;
}

function build3DCharacter(costume: Costume, label: string, isYou: boolean) {
  const group = new THREE.Group();

  // Surfboard
  const boardGeo = new THREE.BoxGeometry(0.95, 0.14, 2.2);
  const boardMat = new THREE.MeshStandardMaterial({
    color: costume.boardColor,
    roughness: 0.25,
    metalness: 0.2,
  });
  const board = new THREE.Mesh(boardGeo, boardMat);
  board.position.y = 0.12;
  board.castShadow = true;
  group.add(board);

  // Body
  const bodyGeo = new THREE.CylinderGeometry(0.36, 0.44, 1.05, 12);
  const bodyMat = new THREE.MeshStandardMaterial({ color: costume.bodyColor, roughness: 0.5 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.72;
  body.castShadow = true;
  group.add(body);

  // Scarf / Belt
  const beltGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.18, 12);
  const beltMat = new THREE.MeshStandardMaterial({ color: costume.accentColor, roughness: 0.4 });
  const belt = new THREE.Mesh(beltGeo, beltMat);
  belt.position.y = 0.72;
  group.add(belt);

  // Head
  const headGeo = new THREE.SphereGeometry(0.34, 14, 14);
  const headMat = new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.6 });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 1.46;
  head.castShadow = true;
  group.add(head);

  // Cone Hat
  const hatGeo = new THREE.ConeGeometry(0.38, 0.68, 12);
  const hatMat = new THREE.MeshStandardMaterial({ color: costume.hatColor, roughness: 0.5 });
  const hat = new THREE.Mesh(hatGeo, hatMat);
  hat.position.y = 1.98;
  hat.castShadow = true;
  group.add(hat);

  // Pom-pom
  const pomGeo = new THREE.SphereGeometry(0.11, 10, 10);
  const pomMat = new THREE.MeshStandardMaterial({ color: '#ffffff' });
  const pom = new THREE.Mesh(pomGeo, pomMat);
  pom.position.y = 2.34;
  group.add(pom);

  // Nameplate
  const nameSprite = makeTextSprite(
    label,
    isYou ? 'rgba(16, 185, 129, 0.92)' : 'rgba(15, 23, 42, 0.78)',
    isYou ? '#052e16' : '#f8fafc'
  );
  nameSprite.position.set(0, 2.95, 0);
  group.add(nameSprite);

  return { group, board, body, belt, hat };
}

function getTrainPos(angle: number, carIdx: number) {
  const a = angle - carIdx * 0.16;
  return {
    x: Math.cos(a) * TRACK_RX,
    z: Math.sin(a) * TRACK_RZ,
    heading: -a,
  };
}

export default function WinterCarnivalGame({
  isOpen,
  onClose,
  playerName = 'You',
  hackathonId,
  directLink,
  botHandle,
}: WinterCarnivalGameProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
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
  const [modalTab, setModalTab] = useState<'support' | 'rewards' | 'coin'>('support');
  const [guideMode, setGuideMode] = useState<'direct' | 'telegram'>('direct');
  const [copiedId, setCopiedId] = useState<boolean>(false);
  const [joystickKnob, setJoystickKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [popupBanner, setPopupBanner] = useState<string>('');
  const [cameraMode, setCameraMode] = useState<'follow' | 'close' | 'aerial'>('follow');

  const keysRef = useRef<Record<string, boolean>>({});
  const joyVecRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const joyActiveRef = useRef<boolean>(false);
  const camOrbitRef = useRef<{
    yaw: number;
    pitch: number;
    distOffset: number;
    dragging: boolean;
    lastX: number;
    lastY: number;
  }>({
    yaw: 0,
    pitch: 0.55,
    distOffset: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });
  const cameraModeRef = useRef<'follow' | 'close' | 'aerial'>('follow');
  const isOnlineRef = useRef<boolean>(true);
  const costumeRef = useRef<Costume>(COSTUMES[0]);
  const playerRideRef = useRef<RideType>('none');
  const actionTriggerRef = useRef<boolean>(false);
  const playerMeshApiRef = useRef<{
    board: THREE.Mesh;
    body: THREE.Mesh;
    belt: THREE.Mesh;
    hat: THREE.Mesh;
  } | null>(null);

  const saveRef = useRef<SavedGameData>({
    costumeId: 'santa',
    highScore: 0,
    totalGifts: 0,
    ridesTaken: 0,
  });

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

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedGameData>;
        const cid =
          parsed.costumeId && COSTUMES.some((c) => c.id === parsed.costumeId)
            ? parsed.costumeId
            : 'santa';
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

    // Live-update 3D costume colors
    if (playerMeshApiRef.current) {
      (playerMeshApiRef.current.board.material as THREE.MeshStandardMaterial).color.set(
        found.boardColor
      );
      (playerMeshApiRef.current.body.material as THREE.MeshStandardMaterial).color.set(
        found.bodyColor
      );
      (playerMeshApiRef.current.belt.material as THREE.MeshStandardMaterial).color.set(
        found.accentColor
      );
      (playerMeshApiRef.current.hat.material as THREE.MeshStandardMaterial).color.set(
        found.hatColor
      );
    }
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

  // Main Three.js 3D Scene
  useEffect(() => {
    if (!isOpen) return;
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#071426');
    scene.fog = new THREE.FogExp2('#071426', 0.0085);

    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      260
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lights
    const hemi = new THREE.HemisphereLight('#bae6fd', '#0f172a', 0.85);
    scene.add(hemi);

    const moonLight = new THREE.DirectionalLight('#f8fafc', 1.25);
    moonLight.position.set(35, 55, 30);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(1024, 1024);
    moonLight.shadow.camera.near = 5;
    moonLight.shadow.camera.far = 140;
    moonLight.shadow.camera.left = -65;
    moonLight.shadow.camera.right = 65;
    moonLight.shadow.camera.top = 65;
    moonLight.shadow.camera.bottom = -65;
    scene.add(moonLight);

    const ferrisGlow = new THREE.PointLight('#f59e0b', 18, 35);
    ferrisGlow.position.set(FERRIS_POS.x, 9, FERRIS_POS.z);
    scene.add(ferrisGlow);

    const carouselGlow = new THREE.PointLight('#fb7185', 18, 35);
    carouselGlow.position.set(CAROUSEL_POS.x, 8, CAROUSEL_POS.z);
    scene.add(carouselGlow);

    // Snowy Ground & Central Ice Rink
    const ground = new THREE.Mesh(
      new THREE.CylinderGeometry(72, 74, 2, 48),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.9 })
    );
    ground.position.y = -1;
    ground.receiveShadow = true;
    scene.add(ground);

    const iceRink = new THREE.Mesh(
      new THREE.CylinderGeometry(28, 28, 0.12, 40),
      new THREE.MeshStandardMaterial({ color: '#7dd3fc', roughness: 0.15, metalness: 0.15 })
    );
    iceRink.position.y = 0.02;
    iceRink.scale.set(1.15, 1, 0.72);
    iceRink.receiveShadow = true;
    scene.add(iceRink);

    // Speed Boost Pads
    const boostPads = [
      new THREE.Vector3(0, 0.08, 12),
      new THREE.Vector3(-14, 0.08, 2),
      new THREE.Vector3(14, 0.08, 2),
    ];
    for (const bp of boostPads) {
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(2.2, 2.4, 0.12, 24),
        new THREE.MeshStandardMaterial({
          color: '#38bdf8',
          emissive: '#0284c7',
          emissiveIntensity: 0.8,
        })
      );
      pad.position.copy(bp);
      scene.add(pad);
    }

    // 3D Oval Train Track
    const railPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 80; i++) {
      const a = (i / 80) * Math.PI * 2;
      railPts.push(new THREE.Vector3(Math.cos(a) * TRACK_RX, 0.15, Math.sin(a) * TRACK_RZ));
    }
    const railGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts, true), 96, 0.25, 8, true);
    const railMesh = new THREE.Mesh(
      railGeo,
      new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.6, roughness: 0.3 })
    );
    scene.add(railMesh);

    // 3D Christmas Trees
    const treeCoords = [
      [-42, -26],
      [-36, 26],
      [0, -34],
      [38, -28],
      [42, 24],
      [-14, 34],
      [14, 34],
      [0, 0],
    ];
    for (const [tx, tz] of treeCoords) {
      const tree = new THREE.Group();
      tree.position.set(tx, 0, tz);
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.6, 2, 10),
        new THREE.MeshStandardMaterial({ color: '#78350f' })
      );
      trunk.position.y = 1;
      trunk.castShadow = true;
      tree.add(trunk);

      const cones = [
        { y: 2.8, r: 2.6, h: 3.0, c: '#15803d' },
        { y: 4.5, r: 2.0, h: 2.7, c: '#16a34a' },
        { y: 6.0, r: 1.4, h: 2.3, c: '#22c55e' },
      ];
      for (const cn of cones) {
        const cm = new THREE.Mesh(
          new THREE.ConeGeometry(cn.r, cn.h, 12),
          new THREE.MeshStandardMaterial({ color: cn.c, roughness: 0.7 })
        );
        cm.position.y = cn.y;
        cm.castShadow = true;
        tree.add(cm);
      }

      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 0),
        new THREE.MeshStandardMaterial({
          color: '#fde047',
          emissive: '#facc15',
          emissiveIntensity: 0.9,
        })
      );
      star.position.y = 7.45;
      tree.add(star);
      scene.add(tree);
    }

    // 3D Holiday Express Train (Engine + 3 passenger cars)
    const trainCars: THREE.Group[] = [];
    for (let c = 0; c < 4; c++) {
      const car = new THREE.Group();
      const bodyColor = c === 0 ? '#dc2626' : c % 2 === 1 ? '#16a34a' : '#eab308';
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 1.8, 4.0),
        new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.4 })
      );
      box.position.y = 1.1;
      box.castShadow = true;
      car.add(box);

      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.25, 4.2),
        new THREE.MeshStandardMaterial({ color: '#f8fafc' })
      );
      roof.position.y = 2.05;
      car.add(roof);

      if (c === 0) {
        const stack = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.4, 1.2, 10),
          new THREE.MeshStandardMaterial({ color: '#1e293b' })
        );
        stack.position.set(0, 2.5, 1.2);
        car.add(stack);

        const lamp = new THREE.Mesh(
          new THREE.SphereGeometry(0.3, 10, 10),
          new THREE.MeshStandardMaterial({
            color: '#fde047',
            emissive: '#fde047',
            emissiveIntensity: 1.5,
          })
        );
        lamp.position.set(0, 1.2, 2.1);
        car.add(lamp);
      }
      scene.add(car);
      trainCars.push(car);
    }

    // 3D North Pole Ferris Wheel
    const ferrisGroup = new THREE.Group();
    ferrisGroup.position.copy(FERRIS_POS);
    const legGeo = new THREE.CylinderGeometry(0.3, 0.35, 11, 8);
    const legMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.4 });
    const legL = new THREE.Mesh(legGeo, legMat);
    legL.position.set(-2.5, 5.2, 0);
    legL.rotation.z = -0.25;
    ferrisGroup.add(legL);
    const legR = new THREE.Mesh(legGeo, legMat);
    legR.position.set(2.5, 5.2, 0);
    legR.rotation.z = 0.25;
    ferrisGroup.add(legR);

    const wheelSpinner = new THREE.Group();
    wheelSpinner.position.set(0, 9.5, 0);
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(6.8, 0.24, 10, 36),
      new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#b45309', emissiveIntensity: 0.4 })
    );
    wheelSpinner.add(rim);

    const gondolas: THREE.Group[] = [];
    for (let s = 0; s < 6; s++) {
      const a = (s * Math.PI * 2) / 6;
      const spoke = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 13.6, 6),
        new THREE.MeshStandardMaterial({ color: '#e2e8f0' })
      );
      spoke.rotation.z = a;
      if (s < 3) wheelSpinner.add(spoke);

      const gPod = new THREE.Group();
      gPod.position.set(Math.cos(a) * 6.8, Math.sin(a) * 6.8, 0);
      const podMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.3, 1.5),
        new THREE.MeshStandardMaterial({ color: s % 2 === 0 ? '#dc2626' : '#10b981' })
      );
      podMesh.castShadow = true;
      gPod.add(podMesh);
      wheelSpinner.add(gPod);
      gondolas.push(gPod);
    }
    ferrisGroup.add(wheelSpinner);
    const ferrisLabel = makeTextSprite('🎡 Ferris Wheel (Press E)', 'rgba(15,23,42,0.8)', '#fde68a');
    ferrisLabel.position.set(0, 18.2, 0);
    ferrisGroup.add(ferrisLabel);
    scene.add(ferrisGroup);

    // 3D Reindeer Carousel
    const carouselGroup = new THREE.Group();
    carouselGroup.position.copy(CAROUSEL_POS);
    const cSpinner = new THREE.Group();
    const cBase = new THREE.Mesh(
      new THREE.CylinderGeometry(6.2, 6.6, 0.6, 28),
      new THREE.MeshStandardMaterial({ color: '#fb7185' })
    );
    cBase.position.y = 0.3;
    cSpinner.add(cBase);

    const cPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 6.2, 12),
      new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.5 })
    );
    cPole.position.y = 3.2;
    cSpinner.add(cPole);

    const cRoof = new THREE.Mesh(
      new THREE.ConeGeometry(6.8, 3.2, 16),
      new THREE.MeshStandardMaterial({ color: '#be123c' })
    );
    cRoof.position.y = 7.4;
    cSpinner.add(cRoof);

    const horses: THREE.Mesh[] = [];
    for (let h = 0; h < 6; h++) {
      const a = (h * Math.PI * 2) / 6;
      const horse = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 1.0, 1.5),
        new THREE.MeshStandardMaterial({ color: h % 2 === 0 ? '#fde047' : '#ffffff' })
      );
      horse.position.set(Math.cos(a) * 4.4, 1.7, Math.sin(a) * 4.4);
      horse.rotation.y = -a;
      cSpinner.add(horse);
      horses.push(horse);
    }
    carouselGroup.add(cSpinner);
    const carouselLabel = makeTextSprite('🎠 Carousel (Press E)', 'rgba(15,23,42,0.8)', '#fecdd3');
    carouselLabel.position.set(0, 10.2, 0);
    carouselGroup.add(carouselLabel);
    scene.add(carouselGroup);

    // 3D Snow Particles
    const snowCount = 550;
    const snowPos = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 130;
      snowPos[i * 3 + 1] = Math.random() * 35;
      snowPos[i * 3 + 2] = (Math.random() - 0.5) * 110;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snowPoints = new THREE.Points(
      snowGeo,
      new THREE.PointsMaterial({ color: '#ffffff', size: 0.35, transparent: true, opacity: 0.85 })
    );
    scene.add(snowPoints);

    // 3D Collectible Gifts & Stars
    interface Gift3D {
      mesh: THREE.Group;
      points: number;
      emoji: string;
      phase: number;
    }
    const makeGift3D = (): Gift3D => {
      const g = new THREE.Group();
      const roll = Math.random();
      const isStar = roll > 0.82;
      const points = isStar ? 25 : roll > 0.55 ? 15 : 10;
      const emoji = isStar ? '⭐' : roll > 0.55 ? '🍬' : '🎁';
      if (isStar) {
        const star = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.65, 0),
          new THREE.MeshStandardMaterial({
            color: '#fde047',
            emissive: '#f59e0b',
            emissiveIntensity: 0.8,
          })
        );
        g.add(star);
      } else {
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 0.95, 0.95),
          new THREE.MeshStandardMaterial({ color: roll > 0.55 ? '#ec4899' : '#ef4444' })
        );
        box.castShadow = true;
        g.add(box);
        const rib = new THREE.Mesh(
          new THREE.BoxGeometry(1.02, 0.22, 1.02),
          new THREE.MeshStandardMaterial({ color: '#fde047' })
        );
        g.add(rib);
      }
      g.position.set((Math.random() - 0.5) * 90, 0.9, (Math.random() - 0.5) * 68);
      scene.add(g);
      return { mesh: g, points, emoji, phase: Math.random() * Math.PI * 2 };
    };
    const collectibles: Gift3D[] = Array.from({ length: 32 }, makeGift3D);

    // Player 3D Character
    const playerBuilt = build3DCharacter(
      costumeRef.current,
      `${playerName || 'You'} (${costumeRef.current.emoji})`,
      true
    );
    playerBuilt.group.position.set(0, 0, 14);
    scene.add(playerBuilt.group);
    playerMeshApiRef.current = playerBuilt;

    const playerState = {
      score: 0,
      gifts: 0,
      rideSeat: 1,
      rideBonusTimer: 0,
    };
    playerRideRef.current = 'none';
    setScore(0);
    setGiftsCollected(0);
    setCurrentRide('none');

    // 15 Simulated Online Players in 3D
    interface Bot3D {
      name: string;
      costume: Costume;
      group: THREE.Group;
      score: number;
      target: THREE.Vector3;
      ride: RideType;
      rideTimer: number;
      seatIdx: number;
    }
    const bots: Bot3D[] = BOT_NAMES.map((name, i) => {
      const costume = COSTUMES[i % COSTUMES.length];
      const built = build3DCharacter(costume, name, false);
      built.group.position.set((Math.random() - 0.5) * 60, 0, (Math.random() - 0.5) * 45);
      scene.add(built.group);
      return {
        name,
        costume,
        group: built.group,
        score: Math.floor(Math.random() * 80) + 20,
        target: new THREE.Vector3((Math.random() - 0.5) * 60, 0, (Math.random() - 0.5) * 45),
        ride: i === 0 ? 'train' : i === 1 ? 'ferris' : i === 2 ? 'carousel' : 'none',
        rideTimer: 6 + Math.random() * 8,
        seatIdx: i % 6,
      };
    });

    // Resize listener
    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    let animId = 0;
    let lastTime = performance.now();
    let trainAngle = 0;
    let ferrisAngle = 0;
    let carouselAngle = 0;
    let hudSync = 0;
    let bannerTimer = 0;
    const tmpVec = new THREE.Vector3();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      trainAngle += dt * 0.42;
      ferrisAngle += dt * 0.55;
      carouselAngle += dt * 1.1;

      // Update 3D Train Cars
      for (let c = 0; c < trainCars.length; c++) {
        const tp = getTrainPos(trainAngle, c);
        trainCars[c].position.set(tp.x, 0.15, tp.z);
        trainCars[c].rotation.y = tp.heading;
      }

      // Update 3D Ferris Wheel & keep gondolas upright
      wheelSpinner.rotation.z = ferrisAngle;
      for (const pod of gondolas) {
        pod.rotation.z = -ferrisAngle;
      }

      // Update 3D Carousel
      cSpinner.rotation.y = carouselAngle;
      for (let h = 0; h < horses.length; h++) {
        horses[h].position.y = 1.7 + Math.sin(now * 0.005 + h) * 0.45;
      }

      // Update 3D Snow
      const posAttr = snowGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < snowCount; i++) {
        let ny = posAttr.getY(i) - 5.5 * dt;
        if (ny < 0) ny = 34;
        posAttr.setY(i, ny);
      }
      posAttr.needsUpdate = true;

      // Spin & Bob 3D Collectibles
      for (const c of collectibles) {
        c.mesh.rotation.y += dt * 2.2;
        c.mesh.position.y = 0.85 + Math.sin(now * 0.004 + c.phase) * 0.28;
      }

      // Player Movement (Joystick + Keyboard, relative to 3D Camera Yaw!)
      const keys = keysRef.current;
      let inputX = joyVecRef.current.x;
      let inputY = joyVecRef.current.y;
      if (keys['arrowleft'] || keys['a']) inputX -= 1;
      if (keys['arrowright'] || keys['d']) inputX += 1;
      if (keys['arrowup'] || keys['w']) inputY -= 1;
      if (keys['arrowdown'] || keys['s']) inputY += 1;

      const mag = Math.hypot(inputX, inputY);
      if (mag > 1) {
        inputX /= mag;
        inputY /= mag;
      }

      // Rotate input vector by camera yaw so forward = where camera is looking
      const yaw = camOrbitRef.current.yaw;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const moveX = inputX * cosY + inputY * sinY;
      const moveZ = -inputX * sinY + inputY * cosY;

      if (playerRideRef.current === 'none') {
        let speed = 15;
        for (const bp of boostPads) {
          if (playerBuilt.group.position.distanceTo(bp) < 2.8) {
            speed = 26;
          }
        }
        if (mag > 0.08) {
          playerBuilt.group.position.x = Math.max(
            -ARENA_LIMIT,
            Math.min(ARENA_LIMIT, playerBuilt.group.position.x + moveX * speed * dt)
          );
          playerBuilt.group.position.z = Math.max(
            -ARENA_LIMIT,
            Math.min(ARENA_LIMIT, playerBuilt.group.position.z + moveZ * speed * dt)
          );
          playerBuilt.group.position.y = Math.abs(Math.sin(now * 0.01)) * 0.18;
          playerBuilt.group.rotation.y = Math.atan2(moveX, moveZ);
        } else {
          playerBuilt.group.position.y = 0;
        }
      } else {
        if (playerRideRef.current === 'train') {
          const tp = getTrainPos(trainAngle, 1);
          playerBuilt.group.position.set(tp.x, 2.2, tp.z);
          playerBuilt.group.rotation.y = tp.heading;
        } else if (playerRideRef.current === 'ferris') {
          gondolas[playerState.rideSeat].getWorldPosition(tmpVec);
          playerBuilt.group.position.set(tmpVec.x, tmpVec.y + 0.3, tmpVec.z);
        } else if (playerRideRef.current === 'carousel') {
          horses[playerState.rideSeat].getWorldPosition(tmpVec);
          playerBuilt.group.position.set(tmpVec.x, tmpVec.y + 0.5, tmpVec.z);
        }
        playerState.rideBonusTimer += dt;
        if (playerState.rideBonusTimer >= 2.0) {
          playerState.rideBonusTimer = 0;
          playerState.score += 5;
          setScore(playerState.score);
          if (playerState.score > saveRef.current.highScore) {
            setHighScore(playerState.score);
            persistSave({ highScore: playerState.score });
          }
          setPopupBanner('+5 Ride Joy! 🎉');
          bannerTimer = 1.2;
        }
      }

      // Nearby ride detection
      let near: RideType = 'none';
      if (
        playerBuilt.group.position.distanceTo(trainCars[0].position) < 6.5 ||
        playerBuilt.group.position.distanceTo(trainCars[1].position) < 6.5
      ) {
        near = 'train';
      } else if (playerBuilt.group.position.distanceTo(FERRIS_POS) < 8.5) {
        near = 'ferris';
      } else if (playerBuilt.group.position.distanceTo(CAROUSEL_POS) < 8.5) {
        near = 'carousel';
      }

      if (actionTriggerRef.current) {
        actionTriggerRef.current = false;
        if (playerRideRef.current !== 'none') {
          playerRideRef.current = 'none';
          playerBuilt.group.position.y = 0;
          playerBuilt.group.position.z += 4;
          setCurrentRide('none');
        } else if (near !== 'none') {
          playerRideRef.current = near;
          playerState.rideBonusTimer = 0;
          setCurrentRide(near);
          persistSave({ ridesTaken: saveRef.current.ridesTaken + 1 });
          setPopupBanner(
            near === 'train'
              ? '🚂 Riding Holiday Express!'
              : near === 'ferris'
                ? '🎡 Riding North Pole Ferris Wheel!'
                : '🎠 Riding Reindeer Carousel!'
          );
          bannerTimer = 1.6;
        }
      }

      // Collect 3D gifts
      for (const c of collectibles) {
        if (playerBuilt.group.position.distanceTo(c.mesh.position) < 2.2) {
          playerState.score += c.points;
          playerState.gifts += 1;
          setScore(playerState.score);
          setGiftsCollected(playerState.gifts);
          const newTotal = saveRef.current.totalGifts + 1;
          setTotalSavedGifts(newTotal);
          const newBest = Math.max(saveRef.current.highScore, playerState.score);
          setHighScore(newBest);
          persistSave({ totalGifts: newTotal, highScore: newBest });

          setPopupBanner(`+${c.points} ${c.emoji}`);
          bannerTimer = 1.0;
          c.mesh.position.set((Math.random() - 0.5) * 90, 0.9, (Math.random() - 0.5) * 68);
        }
      }

      // Online vs Offline Bot Logic
      for (const bot of bots) {
        bot.group.visible = isOnlineRef.current;
        if (!isOnlineRef.current) continue;

        if (bot.ride !== 'none') {
          bot.rideTimer -= dt;
          if (bot.ride === 'train') {
            const tp = getTrainPos(trainAngle, (bot.seatIdx % 3) + 1);
            bot.group.position.set(tp.x, 2.2, tp.z);
          } else if (bot.ride === 'ferris') {
            gondolas[bot.seatIdx].getWorldPosition(tmpVec);
            bot.group.position.set(tmpVec.x, tmpVec.y + 0.3, tmpVec.z);
          } else if (bot.ride === 'carousel') {
            horses[bot.seatIdx].getWorldPosition(tmpVec);
            bot.group.position.set(tmpVec.x, tmpVec.y + 0.5, tmpVec.z);
          }
          if (bot.rideTimer <= 0) {
            bot.ride = 'none';
            bot.group.position.y = 0;
            bot.target.set((Math.random() - 0.5) * 65, 0, (Math.random() - 0.5) * 48);
          }
          continue;
        }

        const dx = bot.target.x - bot.group.position.x;
        const dz = bot.target.z - bot.group.position.z;
        const d = Math.hypot(dx, dz);
        if (d < 1.5) {
          const roll = Math.random();
          if (roll < 0.08) {
            bot.ride = 'train';
            bot.rideTimer = 7 + Math.random() * 6;
          } else if (roll < 0.14) {
            bot.ride = 'ferris';
            bot.rideTimer = 6 + Math.random() * 6;
          } else if (roll < 0.2) {
            bot.ride = 'carousel';
            bot.rideTimer = 6 + Math.random() * 6;
          } else {
            const g = collectibles[Math.floor(Math.random() * collectibles.length)];
            bot.target.set(g.mesh.position.x, 0, g.mesh.position.z);
          }
        } else {
          const bSpeed = 9;
          bot.group.position.x += (dx / d) * bSpeed * dt;
          bot.group.position.z += (dz / d) * bSpeed * dt;
          bot.group.rotation.y = Math.atan2(dx, dz);
        }

        for (const c of collectibles) {
          if (bot.group.position.distanceTo(c.mesh.position) < 2.0) {
            bot.score += c.points;
            c.mesh.position.set((Math.random() - 0.5) * 90, 0.9, (Math.random() - 0.5) * 68);
            break;
          }
        }
      }

      // Smooth 3D Orbit & Preset Camera
      const mode = cameraModeRef.current;
      const baseDist = Math.max(
        6,
        Math.min(
          42,
          (mode === 'close' ? 9.5 : mode === 'aerial' ? 30 : playerRideRef.current === 'ferris' ? 22 : 16) +
            camOrbitRef.current.distOffset
        )
      );
      const pitch = camOrbitRef.current.pitch;
      const horizDist = Math.cos(pitch) * baseDist;
      const camX = playerBuilt.group.position.x + Math.sin(yaw) * horizDist;
      const camZ = playerBuilt.group.position.z + Math.cos(yaw) * horizDist;
      const camY = playerBuilt.group.position.y + 1.6 + Math.sin(pitch) * baseDist;

      const targetCamPos = new THREE.Vector3(camX, camY, camZ);
      camera.position.lerp(targetCamPos, 0.14);
      camera.lookAt(
        playerBuilt.group.position.x,
        playerBuilt.group.position.y + 1.4,
        playerBuilt.group.position.z
      );

      if (bannerTimer > 0) {
        bannerTimer -= dt;
        if (bannerTimer <= 0) setPopupBanner('');
      }

      hudSync += dt;
      if (hudSync >= 0.2) {
        hudSync = 0;
        setNearbyRide(near);
        const top = [
          {
            name: playerName || 'You',
            score: playerState.score,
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

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      playerMeshApiRef.current = null;
    };
  }, [isOpen, playerName]);

  if (!isOpen) return null;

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
            onClick={() => {
              const next =
                cameraMode === 'follow' ? 'close' : cameraMode === 'close' ? 'aerial' : 'follow';
              setCameraMode(next);
              cameraModeRef.current = next;
              if (next === 'follow') camOrbitRef.current.pitch = 0.55;
              if (next === 'close') camOrbitRef.current.pitch = 0.3;
              if (next === 'aerial') camOrbitRef.current.pitch = 1.05;
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold hover:bg-white/20 sm:text-xs"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>
              {cameraMode === 'follow' ? 'Follow' : cameraMode === 'close' ? 'Close' : 'Aerial'}
            </span>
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

      {/* Main 3D WebGL Viewport (Drag anywhere to rotate 3D camera!) */}
      <div className="relative flex-1 overflow-hidden">
        <div
          ref={mountRef}
          onPointerDown={(e) => {
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {}
            camOrbitRef.current.dragging = true;
            camOrbitRef.current.lastX = e.clientX;
            camOrbitRef.current.lastY = e.clientY;
          }}
          onPointerMove={(e) => {
            if (!camOrbitRef.current.dragging) return;
            const dx = e.clientX - camOrbitRef.current.lastX;
            const dy = e.clientY - camOrbitRef.current.lastY;
            camOrbitRef.current.lastX = e.clientX;
            camOrbitRef.current.lastY = e.clientY;
            camOrbitRef.current.yaw -= dx * 0.008;
            camOrbitRef.current.pitch = Math.max(
              0.12,
              Math.min(1.38, camOrbitRef.current.pitch + dy * 0.006)
            );
          }}
          onPointerUp={(e) => {
            try {
              e.currentTarget.releasePointerCapture(e.pointerId);
            } catch {}
            camOrbitRef.current.dragging = false;
          }}
          onPointerCancel={() => {
            camOrbitRef.current.dragging = false;
          }}
          onWheel={(e) => {
            camOrbitRef.current.distOffset = Math.max(
              -8,
              Math.min(18, camOrbitRef.current.distOffset + e.deltaY * 0.015)
            );
          }}
          className="h-full w-full touch-none cursor-grab active:cursor-grabbing"
        />

        {/* Floating Score / Ride Banner */}
        {popupBanner && (
          <div className="pointer-events-none absolute left-1/2 top-4 z-20 -translate-x-1/2 rounded-full border border-emerald-400/40 bg-black/75 px-4 py-1.5 text-sm font-extrabold text-emerald-200 shadow-lg backdrop-blur-md">
            {popupBanner}
          </div>
        )}

        {/* Costume Picker Drawer */}
        {showCostumePicker && (
          <div className="absolute left-3 top-3 z-20 w-60 rounded-2xl border border-white/15 bg-slate-950/90 p-3 shadow-2xl backdrop-blur-md">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
              Choose 3D Costume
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
                  ? '🚂 Sit in 3D Train'
                  : nearbyRide === 'ferris'
                    ? '🎡 Ride 3D Ferris'
                    : '🎠 Ride 3D Carousel'}
            </button>
          </div>
        )}

        {/* Analog Virtual Joystick */}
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
          Drag screen to rotate 3D camera • Joystick / WASD to Surf •{' '}
          <strong className="text-amber-300">E / Space</strong> for Rides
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
              {/* Modal Section Switcher */}
              <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-black/45 p-1.5">
                <button
                  type="button"
                  onClick={() => setModalTab('support')}
                  className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold transition ${
                    modalTab === 'support'
                      ? 'bg-emerald-500 text-neutral-950'
                      : 'text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  🎁 Support &amp; Steps
                </button>
                <button
                  type="button"
                  onClick={() => setModalTab('rewards')}
                  className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold transition ${
                    modalTab === 'rewards'
                      ? 'bg-amber-400 text-neutral-950'
                      : 'text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  🏆 Rewards (Tracks 1 &amp; 2)
                </button>
                <button
                  type="button"
                  onClick={() => setModalTab('coin')}
                  className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold transition ${
                    modalTab === 'coin'
                      ? 'bg-sky-400 text-neutral-950'
                      : 'text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  🚀 Coin Launch &amp; Dates
                </button>
              </div>

              {modalTab === 'support' && (
                <>
                  <p className="leading-relaxed text-neutral-300">
                    Support our entry by entering{' '}
                    <strong className="text-emerald-300">{hackathonId}</strong> in{' '}
                    <span className="font-mono text-sky-300">{botHandle}</span> — then tap{' '}
                    <strong className="text-white">Participate</strong>,{' '}
                    <strong className="text-white">open the Mini App &amp; fill your details</strong>{' '}
                    (or tap <strong className="text-white">Join Network</strong> in the bot)! Anyone
                    with <strong className="text-amber-200">50+ social followers</strong> can earn
                    micro &amp; mini rewards — more followers = bigger rewards!
                  </p>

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

                  <div className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-[11px] font-mono text-sky-300 break-all">
                    🔗 Direct Link: {directLink}
                  </div>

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

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
                </>
              )}

              {modalTab === 'rewards' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-emerald-400/25 bg-emerald-950/35 p-3.5 text-neutral-200">
                    <strong className="text-emerald-300">👥 Join Any Network to Earn:</strong> Join
                    any community inside <span className="font-mono text-sky-300">{botHandle}</span>{' '}
                    (via Mini App or <strong>Join Network</strong>). Communities receive{' '}
                    <strong>bigger &amp; centralized rewards</strong> from the decentralised network,
                    and anyone with <strong>50+ followers</strong> earns micro &amp; mini rewards!
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-emerald-500/30 bg-black/40 p-4">
                      <h4 className="text-sm font-bold text-emerald-300">🌐 TRACK 1: TOP COMMUNITIES</h4>
                      <div className="mt-3 space-y-3">
                        <div className="rounded-xl border border-amber-400/30 bg-amber-500/5 p-3">
                          <p className="font-bold text-amber-200">🥇 #1 Winning Community</p>
                          <ul className="mt-1.5 space-y-1 text-[11px] text-neutral-200">
                            <li>• Community Bounty Prize Pool</li>
                            <li>• Official Partner Spotlight across Baylight</li>
                            <li>• Sponsored Campus Event Support</li>
                            <li>• Brand Collaboration Opportunities</li>
                            <li>• Priority Startup Incubation Access</li>
                            <li>• Featured Inter-Campus Status</li>
                          </ul>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                          <p className="font-bold text-white">🏅 Top 10 Communities</p>
                          <ul className="mt-1 space-y-1 text-[11px] text-neutral-300">
                            <li>• Verified Chapter Spotlight</li>
                            <li>• Campus Event Grants &amp; Recognition</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-sky-500/30 bg-black/40 p-4">
                      <h4 className="text-sm font-bold text-sky-300">👤 TRACK 2: INDIVIDUAL BUILDERS</h4>
                      <div className="mt-3 space-y-2.5">
                        <div className="rounded-xl border border-amber-400/30 bg-amber-500/5 p-3">
                          <p className="font-bold text-amber-200">🥇 #1 Grand Network Champion</p>
                          <ul className="mt-1 space-y-0.5 text-[11px] text-neutral-200">
                            <li>• Individual Bounty Prize + Winner Certificate</li>
                            <li>• Verified Champion Badge + Paid Roles Priority</li>
                            <li>• Global Spotlight + Regional Coordinator Fast-Track</li>
                          </ul>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                          <p className="font-bold text-rose-200">🔥 Top 10 Connectors</p>
                          <p className="mt-0.5 text-[11px] text-neutral-300">
                            Paid Tech Roles, Sponsorships, Web3/AI Mentorship &amp; Certificates
                          </p>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                          <p className="font-bold text-emerald-200">🚀 Top 100 &amp; 🌟 Top 1,000 Builders</p>
                          <p className="mt-0.5 text-[11px] text-neutral-300">
                            Internships, Bounty Board, Digital Credentials, Micro-Bounties &amp; Hiring Drops
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {modalTab === 'coin' && (
                <div className="space-y-3">
                  <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-3.5 text-center">
                    <p className="text-sm font-extrabold text-amber-200">
                      🚀 HACKATHON 3: Your Idea. Your Coin. Your Community.
                    </p>
                    <p className="mt-1 text-[11px] text-neutral-200">
                      💸 <strong>Guaranteed Marketing Team — Just Use It, Pay After You Earn!</strong>{' '}
                      (Zero upfront Baylight service fee!)
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-black/40 p-3.5">
                      <p className="font-bold text-emerald-300">🪙 Create Your Own Coin &amp; Team</p>
                      <ul className="mt-1.5 space-y-1 text-[11px] text-neutral-300">
                        <li>• Token planning, deployment &amp; community rewards</li>
                        <li>• Full dev, design, marketing &amp; influencer support</li>
                        <li>• Hackathon 1 members can join Marketing Team &amp; earn!</li>
                      </ul>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-black/40 p-3.5">
                      <p className="font-bold text-sky-300">⛓️ Hackathon 2 (Crypto) &amp; Mini-Networks</p>
                      <ul className="mt-1.5 space-y-1 text-[11px] text-neutral-300">
                        <li>• Nominate creators or build a 30+ member mini-network in 30 days</li>
                        <li>• Leaders earn project coins, team rewards &amp; bounties</li>
                      </ul>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-black/40 p-3.5">
                    <p className="font-bold text-amber-200">📅 Important Dates</p>
                    <p className="mt-1 text-[11px] text-neutral-300">
                      <strong>Jan 5:</strong> Official Baylight Announcement Meeting •{' '}
                      <strong>Jan 10:</strong> Hackathon 1 Winners Announcement
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
