import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc, onSnapshot, deleteDoc } from "firebase/firestore";
import { 
  Student, 
  PointLog, 
  BingoRoom, 
  BingoPlayer, 
  BingoCard, 
  BingoCall, 
  BingoWinner, 
  GameLog,
  RpsRoom,
  OmokRoom,
  OmokRecord,
  PlazaPlayer,
  PlazaChat,
  PlazaEmotion
} from "./src/types/database";
import { DROPLET_COLORS } from "./src/data/colors";
import { ALL_ITEMS } from "./src/data/items";
import { fetchTowerQuestion } from "./src/lib/towerQuestions";

// Initialize Firebase
const firebaseConfigPath = path.join(process.cwd(), "firebase-applet-config.json");
const firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, "utf-8"));
const firebaseApp = initializeApp(firebaseConfig);
const firestoreDb = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

// Detect environment: preview or production
const APP_ENV = (process.env.NODE_ENV === "production") ? "production" : "preview";

function getDocId(baseId: string): string {
  if (!baseId) return baseId;
  if (baseId.startsWith("preview_") || baseId.startsWith("prod_")) {
    return baseId;
  }
  return APP_ENV === "production" ? `prod_${baseId}` : `preview_${baseId}`;
}

// Core Firestore undefined sanitizer to safely prevent Firestore Unsupported field value: undefined errors
function sanitizeForFirestore<T>(data: T): T {
  if (data === undefined) return null as any;
  return JSON.parse(JSON.stringify(data));
}

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Path to JSON backup for persistent local dev state
const DATASTORE_FILE = path.join(process.cwd(), "src", "lib", "datastore.json");

// Ensure folder exists
const libDir = path.join(process.cwd(), "src", "lib");
if (!fs.existsSync(libDir)) {
  fs.mkdirSync(libDir, { recursive: true });
}

// In-Memory Database State
let db = {
  students: [] as Student[],
  pointLogs: [] as PointLog[],
  gameLogs: [] as GameLog[],
  drawLogs: [] as any[],
  notices: [] as any[],
  nicknameLogs: [] as any[],
  bingoRooms: [] as BingoRoom[],
  bingoPlayers: [] as BingoPlayer[],
  bingoCards: [] as BingoCard[],
  bingoCalls: [] as BingoCall[],
  bingoWinners: [] as BingoWinner[],
  rpsRooms: [] as RpsRoom[],
  omokRooms: [] as OmokRoom[],
  omokRecords: [] as OmokRecord[],
  items: [] as any[],
  inventory: [] as any[],
  packages: { sanrio_pastel: false, summer: false } as Record<string, boolean>,
  suggestions: [] as any[],
  studentDesigns: [] as any[],
  blueprintTemplates: [] as any[],
  plazaPlayers: [] as PlazaPlayer[],
  plazaChats: [] as PlazaChat[],
  plazaEmotions: [] as PlazaEmotion[],
  customAssetOverrides: {} as Record<string, string>,
  plazaBgUrl: "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=1200",
  groupNames: ["1반", "2반", "3반", "미분류"],
  towerRankings: [] as { studentId: string; gameType: 'word_tower' | 'trivia_tower'; level: number; updatedAt: string }[],
  gameOrder: ["bingo_5x5", "bingo_4x4", "quiz-10", "quiz-20", "rps", "omok", "word_tower", "trivia_tower", "mystery"] as string[],
  mysteryProgress: [] as any[],
  mysteryEpisodeConfigs: {} as Record<string, any>,
  lastAppliedToProdAt: "" as string,
  gifticons: [
    { id: "gift_1", name: "상품1", price: 300, limit_qty: 10, sold_qty: 0, css_type: "coupon" },
    { id: "gift_2", name: "상품2", price: 500, limit_qty: 5, sold_qty: 0, css_type: "ticket" },
    { id: "gift_3", name: "상품3", price: 1000, limit_qty: 2, sold_qty: 0, css_type: "premium_ticket" }
  ] as any[]
};

// Flag to guarantee Firestore loaded successfully before permitting any Firestore writes/overwrites.
// This acts as a circuit breaker preventing empty Firestore loads due to cloud startups or API throttling from resetting data!
let isFirestoreLoadedSuccessfully = false;

// Character constants (Seeded default)
const CHARACTERS = [
  { id: 1, name: "파란 방울", color: "sky", rarity: "common", is_default: true, emoji: "💧" },
  { id: 2, name: "분홍 방울", color: "pink", rarity: "common", is_default: true, emoji: "🌸" },
  { id: 3, name: "노란 방울", color: "amber", rarity: "common", is_default: true, emoji: "☀️" },
  { id: 4, name: "초록 방울", color: "emerald", rarity: "common", is_default: true, emoji: "🍃" },
  { id: 5, name: "주황 방울", color: "orange", rarity: "common", is_default: true, emoji: "🍊" }
];

// Seed default items (151 items in total)
const SEED_ITEMS = ALL_ITEMS.map(item => ({
  id: item.id,
  name: item.name,
  type: item.part, // fallback for CSS matching
  part: item.part,
  price: item.price,
  css_key: item.css_key,
  description: item.description,
  rarity: item.rarity,
  is_active: item.is_active !== false,
  imagePrompt: item.imagePrompt,
  packageId: (item as any).packageId || null,
  packageName: (item as any).packageName || null,
  isSpecialItem: !!(item as any).isSpecialItem,
  created_at: "2026-06-11T03:00:00.000Z"
}));

function getDefaultColorForCharacter(characterId: number) {
  switch (characterId) {
    case 1:
      return {
        droplet_color_key: "sky_blue",
        droplet_color_name: "하늘방울",
        droplet_color_value: "#7DD3FC",
        droplet_color_gradient_from: "#BAE6FD",
        droplet_color_gradient_to: "#38BDF8",
        droplet_color_rarity: "common",
      };
    case 2:
      return {
        droplet_color_key: "pink",
        droplet_color_name: "분홍방울",
        droplet_color_value: "#F9A8D4",
        droplet_color_gradient_from: "#FBCFE8",
        droplet_color_gradient_to: "#F472B6",
        droplet_color_rarity: "common",
      };
    case 3:
      return {
        droplet_color_key: "lemon",
        droplet_color_name: "레몬방울",
        droplet_color_value: "#FDE68A",
        droplet_color_gradient_from: "#FEF3C7",
        droplet_color_gradient_to: "#FACC15",
        droplet_color_rarity: "common",
      };
    case 4:
      return {
        droplet_color_key: "soft_green",
        droplet_color_name: "연두방울",
        droplet_color_value: "#86EFAC",
        droplet_color_gradient_from: "#BBF7D0",
        droplet_color_gradient_to: "#4ADE80",
        droplet_color_rarity: "common",
      };
    case 5:
    default:
      return {
        droplet_color_key: "peach",
        droplet_color_name: "복숭아방울",
        droplet_color_value: "#FDBA74",
        droplet_color_gradient_from: "#FED7AA",
        droplet_color_gradient_to: "#FB923C",
        droplet_color_rarity: "common",
      };
  }
}

function seedItems() {
  db.items = SEED_ITEMS.map(item => {
    let isPkgActive = false;
    if (item.packageId) {
      if (!db.packages) {
        db.packages = { sanrio_pastel: false, summer: false };
      }
      isPkgActive = !!db.packages[item.packageId];
    }
    return {
      ...item,
      isPackageActive: isPkgActive
    };
  });
  console.log(`[Store] Synced ${db.items.length} shop items and saved.`);
}

function seedBlueprintTemplates() {
  if (!db.blueprintTemplates) {
    db.blueprintTemplates = [];
  }
  
  // Define default seeds representing cute official characters
  const defaultSeeds = [
    {
      id: "blueprint_default_sky",
      fileName: "하늘방울_기본_도안_가이드.svg",
      fileUrl: "data:image/svg+xml;base64," + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400">
  <defs>
    <pattern id="grid-sky" width="10" height="10" patternUnits="userSpaceOnUse">
      <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#E2E8F0" stroke-width="0.5" />
    </pattern>
    <linearGradient id="grad-sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#BAE6FD" />
      <stop offset="100%" stop-color="#38BDF8" />
    </linearGradient>
  </defs>
  <rect width="100" height="100" fill="#F8FAFC" rx="8" />
  <rect width="100" height="100" fill="url(#grid-sky)" rx="8" />
  <g opacity="0.3">
    <ellipse cx="15" cy="71" rx="5" ry="4" fill="url(#grad-sky)" transform="rotate(-15 15 71)" />
    <ellipse cx="85" cy="71" rx="5" ry="4" fill="url(#grad-sky)" transform="rotate(15 85 71)" />
    <path d="M 50 18 C 70 42, 84 55, 84 72 A 34 34 0 0 1 16 72 C 16 55, 30 42, 50 18 Z" fill="url(#grad-sky)" />
    <ellipse cx="34" cy="42" rx="3.5" ry="7.5" fill="white" fill-opacity="0.45" transform="rotate(-28 34 42)" />
    <circle cx="28" cy="52" r="1.8" fill="white" fill-opacity="0.4" />
    <g opacity="0.7">
      <circle cx="28" cy="65" r="4.5" fill="#FF8093" />
      <circle cx="72" cy="65" r="4.5" fill="#FF8093" />
    </g>
    <g>
      <ellipse cx="38" cy="58" rx="4.5" ry="7" fill="#2C351D" />
      <ellipse cx="62" cy="58" rx="4.5" ry="7" fill="#2C351D" />
      <circle cx="36" cy="56" r="1.5" fill="white" />
      <circle cx="60" cy="56" r="1.5" fill="white" />
    </g>
    <path d="M 45 66 Q 50 71 55 66" fill="none" stroke="#2C351D" stroke-width="2.5" stroke-linecap="round" />
  </g>
  <text x="50" y="93" font-family="'Inter', -apple-system, sans-serif" font-size="4.5" font-weight="bold" fill="#64748B" text-anchor="middle">[공식 하늘방울 꾸미기 기저 도안]</text>
</svg>`).toString("base64"),
      created_at: new Date().toISOString()
    },
    {
      id: "blueprint_default_pink",
      fileName: "분홍방울_기본_도안_가이드.svg",
      fileUrl: "data:image/svg+xml;base64," + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400">
  <defs>
    <pattern id="grid-pink" width="10" height="10" patternUnits="userSpaceOnUse">
      <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#E2E8F0" stroke-width="0.5" />
    </pattern>
    <linearGradient id="grad-pink" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FBCFE8" />
      <stop offset="100%" stop-color="#EC4899" />
    </linearGradient>
  </defs>
  <rect width="100" height="100" fill="#FFF1F2" rx="8" />
  <rect width="100" height="100" fill="url(#grid-pink)" rx="8" />
  <g opacity="0.3">
    <ellipse cx="15" cy="71" rx="5" ry="4" fill="url(#grad-pink)" transform="rotate(-15 15 71)" />
    <ellipse cx="85" cy="71" rx="5" ry="4" fill="url(#grad-pink)" transform="rotate(15 85 71)" />
    <path d="M 50 18 C 70 42, 84 55, 84 72 A 34 34 0 0 1 16 72 C 16 55, 30 42, 50 18 Z" fill="url(#grad-pink)" />
    <ellipse cx="34" cy="42" rx="3.5" ry="7.5" fill="white" fill-opacity="0.45" transform="rotate(-28 34 42)" />
    <circle cx="28" cy="52" r="1.8" fill="white" fill-opacity="0.4" />
    <g opacity="0.7">
      <circle cx="28" cy="65" r="4.5" fill="#FF5E7E" />
      <circle cx="72" cy="65" r="4.5" fill="#FF5E7E" />
    </g>
    <g>
      <ellipse cx="38" cy="58" rx="4.5" ry="7" fill="#3D1A24" />
      <ellipse cx="62" cy="58" rx="4.5" ry="7" fill="#3D1A24" />
      <circle cx="36" cy="56" r="1.5" fill="white" />
      <circle cx="60" cy="56" r="1.5" fill="white" />
    </g>
    <path d="M 45 66 Q 50 71 55 66" fill="none" stroke="#3D1A24" stroke-width="2.5" stroke-linecap="round" />
  </g>
  <text x="50" y="93" font-family="'Inter', -apple-system, sans-serif" font-size="4.5" font-weight="bold" fill="#881337" text-anchor="middle">[공식 분홍방울 꾸미기 기저 도안]</text>
</svg>`).toString("base64"),
      created_at: new Date().toISOString()
    },
    {
      id: "blueprint_default_yellow",
      fileName: "노란방울_기본_도안_가이드.svg",
      fileUrl: "data:image/svg+xml;base64," + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400">
  <defs>
    <pattern id="grid-yellow" width="10" height="10" patternUnits="userSpaceOnUse">
      <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#E2E8F0" stroke-width="0.5" />
    </pattern>
    <linearGradient id="grad-yellow" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FEF08A" />
      <stop offset="100%" stop-color="#FBBF24" />
    </linearGradient>
  </defs>
  <rect width="100" height="100" fill="#FEFCE8" rx="8" />
  <rect width="100" height="100" fill="url(#grid-yellow)" rx="8" />
  <g opacity="0.3">
    <ellipse cx="15" cy="71" rx="5" ry="4" fill="url(#grad-yellow)" transform="rotate(-15 15 71)" />
    <ellipse cx="85" cy="71" rx="5" ry="4" fill="url(#grad-yellow)" transform="rotate(15 85 71)" />
    <path d="M 50 18 C 70 42, 84 55, 84 72 A 34 34 0 0 1 16 72 C 16 55, 30 42, 50 18 Z" fill="url(#grad-yellow)" />
    <ellipse cx="34" cy="42" rx="3.5" ry="7.5" fill="white" fill-opacity="0.45" transform="rotate(-28 34 42)" />
    <circle cx="28" cy="52" r="1.8" fill="white" fill-opacity="0.4" />
    <g opacity="0.7">
      <circle cx="28" cy="65" r="4.5" fill="#FF8093" />
      <circle cx="72" cy="65" r="4.5" fill="#FF8093" />
    </g>
    <g>
      <ellipse cx="38" cy="58" rx="4.5" ry="7" fill="#451A03" />
      <ellipse cx="62" cy="58" rx="4.5" ry="7" fill="#451A03" />
      <circle cx="36" cy="56" r="1.5" fill="white" />
      <circle cx="60" cy="56" r="1.5" fill="white" />
    </g>
    <path d="M 45 66 Q 50 71 55 66" fill="none" stroke="#451A03" stroke-width="2.5" stroke-linecap="round" />
  </g>
  <text x="50" y="93" font-family="'Inter', -apple-system, sans-serif" font-size="4.5" font-weight="bold" fill="#78350F" text-anchor="middle">[공식 노란방울 꾸미기 기저 도안]</text>
</svg>`).toString("base64"),
      created_at: new Date().toISOString()
    }
  ];

  // Merge default seeds so they are always in blueprintTemplates list
  for (const seed of defaultSeeds) {
    const existingIndex = db.blueprintTemplates.findIndex((t: any) => t.id === seed.id);
    if (existingIndex !== -1) {
      db.blueprintTemplates[existingIndex] = {
        ...db.blueprintTemplates[existingIndex],
        fileName: seed.fileName,
        fileUrl: seed.fileUrl
      };
    } else {
      db.blueprintTemplates.unshift(seed);
    }
  }
}

// Legacy local backup loader
function loadStoreLocal() {
  try {
    if (fs.existsSync(DATASTORE_FILE)) {
      const data = fs.readFileSync(DATASTORE_FILE, "utf-8");
      const parsed = JSON.parse(data);
      db = {
        ...db,
        ...parsed,
        items: parsed.items || [],
        inventory: parsed.inventory || [],
        gifticons: parsed.gifticons || [
          { id: "gift_1", name: "상품1", price: 300, limit_qty: 10, sold_qty: 0, css_type: "coupon" },
          { id: "gift_2", name: "상품2", price: 500, limit_qty: 5, sold_qty: 0, css_type: "ticket" },
          { id: "gift_3", name: "상품3", price: 1000, limit_qty: 2, sold_qty: 0, css_type: "premium_ticket" }
        ]
      };
    }
  } catch (err) {
    console.error("[Store] Local fallback loader error:", err);
  }
}

// Save to both Local file & Firestore asynchronously in the background
async function saveToFirestore() {
  if (!isFirestoreLoadedSuccessfully) {
    console.warn("[Firestore] Save blocked! Remote database was not loaded successfully. Overwriting is disabled to prevent data loss (rollback/reset protection).");
    return;
  }
  try {
    await Promise.all([
      setDoc(doc(firestoreDb, "datacenter", getDocId("students")), sanitizeForFirestore({ list: db.students }), { merge: false }),
      setDoc(doc(firestoreDb, "datacenter", getDocId("students_backup")), sanitizeForFirestore({ list: db.students, updatedAt: new Date().toISOString() }), { merge: false }),
      setDoc(doc(firestoreDb, "datacenter", getDocId("inventory")), sanitizeForFirestore({ list: db.inventory }), { merge: false }),
      setDoc(doc(firestoreDb, "datacenter", getDocId("logs")), sanitizeForFirestore({ pointLogs: db.pointLogs, gameLogs: db.gameLogs, drawLogs: db.drawLogs || [], nicknameLogs: db.nicknameLogs || [], mysteryProgress: db.mysteryProgress || [] }), { merge: false }),
      setDoc(doc(firestoreDb, "datacenter", getDocId("rooms")), sanitizeForFirestore({ rooms: db.bingoRooms, players: db.bingoPlayers, winners: db.bingoWinners, rpsRooms: db.rpsRooms, omokRooms: db.omokRooms || [], omokRecords: db.omokRecords || [] }), { merge: false }),
      setDoc(doc(firestoreDb, "datacenter", getDocId("game")), sanitizeForFirestore({ cards: db.bingoCards, calls: db.bingoCalls }), { merge: false }),
      setDoc(doc(firestoreDb, "datacenter", getDocId("settings")), sanitizeForFirestore({ 
        items: db.items, 
        gifticons: db.gifticons, 
        packages: db.packages || { sanrio_pastel: false, summer: false }, 
        customAssetOverrides: db.customAssetOverrides || {},
        plazaBgUrl: db.plazaBgUrl || "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=1200",
        groupNames: db.groupNames || ["1반", "2반", "3반", "미분류"],
        notices: db.notices || [],
        towerRankings: db.towerRankings || [],
        gameOrder: db.gameOrder || ["bingo_5x5", "bingo_4x4", "quiz-10", "quiz-20", "rps", "omok", "word_tower", "trivia_tower", "mystery"],
        mysteryEpisodeConfigs: db.mysteryEpisodeConfigs || {},
        lastAppliedToProdAt: db.lastAppliedToProdAt || ""
      }), { merge: false }),
      setDoc(doc(firestoreDb, "datacenter", getDocId("suggestions")), sanitizeForFirestore({ suggestions: db.suggestions || [], studentDesigns: db.studentDesigns || [], blueprintTemplates: db.blueprintTemplates || [] }), { merge: false }),
      setDoc(doc(firestoreDb, "datacenter", getDocId("plaza")), sanitizeForFirestore({ players: db.plazaPlayers || [], chats: db.plazaChats || [], emotions: db.plazaEmotions || [] }), { merge: false })
    ]);
    console.log("[Firestore] Synced Memory to Cloud Database successfully.");
  } catch (err) {
    console.error("[Firestore] Sync memory to Cloud Database failed:", err);
  }
}

function saveStore() {
  try {
    fs.writeFileSync(DATASTORE_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (err) {
    console.error("[Store] Error saving local backup file:", err);
  }

  // Trigger Firestore sync fire-and-forget
  saveToFirestore().catch(err => {
    console.error("[Firestore] Background sync error:", err);
  });
}

// Load initial state from Cloud Firestore
async function loadStore() {
  try {
    console.log("[Firestore] Loading state from remote database...");
    const docs = await Promise.all([
      getDoc(doc(firestoreDb, "datacenter", getDocId("students"))),
      getDoc(doc(firestoreDb, "datacenter", getDocId("inventory"))),
      getDoc(doc(firestoreDb, "datacenter", getDocId("logs"))),
      getDoc(doc(firestoreDb, "datacenter", getDocId("rooms"))),
      getDoc(doc(firestoreDb, "datacenter", getDocId("game"))),
      getDoc(doc(firestoreDb, "datacenter", getDocId("settings"))),
      getDoc(doc(firestoreDb, "datacenter", getDocId("suggestions"))),
      getDoc(doc(firestoreDb, "datacenter", getDocId("students_backup"))),
      getDoc(doc(firestoreDb, "datacenter", getDocId("plaza")))
    ]);

    const [studentsDoc, inventoryDoc, logsDoc, roomsDoc, gameDoc, settingsDoc, suggestionsDoc, backupDoc, plazaDoc] = docs;

    if (studentsDoc.exists() && studentsDoc.data().list && studentsDoc.data().list.length > 0) {
      db.students = studentsDoc.data().list || [];
    } else if (backupDoc.exists() && backupDoc.data().list && backupDoc.data().list.length > 0) {
      console.log("[Firestore] Recovered students lists from secure backup_students doc!");
      db.students = backupDoc.data().list || [];
    } else {
      db.students = [];
    }
    if (inventoryDoc.exists()) {
      db.inventory = inventoryDoc.data().list || [];
    }
    if (logsDoc.exists()) {
      db.pointLogs = logsDoc.data().pointLogs || [];
      db.gameLogs = logsDoc.data().gameLogs || [];
      db.drawLogs = logsDoc.data().drawLogs || [];
      db.nicknameLogs = logsDoc.data().nicknameLogs || [];
      db.mysteryProgress = logsDoc.data().mysteryProgress || [];
    }
    if (roomsDoc.exists()) {
      db.bingoRooms = roomsDoc.data().rooms || [];
      db.bingoPlayers = roomsDoc.data().players || [];
      db.bingoWinners = roomsDoc.data().winners || [];
      db.rpsRooms = roomsDoc.data().rpsRooms || [];
      db.omokRooms = roomsDoc.data().omokRooms || [];
      db.omokRecords = roomsDoc.data().omokRecords || [];
    }
    if (gameDoc.exists()) {
      db.bingoCards = gameDoc.data().cards || [];
      db.bingoCalls = gameDoc.data().calls || [];
    }
    if (settingsDoc.exists()) {
      db.items = settingsDoc.data().items || [];
      db.gifticons = settingsDoc.data().gifticons || [];
      db.packages = settingsDoc.data().packages || { sanrio_pastel: false, summer: false };
      db.customAssetOverrides = settingsDoc.data().customAssetOverrides || {};
      db.plazaBgUrl = settingsDoc.data().plazaBgUrl || "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=1200";
      db.groupNames = settingsDoc.data().groupNames || ["1반", "2반", "3반", "미분류"];
      db.notices = settingsDoc.data().notices || [];
      db.towerRankings = settingsDoc.data().towerRankings || [];
      db.mysteryEpisodeConfigs = settingsDoc.data().mysteryEpisodeConfigs || {};
      db.lastAppliedToProdAt = settingsDoc.data().lastAppliedToProdAt || "";
      let loadedOrder = settingsDoc.data().gameOrder || ["bingo_5x5", "bingo_4x4", "quiz-10", "quiz-20", "rps", "omok", "word_tower", "trivia_tower", "mystery"];
      if (!loadedOrder.includes("mystery")) {
        loadedOrder.push("mystery");
      }
      db.gameOrder = loadedOrder;
      if (db.customAssetOverrides) {
        delete db.customAssetOverrides["special_sanrio_cat_ears"];
      }
    }
    if (suggestionsDoc.exists()) {
      db.suggestions = suggestionsDoc.data().suggestions || [];
      db.studentDesigns = suggestionsDoc.data().studentDesigns || [];
      db.blueprintTemplates = suggestionsDoc.data().blueprintTemplates || [];
    }

    if (plazaDoc && plazaDoc.exists()) {
      db.plazaPlayers = plazaDoc.data().players || [];
      db.plazaChats = plazaDoc.data().chats || [];
      db.plazaEmotions = plazaDoc.data().emotions || [];
    }

    // Mark Firestore load as completely successful so that future saveStore/saveToFirestore calls are allowed.
    isFirestoreLoadedSuccessfully = true;

    // Try migrating from local datastore.json if Firestore is completely empty
    if (!db.students || db.students.length === 0) {
      if (fs.existsSync(DATASTORE_FILE)) {
        console.log("[Firestore] Firestore is blank. Importing from existing local JSON file backup...");
        loadStoreLocal();
        await saveToFirestore();
      }
    }

    // Sanitize values
    if (db.students) {
      db.students.forEach((s: any) => {
        if (!s.login_id) {
          s.login_id = s.nickname;
        }
        if (!s.group_name) {
          s.group_name = "미분류";
        }
        if (!s.equipped_items || Array.isArray(s.equipped_items)) {
          s.equipped_items = {};
        }
        if (!s.droplet_color_key) {
          const defaults = getDefaultColorForCharacter(s.character_id || 1);
          s.droplet_color_key = defaults.droplet_color_key;
          s.droplet_color_name = defaults.droplet_color_name;
          s.droplet_color_value = defaults.droplet_color_value;
          s.droplet_color_gradient_from = defaults.droplet_color_gradient_from;
          s.droplet_color_gradient_to = defaults.droplet_color_gradient_to;
          s.droplet_color_rarity = defaults.droplet_color_rarity;
        }
      });
    }

    seedItems();
    seedBlueprintTemplates();
    saveStore(); // Direct persist of newly updated SEED_ITEMS to Firestore and local backup
    console.log(`[Firestore] Initial load complete. Students: ${db.students.length}, Rooms: ${db.bingoRooms.length}`);
  } catch (err) {
    console.error("[Firestore] Remote load failed, using local file backup:", err);
    loadStoreLocal();
    seedItems();
    seedBlueprintTemplates();
  }
}

// Helper function to safely verify admin privileges even on cold-start or slow-sync database conditions
async function verifyAdminId(adminId: any): Promise<Student | null> {
  if (adminId === undefined || adminId === null || adminId === "") return null;
  const targetIdStr = String(adminId).trim().toLowerCase();

  let admin = db.students.find(s => s && s.id && String(s.id).trim().toLowerCase() === targetIdStr);
  if (!admin) {
    try {
      const snap = await getDoc(doc(firestoreDb, "datacenter", getDocId("students")));
      if (snap.exists()) {
        const list = snap.data().list || [];
        admin = list.find((s: any) => s && s.id && String(s.id).trim().toLowerCase() === targetIdStr);
        if (admin) {
          db.students = list; // Hydrate local memory immediately
        }
      }
    } catch (err) {
      console.error("[verifyAdminId] Error hydrating admin from Firestore fallback:", err);
    }
  }
  if (admin && admin.role === "admin") {
    return admin;
  }
  return null;
}

// Active automatic database backup mechanism for student records in Asia/Seoul timezone conversion
function getKSTBackupDetails(dateInput: Date = new Date()) {
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });
    
    const parts = formatter.formatToParts(dateInput);
    const getVal = (type: string) => parts.find(p => p.type === type)?.value || "00";
    
    const year = getVal("year");
    const month = getVal("month");
    const day = getVal("day");
    const hourRaw = getVal("hour");
    const minutesRaw = getVal("minute");
    const secondsRaw = getVal("second");
    
    const minutesVal = parseInt(minutesRaw, 10);
    const hoursVal = parseInt(hourRaw, 10) % 24;
    
    const pad = (num: number) => String(num).padStart(2, "0");
    const hours = pad(hoursVal);
    
    const slotMinutes = minutesVal < 30 ? "00" : "30";
    const snapshotSlotKey = `${year}-${month}-${day} ${hours}:${slotMinutes}`;
    const createdAtKST = `${year}-${month}-${day} ${hours}:${pad(minutesVal)}:${secondsRaw}`;
    const createdAt = dateInput.toISOString();

    return {
      snapshotSlotKey,
      createdAtKST,
      createdAt,
      minutes: minutesVal
    };
  } catch (err) {
    console.error("[getKSTBackupDetails] Failed to format timezone via Intl formatToParts, falling back to basic UTC shift.", err);
    // Bulletproof fallback in case environment Intl lacks timeZone data
    const KST_OFFSET = 9 * 60 * 60 * 1000;
    const kstTime = new Date(dateInput.getTime() + KST_OFFSET);
    const pad = (num: number) => String(num).padStart(2, "0");
    const year = kstTime.getUTCFullYear();
    const month = pad(kstTime.getUTCMonth() + 1);
    const day = pad(kstTime.getUTCDate());
    const hours = pad(kstTime.getUTCHours());
    const minutesVal = kstTime.getUTCMinutes();
    const seconds = pad(kstTime.getUTCSeconds());
    
    const slotMinutes = minutesVal < 30 ? "00" : "30";
    const snapshotSlotKey = `${year}-${month}-${day} ${hours}:${slotMinutes}`;
    const createdAtKST = `${year}-${month}-${day} ${hours}:${pad(minutesVal)}:${seconds}`;
    const createdAt = dateInput.toISOString();
    return {
      snapshotSlotKey,
      createdAtKST,
      createdAt,
      minutes: minutesVal
    };
  }
}

let lastCompletedAutoSlotKey: string | null = null;
let isBackupInProgress = false; // Mutex gate to prevent multi-instance concurrent collision

async function triggerPeriodicStudentBackup(source: "auto" | "manual" = "manual", memoCustom?: string) {
  // Deprecated as requested: "자동 수동 백업은 그냥 기능을 삭제하자.."
  return;
}

// Initial fire of async loadStore during bootup
loadStore().then(async () => {
  console.log("[Firestore] Startup database loaded successfully.");
  // One-time startup sweep to wipe all saved backups as requested by user
  const WIPED_SENTINEL_FILE = path.join(process.cwd(), "src", "lib", "backups_wiped.sentinel");
  if (!fs.existsSync(WIPED_SENTINEL_FILE)) {
    try {
      const registryRef = doc(firestoreDb, "datacenter", getDocId("backups_registry"));
      const snap = await getDoc(registryRef);
      if (snap.exists()) {
        const list = snap.data().list || [];
        if (list.length > 0) {
          console.log(`[Firestore Cleanup] Wiping ${list.length} existing student backups as requested...`);
          for (const entry of list) {
            const bid = entry.snapshotId || entry.id;
            if (bid) {
              try {
                await deleteDoc(doc(firestoreDb, "datacenter", getDocId(bid)));
                console.log(`[Firestore Cleanup] Deleted backup doc: ${bid}`);
              } catch (e) {
                console.error(`[Firestore Cleanup] Failed to delete backup doc: ${bid}`, e);
              }
            }
          }
        }
        await setDoc(registryRef, { list: [] }, { merge: false });
        console.log("[Firestore Cleanup] Cleaned backups registry document successfully.");
      }
      fs.writeFileSync(WIPED_SENTINEL_FILE, "complete", "utf-8");
    } catch (err) {
      console.error("[Firestore Cleanup] Error processing manual wipe of saved backups:", err);
    }
  } else {
    console.log("[Firestore Cleanup] Backup wipe already executed once, skipping wipe to preserve new manual backups.");
  }
}).catch(err => {
  console.error("[Firestore] Startup database loading failed:", err);
});

// Setup real-time listeners for updates written by other instances/containers
onSnapshot(doc(firestoreDb, "datacenter", getDocId("students")), (snapshot) => {
  if (snapshot.exists()) {
    db.students = snapshot.data().list || [];
  }
});
onSnapshot(doc(firestoreDb, "datacenter", getDocId("inventory")), (snapshot) => {
  if (snapshot.exists()) {
    db.inventory = snapshot.data().list || [];
  }
});
onSnapshot(doc(firestoreDb, "datacenter", getDocId("logs")), (snapshot) => {
  if (snapshot.exists()) {
    db.pointLogs = snapshot.data().pointLogs || [];
    db.gameLogs = snapshot.data().gameLogs || [];
    db.mysteryProgress = snapshot.data().mysteryProgress || [];
  }
});
onSnapshot(doc(firestoreDb, "datacenter", getDocId("rooms")), (snapshot) => {
  if (snapshot.exists()) {
    db.bingoRooms = snapshot.data().rooms || [];
    db.bingoPlayers = snapshot.data().players || [];
    db.bingoWinners = snapshot.data().winners || [];
  }
});
onSnapshot(doc(firestoreDb, "datacenter", getDocId("game")), (snapshot) => {
  if (snapshot.exists()) {
    db.bingoCards = snapshot.data().cards || [];
    db.bingoCalls = snapshot.data().calls || [];
  }
});
onSnapshot(doc(firestoreDb, "datacenter", getDocId("settings")), (snapshot) => {
  if (snapshot.exists()) {
    db.items = snapshot.data().items || [];
    db.gifticons = snapshot.data().gifticons || [];
    db.packages = snapshot.data().packages || { sanrio_pastel: false, summer: false };
    db.customAssetOverrides = snapshot.data().customAssetOverrides || {};
    db.plazaBgUrl = snapshot.data().plazaBgUrl || "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=1200";
    db.groupNames = snapshot.data().groupNames || ["1반", "2반", "3반", "미분류"];
    db.lastAppliedToProdAt = snapshot.data().lastAppliedToProdAt || "";
    db.notices = snapshot.data().notices || [];
    db.towerRankings = snapshot.data().towerRankings || [];
    db.mysteryEpisodeConfigs = snapshot.data().mysteryEpisodeConfigs || {};
    db.gameOrder = snapshot.data().gameOrder || ["bingo_5x5", "bingo_4x4", "quiz-10", "quiz-20", "rps", "omok", "word_tower", "trivia_tower", "mystery"];
  }
});

onSnapshot(doc(firestoreDb, "datacenter", getDocId("plaza")), (snapshot) => {
  if (snapshot.exists()) {
    db.plazaPlayers = snapshot.data().players || [];
    db.plazaChats = snapshot.data().chats || [];
    db.plazaEmotions = snapshot.data().emotions || [];
  }
});

// Utility for MD5 mock hash (custom simple hash to secure PIN strings)
function hashPin(pin: string): string {
  let hash = 0;
  for (let i = 0; i < pin.length; i++) {
    const char = pin.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return "pin_hash_" + Math.abs(hash).toString(16);
}

// Helper to calculate bingo counts
function calculateBingos(marked: boolean[]): number {
  if (!marked) return 0;
  if (marked.length === 16) {
    let lineCount = 0;
    // 1. Rows
    for (let r = 0; r < 4; r++) {
      let count = 0;
      if (marked[r * 4]) count++;
      if (marked[r * 4 + 1]) count++;
      if (marked[r * 4 + 2]) count++;
      if (marked[r * 4 + 3]) count++;
      if (count >= 3) {
        lineCount++;
      }
    }
    // 2. Columns
    for (let c = 0; c < 4; c++) {
      let count = 0;
      if (marked[c]) count++;
      if (marked[c + 4]) count++;
      if (marked[c + 8]) count++;
      if (marked[c + 12]) count++;
      if (count >= 3) {
        lineCount++;
      }
    }
    // 3. Diagonals
    {
      let count = 0;
      if (marked[0]) count++;
      if (marked[5]) count++;
      if (marked[10]) count++;
      if (marked[15]) count++;
      if (count >= 3) {
        lineCount++;
      }
    }
    {
      let count = 0;
      if (marked[3]) count++;
      if (marked[6]) count++;
      if (marked[9]) count++;
      if (marked[12]) count++;
      if (count >= 3) {
        lineCount++;
      }
    }
    return lineCount;
  } else {
    let lineCount = 0;
    // 1. Rows
    for (let r = 0; r < 5; r++) {
      if (marked[r * 5] && marked[r * 5 + 1] && marked[r * 5 + 2] && marked[r * 5 + 3] && marked[r * 5 + 4]) {
        lineCount++;
      }
    }
    // 2. Columns
    for (let c = 0; c < 5; c++) {
      if (marked[c] && marked[c + 5] && marked[c + 10] && marked[c + 15] && marked[c + 20]) {
        lineCount++;
      }
    }
    // 3. Diagonals
    if (marked[0] && marked[6] && marked[12] && marked[18] && marked[24]) {
      lineCount++;
    }
    if (marked[4] && marked[8] && marked[12] && marked[16] && marked[20]) {
      lineCount++;
    }
    return lineCount;
  }
}

// Scheduler for Nightly 10 PM (22:00) KST Backup to datastore.json
let lastScheduledBackupDate = "";

setInterval(() => {
  try {
    // Get current time in KST (Korean Standard Time: UTC+9)
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const kst = new Date(utc + (3600000 * 9));
    
    const year = kst.getFullYear();
    const month = String(kst.getMonth() + 1).padStart(2, "0");
    const date = String(kst.getDate()).padStart(2, "0");
    const hour = kst.getHours();
    const minute = kst.getMinutes();
    
    const kstDayString = `${year}-${month}-${date}`;
    
    // If it is 22:00 (10 PM) in KST and we haven't run it today yet
    if (hour === 22 && minute === 0 && lastScheduledBackupDate !== kstDayString) {
      lastScheduledBackupDate = kstDayString;
      console.log(`[Scheduled Backup KST 22:00] Automatically syncing current state to datastore.json on ${kstDayString}...`);
      
      // Save memory state to preset
      fs.writeFileSync(DATASTORE_FILE, JSON.stringify(db, null, 2), "utf-8");
      console.log("[Scheduled Backup] datastore.json has been automatically updated successfully!");
    }
  } catch (err) {
    console.error("[Scheduled Backup Error]", err);
  }
}, 30000); // Check every 30 seconds

// System tick interval for Word Auto Resolution (4-second checker)
setInterval(() => {
  const now = new Date();
  
  // Find playing rooms
  const activeRooms = db.bingoRooms.filter(r => r.status === "playing");
  
  for (const room of activeRooms) {
    // Find unresolved call with deadline passed
    const callToResolve = db.bingoCalls.find(
      c => c.room_id === room.id && !c.resolved && now >= new Date(c.response_deadline)
    );

    if (callToResolve) {
      console.log(`[Bingo Resolution] Resolving word: "${callToResolve.word}" in room: ${room.title}`);
      
      callToResolve.resolved = true;
      const targetWord = callToResolve.word.trim();

      // Find all students in this room
      const players = db.bingoPlayers.filter(p => p.room_id === room.id);
      const matchedStudentIds: string[] = [];

      for (const player of players) {
        // Do NOT auto-mark the submitter of this word (from instruction: "제시어 제출자의 빙고판은 응답 대상에서 제외합니다.")
        if (player.student_id === callToResolve.submitter_id) {
          continue;
        }

        // Check if player has card
        const cardIndex = db.bingoCards.findIndex(
          c => c.room_id === room.id && c.student_id === player.student_id
        );

        if (cardIndex !== -1) {
          const card = db.bingoCards[cardIndex];
          const wordPos = card.words_json.findIndex(
            w => w.trim() === targetWord
          );

          if (wordPos !== -1) {
            // Auto mark!
            card.marked_json[wordPos] = true;
            card.updated_at = now.toISOString();

            // Recompute counts
            const numMarked = card.marked_json.filter(Boolean).length;
            const newBingos = calculateBingos(card.marked_json);

            player.marked_count = numMarked;
            player.bingo_count = newBingos;
            
            matchedStudentIds.push(player.student_id);
          }
        }
      }

      callToResolve.matched_student_ids = matchedStudentIds;

      // Determine next turn
      // "first_responder_id가 있으면 그 학생에게 차례를 넘깁니다. first_responder_id가 없으면 원래 제출자 A에게 차례를 돌려줍니다."
      // 규정: 제출한 답에 대해 응답자가 없으면, 최대 3회까지 제출자가 계속 진행 가능하며, 이후에는 랜덤으로 순서를 변경합니다.
      let nextTurnId = callToResolve.submitter_id;
      if (callToResolve.first_responder_id) {
        nextTurnId = callToResolve.first_responder_id;
        // 응답자가 매칭되었으므로 무응답 연속 횟수 초기화
        room.consecutive_no_respondent_count = 0;
      } else {
        // 응답자가 없음! 무응답 연속 횟수 1 증가
        room.consecutive_no_respondent_count = (room.consecutive_no_respondent_count || 0) + 1;
        
        if (room.consecutive_no_respondent_count >= 3) {
          console.log(`[Bingo Resolution] ${callToResolve.submitter_nickname} 학생의 제시어에 3회 연속 무응답 발생. 다음 턴을 다른 학생으로 랜덤 지정합니다.`);
          const eligiblePlayers = db.bingoPlayers.filter(
            p => p.room_id === room.id && p.has_card
          );
          if (eligiblePlayers.length > 0) {
            const nextPlayer = eligiblePlayers[Math.floor(Math.random() * eligiblePlayers.length)];
            nextTurnId = nextPlayer.student_id;
          }
          // 무응답 연속 횟수 초기화
          room.consecutive_no_respondent_count = 0;
        }
      }

      room.current_turn_student_id = nextTurnId;
      callToResolve.next_turn_student_id = nextTurnId;

      // Decrement extra_calls_remaining if first bingo already triggered
      if (room.extra_calls_remaining !== null) {
        room.extra_calls_remaining -= 1;
        console.log(`[Bingo Resolution] Extra calls remaining: ${room.extra_calls_remaining}`);
        
        if (room.extra_calls_remaining <= 0) {
          room.status = "ended";
          room.ended_at = now.toISOString();
          room.current_turn_student_id = null;
          console.log(`[Bingo Resolution] Bingo Game finished via extra moves countdown!`);
        }
      }

      saveStore();
    }
  }
}, 300);

// ==========================================
// API Endpoints
// ==========================================

// Constants
app.get("/api/characters", (req, res) => {
  res.json(CHARACTERS);
});

// Member Signup
app.post("/api/auth/signup", (req, res) => {
  try {
    const { nickname, pin } = req.body;
    if (!nickname || !pin || nickname.trim() === "") {
       res.status(400).json({ error: "올바른 아이디(이름)와 PIN을 입력하세요." });
       return;
    }

    let cleanName = nickname.trim();
    let initialRole: 'student' | 'admin' = 'student';
    if (cleanName.startsWith("admin_")) {
      initialRole = 'admin';
      cleanName = cleanName.substring(6).trim(); // Remove "admin_" prefix, resulting in e.g. "조용식"
    }

    if (cleanName === "") {
       res.status(400).json({ error: "올바른 아이디(이름)를 입력하세요." });
       return;
    }

    const existing = db.students.find(s => 
      (s.login_id && s.login_id.toLowerCase() === cleanName.toLowerCase()) ||
      (!s.login_id && s.nickname && s.nickname.toLowerCase() === cleanName.toLowerCase())
    );
    
    if (existing) {
       res.status(400).json({ error: "이미 존재하는 아이디(이름)입니다." });
       return;
    }

    // Pick random waterdrop character id
    const randChar = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
    const studentId = "student_" + Math.random().toString(36).substr(2, 9);
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10); // YYYY-MM-DD

    const defaults = getDefaultColorForCharacter(randChar.id);
    const newStudent: Student = {
      id: studentId,
      login_id: cleanName,
      nickname: cleanName,
      pin_hash: hashPin(pin),
      character_id: randChar.id,
      points: 200, // Rule: 가입 시 200포인트 지급
      created_at: now.toISOString(),
      last_login_date: todayStr,
      status: "active",
      equipped_items: {},
      role: initialRole,
      group_name: "미분류",
      ...defaults
    };

    // Logging points
    const logId = "log_" + Math.random().toString(36).substr(2, 9);
    const joinLog: PointLog = {
      id: logId,
      student_id: studentId,
      type: "JOIN",
      amount: 200,
      balance_after: 200,
      memo: "회원가입 축하 물방울 가입 축하금",
      created_at: now.toISOString()
    };

    db.students.push(newStudent);
    db.pointLogs.push(joinLog);
    saveStore();

    res.json({ success: true, user: newStudent });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Member Login
app.post("/api/auth/login", (req, res) => {
  try {
    const { nickname, pin } = req.body;
    if (!nickname || !pin) {
       res.status(400).json({ error: "올바른 로그인 아이디(이름)와 PIN을 입력해주세요." });
       return;
    }

    let cleanName = nickname.trim();
    if (cleanName.startsWith("admin_")) {
      cleanName = cleanName.substring(6).trim();
    }
    // Seek by login_id first. Falling back to nickname to allow older users to seamlessly log in.
    const student = db.students.find(s => 
      (s.login_id && s.login_id.toLowerCase() === cleanName.toLowerCase()) || 
      (!s.login_id && s.nickname.toLowerCase() === cleanName.toLowerCase())
    );

    if (!student) {
       res.status(404).json({ error: "가입되지 않은 회원입니다. 새로 가입해주세요!" });
       return;
    }

    if (student.status === "blocked") {
       res.status(403).json({ error: "정지된 계정입니다. 선생님에게 문의하세요." });
       return;
    }

    if (student.pin_hash !== hashPin(pin)) {
       res.status(401).json({ error: "PIN 번호가 알맞지 않습니다." });
       return;
    }

    // Attendance Point Check (last_login_date)
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    let earnedDailyBonus = false;

    if (student.last_login_date !== todayStr) {
      // Award 10 points
      student.points += 10;
      student.last_login_date = todayStr;
      earnedDailyBonus = true;

      // Log Point Log
      const logId = "log_" + Math.random().toString(36).substr(2, 9);
      const attendanceLog: PointLog = {
        id: logId,
        student_id: student.id,
        type: "DAILY",
        amount: 10,
        balance_after: student.points,
        memo: `오늘 첫 출석 선물포인트 지급`,
        created_at: now.toISOString()
      };

      db.pointLogs.push(attendanceLog);
      saveStore();
    }

    res.json({ success: true, user: student, earnedDailyBonus });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get Current User Profile (Realtime sync for students)
app.get("/api/auth/me", (req, res) => {
  try {
    const studentId = req.query.studentId as string;
    if (!studentId) {
      res.status(400).json({ error: "studentId가 비어있습니다." });
      return;
    }
    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(404).json({ error: "존재하지 않는 학생입니다." });
      return;
    }
    if (student.status === "blocked") {
      res.status(403).json({ error: "blocked" });
      return;
    }
    const todayStr = new Date().toISOString().substring(0, 10);
    const quizChallengesToday = db.gameLogs.filter(log => {
      const isQuiz = log.game_type === "TRIVIA_QUIZ_START";
      const isMe = log.student_id === studentId;
      const isToday = log.created_at && log.created_at.substring(0, 10) === todayStr;
      return isQuiz && isMe && isToday;
    }).length;

    res.json({ success: true, user: { ...student, quizChallengesToday } });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Cheat / Role Switch (Saves debugging time for system environments)
app.post("/api/auth/toggle-admin", (req, res) => {
  const { studentId } = req.body;
  const student = db.students.find(s => s.id === studentId);
  if (!student) {
     res.status(404).json({ error: "학생 정보를 찾을 수 없습니다." });
     return;
  }
  student.role = student.role === "admin" ? "student" : "admin";
  saveStore();
  res.json({ success: true, user: student });
});

// Get Active Game Room (supports gameType parameter)
app.get("/api/rooms/active", (req, res) => {
  const { gameType } = req.query;
  const activeRoom = db.bingoRooms.find(r => {
    const rType = r.gameType || "bingo_5x5";
    if (gameType) {
      return rType === gameType && r.status !== "ended";
    }
    return r.status !== "ended";
  });
  res.json({ room: activeRoom || null });
});

// Admin Create Bingo Room
app.post("/api/rooms/create", (req, res) => {
  try {
    const { title, include_admin, studentId, gameType } = req.body;
    
    // Auth Check
    const creator = db.students.find(s => s.id === studentId);
    if (!creator || creator.role !== "admin") {
       res.status(403).json({ error: "관리자(선생님) 권한만 가능합니다." });
       return;
    }

    if (!title || title.trim() === "") {
       res.status(400).json({ error: "빙고게임 주제를 입력해주세요." });
       return;
    }

    const gType = gameType === "bingo_4x4" ? "bingo_4x4" : "bingo_5x5";

    // Force end any previous rooms across all game types to prevent active room collisions in the classroom
    db.bingoRooms.forEach(room => {
      if (room.status !== "ended") {
        room.status = "ended";
        room.ended_at = new Date().toISOString();
      }
    });

    const roomId = "room_" + Math.random().toString(36).substr(2, 9);
    const newRoom: BingoRoom = {
      id: roomId,
      title: title.trim(),
      status: "waiting",
      include_admin: Boolean(include_admin),
      current_turn_student_id: null,
      created_by: creator.id,
      created_at: new Date().toISOString(),
      extra_calls_remaining: null,
      gameType: gType
    };

    db.bingoRooms.push(newRoom);

    // Auto join the admin creator
    const creatorPlayer: BingoPlayer = {
      room_id: roomId,
      student_id: creator.id,
      nickname: creator.nickname,
      role: "admin",
      joined_at: new Date().toISOString(),
      last_seen_at: new Date().toISOString(),
      is_active: true,
      marked_count: 0,
      bingo_count: 0,
      submitted_count: 0,
      has_card: false
    };
    db.bingoPlayers.push(creatorPlayer);

    saveStore();
    res.json({ success: true, room: newRoom });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Join Room (automatically register player)
app.post("/api/rooms/join", (req, res) => {
  try {
    const { roomId, studentId } = req.body;
    const room = db.bingoRooms.find(r => r.id === roomId);
    if (!room) {
       res.status(404).json({ error: "방이 존재하지 않습니다." });
       return;
    }

    if (room.status === "ended") {
       res.status(400).json({ error: "이미 종료된 빙고게임입니다." });
       return;
    }

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
       res.status(404).json({ error: "가입 정보를 찾지 못했습니다." });
       return;
    }

    // Check if block status is active
    if (student.status === "blocked") {
       res.status(403).json({ error: "정지된 학생은 참여할 수 없습니다." });
       return;
    }

    // Check if already in player list
    let player = db.bingoPlayers.find(p => p.room_id === roomId && p.student_id === studentId);
    if (!player) {
      player = {
        room_id: roomId,
        student_id: studentId,
        nickname: student.nickname,
        role: student.role,
        joined_at: new Date().toISOString(),
        last_seen_at: new Date().toISOString(),
        is_active: true,
        marked_count: 0,
        bingo_count: 0,
        submitted_count: 0,
        has_card: false
      };
      db.bingoPlayers.push(player);
      saveStore();
    } else {
      player.last_seen_at = new Date().toISOString();
      player.is_active = true;
    }

    res.json({ success: true, player });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Pull Status Update
app.get("/api/rooms/status", (req, res) => {
  try {
    const { roomId, studentId } = req.query;
    if (!roomId) {
       res.status(400).json({ error: "roomId가 필요합니다." });
       return;
    }

    const room = db.bingoRooms.find(r => r.id === roomId);
    if (!room) {
       res.status(404).json({ error: "방을 찾지 못했습니다." });
       return;
    }

    // Update player last seen
    if (studentId) {
      const p = db.bingoPlayers.find(pl => pl.room_id === roomId && pl.student_id === studentId);
      if (p) {
        p.last_seen_at = new Date().toISOString();
        p.is_active = true;
      }
    }

    // Players list
    const roomPlayers = db.bingoPlayers.filter(p => p.room_id === roomId);
    // Active player's card
    const card = db.bingoCards.find(c => c.room_id === roomId && c.student_id === studentId);
    
    // For admin users, fetch all cards in this room so they can edit students' typings
    const requestor = db.students.find(s => s.id === studentId);
    let allCards: BingoCard[] = [];
    if (requestor && requestor.role === "admin") {
      allCards = db.bingoCards.filter(c => c.room_id === roomId);
    }

    // Recent class calls
    const calls = db.bingoCalls.filter(c => c.room_id === roomId).sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    // Winners list
    const rawWinners = db.bingoWinners.filter(w => w.room_id === roomId).sort((a,b) => a.rank - b.rank);
    const winners = rawWinners.map(w => {
      const student = db.students.find(s => s.id === w.student_id);
      return {
        ...w,
        character_id: student ? student.character_id : 1,
        equipped_items: student ? student.equipped_items : {},
        droplet_color_key: student ? student.droplet_color_key : undefined,
        droplet_color_name: student ? student.droplet_color_name : undefined,
        droplet_color_value: student ? student.droplet_color_value : undefined,
        droplet_color_gradient_from: student ? student.droplet_color_gradient_from : undefined,
        droplet_color_gradient_to: student ? student.droplet_color_gradient_to : undefined,
        droplet_color_rarity: student ? student.droplet_color_rarity : undefined
      };
    });

    res.json({
      room,
      players: roomPlayers,
      card: card || null,
      cards: allCards,
      calls: calls,
      winners: winners
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin change room status to Card Board Setup
app.post("/api/rooms/change-status", (req, res) => {
  const { roomId, studentId, status } = req.body;
  const student = db.students.find(s => s.id === studentId);
  if (!student || student.role !== "admin") {
     res.status(403).json({ error: "선생님 권한만 가능합니다." });
     return;
  }

  const room = db.bingoRooms.find(r => r.id === roomId);
  if (!room) {
     res.status(404).json({ error: "방을 찾지 못했습니다." });
     return;
  }

  room.status = status;
  if (status === "card") {
    // wait stage transitions to card stage
  }
  
  saveStore();
  res.json({ success: true, room });
});

// Submit Words Bingo Card
app.post("/api/rooms/submit-card", (req, res) => {
  try {
    const { roomId, studentId, words } = req.body;
    const room = db.bingoRooms.find(r => r.id === roomId);
    if (!room) {
       res.status(404).json({ error: "게임방을 찾을 수 없습니다." });
       return;
    }

    if (room.status !== "card") {
       res.status(400).json({ error: "지금은 빙고판을 제출하는 단계가 아닙니다." });
       return;
    }

    const is4x4 = room.gameType === "bingo_4x4";
    const expectedLength = is4x4 ? 16 : 25;

    if (!Array.isArray(words) || words.length !== expectedLength) {
       res.status(400).json({ error: `제시어는 정확히 ${expectedLength}개여야 합니다.` });
       return;
    }

    // Filter, validate words
    const cleanedWords: string[] = [];
    const seen = new Set<string>();

    for (let w of words) {
      if (typeof w !== "string") {
         res.status(400).json({ error: "모든 제시어는 텍스트여야 합니다." });
         return;
      }
      const cleanW = w.trim();
      if (cleanW === "") {
         res.status(400).json({ error: "빈칸은 가입/제출될 수 없습니다." });
         return;
      }
      if (cleanW.length > 12) {
         res.status(400).json({ error: "모든 제시어는 12자 이하여야 합니다." });
         return;
      }
      if (seen.has(cleanW.toLowerCase())) {
         res.status(400).json({ error: "중복된 단어가 포함되어 있습니다: " + cleanW });
         return;
      }
      seen.add(cleanW.toLowerCase());
      cleanedWords.push(cleanW);
    }

    // Save Card
    const cardIndex = db.bingoCards.findIndex(c => c.room_id === roomId && c.student_id === studentId);
    const newCard: BingoCard = {
      room_id: roomId,
      student_id: studentId,
      words_json: cleanedWords,
      marked_json: Array(expectedLength).fill(false),
      submitted: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    if (cardIndex !== -1) {
      db.bingoCards[cardIndex] = newCard;
    } else {
      db.bingoCards.push(newCard);
    }

    // Update Player
    const player = db.bingoPlayers.find(p => p.room_id === roomId && p.student_id === studentId);
    if (player) {
      player.has_card = true;
      player.submitted_count = 1;
    }

    saveStore();
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin starts playing game!
app.post("/api/rooms/start-game", (req, res) => {
  try {
    const { roomId, studentId } = req.body;
    const admin = db.students.find(s => s.id === studentId);
    if (!admin || admin.role !== "admin") {
       res.status(403).json({ error: "선생님 권한만 가능합니다." });
       return;
    }

    const room = db.bingoRooms.find(r => r.id === roomId);
    if (!room) {
       res.status(404).json({ error: "방을 찾지 못했습니다." });
       return;
    }

    // Check list of players that submitted cards
    const submittedPlayers = db.bingoPlayers.filter(
      p => p.room_id === roomId && p.has_card
    );

    if (submittedPlayers.length === 0) {
       res.status(400).json({ error: "빙고판을 제출한 참여자가 최소 1명 이상이어야 합니다." });
       return;
    }

    // Include Admin Rule Check
    if (room.include_admin) {
      const adminHasCard = db.bingoCards.some(
        c => c.room_id === roomId && c.student_id === admin.id && c.submitted
      );
      if (!adminHasCard) {
         res.status(400).json({ error: "선생님 참가 여부가 켜져 있으나, 선생님 빙고판이 제출되지 않았습니다." });
         return;
      }
    }

    // Pick random turn player
    const randPlayer = submittedPlayers[Math.floor(Math.random() * submittedPlayers.length)];

    room.status = "playing";
    room.current_turn_student_id = randPlayer.student_id;
    room.started_at = new Date().toISOString();

    saveStore();
    res.json({ success: true, first_turn: randPlayer.nickname });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Submit Bingo Word (Active Turn Student)
app.post("/api/rooms/submit-word", (req, res) => {
  try {
    const { roomId, studentId, word } = req.body;
    
    const room = db.bingoRooms.find(r => r.id === roomId);
    if (!room || room.status !== "playing") {
       res.status(400).json({ error: "현재 게임이 진행 중이 아닙니다." });
       return;
    }

    if (room.current_turn_student_id !== studentId) {
       res.status(403).json({ error: "당신의 차례가 아닙니다!" });
       return;
    }

    // Check if unresolved calls exist (should not submit until outstanding resolves)
    const existsUnresolved = db.bingoCalls.some(c => c.room_id === roomId && !c.resolved);
    if (existsUnresolved) {
       res.status(400).json({ error: "이전 제시어의 응답 대기가 아직 끝나지 않았습니다." });
       return;
    }

    if (!word || word.trim() === "") {
       res.status(400).json({ error: "제시어는 빈칸일 수 없습니다." });
       return;
    }

    const cleanWord = word.trim();
    if (cleanWord.length > 12) {
       res.status(400).json({ error: "제시어는 12자까지만 입력이 가능합니다." });
       return;
    }

    // Check if word already called in this room
    const alreadyCalled = db.bingoCalls.some(
      c => c.room_id === roomId && c.word.toLowerCase() === cleanWord.toLowerCase()
    );
    if (alreadyCalled) {
       res.status(400).json({ error: `"${cleanWord}" 제시어는 이미 이전에 사용되었습니다. 다른 단어를 제출해 주세요!` });
       return;
    }

    // Match submitter details
    const student = db.students.find(s => s.id === studentId);
    const submitterName = student ? student.nickname : "선생님";

    // Standard core logic:
    // "제시어를 제출하면 즉시 current_turn_student_id를 null로 바꿉니다. 즉, 응답 대기 시간 동안은 아무도 차례를 가지지 않습니다."
    room.current_turn_student_id = null;

    const callId = "call_" + Math.random().toString(36).substr(2, 9);
    const deadline = new Date(Date.now() + 4000); // 4 seconds timer

    const newCall: BingoCall = {
      id: callId,
      room_id: roomId,
      submitter_id: studentId,
      submitter_nickname: submitterName,
      word: cleanWord,
      matched_student_ids: [],
      first_responder_id: null,
      next_turn_student_id: null,
      response_deadline: deadline.toISOString(),
      resolved: false,
      created_at: new Date().toISOString()
    };

    db.bingoCalls.push(newCall);

    // Auto mark the submitter's own card immediately!
    const submitterCard = db.bingoCards.find(c => c.room_id === roomId && c.student_id === studentId);
    if (submitterCard) {
      const pos = submitterCard.words_json.findIndex(w => w.trim() === cleanWord);
      if (pos !== -1) {
        submitterCard.marked_json[pos] = true;
        
        // Re-calculate
        const player = db.bingoPlayers.find(p => p.room_id === roomId && p.student_id === studentId);
        if (player) {
          player.marked_count = submitterCard.marked_json.filter(Boolean).length;
          player.bingo_count = calculateBingos(submitterCard.marked_json);
        }
      }
    }

    saveStore();
    res.json({ success: true, deadline: deadline.toISOString() });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// "내꺼다!" claim first responder
app.post("/api/rooms/claim-responder", (req, res) => {
  try {
    const { roomId, studentId, callId } = req.body;
    
    // Check call
    const call = db.bingoCalls.find(c => c.id === callId);
    if (!call) {
       res.status(404).json({ error: "제시어 데이터를 찾을 수 없습니다." });
       return;
    }

    if (call.resolved) {
       res.status(400).json({ error: "이미 응답 시간이 초과되어 종료된 단어입니다." });
       return;
    }

    const now = new Date();
    if (now > new Date(call.response_deadline)) {
       res.status(400).json({ error: "아쉽네요! 4초 응답 시간이 지났습니다." });
       return;
    }

    if (call.submitter_id === studentId) {
       res.status(400).json({ error: "작성자는 내꺼다 버튼을 누를 수 없습니다." });
       return;
    }

    // Check if student owns the word
    const card = db.bingoCards.find(c => c.room_id === roomId && c.student_id === studentId);
    if (!card) {
       res.status(400).json({ error: "빙고판이 존재하지 않습니다." });
       return;
    }

    const hasWord = card.words_json.some(w => w.trim() === call.word.trim());
    if (!hasWord) {
       res.status(400).json({ error: "내 빙고판에 해당 제시어가 없습니다!" });
       return;
    }

    // Atomic claim check
    if (call.first_responder_id !== null) {
       res.status(400).json({ error: "이런! 다른 친구가 조금 더 빨리 눌렀어요!" });
       return;
    }

    // Success first responder
    call.first_responder_id = studentId;
    saveStore();

    res.json({ success: true, message: "가장 먼저 눌렀습니다! 다음 차례를 가져갑니다." });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Force Randomize Turn (And force resolve unresolved calls)
app.post("/api/rooms/random-turn", (req, res) => {
  try {
    const { roomId, studentId } = req.body;
    const admin = db.students.find(s => s.id === studentId);
    if (!admin || admin.role !== "admin") {
       res.status(403).json({ error: "선생님 권한만 가능합니다." });
       return;
    }

    const room = db.bingoRooms.find(r => r.id === roomId);
    if (!room) {
       res.status(404).json({ error: "방을 찾지 못했습니다." });
       return;
    }

    // Force resolve any unresolved call immediately
    db.bingoCalls.forEach(c => {
      if (c.room_id === roomId && !c.resolved) {
        c.resolved = true;
        // set forced resolved mock turn
      }
    });

    const eligiblePlayers = db.bingoPlayers.filter(
      p => p.room_id === roomId && p.has_card
    );

    if (eligiblePlayers.length === 0) {
       res.status(400).json({ error: "차례를 지정할 수 있는 참여자가 없습니다." });
       return;
    }

    const randPlayer = eligiblePlayers[Math.floor(Math.random() * eligiblePlayers.length)];
    room.current_turn_student_id = randPlayer.student_id;
    
    saveStore();
    res.json({ success: true, next_turn_nickname: randPlayer.nickname });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Force End Room
app.post("/api/rooms/force-end", (req, res) => {
  try {
    const { roomId, studentId } = req.body;
    const admin = db.students.find(s => s.id === studentId);
    if (!admin || admin.role !== "admin") {
       res.status(403).json({ error: "선생님 권한만 가능합니다." });
       return;
    }

    const room = db.bingoRooms.find(r => r.id === roomId);
    if (!room) {
       res.status(404).json({ error: "방을 찾지 못했습니다." });
       return;
    }

    room.status = "ended";
    room.ended_at = new Date().toISOString();
    room.current_turn_student_id = null;

    saveStore();
    res.json({ success: true });
  } catch (err: any) {
     res.status(500).json({ error: err.message });
  }
});

// Submit BINGO Action (Student hits BINGO! button when having enough lines)
app.post("/api/rooms/claim-bingo", (req, res) => {
  try {
    const { roomId, studentId } = req.body;
    
    const room = db.bingoRooms.find(r => r.id === roomId);
    if (!room || room.status !== "playing") {
       res.status(400).json({ error: "빙고게임이 진행 중인 상태에서만 신고 가능합니다." });
       return;
    }

    const is4x4 = room.gameType === "bingo_4x4";
    const neededBingos = is4x4 ? 3 : 4;

    // Check if student already claims a bingo rank
    const alreadyWon = db.bingoWinners.some(
      w => w.room_id === roomId && w.student_id === studentId
    );
    if (alreadyWon) {
       res.status(400).json({ error: "이미 등수가 결정되었습니다." });
       return;
    }

    const card = db.bingoCards.find(c => c.room_id === roomId && c.student_id === studentId);
    if (!card) {
       res.status(400).json({ error: "빙고판 데이터를 찾을 수 없습니다." });
       return;
    }

    // Compute live standard bingo count
    const bingos = calculateBingos(card.marked_json);
    if (bingos < neededBingos) {
       res.status(400).json({ error: `아직 ${bingos}개 빙고입니다! ${neededBingos}개 이상이어야 버튼이 활성화됩니다.` });
       return;
    }

    const player = db.bingoPlayers.find(p => p.room_id === roomId && p.student_id === studentId);
    const nickname = player ? player.nickname : "학생";

    // Rank count
    const winCount = db.bingoWinners.filter(w => w.room_id === roomId).length;
    const currentRank = winCount + 1;

    // Save Winner
    const newWinner: BingoWinner = {
      id: "winner_" + Math.random().toString(36).substr(2, 9),
      room_id: roomId,
      student_id: studentId,
      nickname,
      rank: currentRank,
      bingo_count: bingos,
      created_at: new Date().toISOString()
    };

    db.bingoWinners.push(newWinner);

    // FIRST BINGO count triggers extra calls countdown!
    if (room.first_bingo_at === undefined || room.first_bingo_at === null) {
      room.first_bingo_at = new Date().toISOString();
      room.extra_calls_remaining = 5; // Rule: 첫 BINGO 이후 최대 5개 제시어 추가 진행 후 자동 종료
      console.log(`[Bingo Winner] First BINGO claim by ${nickname}! Initialized 5 countdown-moves left.`);
    }

    // Pay points reward depending on rank (1st, 2nd, 3rd)
    const winnerStudent = db.students.find(s => s.id === studentId);
    if (winnerStudent) {
      let prize = 0;
      if (is4x4) {
        if (currentRank === 1) prize = 200;
        else if (currentRank === 2) prize = 100;
        else if (currentRank === 3) prize = 30;
      } else {
        if (currentRank === 1) prize = 400;
        else if (currentRank === 2) prize = 150;
        else if (currentRank === 3) prize = 70;
      }

      if (prize > 0) {
        winnerStudent.points += prize;
        
        // Log points
        const logId = "log_" + Math.random().toString(36).substr(2, 9);
        db.pointLogs.push({
          id: logId,
          student_id: studentId,
          type: "GAME",
          amount: prize,
          balance_after: winnerStudent.points,
          memo: `빙고게임(${is4x4 ? '4x4' : '5x5'}) ${currentRank}등 완료 축하 상금`,
          created_at: new Date().toISOString()
        });

        // Log game
        db.gameLogs.push({
          id: "gamelog_" + Math.random().toString(36).substr(2, 9),
          game_type: is4x4 ? "BINGO_4X4" : "BINGO",
          student_id: studentId,
          result: `${currentRank}등 통과 (빙고 ${bingos}개)`,
          point_change: prize,
          created_at: new Date().toISOString()
        });
      } else {
        // Log game with 0 points
        db.gameLogs.push({
          id: "gamelog_" + Math.random().toString(36).substr(2, 9),
          game_type: is4x4 ? "BINGO_4X4" : "BINGO",
          student_id: studentId,
          result: `${currentRank}등 통과 (순위권 외 - 상금 없음)`,
          point_change: 0,
          created_at: new Date().toISOString()
        });
      }
    }

    saveStore();
    res.json({ success: true, rank: currentRank });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Spin Roulette
app.post("/api/roulette/spin", (req, res) => {
  try {
    const { studentId } = req.body;
    const student = db.students.find(s => s.id === studentId);
    if (!student) {
       res.status(404).json({ error: "사용자를 찾을 수 없습니다." });
       return;
    }

    if (student.points < 30) {
       res.status(400).json({ error: "룰렛에 참여하려면 30포인트 이상이 필요합니다." });
       return;
    }

    // Deduct 30 points
    student.points -= 30;
    const now = new Date();

    // Log participation cost
    const pointDeductId = "log_" + Math.random().toString(36).substr(2, 9);
    db.pointLogs.push({
      id: pointDeductId,
      student_id: studentId,
      type: "ROULETTE",
      amount: -30,
      balance_after: student.points,
      memo: "포인트룰렛 참가비 지출",
      created_at: now.toISOString()
    });

    // Probability arrays (Target resolution: 100,000 for high precision, MapleStory/DnF-like system)
    // 0P (꽝): 50.0% (w: 50000)
    // 5P (일반): 20.0% (w: 20000)
    // 15P (일반): 15.0% (w: 15000)
    // 30P (본전): 10.0% (w: 10000)
    // 60P (레어): 3.5% (w: 3500)
    // 150P (에픽): 1.0% (w: 1000)
    // 1000P (전설): 0.38% (w: 380)
    // 5000P (신화 - 슈퍼 대박): 0.12% (w: 120)
    const items = [
      { p: 0, w: 50000 },
      { p: 5, w: 20000 },
      { p: 15, w: 15000 },
      { p: 30, w: 10000 },
      { p: 60, w: 3500 },
      { p: 150, w: 1000 },
      { p: 1000, w: 380 },
      { p: 5000, w: 120 }
    ];

    const totalWeight = items.reduce((acc, current) => acc + current.w, 0);
    const rolledValue = Math.random() * totalWeight;

    let accumulate = 0;
    let selectedAmount = 0;

    for (const item of items) {
      accumulate += item.w;
      if (rolledValue <= accumulate) {
        selectedAmount = item.p;
        break;
      }
    }

    // Add rolled point
    student.points += selectedAmount;

    // Log reward point
    if (selectedAmount > 0) {
      const pointRewardId = "log_" + Math.random().toString(36).substr(2, 9);
      db.pointLogs.push({
        id: pointRewardId,
        student_id: studentId,
        type: "ROULETTE",
        amount: selectedAmount,
        balance_after: student.points,
        memo: `포인트룰렛 당첨금 +${selectedAmount}P 획득`,
        created_at: now.toISOString()
      });
    }

    // Game log
    const gameLogId = "gamelog_" + Math.random().toString(36).substr(2, 9);
    db.gameLogs.push({
      id: gameLogId,
      game_type: "ROULETTE",
      student_id: studentId,
      result: `룰렛 결과 ${selectedAmount}P 획득 (포인트 변화: ${selectedAmount - 30 >= 0 ? "+" : ""}${selectedAmount - 30}P)`,
      point_change: selectedAmount - 30,
      created_at: now.toISOString()
    });

    saveStore();

    res.json({
      success: true,
      gain: selectedAmount,
      balance: student.points
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get Point logs & Roulette history top ranks
app.get("/api/logs", (req, res) => {
  const { studentId } = req.query;
  if (!studentId) {
     res.status(400).json({ error: "studentId가 필요합니다." });
     return;
  }
  const myPoints = db.pointLogs.filter(l => l.student_id === studentId).sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const myGames = db.gameLogs.filter(l => l.student_id === studentId).sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  res.json({ pointLogs: myPoints, gameLogs: myGames });
});

// Admin stats
app.get("/api/admin/stats", (req, res) => {
  res.json({
    totalStudents: db.students.length,
    activeRooms: db.bingoRooms.filter(r => r.status !== "ended").length,
    totalPoints: db.students.reduce((acc, s) => acc + s.points, 0)
  });
});

// GET Shop Packages status
app.get("/api/shop/packages", (req, res) => {
  try {
    if (!db.packages) {
      db.packages = { sanrio_pastel: false, summer: false };
    }
    res.json({ packages: db.packages });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Toggle Special Package (Admin)
app.post("/api/admin/toggle-package", (req, res) => {
  try {
    const { packageId, isActive } = req.body;
    if (!packageId) {
      res.status(400).json({ error: "packageId가 필요합니다." });
      return;
    }
    if (!db.packages) {
      db.packages = { sanrio_pastel: false, summer: false };
    }
    db.packages[packageId] = !!isActive;
    
    // dynamically recalculate items isPackageActive
    seedItems();
    saveStore();
    
    res.json({ success: true, packages: db.packages });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET Shop Items
app.get("/api/shop/items", (req, res) => {
  try {
    const activeItems = db.items ? db.items.filter((item: any) => item.is_active) : [];
    res.json({ items: activeItems });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET Shop Inventory
app.get("/api/shop/inventory", (req, res) => {
  try {
    const { studentId } = req.query;
    if (!studentId) {
      res.status(400).json({ error: "studentId가 비어 있습니다." });
      return;
    }
    const userInventory = db.inventory ? db.inventory.filter((inv: any) => inv.student_id === studentId) : [];
    res.json({ inventory: userInventory });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Shop Buy
app.post("/api/shop/buy", (req, res) => {
  try {
    const { studentId, itemId } = req.body;
    if (!studentId || !itemId) {
      res.status(400).json({ error: "studentId와 itemId가 필요합니다." });
      return;
    }

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(404).json({ error: "사용자를 찾을 수 없습니다." });
      return;
    }

    const item = db.items.find(i => i.id === itemId);
    if (!item) {
      res.status(404).json({ error: "아이템을 찾을 수 없습니다." });
      return;
    }

    // Package validation for special items
    if (item.packageId && !item.isPackageActive) {
      res.status(400).json({ error: "판매가 종료된 특별 상품입니다." });
      return;
    }

    // Check duplicate
    if (!db.inventory) db.inventory = [];
    const alreadyOwns = db.inventory.some((inv: any) => inv.student_id === studentId && inv.item_id === itemId);
    if (alreadyOwns) {
      res.status(400).json({ error: "이미 구매한 아이템이에요." });
      return;
    }

    // Points check
    if (student.points < item.price) {
      res.status(400).json({ error: "포인트가 부족해요." });
      return;
    }

    // Deduct
    student.points -= item.price;
    const now = new Date();

    const inventoryId = "inv_" + Math.random().toString(36).substr(2, 9);
    db.inventory.push({
      id: inventoryId,
      student_id: studentId,
      item_id: itemId,
      purchased_at: now.toISOString()
    });

    // Write log
    const pointLogId = "log_" + Math.random().toString(36).substr(2, 9);
    db.pointLogs.push({
      id: pointLogId,
      student_id: studentId,
      type: "SHOP",
      amount: -item.price,
      balance_after: student.points,
      memo: `${item.name} 구매`,
      created_at: now.toISOString()
    });

    saveStore();

    res.json({
      success: true,
      message: `${item.name}를 구매했어요! 꾸미기에서 장착해보세요.`,
      student,
      inventory: db.inventory.filter((inv: any) => inv.student_id === studentId)
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Shop Equip
app.post("/api/shop/equip", (req, res) => {
  try {
    const { studentId, itemId } = req.body;
    if (!studentId || !itemId) {
      res.status(400).json({ error: "studentId와 itemId가 필요합니다." });
      return;
    }

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(404).json({ error: "사용자를 찾을 수 없습니다." });
      return;
    }

    const item = db.items.find(i => i.id === itemId);
    if (!item) {
      res.status(404).json({ error: "아이템을 찾을 수 없습니다." });
      return;
    }

    // Check own
    if (!db.inventory) db.inventory = [];
    const alreadyOwns = db.inventory.some((inv: any) => inv.student_id === studentId && inv.item_id === itemId);
    if (!alreadyOwns) {
      res.status(400).json({ error: "구매하지 않은 아이템은 장착할 수 없습니다." });
      return;
    }

    if (!student.equipped_items || Array.isArray(student.equipped_items)) {
      student.equipped_items = {};
    }

    const type = item.type || "face";
    student.equipped_items[type] = item.css_key;

    saveStore();

    res.json({
      success: true,
      message: `${item.name}를 장착했어요!`,
      student
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Shop Unequip
app.post("/api/shop/unequip", (req, res) => {
  try {
    const { studentId, itemId } = req.body;
    if (!studentId || !itemId) {
      res.status(400).json({ error: "studentId와 itemId가 필요합니다." });
      return;
    }

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(404).json({ error: "사용자를 찾을 수 없습니다." });
      return;
    }

    const item = db.items.find(i => i.id === itemId);
    if (!item) {
      res.status(404).json({ error: "아이템을 찾을 수 없습니다." });
      return;
    }

    if (!student.equipped_items || Array.isArray(student.equipped_items)) {
      student.equipped_items = {};
    }

    const type = item.type || "face";
    if (student.equipped_items[type] === item.css_key) {
      delete student.equipped_items[type];
    }

    saveStore();

    res.json({
      success: true,
      message: `${item.name}를 벗었어요!`,
      student
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Customize Random Color
app.post("/api/customize/random-color", (req, res) => {
  try {
    const { studentId } = req.body;
    if (!studentId) {
      res.status(400).json({ error: "studentId가 필요합니다." });
      return;
    }

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(404).json({ error: "사용자를 찾을 수 없습니다." });
      return;
    }

    if (student.points < 20) {
      res.status(400).json({ error: "포인트가 부족해요. 색상 변경에는 20P가 필요해요." });
      return;
    }

    // Filter out student's current color to prevent repetition
    const candidates = DROPLET_COLORS.filter(c => c.key !== student.droplet_color_key);
    const colorPool = candidates.length > 0 ? candidates : DROPLET_COLORS;

    // Rarity determination weighted selection
    // Probability weights: common (50%), uncommon (25%), rare (15%), epic (8%), legendary (2%)
    const randVal = Math.random() * 100;
    let chosenRarity: "common" | "uncommon" | "rare" | "epic" | "legendary" = "common";
    if (randVal < 2) {
      chosenRarity = "legendary";
    } else if (randVal < 10) {
      chosenRarity = "epic";
    } else if (randVal < 25) {
      chosenRarity = "rare";
    } else if (randVal < 50) {
      chosenRarity = "uncommon";
    } else {
      chosenRarity = "common";
    }

    let filtered = colorPool.filter(c => c.rarity === chosenRarity);
    if (filtered.length === 0) {
      filtered = DROPLET_COLORS.filter(c => c.rarity === chosenRarity);
    }
    if (filtered.length === 0) {
      filtered = colorPool;
    }

    const chosenColor = filtered[Math.floor(Math.random() * filtered.length)];

    // Deduct points
    student.points -= 20;

    // Record in point_logs
    const logId = "log_" + Math.random().toString(36).substr(2, 9);
    const colorLog: PointLog = {
      id: logId,
      student_id: student.id,
      type: "COLOR_CHANGE" as any,
      amount: -20,
      balance_after: student.points,
      memo: `물방울 색상 랜덤 변경 - ${chosenColor.name}`,
      created_at: new Date().toISOString()
    };
    db.pointLogs.push(colorLog);

    // Save student colors
    student.droplet_color_key = chosenColor.key;
    student.droplet_color_name = chosenColor.name;
    student.droplet_color_value = chosenColor.color_value;
    student.droplet_color_gradient_from = chosenColor.gradient_from;
    student.droplet_color_gradient_to = chosenColor.gradient_to;
    student.droplet_color_rarity = chosenColor.rarity;

    saveStore();

    res.json({
      success: true,
      message: `${chosenColor.name} 색상으로 변경되었습니다!`,
      student,
      chosenColor
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET Standalone Admin Members Direct Backup & JSON Management Webpage
app.get("/admin/members-direct", (req, res) => {
  // Let's filter all admin coaches to fill in select options dynamically
  const admins = db.students.filter(s => s.role === "admin").map(s => ({ id: s.id, nickname: s.nickname }));
  
  res.send(`
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <title>💧 물방울 교실 회원 다이렉트 백업 & 독립 관리 센터</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Gaegu:wght@700&family=Inter:wght@400;600;800&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
  <style>
    body {
      font-family: 'Inter', 'Gaegu', sans-serif;
    }
    .font-gaegu {
      font-family: 'Gaegu', sans-serif;
    }
    .font-mono {
      font-family: 'JetBrains Mono', monospace;
    }
  </style>
</head>
<body class="bg-[#FAF9F5] min-h-screen p-4 sm:p-8 text-slate-800">
  <div class="max-w-4xl mx-auto bg-white rounded-3xl border border-[#E8E6D9] p-6 sm:p-10 shadow-sm relative overflow-hidden">
    <!-- Bubble deco background -->
    <div class="absolute -right-12 -top-12 w-48 h-48 bg-sky-100 rounded-full blur-2xl opacity-70"></div>
    <div class="absolute -left-12 -bottom-12 w-48 h-48 bg-pink-100 rounded-full blur-2xl opacity-70"></div>

    <div class="relative">
      <!-- Title header -->
      <div class="flex items-center gap-3 border-b border-[#E8E6D9] pb-6 mb-6">
        <div class="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-2xl shadow-inner">
          💧
        </div>
        <div>
          <h1 class="text-2xl font-extrabold text-[#5A5A40] tracking-tight flex items-center gap-2">
            <span>물방울 교실 회원 백업 & 독립 관리 센터</span>
            <span class="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">선생님 전용</span>
          </h1>
          <p class="text-xs text-slate-500 mt-1">이곳은 패치나 재빌드로 서버 상태가 리셋되더라도 <strong>안전하게 학급 회원 상태를 저장, 다운로드 및 복원</strong>할 수 있는 독립 매니저입니다.</p>
        </div>
      </div>

      <!-- Security Lock Panel -->
      <div id="unlock-panel" class="bg-indigo-50/50 border border-indigo-100 p-6 rounded-2xl mb-6">
        <h3 class="font-bold text-indigo-900 text-sm mb-3 flex items-center gap-1.5">
          🔑 선생님 본인 인증 및 보안 해제
        </h3>
        <p class="text-[11px] text-slate-600 mb-4 leading-relaxed">
          학생들의 소중한 포인트와 아이템 데이터를 안전하게 보호하기 위해, 교탁 관리자용 비밀 패스코드와 본인 계정을 지정해주세요.
        </p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-slate-600 mb-1.5">선생님 계정 선택</label>
            <select id="admin-select" class="w-full bg-white border border-[#E8E6D9] rounded-xl px-3 py-2 text-xs font-bold text-[#5A5A40]">
              ${admins.map(a => `<option value="${a.id}">${a.nickname}</option>`).join("")}
              ${admins.length === 0 ? '<option value="">(등록된 관리자가 없습니다. admin_이름 으로 가입하세요)</option>' : ''}
            </select>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-600 mb-1.5">보안 번호 4자리</label>
            <input type="password" id="passcode-input" placeholder="비밀번호(7147)" class="w-full bg-white border border-[#E8E6D9] rounded-xl px-3 py-2 text-xs font-mono font-bold tracking-widest text-[#5A5A40]">
          </div>
        </div>
        <div class="mt-4 flex justify-end">
          <button id="btn-unlock" class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer shadow-sm transition-all">
            🔒 데이터 불러오기 및 편집기 잠금 해제
          </button>
        </div>
      </div>

      <!-- Main Editor Container (Hidden by default) -->
      <div id="editor-panel" class="hidden space-y-6">
        <!-- Actions & Stats Bar -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FAF9F5] p-4 rounded-2xl border border-[#E8E6D9]">
          <div class="flex items-center gap-4 text-xs font-bold text-[#5A5A40]">
            <div>👥 학생 머릿수: <span id="stat-count" class="text-indigo-600 font-extrabold">- 명</span></div>
            <div class="border-l border-[#E8E6D9] pl-4">💰 총 학급 포인트: <span id="stat-points" class="text-emerald-600 font-extrabold">- P</span></div>
          </div>
          
          <div class="flex flex-wrap gap-2">
            <button id="btn-copy" class="bg-slate-100 hover:bg-slate-200 text-[#5A5A40] border border-[#E8E6D9] font-bold text-xs px-4 py-2 rounded-xl cursor-pointer shadow-xs transition-all">
              📋 전체 복사하기
            </button>
            <button id="btn-download" class="bg-emerald-50 hover:bg-emerald-100 border border-[#83CCA1] text-emerald-800 font-bold text-xs px-4 py-2 rounded-xl cursor-pointer shadow-xs transition-all">
              📥 백업용 JSON 파일 다운로드
            </button>
          </div>
        </div>

        <!-- Valid Status Alert -->
        <div id="validation-status" class="p-3 text-xs rounded-xl font-bold bg-slate-100 text-slate-600 border border-slate-200">
          ⏳ 분석기를 로딩하는 중...
        </div>

        <!-- Raw Text Box -->
        <div>
          <label class="block text-xs font-bold text-slate-600 mb-1.5 flex items-center justify-between">
            <span>JSON 포맷 회원 데이터 편집 영역 (구조를 지켜서 수정해주세요)</span>
            <span class="text-[10px] text-slate-400 font-mono">Student[] Type JSON</span>
          </label>
          <textarea id="json-textarea" rows="18" class="w-full bg-[#1E293B] text-emerald-400 font-mono text-xs p-4 rounded-2xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-inner resize-y leading-relaxed" spellcheck="false"></textarea>
        </div>

        <!-- Submit Panel -->
        <div class="bg-amber-50/50 border border-amber-200 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="text-left">
            <h4 class="font-bold text-amber-800 text-xs mb-1">⚠️ 최종 적용 전 체크사항!</h4>
            <p class="text-[10px] text-[#6A6A50] leading-relaxed">
              본 저장을 누르면 현재 텍스트 공간에 작성된 회원 명단 전체가 즉시 Firestore 실시간 데이터베이스에 반영되어 덮어써집니다.<br>
              반드시 본인의 관리자 계정 정보가 포함되어 있는지 유무를 확인한 후에 최종 데이터 적용을 진행해주세요.
            </p>
          </div>
          <button id="btn-save-db" class="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-6 py-3 rounded-xl cursor-pointer shadow-md transition-all whitespace-nowrap self-end sm:self-auto">
            🚀 클라우드 DB 최종 적용 및 저장하기
          </button>
        </div>

        <div class="flex items-center justify-between pt-4 border-t border-[#E8E6D9]">
          <span class="text-xs text-slate-400">💧 물방울 수호 백업 시스템</span>
          <button id="btn-lock-editor" class="text-xs text-rose-600 hover:text-rose-700 font-bold underline">
            🔒 다시 편집기 잠그기
          </button>
        </div>
      </div>
    </div>
  </div>

  <script>
    const unlockPanel = document.getElementById('unlock-panel');
    const editorPanel = document.getElementById('editor-panel');
    const btnUnlock = document.getElementById('btn-unlock');
    const passcodeInput = document.getElementById('passcode-input');
    const adminSelect = document.getElementById('admin-select');

    const jsonTextarea = document.getElementById('json-textarea');
    const validationStatus = document.getElementById('validation-status');
    const statCount = document.getElementById('stat-count');
    const statPoints = document.getElementById('stat-points');

    const btnCopy = document.getElementById('btn-copy');
    const btnDownload = document.getElementById('btn-download');
    const btnSaveDb = document.getElementById('btn-save-db');
    const btnLockEditor = document.getElementById('btn-lock-editor');

    let currentStudents = [];

    // Auto-detect adminId in URL query string to preselect admin
    const urlParams = new URLSearchParams(window.location.search);
    const queryAdminId = urlParams.get('adminId');
    if (queryAdminId && adminSelect) {
      for (let i = 0; i < adminSelect.options.length; i++) {
        if (adminSelect.options[i].value === queryAdminId) {
          adminSelect.selectedIndex = i;
          break;
        }
      }
    }

    async function loadStudentData() {
      const adminId = adminSelect.value;
      if (!adminId) {
        alert("선생님(관리자) 회원 계정을 선택해주세요.");
        return;
      }
      try {
        const response = await fetch('/api/admin/list-students?adminId=' + adminId);
        if (!response.ok) {
          const errData = await response.json();
          alert("데이터 로드 실패: " + (errData.error || response.statusText));
          return;
        }
        const data = await response.json();
        if (data.success) {
          currentStudents = data.students || [];
          jsonTextarea.value = JSON.stringify(currentStudents, null, 2);
          updateMetrics();
          validateJsonInput();
          
          unlockPanel.classList.add('hidden');
          editorPanel.classList.remove('hidden');
        } else {
          alert("데이터 확인 중 오류가 발생했습니다.");
        }
      } catch (err) {
        alert("로딩 에러: " + err.message);
      }
    }

    btnUnlock.addEventListener('click', () => {
      const passcode = passcodeInput.value;
      if (passcode !== "7147") {
        alert("⚠️ 올바른 선생님 보안 번호 4자리가 아닙니다!");
        return;
      }
      loadStudentData();
    });

    passcodeInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        btnUnlock.click();
      }
    });

    btnLockEditor.addEventListener('click', () => {
      editorPanel.classList.add('hidden');
      unlockPanel.classList.remove('hidden');
      passcodeInput.value = '';
    });

    function updateMetrics() {
      try {
        const parsed = JSON.parse(jsonTextarea.value);
        if (Array.isArray(parsed)) {
          statCount.textContent = parsed.length + " 명";
          const sumPoints = parsed.reduce((acc, std) => acc + (typeof std.points === 'number' ? std.points : 0), 0);
          statPoints.textContent = sumPoints.toLocaleString() + " P";
        }
      } catch (e) {
        statCount.textContent = "- 명";
        statPoints.textContent = "- P";
      }
    }

    function validateJsonInput() {
      try {
        const text = jsonTextarea.value.trim();
        if (!text) {
          validationStatus.className = "p-3 text-xs rounded-xl font-bold bg-rose-50 text-rose-700 border border-rose-100";
          validationStatus.textContent = "⚠️ 에러: 텍스트 박스가 비어있습니다.";
          return false;
        }
        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed)) {
          validationStatus.className = "p-3 text-xs rounded-xl font-bold bg-rose-50 text-rose-700 border border-rose-100";
          validationStatus.textContent = "⚠️ 에러: 데이터가 올바른 배열(Array) 형태가 아닙니다. [ { ... } ] 와 같이 배열로 묶어주세요.";
          return false;
        }
        
        let invalidItem = null;
        for (let i = 0; i < parsed.length; i++) {
          const item = parsed[i];
          if (!item.id || !item.nickname) {
            invalidItem = { index: i, item };
            break;
          }
        }

        if (invalidItem) {
          validationStatus.className = "p-3 text-xs rounded-xl font-bold bg-amber-50 text-amber-700 border border-amber-100";
          validationStatus.textContent = "⚠️ 지적: " + (invalidItem.index + 1) + "번째 회원에 필수 항목(id, nickname)이 빠져 있어 저장이 반려될 수 있습니다.";
          return true;
        }

        validationStatus.className = "p-3 text-xs rounded-xl font-bold bg-emerald-50 text-emerald-800 border border-emerald-100";
        validationStatus.textContent = "✅ 구조가 완전합니다! 총 " + parsed.length + "명의 회원이 확인되었으며, 즉시 저장이 가능합니다.";
        return true;
      } catch (err) {
        validationStatus.className = "p-3 text-xs rounded-xl font-bold bg-rose-50 text-rose-700 border border-rose-100";
        validationStatus.textContent = "🚨 JSON 문법 오류가 발견되었습니다: " + err.message;
        return false;
      }
    }

    jsonTextarea.addEventListener('input', () => {
      validateJsonInput();
      updateMetrics();
    });

    btnCopy.addEventListener('click', () => {
      jsonTextarea.select();
      document.execCommand('copy');
      alert("📋 전체 회원 데이터 JSON 코드가 클립보드에 저장되었습니다! 메모장 등에 붙여넣어 임시 보관할 수 있습니다.");
    });

    btnDownload.addEventListener('click', () => {
      try {
        const text = jsonTextarea.value;
        const blob = new Blob([text], { type: "application/json;charset=utf-8" });
        const link = document.createElement("a");
        const date = new Date().toISOString().slice(0, 10);
        link.href = URL.createObjectURL(blob);
        link.download = "물방울_학급_회원_완전백업_" + date + ".json";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (err) {
        alert("백업 파일 내보내기 실패: " + err.message);
      }
    });

    btnSaveDb.addEventListener('click', async () => {
      if (!validateJsonInput()) {
        alert("⚠️ JSON 문법 에러가 해결될 때까지 데이터베이스 저장은 지원되지 않습니다. 먼저 수정해주세요!");
        return;
      }

      const adminId = adminSelect.value;
      const text = jsonTextarea.value;
      const parsedData = JSON.parse(text);

      if (!confirm("💣 이 정적인 데이터 전체로 라이브 클라우드 DB를 일괄 덮어쓰기합니까? 현재 가입된 기존 학생들의 최신 정보가 의도치 않게 기재한 내용으로 변경되는 점 유의해주세요.")) {
        return;
      }

      try {
        btnSaveDb.disabled = true;
        btnSaveDb.textContent = "⏳ 클라우드 동기화 덮어쓰는 중...";
        
        const response = await fetch('/api/admin/bulk-upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            adminId: adminId,
            studentsData: parsedData
          })
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || response.statusText);
        }

        const resResult = await response.json();
        alert("🎉 성공적으로 클라우드 실시간 Firestore DB에 총 " + parsedData.length + "명의 회원리스트가 안전하게 동기화 저장 완료되었습니다!");
        
        // Reload raw data representation
        if (resResult.students) {
          currentStudents = resResult.students;
          jsonTextarea.value = JSON.stringify(currentStudents, null, 2);
          updateMetrics();
          validateJsonInput();
        }
      } catch (err) {
        alert("❌ 일괄 저장 실패: " + err.message);
      } finally {
        btnSaveDb.disabled = false;
        btnSaveDb.textContent = "🚀 클라우드 DB 최종 적용 및 저장하기";
      }
    });
  </script>
</body>
</html>
  `);
});

// GET Admin List of All Students
app.get("/api/admin/list-students", (req, res) => {
  try {
    const adminId = req.query.adminId as string;
    const admin = db.students.find(s => s && s.id && String(s.id).trim().toLowerCase() === String(adminId).trim().toLowerCase());
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }
    res.json({ success: true, students: db.students });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET Environment Status
app.get("/api/admin/app-env", (req, res) => {
  res.json({
    success: true,
    env: APP_ENV,
    lastAppliedToProdAt: db.lastAppliedToProdAt || ""
  });
});

// POST Selective Replication to Production Server
app.post("/api/admin/apply-to-production", async (req, res) => {
  try {
    const { adminId, options } = req.body;
    
    // Verify executing user is actually admin
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    if (APP_ENV !== "preview") {
      res.status(400).json({ error: "이 기능은 프리뷰 서버에서만 실행할 수 있습니다." });
      return;
    }

    console.log(`[Apply to Production] Admin: ${admin.nickname} is starting selective data replication to production.`);

    // 1. Fetch current production documents from Firestore to prevent resetting non-selected values
    const [prodStudentsDoc, prodInventoryDoc, prodLogsDoc, prodSettingsDoc, prodSuggestionsDoc] = await Promise.all([
      getDoc(doc(firestoreDb, "datacenter", "prod_students")),
      getDoc(doc(firestoreDb, "datacenter", "prod_inventory")),
      getDoc(doc(firestoreDb, "datacenter", "prod_logs")),
      getDoc(doc(firestoreDb, "datacenter", "prod_settings")),
      getDoc(doc(firestoreDb, "datacenter", "prod_suggestions"))
    ]);

    // 2. Perform safe, reliable backup of previous production state in Firestore
    const timestamp = new Date().toISOString().replace(/[-:T.]/g, "_").slice(0, 19); // YYYY_MM_DD_HH_MM_SS
    const backupId = `prod_backup_${timestamp}`;
    const backupPayload = {
      students: prodStudentsDoc.exists() ? prodStudentsDoc.data().list : [],
      inventory: prodInventoryDoc.exists() ? prodInventoryDoc.data().list : [],
      logs: prodLogsDoc.exists() ? prodLogsDoc.data() : {},
      settings: prodSettingsDoc.exists() ? prodSettingsDoc.data() : {},
      suggestions: prodSuggestionsDoc.exists() ? prodSuggestionsDoc.data() : {},
      backedUpAt: new Date().toISOString()
    };
    
    // Write backup
    await setDoc(doc(firestoreDb, "datacenter", backupId), sanitizeForFirestore(backupPayload), { merge: false });

    // Register backup in the backups_registry
    const registryRef = doc(firestoreDb, "datacenter", getDocId("backups_registry"));
    const registrySnap = await getDoc(registryRef);
    let backupsList = [];
    if (registrySnap.exists()) {
      backupsList = registrySnap.data().list || [];
    }
    backupsList.unshift({
      id: backupId,
      snapshotId: backupId,
      createdAt: new Date().toISOString(),
      timestamp: `공유용 자동 백업 (${timestamp})`,
      memo: "공유용 서버 적용 전 자동 백업"
    });
    await setDoc(registryRef, sanitizeForFirestore({ list: backupsList }), { merge: false });

    // 3. Selective Merge Logic
    const opts = options || {};
    
    // A. Settings Doc
    let newProdSettings = prodSettingsDoc.exists() ? prodSettingsDoc.data() : {};
    if (opts.mysteryEpisodes || opts.mysteryPlaces) {
      newProdSettings.mysteryEpisodeConfigs = db.mysteryEpisodeConfigs || {};
    }
    if (opts.shopItems) {
      newProdSettings.items = db.items || [];
    }
    if (opts.gameSettings) {
      newProdSettings.packages = db.packages || { sanrio_pastel: false, summer: false };
      newProdSettings.customAssetOverrides = db.customAssetOverrides || {};
      newProdSettings.plazaBgUrl = db.plazaBgUrl || "";
      newProdSettings.groupNames = db.groupNames || ["1반", "2반", "3반", "미분류"];
      newProdSettings.gameOrder = db.gameOrder || ["bingo_5x5", "bingo_4x4", "quiz-10", "quiz-20", "rps", "omok", "word_tower", "trivia_tower", "mystery"];
      newProdSettings.towerRankings = db.towerRankings || [];
      newProdSettings.gifticons = db.gifticons || [];
    }
    if (opts.notices) {
      newProdSettings.notices = db.notices || [];
    }

    // B. Students & Inventory Docs
    let newProdStudentsList = prodStudentsDoc.exists() && prodStudentsDoc.data().list ? prodStudentsDoc.data().list : [];
    let newProdInventoryList = prodInventoryDoc.exists() && prodInventoryDoc.data().list ? prodInventoryDoc.data().list : [];

    if (opts.students) {
      // If we copy students, overwrite student list (preserving production points if "points" is false)
      const prodPointsMap = new Map<string, number>();
      if (!opts.points) {
        newProdStudentsList.forEach((s: any) => {
          if (s.id) prodPointsMap.set(s.id, s.points || 0);
        });
      }

      const previewStudents = JSON.parse(JSON.stringify(db.students || []));
      if (!opts.points) {
        previewStudents.forEach((s: any) => {
          if (s.id && prodPointsMap.has(s.id)) {
            s.points = prodPointsMap.get(s.id);
          }
        });
      }
      newProdStudentsList = previewStudents;
      newProdInventoryList = db.inventory || [];
    } else if (opts.points) {
      // If we only copy points, update points of matching production student records
      const previewPointsMap = new Map<string, number>();
      (db.students || []).forEach((s: any) => {
        if (s.id) previewPointsMap.set(s.id, s.points || 0);
      });

      newProdStudentsList = newProdStudentsList.map((s: any) => {
        if (s.id && previewPointsMap.has(s.id)) {
          return { ...s, points: previewPointsMap.get(s.id) };
        }
        return s;
      });
    }

    // C. Logs Doc
    let newProdLogs = prodLogsDoc.exists() ? prodLogsDoc.data() : { pointLogs: [], gameLogs: [], drawLogs: [], nicknameLogs: [], mysteryProgress: [] };
    if (opts.points) {
      newProdLogs.pointLogs = db.pointLogs || [];
    }
    if (opts.mysteryProgress) {
      newProdLogs.mysteryProgress = db.mysteryProgress || [];
    }

    // 4. Set final applied timestamp on both Preview and Production
    const nowString = new Date().toISOString().replace("T", " ").slice(0, 19);
    db.lastAppliedToProdAt = nowString;
    newProdSettings.lastAppliedToProdAt = nowString;

    // 5. Commit selective results to Production documents in Firestore
    await Promise.all([
      setDoc(doc(firestoreDb, "datacenter", "prod_settings"), sanitizeForFirestore(newProdSettings), { merge: false }),
      setDoc(doc(firestoreDb, "datacenter", "prod_students"), sanitizeForFirestore({ list: newProdStudentsList }), { merge: false }),
      setDoc(doc(firestoreDb, "datacenter", "prod_inventory"), sanitizeForFirestore({ list: newProdInventoryList }), { merge: false }),
      setDoc(doc(firestoreDb, "datacenter", "prod_logs"), sanitizeForFirestore(newProdLogs), { merge: false })
    ]);

    // Save changes locally in Preview (including updated lastAppliedToProdAt)
    saveStore();

    res.json({
      success: true,
      message: "공유용 서버에 적용되었습니다",
      lastAppliedToProdAt: nowString
    });
  } catch (err: any) {
    console.error("[Apply to Production Failure]:", err);
    res.status(500).json({ error: "공유용 서버 적용에 실패했습니다. 기존 공유용 데이터는 유지되었습니다." });
  }
});

// GET Admin list of hourly/periodic database backups inside backups_registry
app.get("/api/admin/backups/list", async (req, res) => {
  try {
    const adminId = req.query.adminId as string;
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    const registryRef = doc(firestoreDb, "datacenter", getDocId("backups_registry"));
    const registrySnap = await getDoc(registryRef);
    let backups = [];
    if (registrySnap.exists()) {
      backups = registrySnap.data().list || [];
    }
    
    // Explicit sort backup list (newest first) to ensure absolute alignment
    backups.sort((a: any, b: any) => {
      const timeA = new Date(a.createdAt || a.timestamp || 0).getTime();
      const timeB = new Date(b.createdAt || b.timestamp || 0).getTime();
      return timeB - timeA;
    });

    res.json({ success: true, backups });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Admin triggers a manual backup immediately
app.post("/api/admin/backups/create", async (req, res) => {
  try {
    const { adminId } = req.body;
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    if (!db.students || db.students.length === 0) {
      res.status(400).json({ error: "백업할 수강생 데이터가 어플리케이션에 존재하지 않습니다." });
      return;
    }

    await triggerPeriodicStudentBackup("manual");
    res.json({ success: true, message: "수강생 데이터 백업이 성공적으로 작성되었습니다!" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Admin restores state from a historical backup
app.post("/api/admin/backups/restore", async (req, res) => {
  try {
    const { adminId, backupId } = req.body;
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    if (!backupId) {
      res.status(400).json({ error: "선택된 백업 ID가 없습니다." });
      return;
    }

    console.log(`[Backup Restore] Admin: ${admin.nickname} is initiating restore from ${backupId}`);
    const backupSnap = await getDoc(doc(firestoreDb, "datacenter", getDocId(backupId)));
    if (!backupSnap.exists()) {
      res.status(404).json({ error: "지정한 백업 문서 데이터를 데이터베이스에서 찾을 수 없습니다." });
      return;
    }

    const backupList: any[] = backupSnap.data().members || backupSnap.data().list || [];

    // Safety Valve: preserve executing admin's account in case they delete/overwrite themselves
    const adminExistsInBackup = backupList.some(s => s.id === adminId);
    if (!adminExistsInBackup) {
      // Re-insert executing admin into the front of the list
      backupList.unshift(admin);
      console.log(`[Backup Restore] Preserved executing admin ${admin.nickname} in restored students list.`);
    } else {
      // Ensure they retain admin role anyway
      const restoredAdminRef = backupList.find(s => s.id === adminId);
      if (restoredAdminRef) {
        restoredAdminRef.role = "admin";
      }
    }

    // Apply backfilled values and properties if missing
    backupList.forEach((s: any) => {
      if (!s.login_id) {
        s.login_id = s.nickname;
      }
    });

    db.students = backupList;
    saveStore();

    res.json({
      success: true,
      message: `성공적으로 ${backupList.length}명의 데이터로 복원되었습니다!`,
      studentCount: backupList.length
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Admin deletes a backup manually
app.post("/api/admin/backups/delete", async (req, res) => {
  try {
    const { adminId, backupId } = req.body;
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    if (!backupId) {
      res.status(400).json({ error: "삭제할 백업 ID가 없습니다." });
      return;
    }

    console.log(`[Backup Delete] Admin: ${admin.nickname} is deleting backup ${backupId}`);
    
    // 1. Delete actual backup document
    await deleteDoc(doc(firestoreDb, "datacenter", getDocId(backupId)));

    // 2. Erase from registry
    const registryRef = doc(firestoreDb, "datacenter", getDocId("backups_registry"));
    const registrySnap = await getDoc(registryRef);
    if (registrySnap.exists()) {
      const list = registrySnap.data().list || [];
      const updatedList = list.filter((b: any) => b.id !== backupId && b.snapshotId !== backupId);
      await setDoc(registryRef, sanitizeForFirestore({ list: updatedList }), { merge: false });
    }

    res.json({ success: true, message: "백업 이력이 목록 및 데이터베이스에서 완벽히 삭제되었습니다." });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET Admin manual recovery and merging of student database
app.get("/api/admin/recover", async (req, res) => {
  try {
    console.log("[Recovery] Starting manual collection merging...");
    const studentsSnap = await getDoc(doc(firestoreDb, "datacenter", getDocId("students")));
    const backupSnap = await getDoc(doc(firestoreDb, "datacenter", getDocId("students_backup")));

    let currentList: any[] = [];
    let backupList: any[] = [];

    if (studentsSnap.exists()) {
      currentList = studentsSnap.data().list || [];
    }
    if (backupSnap.exists()) {
      backupList = backupSnap.data().list || [];
    }

    console.log(`[Recovery] Current list has ${currentList.length} items. Backup list has ${backupList.length} items.`);

    const mergedMap = new Map<string, any>();
    
    // 1. Load backup student registry
    backupList.forEach(s => {
      if (s && s.id) {
        mergedMap.set(s.id, s);
      }
    });

    // 2. Overlay current registry, preserving newer users
    currentList.forEach(s => {
      if (s && s.id) {
        if (!mergedMap.has(s.id)) {
          mergedMap.set(s.id, s);
          console.log(`[Recovery] Preserved newly registered student: ${s.nickname}`);
        } else {
          // If the current list has more points, keep the modern state
          const existing = mergedMap.get(s.id);
          if (s.points > existing.points) {
            mergedMap.set(s.id, s);
          }
        }
      }
    });

    const mergedList = Array.from(mergedMap.values());
    console.log(`[Recovery] Merged list has ${mergedList.length} total students.`);

    // 3. Update server state and persist
    db.students = mergedList;
    saveStore();

    res.json({
      success: true,
      message: "수강생 데이터가 안전하게 복구 및 병합되었습니다!",
      currentCount: currentList.length,
      backupCount: backupList.length,
      mergedCount: mergedList.length,
      students: mergedList.map(s => ({ id: s.id, nickname: s.nickname, role: s.role, points: s.points, group_name: s.group_name || "미분류" }))
    });
  } catch (err: any) {
    console.error("[Recovery] Manual merge error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST Admin Update Student Info (points, role)
app.post("/api/admin/update-student", async (req, res) => {
  try {
    const { adminId, targetStudentId, points, role, group_name } = req.body;
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    const student = db.students.find(s => s.id === targetStudentId);
    if (!student) {
      res.status(404).json({ error: "대상 학생을 찾을 수 없습니다." });
      return;
    }

    if (typeof group_name === "string") {
      student.group_name = group_name.trim() || "미분류";
    }

    if (typeof points === "number") {
      const diff = points - student.points;
      student.points = points;
      
      // Log point transaction if changed
      if (diff !== 0) {
        const logId = "log_" + Math.random().toString(36).substr(2, 9);
        const adminPointLog: PointLog = {
          id: logId,
          student_id: student.id,
          type: "ADMIN_ADJUST" as any,
          amount: diff,
          balance_after: student.points,
          memo: `관리자 조정 (${diff > 0 ? "+" : ""}${diff}P)`,
          created_at: new Date().toISOString()
        };
        db.pointLogs.push(adminPointLog);
      }
    }

    if (role === "admin" || role === "student") {
      student.role = role;
    }

    saveStore();

    res.json({
      success: true,
      message: `${student.nickname} 회원 정보가 성공적으로 변경되었습니다.`,
      student,
      students: db.students
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET Public Classroom Settings
app.get("/api/classroom-settings", (req, res) => {
  res.json({
    success: true,
    plazaBgUrl: db.plazaBgUrl || "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=1200",
    groupNames: db.groupNames || ["1반", "2반", "3반", "미분류"]
  });
});

// GET Admin Classroom Settings
app.get("/api/admin/classroom-settings", async (req, res) => {
  try {
    const adminId = req.query.adminId;
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }
    res.json({
      success: true,
      plazaBgUrl: db.plazaBgUrl || "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=1200",
      groupNames: db.groupNames || ["1반", "2반", "3반", "미분류"]
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Admin Update Classroom Settings
app.post("/api/admin/update-classroom-settings", async (req, res) => {
  try {
    const { adminId, plazaBgUrl, groupNames } = req.body;
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    if (typeof plazaBgUrl === "string") {
      db.plazaBgUrl = plazaBgUrl.trim();
    }
    if (Array.isArray(groupNames)) {
      const cleaned = groupNames.map((g: any) => typeof g === "string" ? g.trim() : "").filter(Boolean);
      if (cleaned.length > 0) {
        db.groupNames = cleaned;
      }
    }

    saveStore();

    res.json({
      success: true,
      message: "학급 설정이 성공적으로 저장되었습니다.",
      plazaBgUrl: db.plazaBgUrl,
      groupNames: db.groupNames
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Gacha Draw Roulette (120 P)
app.post("/api/gacha/draw", async (req, res) => {
  try {
    const { studentId } = req.body;
    if (!studentId) {
      res.status(400).json({ error: "studentId가 필요합니다." });
      return;
    }

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(404).json({ error: "사용자를 찾을 수 없습니다." });
      return;
    }

    if (student.points < 120) {
      res.status(400).json({ error: "포인트가 부족해요! 의상뽑기는 120P가 필요해요." });
      return;
    }

    // 1. Deduct cost immediately
    student.points -= 120;
    const now = new Date();

    // 2. Roll part probability
    // Outfit (의상) ~33.3%, Hat (모자) ~33.3%, Face Accessory (얼굴장식) ~33.3%
    const randPart = Math.random();
    let selectedPart: "outfit" | "hat" | "face" = "outfit";
    if (randPart < 0.3333) {
      selectedPart = "outfit";
    } else if (randPart < 0.6666) {
      selectedPart = "hat";
    } else {
      selectedPart = "face";
    }

    // 3. Roll rarity probability
    // Common 65%, Rare 25%, Epic 8%, Legendary 2%
    const randRarity = Math.random();
    let selectedRarity: "common" | "rare" | "epic" | "legendary" = "common";
    if (randRarity < 0.65) {
      selectedRarity = "common";
    } else if (randRarity < 0.90) {
      selectedRarity = "rare";
    } else if (randRarity < 0.98) {
      selectedRarity = "epic";
    } else {
      selectedRarity = "legendary";
    }

    // 4. Filter matching items
    let pool = db.items.filter((item: any) => 
      item.part === selectedPart && 
      item.rarity === selectedRarity && 
      item.rarity !== "special" && 
      item.is_active
    );

    let itemToDraw: any = null;
    if (pool.length > 0) {
      itemToDraw = pool[Math.floor(Math.random() * pool.length)];
    } else {
      // Fallbacks to be absolutely safe
      const rarityPool = db.items.filter((item: any) => item.rarity === selectedRarity && item.rarity !== "special" && item.is_active);
      if (rarityPool.length > 0) {
        itemToDraw = rarityPool[Math.floor(Math.random() * rarityPool.length)];
        selectedPart = itemToDraw.part;
      } else {
        const partPool = db.items.filter((item: any) => item.part === selectedPart && item.rarity !== "special" && item.is_active);
        if (partPool.length > 0) {
          itemToDraw = partPool[Math.floor(Math.random() * partPool.length)];
          selectedRarity = itemToDraw.rarity;
        } else {
          const allActiveNoneSpecial = db.items.filter((item: any) => item.rarity !== "special" && item.is_active);
          if (allActiveNoneSpecial.length > 0) {
            itemToDraw = allActiveNoneSpecial[Math.floor(Math.random() * allActiveNoneSpecial.length)];
            selectedPart = itemToDraw.part;
            selectedRarity = itemToDraw.rarity;
          }
        }
      }
    }

    if (!itemToDraw) {
      // Refund
      student.points += 120;
      res.status(500).json({ error: "뽑기 가능한 아이템을 찾을 수 없습니다." });
      return;
    }

    // 5. Check duplication
    if (!db.inventory) db.inventory = [];
    const alreadyOwns = db.inventory.some((inv: any) => inv.student_id === studentId && inv.item_id === itemToDraw.id);

    let drawResultStatus: "new_item" | "duplicate_miss" = "new_item";
    if (alreadyOwns) {
      drawResultStatus = "duplicate_miss";
    } else {
      const inventoryId = "inv_" + Math.random().toString(36).substr(2, 9);
      db.inventory.push({
        id: inventoryId,
        student_id: studentId,
        item_id: itemToDraw.id,
        purchased_at: now.toISOString()
      });
    }

    // 6. Save logs
    const drawId = "draw_" + Math.random().toString(36).substr(2, 9);
    const drawLog = {
      drawId,
      studentId,
      studentNickname: student.nickname,
      cost: 120,
      selectedPart,
      selectedRarity,
      itemId: itemToDraw.id,
      itemName: itemToDraw.name,
      isDuplicate: alreadyOwns,
      result: drawResultStatus,
      createdAt: now.toISOString()
    };
    if (!db.drawLogs) db.drawLogs = [];
    db.drawLogs.push(drawLog);

    const pointLogId = "log_" + Math.random().toString(36).substr(2, 9);
    db.pointLogs.push({
      id: pointLogId,
      student_id: studentId,
      type: "ROULETTE",
      amount: -120,
      balance_after: student.points,
      memo: `의상뽑기 실행 (${drawResultStatus === "new_item" ? itemToDraw.name : "꽝"})`,
      created_at: now.toISOString()
    });

    saveStore();

    res.json({
      success: true,
      student,
      item: itemToDraw,
      selectedPart,
      selectedRarity,
      isDuplicate: alreadyOwns,
      result: drawResultStatus,
      inventory: db.inventory.filter((inv: any) => inv.student_id === studentId)
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Admin Edit Main Notice
app.post("/api/admin/save-notice", async (req, res) => {
  try {
    const { adminId, title, content } = req.body;
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    const t = typeof title === "string" ? title.trim() : "";
    const c = typeof content === "string" ? content.trim() : "";

    if (!t && !c) {
      res.status(400).json({ error: "공지 제목이나 내용을 입력해주세요." });
      return;
    }

    const noticeId = "notice_" + Math.random().toString(36).substr(2, 9);
    const newNotice = {
      noticeId,
      title: t,
      content: c,
      updatedAt: new Date().toISOString(),
      updatedBy: admin.nickname
    };

    if (!db.notices) db.notices = [];
    db.notices.push(newNotice);

    saveStore();

    res.json({
      success: true,
      message: "공지사항이 저장되었어요.",
      notice: newNotice
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET Latest Notice
app.get("/api/notice/latest", (req, res) => {
  try {
    const noticesList = db.notices || [];
    if (noticesList.length === 0) {
      res.json({ notice: null, notices: [] });
      return;
    }
    const latest = noticesList[noticesList.length - 1];
    res.json({ notice: latest, notices: noticesList });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET All Notices List
app.get("/api/notice/list", (req, res) => {
  try {
    const noticesList = db.notices || [];
    res.json({ success: true, notices: noticesList });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Admin Delete Notice
app.post("/api/admin/delete-notice", async (req, res) => {
  try {
    const { adminId, noticeId } = req.body;
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }
    if (!noticeId) {
      res.status(400).json({ error: "삭제할 공지사항 ID가 필요합니다." });
      return;
    }

    if (!db.notices) db.notices = [];
    db.notices = db.notices.filter((n: any) => n.noticeId !== noticeId);

    saveStore();

    res.json({
      success: true,
      message: "공지사항이 삭제되었습니다.",
      notices: db.notices
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

function getKSTDateStrings() {
  const now = new Date();
  const kstOffset = 9 * 60; // KST is UTC +9
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const kstTime = new Date(utc + kstOffset * 60000);
  
  const yyyy = kstTime.getFullYear();
  const mm = String(kstTime.getMonth() + 1).padStart(2, '0');
  const dd = String(kstTime.getDate()).padStart(2, '0');
  const hh = String(kstTime.getHours()).padStart(2, '0');
  const min = String(kstTime.getMinutes()).padStart(2, '0');
  const ss = String(kstTime.getSeconds()).padStart(2, '0');
  
  const fileString = `${yyyy}-${mm}-${dd}_${hh}-${min}`;
  const displayString = `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
  
  return { fileString, displayString };
}

// GET admin server state backup payload
app.get("/api/admin/server-state/backup", async (req, res) => {
  try {
    const { adminId } = req.query;
    const admin = await verifyAdminId(adminId as string);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    const { fileString, displayString } = getKSTDateStrings();

    // Pack students with their inventory
    const members = (db.students || []).map((s: any) => ({
      id: s.id,
      login_id: s.login_id || s.nickname,
      nickname: s.nickname,
      pin_hash: s.pin_hash,
      character_id: s.character_id,
      points: s.points,
      created_at: s.created_at,
      last_login_date: s.last_login_date,
      status: s.status,
      role: s.role,
      group_name: s.group_name || "미분류",
      droplet_color_key: s.droplet_color_key,
      droplet_color_name: s.droplet_color_name,
      droplet_color_value: s.droplet_color_value,
      droplet_color_gradient_from: s.droplet_color_gradient_from,
      droplet_color_gradient_to: s.droplet_color_gradient_to,
      droplet_color_rarity: s.droplet_color_rarity,
      equipped_items: s.equipped_items || {},
      inventory: (db.inventory || []).filter((inv: any) => inv.student_id === s.id)
    }));

    const plazaSettings = {
      plazaBgUrl: db.plazaBgUrl || "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=1200",
      customAssetOverrides: db.customAssetOverrides || {}
    };

    const rouletteSettings = (db as any).rouletteSettings || {
      price: 30,
      probabilities: [
        { p: 0, w: 50000, name: "꽝" },
        { p: 5, w: 20000, name: "5P" },
        { p: 15, w: 15000, name: "15P" },
        { p: 30, w: 10000, name: "30P" },
        { p: 60, w: 3500, name: "60P" },
        { p: 150, w: 1000, name: "150P" },
        { p: 1000, w: 380, name: "1000P" },
        { p: 5000, w: 120, name: "5000P" }
      ]
    };

    const gameSettings = (db as any).gameSettings || {
      omok: { entryStake: 10, winReward: 100 },
      rps: { entryStake: 50, winReward: 100 },
      bingo: { defaultReward: 50 }
    };

    const rewardSettings = (db as any).rewardSettings || {
      dailyAttendance: 10,
      levelUpPointBonus: 50,
      quizReward: 10
    };

    const gifticonSettings = {
      list: db.gifticons || []
    };

    const gifticonCounts = (db.gifticons || []).reduce((acc: any, g: any) => {
      acc[g.id] = { limit_qty: g.limit_qty, sold_qty: g.sold_qty };
      return acc;
    }, {});

    const backupPayload = {
      backupVersion: "1.0.0",
      backupCreatedAt: new Date().toISOString(),
      backupCreatedAtKST: displayString,
      appName: "학급운영 웹앱",
      description: "관리자 서버 상태 백업",
      data: {
        members,
        memberGroups: db.groupNames || ["1반", "2반", "3반", "미분류"],
        notices: db.notices || [],
        plazaSettings,
        shopItems: db.items || [],
        specialSalePackages: db.packages || { sanrio_pastel: false, summer: false },
        gifticonSettings,
        gifticonCounts,
        rouletteSettings,
        gameSettings,
        rewardSettings
      }
    };

    res.json(backupPayload);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST admin restore server state
app.post("/api/admin/server-state/restore", async (req, res) => {
  try {
    const { adminId, backupPayload, selectedScope } = req.body;
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    if (!backupPayload) {
      res.status(400).json({ error: "올바른 백업 파일 형식이 아니에요." });
      return;
    }

    if (!backupPayload.backupVersion) {
      res.status(400).json({ error: "백업 버전 정보가 없는 파일이에요. 적용할 수 없습니다." });
      return;
    }

    if (backupPayload.backupVersion !== "1.0.0") {
      res.status(400).json({ error: "지원하지 않는 백업 버전입니다." });
      return;
    }

    if (!backupPayload.data) {
      res.status(400).json({ error: "올바른 백업 파일 형식이 아니에요." });
      return;
    }

    const { fileString, displayString } = getKSTDateStrings();

    // Create automatic checkpoint before restoring
    const autoBackupFilename = `before_restore_backup_${fileString}`;
    const backupsDir = path.join(process.cwd(), "backups");
    if (!fs.existsSync(backupsDir)) {
      fs.mkdirSync(backupsDir, { recursive: true });
    }

    const preRestoreBackupPayload = {
      backupVersion: "1.0.0",
      backupCreatedAt: new Date().toISOString(),
      backupCreatedAtKST: displayString,
      appName: "학급운영 웹앱",
      description: "복원 전 자동 백업",
      data: {
        members: (db.students || []).map((s: any) => ({
          ...s,
          inventory: (db.inventory || []).filter((inv: any) => inv.student_id === s.id)
        })),
        memberGroups: db.groupNames || ["1반", "2반", "3반", "미분류"],
        notices: db.notices || [],
        plazaSettings: {
          plazaBgUrl: db.plazaBgUrl,
          customAssetOverrides: db.customAssetOverrides
        },
        shopItems: db.items || [],
        specialSalePackages: db.packages || {},
        gifticons: db.gifticons || []
      }
    };

    // Save locally
    try {
      fs.writeFileSync(path.join(backupsDir, `${autoBackupFilename}.json`), JSON.stringify(preRestoreBackupPayload, null, 2), "utf-8");
    } catch (e) {
      console.error("Local backup write failed", e);
    }

    // Save to Firestore
    const autoBackupDocId = `datacenter_backup_${autoBackupFilename}`;
    try {
      await setDoc(doc(firestoreDb, "datacenter", getDocId(autoBackupDocId)), sanitizeForFirestore(preRestoreBackupPayload), { merge: false });
      
      const registryRef = doc(firestoreDb, "datacenter", getDocId("backups_registry"));
      const registrySnap = await getDoc(registryRef);
      let rlist = [];
      if (registrySnap.exists()) {
        rlist = registrySnap.data().list || [];
      }
      rlist.unshift({
        id: autoBackupDocId,
        snapshotId: autoBackupDocId,
        createdAt: new Date().toISOString(),
        timestamp: displayString,
        notes: "복원 전 자동 백업",
        name: autoBackupFilename,
        studentCount: db.students.length
      });
      if (rlist.length > 20) {
        rlist = rlist.slice(0, 20);
      }
      await setDoc(registryRef, { list: rlist }, { merge: false });
    } catch (e) {
      console.error("Firestore backup write failed", e);
    }

    // Now proceed with actual selective restore
    const data = backupPayload.data;
    let updatedMembers = 0;
    let addedMembers = 0;
    let updatedItems = 0;
    let addedItems = 0;

    let noticesApplied = false;
    let plazaApplied = false;
    let gifticonsApplied = false;
    let gameApplied = false;

    // 1. Members Restore
    if (selectedScope.members && Array.isArray(data.members)) {
      if (!db.students) db.students = [];
      if (!db.inventory) db.inventory = [];

      data.members.forEach((memb: any) => {
        // Find existing student
        const existingIdx = db.students.findIndex(s => s.id === memb.id);
        const pin_hash = memb.pin_hash || hashPin("1234");

        if (existingIdx !== -1) {
          const original = db.students[existingIdx];
          // Preserve currently executing admin's credentials/details to guarantee access
          if (original.id === admin.id) {
            // Keep critical credentials
            updatedMembers++;
            return;
          }

          const membPointsNum = (memb.points !== undefined && memb.points !== null) ? Number(memb.points) : NaN;
          const restoredPoints = !isNaN(membPointsNum) ? membPointsNum : (typeof original.points === "number" ? original.points : 200);

          const membCharIdNum = (memb.character_id !== undefined && memb.character_id !== null) ? Number(memb.character_id) : NaN;
          const restoredCharId = !isNaN(membCharIdNum) ? membCharIdNum : (typeof original.character_id === "number" ? original.character_id : 1);

          db.students[existingIdx] = {
            ...original,
            login_id: memb.login_id || original.login_id || memb.nickname,
            nickname: memb.nickname || original.nickname,
            pin_hash: pin_hash,
            character_id: restoredCharId,
            points: restoredPoints,
            group_name: memb.group_name || original.group_name || "미분류",
            droplet_color_key: memb.droplet_color_key || original.droplet_color_key,
            droplet_color_name: memb.droplet_color_name || original.droplet_color_name,
            droplet_color_value: memb.droplet_color_value || original.droplet_color_value,
            droplet_color_gradient_from: memb.droplet_color_gradient_from || original.droplet_color_gradient_from,
            droplet_color_gradient_to: memb.droplet_color_gradient_to || original.droplet_color_gradient_to,
            droplet_color_rarity: memb.droplet_color_rarity || original.droplet_color_rarity,
            equipped_items: memb.equipped_items || original.equipped_items || {},
            status: memb.status || original.status || "active",
            role: memb.role || original.role || "student"
          };
          updatedMembers++;
        } else {
          const membPointsNum = (memb.points !== undefined && memb.points !== null) ? Number(memb.points) : NaN;
          const restoredPoints = !isNaN(membPointsNum) ? membPointsNum : 200;

          const membCharIdNum = (memb.character_id !== undefined && memb.character_id !== null) ? Number(memb.character_id) : NaN;
          const restoredCharId = !isNaN(membCharIdNum) ? membCharIdNum : 1;

          // Add new student
          db.students.push({
            id: memb.id || "std_" + Math.random().toString(36).substr(2, 9),
            login_id: memb.login_id || memb.nickname,
            nickname: memb.nickname,
            pin_hash: pin_hash,
            character_id: restoredCharId,
            points: restoredPoints,
            group_name: memb.group_name || "미분류",
            created_at: memb.created_at || new Date().toISOString(),
            last_login_date: memb.last_login_date || new Date().toISOString().slice(0, 10),
            status: memb.status || "active",
            role: memb.role || "student",
            equipped_items: memb.equipped_items || {},
            droplet_color_key: memb.droplet_color_key || "sky_blue",
            droplet_color_name: memb.droplet_color_name || "하늘방울",
            droplet_color_value: memb.droplet_color_value || "#7DD3FC",
            droplet_color_gradient_from: memb.droplet_color_gradient_from || "#BAE6FD",
            droplet_color_gradient_to: memb.droplet_color_gradient_to || "#38BDF8",
            droplet_color_rarity: memb.droplet_color_rarity || "common"
          });
          addedMembers++;
        }

        // Restore member's owned inventory
        if (Array.isArray(memb.inventory)) {
          memb.inventory.forEach((invItem: any) => {
            const hasInv = db.inventory.some((i: any) => i.student_id === memb.id && i.item_id === invItem.item_id);
            if (!hasInv) {
              db.inventory.push({
                id: invItem.id || "inv_" + Math.random().toString(36).substr(2, 9),
                student_id: memb.id,
                item_id: invItem.item_id,
                purchased_at: invItem.purchased_at || new Date().toISOString()
              });
            }
          });
        }
      });

      // Restore member groups if specified together
      if (Array.isArray(data.memberGroups)) {
        db.groupNames = data.memberGroups;
      }
    }

    // 2. Notices Restore
    if (selectedScope.notices && data.notices) {
      if (Array.isArray(data.notices)) {
        // Overwrite notice list, updating timestamp to restoration apply time
        db.notices = data.notices.map((n: any) => ({
          ...n,
          updatedAt: new Date().toISOString()
        }));
      } else if (typeof data.notices === "object") {
        const newNotice = {
          ...data.notices,
          noticeId: data.notices.noticeId || "not_" + Math.random().toString(36).substr(2, 9),
          updatedAt: new Date().toISOString()
        };
        db.notices = [newNotice];
      }
      noticesApplied = true;
    }

    // 3. Plaza Settings Restore
    if (selectedScope.plazaSettings && data.plazaSettings) {
      const bgUrl = data.plazaSettings.backgroundImageUrl || data.plazaSettings.plazaBgUrl;
      if (bgUrl) {
        db.plazaBgUrl = bgUrl;
        (db as any).plazaBgUrlUpdatedAt = new Date().toISOString();
      }
      if (data.plazaSettings.customAssetOverrides) {
        db.customAssetOverrides = data.plazaSettings.customAssetOverrides;
      }
      plazaApplied = true;
    }

    // 4. Shop Items Restore
    if (selectedScope.shopItems && Array.isArray(data.shopItems)) {
      if (!db.items) db.items = [];
      data.shopItems.forEach((item: any) => {
        const itemIdx = db.items.findIndex(i => i.id === item.id);
        if (itemIdx !== -1) {
          db.items[itemIdx] = {
            ...db.items[itemIdx],
            ...item
          };
          updatedItems++;
        } else {
          db.items.push(item);
          addedItems++;
        }
      });
    }

    // 5. Special Sale Packages Restore
    if (selectedScope.specialSalePackages && data.specialSalePackages) {
      db.packages = {
        ...db.packages,
        ...data.specialSalePackages
      };
    }

    // 6. Gifticons Restore
    if (selectedScope.gifticons && data.gifticonSettings && Array.isArray(data.gifticonSettings.list)) {
      db.gifticons = data.gifticonSettings.list;
      gifticonsApplied = true;
      
      if (data.gifticonCounts) {
        db.gifticons.forEach((g: any) => {
          if (data.gifticonCounts[g.id]) {
            g.limit_qty = typeof data.gifticonCounts[g.id].limit_qty === "number" ? data.gifticonCounts[g.id].limit_qty : g.limit_qty;
            g.sold_qty = typeof data.gifticonCounts[g.id].sold_qty === "number" ? data.gifticonCounts[g.id].sold_qty : g.sold_qty;
          }
        });
      }
    }

    // 7. Configurable Minigames & Rewards
    if (selectedScope.gameSettings) {
      if (data.rouletteSettings) {
        (db as any).rouletteSettings = data.rouletteSettings;
      }
      if (data.gameSettings) {
        (db as any).gameSettings = data.gameSettings;
      }
      if (data.rewardSettings) {
        (db as any).rewardSettings = data.rewardSettings;
      }
      gameApplied = true;
    }

    (db as any).restoredAt = new Date().toISOString();
    (db as any).restoredAtKST = displayString;

    saveStore();

    res.json({
      success: true,
      message: "백업 데이터가 적용되었어요.",
      stats: {
        updatedMembers,
        addedMembers,
        updatedItems,
        addedItems,
        noticesApplied,
        plazaApplied,
        gifticonsApplied,
        gameApplied,
        backupCreatedAtKST: backupPayload.backupCreatedAtKST || "정보 없음",
        restoredAtKST: displayString,
        autoBackupName: autoBackupFilename
      }
    });

  } catch (err: any) {
    res.status(500).json({ error: "백업 데이터 적용 중 문제가 발생했어요. 파일 내용을 확인해주세요." });
  }
});

// POST admin google sheet save proxy
app.post("/api/admin/google-sheet/save", async (req, res) => {
  try {
    const { adminId, webAppUrl, secretKey } = req.body;
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    if (!webAppUrl || !webAppUrl.trim()) {
      res.status(400).json({ error: "Google Apps Script Web App URL이 비어 있습니다." });
      return;
    }

    if (!secretKey || !secretKey.trim()) {
      res.status(400).json({ error: "Secret Key가 비어 있습니다." });
      return;
    }

    const { fileString, displayString } = getKSTDateStrings();

    // 1. Pack student inventory & profile data
    const members = (db.students || []).map((s: any) => ({
      id: s.id,
      login_id: s.login_id || s.nickname,
      nickname: s.nickname,
      pin_hash: s.pin_hash,
      character_id: s.character_id,
      points: s.points,
      created_at: s.created_at,
      last_login_date: s.last_login_date,
      status: s.status,
      role: s.role,
      group_name: s.group_name || "미분류",
      droplet_color_key: s.droplet_color_key,
      droplet_color_name: s.droplet_color_name,
      droplet_color_value: s.droplet_color_value,
      droplet_color_gradient_from: s.droplet_color_gradient_from,
      droplet_color_gradient_to: s.droplet_color_gradient_to,
      droplet_color_rarity: s.droplet_color_rarity,
      equipped_items: s.equipped_items || {},
      inventory: (db.inventory || []).filter((inv: any) => inv.student_id === s.id)
    }));

    const plazaSettings = {
      plazaBgUrl: db.plazaBgUrl || "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=1200",
      customAssetOverrides: db.customAssetOverrides || {}
    };

    const rouletteSettings = (db as any).rouletteSettings || {
      price: 30,
      probabilities: [
        { p: 0, w: 50000, name: "꽝" },
        { p: 5, w: 20000, name: "5P" },
        { p: 15, w: 15000, name: "15P" },
        { p: 30, w: 10000, name: "30P" },
        { p: 60, w: 3500, name: "60P" },
        { p: 150, w: 1000, name: "150P" },
        { p: 1000, w: 380, name: "1000P" },
        { p: 5000, w: 120, name: "5000P" }
      ]
    };

    const gameSettings = (db as any).gameSettings || {
      omok: { entryStake: 10, winReward: 100 },
      rps: { entryStake: 50, winReward: 100 },
      bingo: { defaultReward: 50 }
    };

    const rewardSettings = (db as any).rewardSettings || {
      dailyAttendance: 10,
      levelUpPointBonus: 50,
      quizReward: 10
    };

    const gifticonSettings = {
      list: db.gifticons || []
    };

    const gifticonCounts = (db.gifticons || []).reduce((acc: any, g: any) => {
      acc[g.id] = { limit_qty: g.limit_qty, sold_qty: g.sold_qty };
      return acc;
    }, {});

    const stateDataPayload = {
      members,
      memberGroups: db.groupNames || ["1반", "2반", "3반", "미분류"],
      notices: db.notices || [],
      plazaSettings,
      shopItems: db.items || [],
      specialSalePackages: db.packages || { sanrio_pastel: false, summer: false },
      gifticonSettings,
      gifticonCounts,
      rouletteSettings,
      gameSettings,
      rewardSettings
    };

    const payload = {
      secretKey: secretKey,
      action: "backupState",
      backupVersion: "1.0.0", // Keep for seamless backwards translation
      data: stateDataPayload
    };

    // Forward to Web App URL via robust server-to-server POST
    const response = await fetch(webAppUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Google Sheets Web App responded with status: ${response.status}`);
    }

    const responseText = await response.text();
    let parsedResponse: any;
    try {
      parsedResponse = JSON.parse(responseText);
    } catch {
      parsedResponse = { raw: responseText };
    }

    res.json({
      success: true,
      message: "구글시트 백업이 완료되었어요.",
      response: parsedResponse
    });

  } catch (err: any) {
    console.error("[구글시트 백업 오류]:", err);
    res.status(500).json({ error: "구글시트 백업 중 문제가 발생했어요." });
  }
});

// POST admin google sheet load proxy
app.post("/api/admin/google-sheet/load", async (req, res) => {
  try {
    const { adminId, webAppUrl, secretKey } = req.body;
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    if (!webAppUrl || !webAppUrl.trim()) {
      res.status(400).json({ error: "Google Apps Script Web App URL이 비어 있습니다." });
      return;
    }

    if (!secretKey || !secretKey.trim()) {
      res.status(400).json({ error: "Secret Key가 비어 있습니다." });
      return;
    }

    const payload = {
      secretKey: secretKey,
      action: "loadLatestBackup"
    };

    // Call Web App URL via robust server-to-server POST
    const response = await fetch(webAppUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Google Sheets Web App responded with status: ${response.status}`);
    }

    const responseText = await response.text();
    const trimmed = responseText.trim();

    if (!trimmed) {
      res.status(400).json({ error: "백업 데이터가 비어 있어요." });
      return;
    }

    if (trimmed.startsWith("<") || trimmed.startsWith("<!DOCTYPE") || trimmed.toLowerCase().includes("<html")) {
      res.status(400).json({ error: "JSON 백업 파일이 아니라 HTML 파일이 로드되었어요. 구글 앱스 스크립트 연결 주소와 배포 상태를 확인해주세요." });
      return;
    }

    let parsed: any;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      res.status(400).json({ error: "JSON 형식이 올바르지 않아요. 구글 시트 백업 데이터를 확인해주세요." });
      return;
    }

    if (parsed.success === false || parsed.ok === false || parsed.error) {
      let errorMsg = parsed.error || "구글시트 백업 로드 중 문제가 발생했습니다.";
      if (errorMsg.includes("Secret Key") || errorMsg.includes("비밀키") || errorMsg.includes("보안") || errorMsg.includes("인증") || errorMsg.includes("일치하지") || errorMsg.includes("Secret") || errorMsg.includes("secret")) {
        errorMsg = "보안 인증키가 일치하지 않습니다.";
      } else if (errorMsg.includes("no backup") || errorMsg.includes("백업 없음") || errorMsg.includes("데이터가 없습니다")) {
        errorMsg = "구글 시트에 백업된 데이터가 없습니다.";
      }
      res.status(400).json({ error: errorMsg });
      return;
    }

    // Sometimes the GAS Web App returns `{ success: true, data: ... }` or directly the backup payload.
    let finalPayload = parsed;
    if (parsed.success && parsed.data) {
      if (typeof parsed.data === "object" && !parsed.data.data) {
        finalPayload = {
          backupVersion: parsed.backupVersion || "1.0.0",
          backupCreatedAtKST: parsed.backupCreatedAtKST || parsed.backupCreatedAt || "",
          data: parsed.data
        };
      } else {
        finalPayload = parsed.data;
      }
    }

    // Ensure it looks like a valid backup structure (backupVersion and data or parsed has details)
    if (!finalPayload.data) {
      if (finalPayload.members || finalPayload.shopItems) {
        finalPayload = {
          backupVersion: "1.0.0",
          backupCreatedAt: new Date().toISOString(),
          data: finalPayload
        };
      } else {
        res.status(400).json({ error: "올바른 백업 파일 형식이 아니에요." });
        return;
      }
    }

    if (!finalPayload.backupVersion) {
      finalPayload.backupVersion = "1.0.0";
    }

    res.json({
      success: true,
      backupPayload: finalPayload
    });

  } catch (err: any) {
    console.error("[구글시트 로드 오류]:", err);
    res.status(500).json({ error: "구글시트 백업 불러오기 중 문제가 발생했어요." });
  }
});

// POST Admin Update Student Nickname
app.post("/api/admin/edit-nickname", async (req, res) => {
  try {
    const { adminId, studentId, newNickname } = req.body;
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    if (!studentId) {
      res.status(400).json({ error: "변경할 학생 ID가 지정되지 않았습니다." });
      return;
    }

    const k = typeof newNickname === "string" ? newNickname.trim() : "";
    if (!k) {
      res.status(400).json({ error: "닉네임을 입력해주세요." });
      return;
    }

    if (k.length > 12) {
      res.status(400).json({ error: "닉네임은 12자 이하로 입력해주세요." });
      return;
    }

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(404).json({ error: "해당 학생을 찾을 수 없습니다." });
      return;
    }

    // Uniqueness checks (strictly ignore duplicate nickname inside classroom for active students)
    const isConflict = db.students.some(s => s.id !== studentId && (s.nickname === k || s.login_id === k));
    if (isConflict) {
      res.status(400).json({ error: "이미 교실에 사용 중인 다른 친구의 이름/아이디가 있습니다." });
      return;
    }

    const oldNickname = student.nickname;
    student.nickname = k;

    // Propagate changes to dynamic visual references
    if (db.plazaPlayers) {
      db.plazaPlayers.forEach((p: any) => {
        if (p.studentId === studentId) p.studentNickname = k;
      });
    }

    if (db.plazaChats) {
      db.plazaChats.forEach((c: any) => {
        if (c.studentId === studentId) c.studentNickname = k;
      });
    }

    if (db.plazaEmotions) {
      db.plazaEmotions.forEach((e: any) => {
        if (e.studentId === studentId) e.studentNickname = k;
      });
    }

    if (db.bingoPlayers) {
      db.bingoPlayers.forEach((p: any) => {
        if (p.student_id === studentId) p.nickname = k;
      });
    }

    if (db.rpsRooms) {
      db.rpsRooms.forEach((r: any) => {
        if (r.challengerId === studentId) r.challengerNickname = k;
        if (r.creatorId === studentId) r.creatorNickname = k;
      });
    }

    if (db.omokRooms) {
      db.omokRooms.forEach((o: any) => {
        if (o.creatorId === studentId) o.creatorNickname = k;
        if (o.opponentId === studentId) o.opponentNickname = k;
      });
    }

    // Log the change
    const logId = "nicklog_" + Math.random().toString(36).substr(2, 9);
    const changeLog = {
      logId,
      studentId,
      oldNickname,
      newNickname: k,
      changedAt: new Date().toISOString(),
      changedBy: admin.nickname
    };
    if (!db.nicknameLogs) db.nicknameLogs = [];
    db.nicknameLogs.push(changeLog);

    saveStore();

    res.json({
      success: true,
      message: "닉네임이 수정되었어요.",
      student
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Admin Save Current State to Preset File (overwrites src/lib/datastore.json)
app.post("/api/admin/save-state-to-preset", async (req, res) => {
  try {
    const { adminId } = req.body;
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    // Force write the current memory db state directly to the workspace's local preset datastore
    fs.writeFileSync(DATASTORE_FILE, JSON.stringify(db, null, 2), "utf-8");

    res.json({
      success: true,
      message: "현재 학급 서버 데이터 상태가 로컬 프리뷰 원본 데이터 파일(datastore.json)로 안전하게 복사/저장되었습니다."
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Admin Apply Preset File (datastore.json) directly to the Live Server (overwrites Firestore)
app.post("/api/admin/apply-preset-to-server", async (req, res) => {
  try {
    const { adminId } = req.body;
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    if (!fs.existsSync(DATASTORE_FILE)) {
      res.status(400).json({ error: "로컬 프리뷰 원본 데이터 파일(datastore.json)이 존재하지 않습니다." });
      return;
    }

    console.log(`[Manual Overwrite] Admin ${admin.nickname} is forcing datastore.json presets onto Firestore...`);
    
    // Load local datastore file into active memory state
    loadStoreLocal();
    
    // Unlock and force sync memory state to remote Firestore database
    isFirestoreLoadedSuccessfully = true;
    await saveToFirestore();

    res.json({
      success: true,
      message: "로컬 프리뷰 원본 데이터(datastore.json)를 공유용 실시간 학급 서버에 성공적으로 덮어쓰기 적용했습니다! 🚀"
    });
  } catch (err: any) {
    console.error("[Manual Overwrite Error]", err);
    res.status(500).json({ error: err.message });
  }
});

// POST Admin Delete Student
app.post("/api/admin/delete-student", async (req, res) => {
  try {
    const { adminId, targetStudentId } = req.body;
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    if (targetStudentId === adminId) {
      res.status(400).json({ error: "선생님 본인 계정은 삭제할 수 없습니다." });
      return;
    }

    const exists = db.students.find(s => s.id === targetStudentId);
    if (!exists) {
      res.status(404).json({ error: "대상 학생을 찾을 수 없습니다." });
      return;
    }

    // Filter student and their dependencies
    db.students = db.students.filter(s => s.id !== targetStudentId);
    db.inventory = db.inventory.filter(inv => inv.student_id !== targetStudentId);
    db.pointLogs = db.pointLogs.filter(log => log.student_id !== targetStudentId);

    saveStore();

    res.json({
      success: true,
      message: `${exists.nickname} 학생 회원이 성공적으로 삭제되었습니다.`,
      students: db.students
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Admin Bulk Student Data Overwrite (Upload CSV/TXT processed data)
app.post("/api/admin/bulk-upload", async (req, res) => {
  try {
    const { adminId, studentsData } = req.body;
    const admin = await verifyAdminId(adminId);
    if (!admin) {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    if (!Array.isArray(studentsData)) {
      res.status(400).json({ error: "유효하지 않은 데이터 방식입니다. 학생 배열이 필요합니다." });
      return;
    }

    // Overwrite db.students with the uploaded list, but let's sanitize it
    const sanitized: Student[] = studentsData.map((std: any) => {
      // Find matches in existing list to preserve pins if no pin_hash is provided,
      // or to ensure we have default structures
      const existing = db.students.find(s => s.id === std.id);
      
      const pin_hash = std.pin_hash || (existing ? existing.pin_hash : hashPin("1234"));
      const character_id = typeof std.character_id === "number" ? std.character_id : (existing ? existing.character_id : 1);
      const points = typeof std.points === "number" ? std.points : (existing ? existing.points : 200);
      const status: 'active' | 'blocked' = (std.status === "blocked") ? "blocked" : "active";
      const role: 'student' | 'admin' = (std.role === "admin") ? "admin" : "student";
      const created_at = std.created_at || (existing ? existing.created_at : new Date().toISOString());
      const last_login_date = std.last_login_date || (existing ? existing.last_login_date : new Date().toISOString().slice(0, 10));

      // Reconstruct equipped items:
      let equipped_items = std.equipped_items || {};
      if (typeof equipped_items === "string") {
        try {
          equipped_items = JSON.parse(equipped_items);
        } catch(e) {
          equipped_items = {};
        }
      }

      const itemRec: Student = {
        id: std.id || "student_" + Math.random().toString(36).substr(2, 9),
        login_id: std.login_id || std.nickname || (existing ? (existing.login_id || existing.nickname) : ""),
        nickname: std.nickname || (existing ? existing.nickname : ""),
        pin_hash,
        character_id,
        points,
        created_at,
        last_login_date,
        status,
        equipped_items,
        role,
        group_name: std.group_name || (existing ? existing.group_name : "미분류"),
        droplet_color_key: std.droplet_color_key || (existing ? existing.droplet_color_key : "sky_blue"),
        droplet_color_name: std.droplet_color_name || (existing ? existing.droplet_color_name : "하늘방울"),
        droplet_color_value: std.droplet_color_value || (existing ? existing.droplet_color_value : "#7DD3FC"),
        droplet_color_gradient_from: std.droplet_color_gradient_from || (existing ? existing.droplet_color_gradient_from : "#BAE6FD"),
        droplet_color_gradient_to: std.droplet_color_gradient_to || (existing ? existing.droplet_color_gradient_to : "#38BDF8"),
        droplet_color_rarity: std.droplet_color_rarity || (existing ? existing.droplet_color_rarity : "common")
      };
      return itemRec;
    });

    // Make sure we always keep the admin executing this action if they are overwriting themselves
    const hasAdminSelf = sanitized.some((s: Student) => s.id === adminId && s.role === "admin");
    if (!hasAdminSelf) {
      // Re-insert or preserve the current admin!
      const adminSelf = db.students.find(s => s.id === adminId);
      if (adminSelf) {
        // Remove old entry of admin if any
        const filtered = sanitized.filter((s: Student) => s.id !== adminId);
        filtered.push(adminSelf);
        db.students = filtered;
      } else {
        db.students = sanitized;
      }
    } else {
      db.students = sanitized;
    }

    saveStore();

    res.json({
      success: true,
      message: "성공적으로 전체 학급 데이터를 일괄 동기화했습니다.",
      students: db.students
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Admin Reset Student (Points back to 200, cleared equipped/inventory items)
app.post("/api/admin/reset-student", (req, res) => {
  try {
    const { adminId, targetStudentId } = req.body;
    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    const student = db.students.find(s => s.id === targetStudentId);
    if (!student) {
      res.status(404).json({ error: "대상 학생을 찾을 수 없습니다." });
      return;
    }

    // Reset points & items
    student.points = 200;
    student.equipped_items = {};

    // Restore character default droplet color skins
    const defaults = getDefaultColorForCharacter(student.character_id || 1);
    student.droplet_color_key = defaults.droplet_color_key;
    student.droplet_color_name = defaults.droplet_color_name;
    student.droplet_color_value = defaults.droplet_color_value;
    student.droplet_color_gradient_from = defaults.droplet_color_gradient_from;
    student.droplet_color_gradient_to = defaults.droplet_color_gradient_to;
    student.droplet_color_rarity = defaults.droplet_color_rarity;

    // Filter inventory
    db.inventory = db.inventory.filter(inv => inv.student_id !== targetStudentId);
    // Refresh point logs: clear old logs and set a new starter log
    db.pointLogs = db.pointLogs.filter(log => log.student_id !== targetStudentId);

    const logId = "log_" + Math.random().toString(36).substr(2, 9);
    const resetLog: PointLog = {
      id: logId,
      student_id: student.id,
      type: "ADMIN_ADJUST" as any,
      amount: 200,
      balance_after: 200,
      memo: "관리자 조정 (회원 정보 초기화 및 200P 지급)",
      created_at: new Date().toISOString()
    };
    db.pointLogs.push(resetLog);

    saveStore();

    res.json({
      success: true,
      message: `${student.nickname} 학생의 포인트 및 보유 아이템 목록이 초기화되었습니다.`,
      student,
      students: db.students
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// Student Suggestions & Outfit Designs API
// ==========================================

// Submit Suggestion (Leave a Message)
app.post("/api/suggestions/message", (req, res) => {
  try {
    const { studentId, studentNickname, title, content } = req.body;
    if (!content || content.trim() === "") {
      res.status(400).json({ error: "내용을 입력해주세요." });
      return;
    }
    const sTitle = title && title.trim() !== "" ? title.trim() : "하고싶은말";
    
    // Default arrays if not instantiated
    if (!db.suggestions) db.suggestions = [];

    const suggestionId = "sug_" + Math.random().toString(36).substr(2, 9);
    const newSuggestion = {
      suggestionId,
      studentId,
      studentNickname,
      type: "message",
      title: sTitle,
      content: content.trim(),
      createdAt: new Date().toISOString(),
      isChecked: false
    };

    db.suggestions.push(newSuggestion);
    saveStore();

    res.json({ success: true, suggestion: newSuggestion, message: "소중한 의견을 남겨줘서 고마워요!" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET Suggestions List
app.get("/api/suggestions/list", (req, res) => {
  try {
    if (!db.suggestions) db.suggestions = [];
    res.json({ success: true, list: db.suggestions });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Check-off Suggestion
app.post("/api/suggestions/check", (req, res) => {
  try {
    const { adminId, suggestionId } = req.body;
    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    if (!db.suggestions) db.suggestions = [];
    const suggestion = db.suggestions.find(s => s.suggestionId === suggestionId);
    if (suggestion) {
      suggestion.isChecked = true;
      saveStore();
    }

    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Submit Student Outfit Design
app.post("/api/suggestions/outfit-design", (req, res) => {
  try {
    const { studentId, studentNickname, fileUrl, fileName } = req.body;
    if (!fileUrl) {
      res.status(400).json({ error: "업로드할 이미지를 선택해주세요." });
      return;
    }

    if (!db.studentDesigns) db.studentDesigns = [];

    const designId = "design_" + Math.random().toString(36).substr(2, 9);
    const newSubmission = {
      designId,
      studentId,
      studentNickname,
      fileUrl,
      fileName: fileName || "design.png",
      createdAt: new Date().toISOString(),
      isChecked: false
    };

    db.studentDesigns.push(newSubmission);
    saveStore();

    res.json({ success: true, submission: newSubmission, message: "멋진 의상 디자인을 제출했어요!" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET Student Designs List (for Admin)
app.get("/api/suggestions/outfit-designs", (req, res) => {
  try {
    if (!db.studentDesigns) db.studentDesigns = [];
    res.json({ success: true, list: db.studentDesigns });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET Dynamic Outfit SVG assets Exporter Utility
app.get("/outfits-exporter.html", (req, res) => {
  try {
    const assetsPath = path.join(process.cwd(), "src", "components", "ItemAssets.tsx");
    if (!fs.existsSync(assetsPath)) {
      res.status(404).send("ItemAssets.tsx not found");
      return;
    }

    const content = fs.readFileSync(assetsPath, "utf8");
    const colorsMap = {
      "gold": "#FACC15",
      "softGold": "#FEFAEC",
      "darkGold": "#CA8A04",
      "pink": "#F472B6",
      "softPink": "#FDE8F3",
      "hotPink": "#E11D48",
      "blue": "#38BDF8",
      "navy": "#1D4ED8",
      "mint": "#34D399",
      "darkMint": "#059669",
      "purple": "#A78BFA",
      "darkPurple": "#6D28D9",
      "red": "#EF4444",
      "orange": "#F97316",
      "yellow": "#FDE047",
      "white": "#FFFFFF",
      "gray": "#94A3B8",
      "darkGray": "#475569",
      "frogGreen": "#4ADE80",
      "darkFrogGreen": "#16A34A"
    };

    const caseRegex = /case\s+"([^"]+)"\s*:\s*(?:return\s*\()?([\s\S]*?)<\/svg>\s*\)?;?/g;
    let match;
    const extractedItems = [];
    const itemsMap = new Map(ALL_ITEMS.map(i => [i.css_key, i]));
    const customAssetOverrides = db.customAssetOverrides || {};

    while ((match = caseRegex.exec(content)) !== null) {
      const cssKey = match[1];
      let svgBody = match[2] + "</svg>";

      // Standardize react-props to native SVG tags
      svgBody = svgBody
        .replace(/strokeWidth=/g, 'stroke-width=')
        .replace(/strokeLinecap=/g, 'stroke-linecap=')
        .replace(/fillOpacity=/g, 'fill-opacity=')
        .replace(/strokeLinejoin=/g, 'stroke-linejoin=')
        .replace(/strokeDasharray=/g, 'stroke-dasharray=')
        .replace(/clipPath=/g, 'clip-path=');

      svgBody = svgBody.replace(/className="[^"]*"/g, '');

      // Replace React local colors variables {colorName} -> '#RGB'
      for (const [key, val] of Object.entries(colorsMap)) {
        const braceRegex = new RegExp(`=\\{\\s*${key}\\s*\\}`, 'g');
        svgBody = svgBody.replace(braceRegex, `="${val}"`);
      }

      svgBody = svgBody.replace(/=\{"([^"]+)"\}/g, '="$1"');

      // Ensure proper xmlns
      if (!svgBody.includes('xmlns=')) {
        svgBody = svgBody.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
      }

      const info = itemsMap.get(cssKey);
      const isOverridden = !!customAssetOverrides[cssKey];
      const finalSvg = customAssetOverrides[cssKey] || svgBody;

      extractedItems.push({
        key: cssKey,
        svg: finalSvg,
        name: info ? info.name : cssKey,
        part: info ? info.part : "outfit",
        rarity: info ? info.rarity : "common",
        overridden: isOverridden
      });
    }

    const html = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>물방울 교실 - 의상 도안 일괄 추출 및 실시간 적용기 📐</title>
  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- JSZip for package bundling -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&family=JetBrains+Mono:wght@500&display=swap');
    body {
      font-family: 'Inter', sans-serif;
    }
    .font-mono {
      font-family: 'JetBrains Mono', monospace;
    }
  </style>
</head>
<body class="bg-slate-50 text-slate-800 min-h-screen flex flex-col">
  <header class="bg-gradient-to-r from-purple-700 to-indigo-800 text-white py-10 px-6 shadow-md relative overflow-hidden">
    <div class="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-2xl font-semibold"></div>
    <div class="absolute -left-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>

    <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10 text-left">
      <div>
        <span class="inline-block px-3 py-1 bg-purple-500/30 text-purple-200 text-xs font-black rounded-full mb-3 uppercase tracking-wider">Developer & Admin Utilities</span>
        <h1 class="text-3xl font-black tracking-tight flex items-center gap-2">
          <span>🎨 물방울 의상 실시간 교체 및 업로드 관리지</span>
        </h1>
        <p class="text-purple-200 text-sm font-semibold mt-2 max-w-2xl leading-relaxed">
          선생님! 현재 상점에 등록되어 학생들이 사용할 수 있는 모든 물방울 데코 자산 일람입니다.<br />
          <strong>의상 수정 파일(.svg) 업로드</strong> 버튼을 누르면 코딩 없이 그 즉시 실시간으로 교실과 상점에 반영되며, <br/>
          수정본은 클라우드 데이터베이스에 자동 영구 백업되어 안전하게 동기화됩니다. "기본 복원"도 단번에 가능합니다!
        </p>
      </div>

      <div class="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
        <button id="btn-download-all" class="bg-white hover:bg-slate-100 text-indigo-700 font-black py-3.5 px-6 rounded-2xl shadow-md transition-all active:scale-95 text-sm flex items-center justify-center gap-2 h-12">
          <span>📦 모든 의상 ZIP 다운로드 (.zip)</span>
        </button>
        <button onclick="window.close()" class="bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3.5 px-5 rounded-2xl transition-all active:scale-95 text-sm h-12 shrink-0">
          닫기
        </button>
      </div>
    </div>
  </header>

  <main class="max-w-7xl mx-auto py-10 px-6 flex-1 w-full text-left">
    <div id="status-alert" class="hidden mb-6 p-4 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-sm"></div>

    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b pb-4">
      <div>
        <h2 class="text-lg font-black text-slate-800">
          현재 등록된 상점 아이템 자산 목록 (<span id="count-span" class="text-purple-600">0</span>개)
        </h2>
        <p class="text-xs font-semibold text-slate-400 mt-0.5">Figma, Illustrator 등에서 1:1 슬라임 비율로 수작업 편집한 SVG 파일을 업로드하여 언제든 덮어쓰세요.</p>
      </div>
      
      <div class="flex gap-2">
        <select id="part-filter" class="px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 font-semibold bg-white cursor-pointer">
          <option value="all">전체보기</option>
          <option value="outfit">👗 의상 (Outfit)</option>
          <option value="hat">👒 모자 (Hat)</option>
          <option value="face">✨ 얼굴장식 (Face)</option>
        </select>
        <input type="text" id="search-input" placeholder="의상 이름으로 검색..." class="px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 w-64 font-semibold" />
      </div>
    </div>

    <!-- Grid items -->
    <div id="items-grid" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
      <!-- Injected by script -->
    </div>
  </main>

  <footer class="bg-slate-100 border-t border-slate-200 py-6 px-6 text-center text-xs font-semibold text-slate-400">
    물방울 교실 (Droplet Class) 개발자 도구 © 2026. All Rights Reserved.
  </footer>

  <script>
    const outfits = ${JSON.stringify(extractedItems)};
    
    // Inject count
    document.getElementById('count-span').textContent = outfits.length;

    const grid = document.getElementById('items-grid');
    const searchInput = document.getElementById('search-input');
    const partFilter = document.getElementById('part-filter');
    const statusAlert = document.getElementById('status-alert');

    function showAlert(text) {
      statusAlert.textContent = text;
      statusAlert.className = "mb-6 p-4 rounded-xl font-bold text-sm bg-emerald-50 text-emerald-800 border border-emerald-200 animate-fadeIn";
      statusAlert.classList.remove('hidden');
      setTimeout(() => {
        statusAlert.classList.add('hidden');
      }, 5000);
    }

    function downloadFile(content, fileName, contentType) {
      const a = document.createElement("a");
      const file = new Blob([content], { type: contentType });
      a.href = URL.createObjectURL(file);
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(a.href);
    }

    async function uploadOverride(input, cssKey) {
      const file = input.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (e) => {
        const svgContent = e.target.result;
        try {
          const response = await fetch("/api/admin/override-asset", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ cssKey, svg: svgContent })
          });
          const result = await response.json();
          if (result.success) {
            showAlert("✅ [" + cssKey + "] 아이템의 디자인이 실시간으로 교체 적용되었습니다!");
            setTimeout(() => window.location.reload(), 1500);
          } else {
            alert("적용 실패: " + result.error);
          }
        } catch (err) {
          alert("네트워크 오류: " + err.message);
        }
      };
      reader.readAsText(file);
    }

    async function resetOverride(cssKey) {
      if (!confirm("정말로 이 아이템의 디자인을 공식 기본 설정으로 복원하시겠습니까?")) return;
      try {
        const response = await fetch("/api/admin/reset-asset", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ cssKey })
        });
        const result = await response.json();
        if (result.success) {
          showAlert("✅ [" + cssKey + "] 공식 기본 디자인으로 복구가 완료되었습니다.");
          setTimeout(() => window.location.reload(), 1500);
        } else {
          alert("복원 실패: " + result.error);
        }
      } catch (err) {
        alert("네트워크 오류: " + err.message);
      }
    }

    // Exposing functions to global scope
    window.uploadOverride = uploadOverride;
    window.resetOverride = resetOverride;

    function renderOutfits() {
      const filterText = searchInput.value.toLowerCase();
      const selectedPart = partFilter.value;

      grid.innerHTML = '';
      const filtered = outfits.filter(item => {
        const matchesText = item.name.toLowerCase().includes(filterText) || item.key.toLowerCase().includes(filterText);
        const matchesPart = selectedPart === 'all' || item.part === selectedPart;
        return matchesText && matchesPart;
      });

      if (filtered.length === 0) {
        grid.innerHTML = \`<div class="col-span-full py-16 text-center text-sm font-semibold text-slate-400">검색어와 완전히 일치하는 자산이 없습니다.</div>\`;
        return;
      }

      filtered.forEach(item => {
        const card = document.createElement('div');
        card.className = "bg-white border rounded-2xl p-4 flex flex-col justify-between hover:shadow-md transition-all relative group " + 
          (item.overridden ? "border-pink-300 ring-2 ring-pink-50 shadow-sm" : "border-slate-200");
        
        // Header
        const header = document.createElement('div');
        header.className = "mb-3 min-w-0 text-left";
        
        let badgeColor = "bg-blue-50 text-blue-600";
        let partLabel = "의상";
        if (item.part === 'hat') { badgeColor = "bg-amber-50 text-amber-600"; partLabel = "모자"; }
        if (item.part === 'face') { badgeColor = "bg-rose-50 text-rose-600"; partLabel = "얼굴"; }

        let overrideBadge = "";
        if (item.overridden) {
          overrideBadge = \`<span class="text-[9px] bg-pink-100 text-pink-700 font-extrabold px-1.5 py-0.5 rounded-md shrink-0">🔴 수정됨</span>\`;
        }

        header.innerHTML = \`
          <div class="flex items-center justify-between gap-1 mb-1.5">
            <span class="text-[10px] font-black \${badgeColor} px-1.5 py-0.5 rounded-md shrink-0">\${partLabel}</span>
            <span class="text-xs font-black text-slate-800 truncate block flex-1 text-right">\${item.name}</span>
          </div>
          <div class="flex items-center justify-between gap-1">
            <span class="text-[9px] font-black font-mono text-slate-400 block truncate">
              \${item.key}
            </span>
            \${overrideBadge}
          </div>
        \`;
        
        // Preview area
        const preview = document.createElement('div');
        preview.className = "w-full aspect-square bg-slate-50 border border-slate-100 rounded-xl p-4 mb-4 flex items-center justify-center relative overflow-hidden";
        preview.innerHTML = item.svg;

        // Footer buttons
        const actions = document.createElement('div');
        actions.className = "space-y-1.5 mt-auto";

        const btnDown = document.createElement('button');
        btnDown.className = "w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-black transition-colors active:scale-95 cursor-pointer";
        btnDown.textContent = "📥 SVG 받기";
        btnDown.onclick = () => {
          downloadFile(item.svg, \`\${item.key}.svg\`, 'image/svg+xml');
          showAlert(\`\${item.name} (\${item.key}.svg) 파일이 성공적으로 내려받아졌습니다.\`);
        };

        // Upload edit label
        const uploadLabel = document.createElement('label');
        uploadLabel.className = "block w-full text-center py-2 bg-pink-50 hover:bg-pink-100 text-pink-700 rounded-xl text-xs font-black transition-colors active:scale-95 cursor-pointer border border-pink-100 flex items-center justify-center gap-1";
        uploadLabel.innerHTML = \`
          <span>✏️ 새 파일 업로드</span>
          <input type="file" accept=".svg" class="hidden" onchange="window.uploadOverride(this, '\${item.key}')" />
        \`;

        actions.appendChild(btnDown);
        actions.appendChild(uploadLabel);

        if (item.overridden) {
          const btnReset = document.createElement('button');
          btnReset.className = "w-full py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-[10px] font-bold transition-all active:scale-95 cursor-pointer border border-rose-100";
          btnReset.textContent = "🔄 기본 자산으로 복원";
          btnReset.onclick = () => {
            window.resetOverride(item.key);
          };
          actions.appendChild(btnReset);
        } else {
          const btnCopy = document.createElement('button');
          btnCopy.className = "w-full py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl text-[11px] font-bold transition-all active:scale-95 cursor-pointer border border-slate-100";
          btnCopy.textContent = "📋 코드 복사";
          btnCopy.onclick = () => {
            navigator.clipboard.writeText(item.svg);
            showAlert(\`\${item.name} 의상의 SVG 코드를 클립보드에 복사했습니다!\`);
          };
          actions.appendChild(btnCopy);
        }

        card.appendChild(header);
        card.appendChild(preview);
        card.appendChild(actions);

        grid.appendChild(card);
      });
    }

    searchInput.oninput = renderOutfits;
    partFilter.onchange = renderOutfits;

    // Download zip bulk
    document.getElementById('btn-download-all').onclick = async () => {
      const btn = document.getElementById('btn-download-all');
      const originalText = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span>⏳ ZIP 패키지 생성 중...</span>';

      try {
        const zip = new JSZip();
        outfits.forEach(item => {
          zip.file(\`\${item.key}.svg\`, item.svg);
        });

        const blob = await zip.generateAsync({ type: 'blob' });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "mulbangul_all_decorations.zip";
        a.click();
        URL.revokeObjectURL(a.href);
        showAlert("🎁 총 " + outfits.length + "종의 모든 공식 의상/데코 자산이 하나의 ZIP 패키지로 완벽하게 묶여 다운로드되었습니다!");
      } catch (err) {
        console.error("Zip error:", err);
        alert("ZIP 파일 생성 중 오류가 발생했습니다.");
      } finally {
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    };

    // Initial render
    renderOutfits();
  </script>
</body>
</html>`;

    res.send(html);
  } catch (err: any) {
    res.status(500).send("Error generating outfits exporter: " + err.message);
  }
});

// GET Custom asset overrides map
app.get("/api/custom-asset-overrides", (req, res) => {
  res.json({ success: true, overrides: db.customAssetOverrides || {} });
});

// POST Override customized SVG asset
app.post("/api/admin/override-asset", (req, res) => {
  try {
    const { cssKey, svg } = req.body;
    if (!cssKey || !svg) {
      res.status(400).json({ error: "Missing cssKey or svg params" });
      return;
    }
    if (!db.customAssetOverrides) {
      db.customAssetOverrides = {};
    }
    db.customAssetOverrides[cssKey] = svg;
    saveStore();
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Reset back to default official design
app.post("/api/admin/reset-asset", (req, res) => {
  try {
    const { cssKey } = req.body;
    if (!cssKey) {
      res.status(400).json({ error: "Missing cssKey param" });
      return;
    }
    if (db.customAssetOverrides) {
      delete db.customAssetOverrides[cssKey];
    }
    saveStore();
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});


// Admin Check-off Outfit Design Submission
app.post("/api/suggestions/outfit-designs/check", (req, res) => {
  try {
    const { adminId, designId } = req.body;
    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    if (!db.studentDesigns) db.studentDesigns = [];
    const design = db.studentDesigns.find(d => d.designId === designId);
    if (design) {
      design.isChecked = true;
      saveStore();
    }

    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Upload Outfit design blueprint Template (By Admin)
app.post("/api/admin/blueprint-templates", (req, res) => {
  try {
    const { adminId, fileName, fileUrl } = req.body;
    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    if (!fileUrl) {
      res.status(400).json({ error: "도안 이미지를 업로드해주세요." });
      return;
    }

    if (!db.blueprintTemplates) db.blueprintTemplates = [];

    const id = "blueprint_" + Math.random().toString(36).substr(2, 9);
    const newTemplate = {
      id,
      fileName: fileName || "blueprint_template.png",
      fileUrl,
      createdAt: new Date().toISOString()
    };

    db.blueprintTemplates.push(newTemplate);
    saveStore();

    res.json({ success: true, blueprint: newTemplate });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get Outfit design blueprints list
app.get("/api/admin/blueprint-templates", (req, res) => {
  try {
    if (!db.blueprintTemplates) db.blueprintTemplates = [];
    res.json({ success: true, list: db.blueprintTemplates });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Delete Outfit design blueprint Template
app.post("/api/admin/blueprint-templates/delete", (req, res) => {
  try {
    const { adminId, templateId } = req.body;
    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    if (!db.blueprintTemplates) db.blueprintTemplates = [];
    db.blueprintTemplates = db.blueprintTemplates.filter(t => t.id !== templateId);
    saveStore();

    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 1. GET Gifticons list
app.get("/api/gifticons", (req, res) => {
  try {
    if (!db.gifticons || !Array.isArray(db.gifticons) || db.gifticons.length === 0) {
      db.gifticons = [
        { id: "gift_1", name: "상품1", price: 300, limit_qty: 10, sold_qty: 0, css_type: "coupon" },
        { id: "gift_2", name: "상품2", price: 500, limit_qty: 5, sold_qty: 0, css_type: "ticket" },
        { id: "gift_3", name: "상품3", price: 1000, limit_qty: 2, sold_qty: 0, css_type: "premium_ticket" }
      ];
      saveStore();
    }
    res.json({ success: true, gifticons: db.gifticons });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 2. POST Purchase Gifticon
app.post("/api/gifticons/buy", (req, res) => {
  try {
    const { studentId, gifticonId } = req.body;
    if (!studentId || !gifticonId) {
      res.status(400).json({ error: "studentId와 gifticonId가 모두 필요합니다." });
      return;
    }

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(404).json({ error: "학생 정보를 찾을 수 없습니다." });
      return;
    }

    const gifticon = db.gifticons.find(g => g.id === gifticonId);
    if (!gifticon) {
      res.status(404).json({ error: "기프티콘 상품을 찾을 수 없습니다." });
      return;
    }

    if (gifticon.limit_qty !== -1 && gifticon.sold_qty >= gifticon.limit_qty) {
      res.status(400).json({ error: "죄송합니다! 이 상품은 준비된 수량이 매진되었습니다." });
      return;
    }

    if (student.points < gifticon.price) {
      res.status(400).json({ error: "포인트가 부족하여 기프티콘을 살 수 없습니다." });
      return;
    }

    student.points -= gifticon.price;
    gifticon.sold_qty = (gifticon.sold_qty || 0) + 1;

    const invId = "inv_" + Math.random().toString(36).substr(2, 9);
    db.inventory.push({
      id: invId,
      student_id: student.id,
      item_id: gifticon.id,
      gifticon_name: gifticon.name,
      css_key: gifticon.css_type,
      purchased_at: new Date().toISOString()
    });

    const logId = "log_" + Math.random().toString(36).substr(2, 9);
    const buyLog: PointLog = {
      id: logId,
      student_id: student.id,
      type: "SHOP" as any,
      amount: -gifticon.price,
      balance_after: student.points,
      memo: `기프티콘 구매: ${gifticon.name}`,
      created_at: new Date().toISOString()
    };
    db.pointLogs.push(buyLog);

    saveStore();

    res.json({
      success: true,
      message: `축하합니다! "${gifticon.name}" 기프티콘을 성공적으로 구매했습니다!`,
      student,
      gifticon
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 3. POST Update Gifticons Settings (Admin only)
app.post("/api/admin/update-gifticons", (req, res) => {
  try {
    const { adminId, gifticons } = req.body;
    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    if (!Array.isArray(gifticons)) {
      res.status(400).json({ error: "올바르지 않은 기프티콘 묶음 데이터입니다." });
      return;
    }

    const updated: any[] = [];
    for (let item of gifticons) {
      const orig = db.gifticons.find(g => g.id === item.id);
      updated.push({
        id: item.id,
        name: item.name || "미정 상품",
        price: typeof item.price === "number" ? item.price : 500,
        limit_qty: typeof item.limit_qty === "number" ? item.limit_qty : 10,
        sold_qty: orig ? (orig.sold_qty || 0) : 0,
        css_type: item.css_type || "coupon"
      });
    }

    db.gifticons = updated;
    saveStore();

    res.json({
      success: true,
      message: "선생님! 기프티콘 상품 정보와 가격, 제한 수량을 이번 달 설정으로 업데이트했습니다.",
      gifticons: db.gifticons
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 4. POST Customize Update Nickname
app.post("/api/customize/update-nickname", (req, res) => {
  try {
    const { studentId, newNickname } = req.body;
    if (!studentId || !newNickname) {
      res.status(400).json({ error: "studentId와 새 닉네임이 정확히 채워져야 합니다." });
      return;
    }

    const cleanName = newNickname.trim();
    if (cleanName === "") {
      res.status(400).json({ error: "닉네임은 공백일 수 없습니다." });
      return;
    }

    if (cleanName.length < 1 || cleanName.length > 8) {
      res.status(400).json({ error: "닉네임은 1자 이상 8자 이하여야 합니다." });
      return;
    }

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(404).json({ error: "사용자를 찾을 수 없습니다." });
      return;
    }

    const duplicate = db.students.find(
      s => s.nickname.toLowerCase() === cleanName.toLowerCase() && s.id !== studentId
    );
    if (duplicate) {
      res.status(400).json({ error: "이미 교실에 다른 친구가 사용하고 있는 닉네임입니다." });
      return;
    }

    student.nickname = cleanName;
    saveStore();

    res.json({
      success: true,
      message: `성공적으로 닉네임을 [${cleanName}] (으)로 변경했습니다!`,
      student
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 5. POST Admin Edit Student's Bingo Card words
app.post("/api/rooms/admin-edit-card", (req, res) => {
  try {
    const { adminId, roomId, studentId, index, newWord } = req.body;

    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    const room = db.bingoRooms.find(r => r.id === roomId);
    if (!room) {
      res.status(404).json({ error: "방을 찾을 수 없습니다." });
      return;
    }

    const card = db.bingoCards.find(c => c.room_id === roomId && c.student_id === studentId);
    if (!card) {
      res.status(404).json({ error: "학생의 물방울 빙고판을 찾을 수 없습니다." });
      return;
    }

    if (typeof index !== "number" || index < 0 || index >= 25) {
      res.status(400).json({ error: "수정 위치가 부적절합니다. (0 ~ 24)" });
      return;
    }

    const wordVal = newWord ? newWord.trim() : "";
    if (wordVal === "") {
      res.status(400).json({ error: "빈 글자로 단어를 수정할 수 없습니다." });
      return;
    }

    if (wordVal.length > 12) {
      res.status(400).json({ error: "제시어는 최대 12글자 이하여야 합니다." });
      return;
    }

    card.words_json[index] = wordVal;
    card.updated_at = new Date().toISOString();

    const resolvedCalls = db.bingoCalls.filter(c => c.room_id === roomId && c.resolved);
    for (let i = 0; i < 25; i++) {
      const w = card.words_json[i].trim().toLowerCase();
      
      const isCalled = resolvedCalls.some(c => c.word.trim().toLowerCase() === w) ||
                       db.bingoCalls.some(c => c.room_id === roomId && c.submitter_id === studentId && c.word.trim().toLowerCase() === w);
      
      card.marked_json[i] = isCalled;
    }

    const player = db.bingoPlayers.find(p => p.room_id === roomId && p.student_id === studentId);
    if (player) {
      player.marked_count = card.marked_json.filter(Boolean).length;
      player.bingo_count = calculateBingos(card.marked_json);
    }

    saveStore();

    res.json({
      success: true,
      message: `${player ? player.nickname : "학생"}의 빙고 칸을 수정하고 동기화 갱신했습니다!`,
      card,
      player
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Quiz state helper: Session ID map to avoid points replay
const activeQuizSessions = new Set<string>();

// POST /api/games/quiz-start
app.post("/api/games/quiz-start", (req, res) => {
  try {
    const { studentId, steps } = req.body;
    if (!studentId) {
      res.status(400).json({ error: "studentId가 필요합니다." });
      return;
    }

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(404).json({ error: "학생 계정을 찾을 수 없습니다." });
      return;
    }

    // 오늘 날짜 구하기 (YYYY-MM-DD)
    const todayStr = new Date().toISOString().substring(0, 10);

    // 오늘 도전한 횟수 계산
    const todayChallenges = db.gameLogs.filter(log => {
      const isQuiz = log.game_type === "TRIVIA_QUIZ_START";
      const isMe = log.student_id === studentId;
      const isToday = log.created_at && log.created_at.substring(0, 10) === todayStr;
      return isQuiz && isMe && isToday;
    });

    if (todayChallenges.length >= 10) {
      res.status(400).json({ error: "오늘은 더 이상 퀴즈에 도전할 수 없습니다. (하루 최대 10회 도전 가능)" });
      return;
    }

    // 도전 시작 이력 로그 기록
    db.gameLogs.push({
      id: "gamelog_" + Math.random().toString(36).substring(2, 11),
      game_type: "TRIVIA_QUIZ_START",
      student_id: studentId,
      result: `${steps || 10}단계 퀴즈 도전 시작`,
      point_change: 0,
      created_at: new Date().toISOString()
    });

    saveStore();

    const sessionId = "q_sess_" + Math.random().toString(36).substring(2, 11);
    activeQuizSessions.add(sessionId);
    res.json({ success: true, quizSessionId: sessionId });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/games/quiz-complete
app.post("/api/games/quiz-complete", (req, res) => {
  try {
    const { studentId, steps, quizSessionId } = req.body;
    if (!studentId || !steps || !quizSessionId) {
      res.status(400).json({ error: "필수 데이터(studentId, steps, quizSessionId)가 누락되었습니다." });
      return;
    }

    if (!activeQuizSessions.has(quizSessionId)) {
      res.status(400).json({ error: "유효하지 않거나 이미 정산 완료된 퀴즈 세션입니다." });
      return;
    }

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(404).json({ error: "학생 계정을 찾을 수 없습니다." });
      return;
    }

    // Invalidate session immediately to prevent double claims
    activeQuizSessions.delete(quizSessionId);

    const prize = steps === 10 ? 30 : steps === 20 ? 100 : 0;
    if (prize === 0) {
      res.status(400).json({ error: "올바르지 않은 성공 단계 수준입니다." });
      return;
    }

    student.points += prize;

    // Log Point Audit
    const logId = "log_" + Math.random().toString(36).substring(2, 11);
    db.pointLogs.push({
      id: logId,
      student_id: studentId,
      type: "GAME",
      amount: prize,
      balance_after: student.points,
      memo: `상식퀴즈 ${steps}단계 전파 완파 기념`,
      created_at: new Date().toISOString()
    });

    // Log Game Audit
    db.gameLogs.push({
      id: "gamelog_" + Math.random().toString(36).substring(2, 11),
      game_type: `TRIVIA_QUIZ_${steps}`,
      student_id: studentId,
      result: `${steps}문제 퀴즈 전체 정답`,
      point_change: prize,
      created_at: new Date().toISOString()
    });

    saveStore();

    res.json({
      success: true,
      points: student.points,
      message: `🎉 대단해요! 모든 문제를 맞혔어요! ${prize}포인트를 획득했습니다!`
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 🏰 TOWER & GAME ORDER API ENDPOINTS
// ==========================================

// GET /api/games/order
app.get("/api/games/order", (req, res) => {
  try {
    const order = db.gameOrder || ["bingo_5x5", "bingo_4x4", "quiz-10", "quiz-20", "rps", "omok", "word_tower", "trivia_tower", "mystery"];
    if (!order.includes("mystery")) {
      order.push("mystery");
    }
    res.json({ success: true, gameOrder: order });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/games/tower/status
app.get("/api/games/tower/status", (req, res) => {
  try {
    const { gameType, studentId } = req.query;
    if (!gameType || !studentId) {
      res.status(400).json({ error: "gameType과 studentId가 필요합니다." });
      return;
    }

    if (!db.towerRankings) {
      db.towerRankings = [];
    }

    const myRecord = db.towerRankings.find(r => r.studentId === studentId && r.gameType === gameType);
    const myLevel = myRecord ? myRecord.level : 0; // Highest cleared level (0 means not cleared anything yet, next is 1)

    // Sort rankings: higher cleared level first, then older update time first
    const gameRankings = db.towerRankings
      .filter(r => r.gameType === gameType)
      .sort((a, b) => b.level - a.level || new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());

    const top3 = gameRankings.slice(0, 3).map((r, index) => {
      const s = db.students.find(student => student.id === r.studentId);
      return {
        rank: index + 1,
        studentId: r.studentId,
        nickname: s ? s.nickname : "알 수 없음",
        level: r.level,
        character_id: s ? s.character_id : 1,
        characterId: s ? s.character_id : 1,
        equipped_items: s ? s.equipped_items : {},
        equippedItems: s ? s.equipped_items : {},
        droplet_color_key: s ? s.droplet_color_key : undefined,
        droplet_color_name: s ? s.droplet_color_name : undefined,
        droplet_color_value: s ? s.droplet_color_value : undefined,
        droplet_color_gradient_from: s ? s.droplet_color_gradient_from : undefined,
        droplet_color_gradient_to: s ? s.droplet_color_gradient_to : undefined,
        droplet_color_rarity: s ? s.droplet_color_rarity : undefined,
      };
    });

    const myRankIndex = gameRankings.findIndex(r => r.studentId === studentId);
    const myRank = myRankIndex !== -1 ? myRankIndex + 1 : gameRankings.length + 1;

    res.json({
      success: true,
      currentLevel: 1, // ALWAYS start from 1층 when starting a new run!
      myLevel,
      myRank,
      top3
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/games/tower/question
app.get("/api/games/tower/question", async (req, res) => {
  try {
    const { gameType, level, seen } = req.query;
    if (!gameType || !level) {
      res.status(400).json({ error: "gameType과 level이 필요합니다." });
      return;
    }
    const lvlNum = parseInt(level as string, 10);
    
    let seenList: string[] = [];
    if (seen) {
      try {
        seenList = JSON.parse(seen as string);
      } catch (e) {
        if (typeof seen === "string") {
          seenList = seen.split(",");
        }
      }
    }

    const question = await fetchTowerQuestion(gameType as any, lvlNum, seenList);
    res.json({ success: true, question });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/games/tower/submit
app.post("/api/games/tower/submit", (req, res) => {
  try {
    const { studentId, gameType, level, success } = req.body;
    if (!studentId || !gameType || level === undefined) {
      res.status(400).json({ error: "필수 데이터가 누락되었습니다." });
      return;
    }

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(404).json({ error: "학생 계정을 찾을 수 없습니다." });
      return;
    }

    if (!db.towerRankings) {
      db.towerRankings = [];
    }

    let record = db.towerRankings.find(r => r.studentId === studentId && r.gameType === gameType);
    if (!record) {
      record = { studentId, gameType, level: 0, updatedAt: new Date().toISOString() };
      db.towerRankings.push(record);
    }

    let pointReward = 0;
    let message = "";

    if (success) {
      // Check if they are setting a new high score
      if (level > record.level) {
        record.level = level;
        record.updatedAt = new Date().toISOString();

        // Give first-time clear reward based on cleared level
        if (level <= 20) {
          pointReward = 2;
        } else if (level <= 50) {
          pointReward = 5;
        } else {
          pointReward = 10;
        }

        student.points += pointReward;

        // Log point audit
        db.pointLogs.push({
          id: "log_" + Math.random().toString(36).substring(2, 11),
          student_id: studentId,
          type: "GAME",
          amount: pointReward,
          balance_after: student.points,
          memo: `${gameType === "word_tower" ? "단어의 탑" : "상식의 탑"} ${level}층 새로운 돌파 보상`,
          created_at: new Date().toISOString()
        });

        // Log game audit
        db.gameLogs.push({
          id: "gamelog_" + Math.random().toString(36).substring(2, 11),
          game_type: gameType === "word_tower" ? "WORD_TOWER" : "TRIVIA_TOWER",
          student_id: studentId,
          result: `${level}층 새로운 돌파 성공 (최고기록 갱신!)`,
          point_change: pointReward,
          created_at: new Date().toISOString()
        });

        message = `🎉 축하합니다! 새로운 최고 기록 달성! ${level}층 돌파 성공! +${pointReward}P 적립 완료!`;
      } else {
        // Correct answer, but it's equal to or below their previous highest record.
        // We log game audit as 0 points, but they can still advance to the next level.
        db.gameLogs.push({
          id: "gamelog_" + Math.random().toString(36).substring(2, 11),
          game_type: gameType === "word_tower" ? "WORD_TOWER" : "TRIVIA_TOWER",
          student_id: studentId,
          result: `${level}층 재돌파 성공`,
          point_change: 0,
          created_at: new Date().toISOString()
        });

        message = `정답입니다! 다음 층으로 올라갑니다. (이미 정복한 층이므로 추가 보상은 없습니다)`;
      }
    } else {
      message = `아쉽게도 틀렸거나 시간 초과입니다! 최고기록인 ${record.level}층까지의 점수가 보존됩니다.`;
    }

    saveStore();

    res.json({
      success: true,
      message,
      currentLevel: record.level,
      points: student.points
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// MYSTERY GAME API ENDPOINTS
// ==========================================

// GET /api/games/mystery/progress
app.get("/api/games/mystery/progress", (req, res) => {
  try {
    const studentId = req.query.studentId as string;
    const episodeId = req.query.episodeId as string;
    if (!studentId || !episodeId) {
      res.status(400).json({ error: "studentId와 episodeId가 필요합니다." });
      return;
    }

    if (!db.mysteryProgress) {
      db.mysteryProgress = [];
    }

    let progress = db.mysteryProgress.find(p => p.studentId === studentId && p.episodeId === episodeId);
    if (!progress) {
      progress = {
        studentId,
        episodeId,
        readEvidenceCards: [],
        readClueCards: [],
        notes: "",
        submittedAnswers: {},
        score: 0,
        rewardClaimed: false,
        completedAt: null,
        currentLocation: "제주달빛점 편의점",
        foundClues: [],
        readClues: [],
        suspectBoard: {},
        timelineAnswer: [],
        combinationResults: [],
        finalReport: {}
      };
      db.mysteryProgress.push(progress);
      saveStore();
    } else {
      // Dynamic backfill to ensure stability with legacy accounts
      if (progress.currentLocation === undefined) progress.currentLocation = "제주달빛점 편의점";
      if (!progress.foundClues) progress.foundClues = [];
      if (!progress.readClues) progress.readClues = [];
      if (!progress.suspectBoard) progress.suspectBoard = {};
      if (!progress.timelineAnswer) progress.timelineAnswer = [];
      if (!progress.combinationResults) progress.combinationResults = [];
      if (!progress.finalReport) progress.finalReport = {};
    }

    res.json({ success: true, progress });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/games/mystery/save-progress
app.post("/api/games/mystery/save-progress", (req, res) => {
  try {
    const { studentId, episodeId } = req.body;
    if (!studentId || !episodeId) {
      res.status(400).json({ error: "studentId와 episodeId가 필요합니다." });
      return;
    }

    if (!db.mysteryProgress) {
      db.mysteryProgress = [];
    }

    let progress = db.mysteryProgress.find(p => p.studentId === studentId && p.episodeId === episodeId);
    if (!progress) {
      progress = {
        studentId,
        episodeId,
        readEvidenceCards: [],
        readClueCards: [],
        notes: "",
        submittedAnswers: {},
        score: 0,
        rewardClaimed: false,
        completedAt: null,
        currentLocation: "제주달빛점 편의점",
        foundClues: [],
        readClues: [],
        suspectBoard: {},
        timelineAnswer: [],
        combinationResults: [],
        finalReport: {}
      };
      db.mysteryProgress.push(progress);
    }

    // Dynamic save for any keys present in the request body
    const bodyKeys = Object.keys(req.body);
    bodyKeys.forEach(k => {
      if (k !== "studentId" && k !== "episodeId" && req.body[k] !== undefined) {
        progress[k] = req.body[k];
      }
    });

    saveStore();
    res.json({ success: true, progress });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/games/mystery/submit
app.post("/api/games/mystery/submit", (req, res) => {
  try {
    const { studentId, episodeId, submittedAnswers, finalReport } = req.body;
    if (!studentId || !episodeId) {
      res.status(400).json({ error: "studentId와 episodeId가 필요합니다." });
      return;
    }

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(404).json({ error: "학생을 찾을 수 없습니다." });
      return;
    }

    if (!db.mysteryProgress) {
      db.mysteryProgress = [];
    }

    let progress = db.mysteryProgress.find(p => p.studentId === studentId && p.episodeId === episodeId);
    if (!progress) {
      progress = {
        studentId,
        episodeId,
        readEvidenceCards: [],
        readClueCards: [],
        notes: "",
        submittedAnswers: {},
        score: 0,
        rewardClaimed: false,
        completedAt: null,
        currentLocation: "제주달빛점 편의점",
        foundClues: [],
        readClues: [],
        suspectBoard: {},
        timelineAnswer: [],
        combinationResults: [],
        finalReport: {}
      };
      db.mysteryProgress.push(progress);
    }

    let score = 0;

    if (episodeId === "episode2_pocketwatch") {
      if (finalReport) {
        // 100-point scoring formula for Episode 2: 과학자의 잃어버린 회중시계
        // 1. 회중시계가 사라진 진짜 이유는 무엇인가? (25점)
        // 정답: C. 과학자가 숟가락으로 착각해 수프 냄비에 빠뜨렸다
        if (finalReport.suspect === "C. 과학자가 숟가락으로 착각해 수프 냄비에 빠뜨렸다") score += 25;
        
        // 2. 회중시계가 있는 장소는 어디인가? (15점)
        // 정답: D. 부엌의 수프 냄비 안
        if (finalReport.witness === "D. 부엌의 수프 냄비 안") score += 15;
        
        // 3. 박사가 회중시계를 숟가락처럼 착각했음을 알려주는 핵심 증인은 누구인가? (15점)
        // 정답: A. 배나영
        if (finalReport.helper === "A. 배나영") score += 15;

        // 4. 초반에는 수상하지만 실제로는 가짜 의심에 가까운 인물 조합은? (10점)
        // 정답: A. 민소희, 장기철
        if (finalReport.innocent1 === "A. 민소희, 장기철") score += 10;

        // 5. '따뜻한 방에 갔다'는 한라온의 말이 뜻하는 것은 무엇인가? (10점)
        // 정답: C. 뜨거운 수프가 담긴 냄비
        if (finalReport.innocent2 === "C. 뜨거운 수프가 담긴 냄비") score += 10;

        // 6. 결정적 핵심 증거 2개 지목 (각 10점, 총 20점)
        // 허용 정답 리스트: "수프 냄비 속 금속 소리", "멈춘 시간", "배나영의 증언", "비어 있는 숟가락통", "논문 초안의 얼룩"
        const validClues = ["수프 냄비 속 금속 소리", "멈춘 시간", "배나영의 증언", "비어 있는 숟가락통", "논문 초안의 얼룩"];
        const uniqueChosenClues = Array.from(new Set([finalReport.clue1, finalReport.clue2]));
        uniqueChosenClues.forEach(c => {
          if (validClues.includes(c)) {
            score += 10;
          }
        });

        // 7. 조사관 최종 추리 한 줄 작성 (5점)
        if (finalReasonStrCheck(finalReport.finalReason)) {
          score += 5;
        }

        progress.finalReport = finalReport;
      }
    } else if (episodeId === "episode3_bluejewel") {
      if (finalReport) {
        // 100-point scoring formula for Episode 3: 가면무도회의 사라진 푸른 보석
        // 1. 진짜 범인은 누구인가? (25점)
        // 정답: C. 강하윤
        if (finalReport.suspect === "C. 강하윤" || finalReport.suspect === "강하윤") score += 25;

        // 2. 서이준과 차유민이 거짓 알리바이를 말한 이유는 무엇인가? (15점)
        // 정답: B. 비밀 관계를 숨기기 위해
        if (finalReport.witness === "B. 비밀 관계를 숨기기 위해" || finalReport.witness === "비밀 관계를 숨기기 위해") score += 15;

        // 3. 보석이 사라진 진짜 시점은 언제인가? (20점)
        // 정답: C. 강하윤이 정전 전 마지막 감정을 했을 때
        if (finalReport.helper === "C. 강하윤이 정전 전 마지막 감정을 했을 때" || finalReport.helper === "강하윤이 정전 전 마지막 감정을 했을 때") score += 20;

        // 4. 강하윤을 가장 강하게 의심하게 만드는 결정적 단서는 무엇인가? (15점)
        // 정답: C. 감정 도구 가방의 빈 홈과 푸른 가루
        if (finalReport.innocent1 === "C. 감정 도구 가방의 빈 홈과 푸른 가루" || finalReport.innocent1 === "감정 도구 가방의 빈 홈과 푸른 가루") score += 15;

        // 5. 서이준과 차유민이 범인이 아니라는 것을 보여주는 단서 조합은? (10점)
        // 정답: A. 테라스 발자국 + 끊긴 연주
        if (finalReport.innocent2 === "A. 테라스 발자국 + 끊긴 연주" || finalReport.innocent2 === "테라스 발자국 + 끊긴 연주") score += 10;

        // 6. 이 사건의 핵심 반전은 무엇인가? (5점)
        // 정답: B. 보석은 정전 중 사라진 것이 아니라 정전 전에 이미 바뀌었다
        if (finalReport.revelation === "B. 보석은 정전 중 사라진 것이 아니라 정전 전에 이미 바뀌었다" || finalReport.revelation === "보석은 정전 중 사라진 것이 아니라 정전 전에 이미 바뀌었다") score += 5;

        // 7. 결정적 핵심 증거 2개 지목 (각 2.5점, 총 5점)
        // 허용 정답 리스트: "출입 기록의 8시 42분", "감정사의 흰 장갑", "보석 받침대의 눌린 자국", "기자의 정전 전 사진", "감정 도구 가방의 빈 홈", "강하윤의 말실수"
        const validClues3 = ["출입 기록의 8시 42분", "감정사의 흰 장갑", "보석 받침대의 눌린 자국", "기자의 정전 전 사진", "감정 도구 가방의 빈 홈", "강하윤의 말실수"];
        const uniqueChosenClues = Array.from(new Set([finalReport.clue1, finalReport.clue2]));
        uniqueChosenClues.forEach(c => {
          if (validClues3.includes(c)) {
            score += 2.5;
          }
        });

        // 8. 조사관 최종 추리 한 줄 작성 (5점)
        if (finalReasonStrCheck(finalReport.finalReason)) {
          score += 5;
        }

        // Make sure we cap it at 100
        if (score > 100) score = 100;
        // Floor it so we don't have decimals if there are odd selections
        score = Math.floor(score);

        progress.finalReport = finalReport;
      }
    } else {
      // Episode 1 (51번길, 마지막 퇴근) 또는 기본값
      if (finalReport) {
        // 100-point scoring formula
        // 사고를 낸 사람 정답 : 25점
        if (finalReport.suspect === "윤태건") score += 25;
        // 사고 직후 상황을 본 사람 정답 : 15점
        if (finalReport.witness === "서민재") score += 15;
        // 은폐에 관여한 사람 정답 : 15점
        if (finalReport.helper === "한유라") score += 15;

        // 범인이 아닌 인물 2명 정답 : 각 10점 (총 20점) -> 오상필, 문하린
        const uniqueInnocents = Array.from(new Set([finalReport.innocent1, finalReport.innocent2]));
        uniqueInnocents.forEach(i => {
          if (i === "오상필" || i === "문하린") {
            score += 10;
          }
        });

        // 결정적 증거 2개 정답 : 각 10점 (총 20점) -> "윤태건의 말실수", "차량 B 통과 시각", "통화 종료 시각", "차량 B 전면부 손상" 중 선택
        const validClues = ["윤태건의 말실수", "차량 B 통과 시각", "통화 종료 시각", "차량 B 전면부 손상"];
        const uniqueChosenClues = Array.from(new Set([finalReport.clue1, finalReport.clue2]));
        uniqueChosenClues.forEach(c => {
          if (validClues.includes(c)) {
            score += 10;
          }
        });

        // 최종 추리 한 줄 작성 : 5점
        if (finalReasonStrCheck(finalReport.finalReason)) {
          score += 5;
        }

        progress.finalReport = finalReport;
      } else if (submittedAnswers) {
        // Legacy 5-question logic fallback
        let rawScore = 0;
        if (submittedAnswers.q1 === "윤태건") rawScore++;
        if (submittedAnswers.q2 === "서민재") rawScore++;
        if (submittedAnswers.q3 === "한유라") rawScore++;
        if (submittedAnswers.q4 === "A") rawScore++;
        if (submittedAnswers.q5 === "B") rawScore++;

        // Scale up to 100 points
        score = rawScore * 20;
        progress.submittedAnswers = submittedAnswers;
      }
    }

    progress.score = score;
    progress.completedAt = new Date().toISOString();

    let rewardPoints = 0;
    let rewardClaimedNewly = false;

    if (!progress.rewardClaimed) {
      progress.rewardClaimed = true;
      rewardClaimedNewly = true;

      if (score >= 90) rewardPoints = 150;
      else if (score >= 70) rewardPoints = 100;
      else if (score >= 50) rewardPoints = 60;
      else rewardPoints = 20;

      student.points = (student.points || 0) + rewardPoints;

      const episodeTitle = episodeId === "episode2_pocketwatch" ? "과학자의 잃어버린 회중시계" : (episodeId === "episode3_bluejewel" ? "가면무도회의 사라진 푸른 보석" : "51번길, 마지막 퇴근");

      db.pointLogs.push({
        id: "pointlog_" + Math.random().toString(36).substring(2, 11),
        student_id: studentId,
        type: "GAME",
        amount: rewardPoints,
        balance_after: student.points,
        memo: `추리게임 [${episodeTitle}] 완료 보상 (+${score}점)`,
        created_at: new Date().toISOString()
      });

      db.gameLogs.push({
        id: "gamelog_" + Math.random().toString(36).substring(2, 11),
        game_type: "MYSTERY_GAME",
        student_id: studentId,
        result: `추리 완료 (${score}점, +${rewardPoints}P)`,
        point_change: rewardPoints,
        created_at: new Date().toISOString()
      });
    } else {
      db.gameLogs.push({
        id: "gamelog_" + Math.random().toString(36).substring(2, 11),
        game_type: "MYSTERY_GAME",
        student_id: studentId,
        result: `추리 재도전 완료 (${score}점)`,
        point_change: 0,
        created_at: new Date().toISOString()
      });
    }

    saveStore();

    res.json({
      success: true,
      score,
      rewardPoints,
      rewardClaimedNewly,
      currentPoints: student.points,
      progress
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Helper for checking reasoning string
function finalReasonStrCheck(val: any): boolean {
  if (typeof val === "string") {
    return val.trim().length > 0;
  }
  return false;
}

// GET /api/games/mystery/admin-summary
app.get("/api/games/mystery/admin-summary", (req, res) => {
  try {
    const adminId = req.query.adminId as string;
    const episodeId = req.query.episodeId as string;
    if (!adminId || !episodeId) {
      res.status(400).json({ error: "adminId와 episodeId가 필요합니다." });
      return;
    }

    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "관리자 권한이 없습니다." });
      return;
    }

    if (!db.mysteryProgress) {
      db.mysteryProgress = [];
    }

    const episodeProgresses = db.mysteryProgress.filter(p => p.episodeId === episodeId);
    const summaryList = episodeProgresses.map(p => {
      const student = db.students.find(s => s.id === p.studentId);
      return {
        studentId: p.studentId,
        nickname: student ? student.nickname : "퇴학 학생",
        login_id: student ? student.login_id : "N/A",
        score: p.score,
        rewardClaimed: p.rewardClaimed,
        completedAt: p.completedAt,
        notes: p.notes,
        readEvidenceCount: p.readEvidenceCards?.length || 0,
        readClueCount: p.readClueCards?.length || 0
      };
    });

    const totalParticipants = episodeProgresses.length;
    const totalCompletions = episodeProgresses.filter(p => p.completedAt !== null).length;

    res.json({
      success: true,
      totalParticipants,
      totalCompletions,
      students: summaryList
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/games/mystery/admin-reset
app.post("/api/games/mystery/admin-reset", (req, res) => {
  try {
    const { adminId, studentId, episodeId } = req.body;
    if (!adminId || !studentId || !episodeId) {
      res.status(400).json({ error: "필수 데이터가 누락되었습니다." });
      return;
    }

    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "관리자 권한이 없습니다." });
      return;
    }

    if (db.mysteryProgress) {
      db.mysteryProgress = db.mysteryProgress.filter(p => !(p.studentId === studentId && p.episodeId === episodeId));
    }

    saveStore();

    res.json({ success: true, message: "성공적으로 초기화되었습니다." });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/games/mystery/configs
app.get("/api/games/mystery/configs", (req, res) => {
  try {
    if (!db.mysteryEpisodeConfigs) {
      db.mysteryEpisodeConfigs = {};
    }
    res.json({ success: true, configs: db.mysteryEpisodeConfigs });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/games/mystery/save-configs
app.post("/api/games/mystery/save-configs", (req, res) => {
  try {
    const { adminId, configs } = req.body;
    if (!adminId) {
      res.status(400).json({ error: "adminId가 필요합니다." });
      return;
    }
    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "관리자 권한이 없습니다." });
      return;
    }
    db.mysteryEpisodeConfigs = configs || {};
    saveStore();
    res.json({ success: true, message: "에피소드 장소 설정이 성공적으로 저장되었습니다." });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/admin/tower/reset-rankings
app.post("/api/admin/tower/reset-rankings", (req, res) => {
  try {
    const { adminId, gameType } = req.body;
    if (!adminId) {
      res.status(400).json({ error: "adminId가 필요합니다." });
      return;
    }

    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "관리자 권한이 없습니다." });
      return;
    }

    if (!db.towerRankings) {
      db.towerRankings = [];
    }

    if (gameType) {
      db.towerRankings = db.towerRankings.filter(r => r.gameType !== gameType);
    } else {
      db.towerRankings = [];
    }

    saveStore();

    res.json({
      success: true,
      message: `🏆 ${gameType === "word_tower" ? "단어의 탑" : gameType === "trivia_tower" ? "상식의 탑" : "전체 탑게임"}의 학급 랭킹 기록이 원격 및 로컬에서 성공적으로 공증 초기화되었습니다!`
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/admin/save-game-order
app.post("/api/admin/save-game-order", (req, res) => {
  try {
    const { adminId, gameOrder } = req.body;
    if (!adminId || !gameOrder || !Array.isArray(gameOrder)) {
      res.status(400).json({ error: "올바르지 않은 요청 데이터 형식입니다." });
      return;
    }

    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "관리자 권한이 없습니다." });
      return;
    }

    db.gameOrder = gameOrder;
    saveStore();

    res.json({
      success: true,
      message: "🎯 오락실 메뉴의 노출 및 배열 순서가 안전하게 데이터 센터에 교환 동기화되었습니다!"
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/tower/rankings
app.get("/api/admin/tower/rankings", (req, res) => {
  try {
    const { adminId } = req.query;
    if (!adminId) {
      res.status(400).json({ error: "adminId가 필요합니다." });
      return;
    }

    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "관리자 권한이 없습니다." });
      return;
    }

    const rankings = db.towerRankings || [];
    
    const mappedRankings = rankings.map(r => {
      const s = db.students.find(student => student.id === r.studentId);
      return {
        studentId: r.studentId,
        nickname: s ? s.nickname : "알 수 없음",
        gameType: r.gameType,
        level: r.level,
        updatedAt: r.updatedAt
      };
    });

    res.json({
      success: true,
      rankings: mappedRankings
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/rps/rooms (Active/Waiting)
app.get("/api/rps/rooms", (req, res) => {
  try {
    const now = new Date().getTime();
    let updated = false;

    // Auto-clean rooms that have been idle/waiting for more than 10 minutes
    db.rpsRooms.forEach(room => {
      if (room.status === "waiting" && (now - new Date(room.createdAt).getTime() > 600000)) {
        room.status = "cancelled";
        updated = true;
        
        // Refund student points
        const creator = db.students.find(s => s.id === room.creatorId);
        if (creator) {
          creator.points += 50;
          db.pointLogs.push({
            id: "log_" + Math.random().toString(36).substring(2, 11),
            student_id: room.creatorId,
            type: "GAME",
            amount: 50,
            balance_after: creator.points,
            memo: "가위바위보 대기 시간 초과 자동 취소 환불",
            created_at: new Date().toISOString()
          });
        }
      }
    });

    if (updated) {
      saveStore();
    }

    // Return current list (waiting or playing)
    const activeRooms = db.rpsRooms.filter(r => r.status === "waiting" || r.status === "playing");
    res.json({ success: true, rooms: activeRooms });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/rps/create-room
app.post("/api/rps/create-room", (req, res) => {
  try {
    const { creatorId } = req.body;
    if (!creatorId) {
      res.status(400).json({ error: "creatorId가 필요합니다." });
      return;
    }

    const student = db.students.find(s => s.id === creatorId);
    if (!student) {
      res.status(404).json({ error: "학생 정보를 찾을 수 없습니다." });
      return;
    }

    // Security constraints: point check
    if (student.points < 50) {
      res.status(400).json({ error: "포인트가 부족해요! 50P 이상 필요해요." });
      return;
    }

    // Security constraints: check if user already has an active room
    const existingActiveRoom = db.rpsRooms.find(
      r => r.creatorId === creatorId && (r.status === "waiting" || r.status === "playing")
    );
    if (existingActiveRoom) {
      res.json({
        success: true,
        room: existingActiveRoom,
        message: "이미 참여 중이거나 생성한 방이 있어 이동합니다."
      });
      return;
    }

    // Deduct 50P buy-in
    student.points -= 50;
    
    // Log point deduction
    db.pointLogs.push({
      id: "log_" + Math.random().toString(36).substring(2, 11),
      student_id: creatorId,
      type: "GAME",
      amount: -50,
      balance_after: student.points,
      memo: "가위바위보 대결 참가 매칭 판돈 걸기",
      created_at: new Date().toISOString()
    });

    const newRoom: RpsRoom = {
      roomId: "rps_" + Math.random().toString(36).substring(2, 11),
      creatorId: student.id,
      creatorNickname: student.nickname,
      opponentId: null,
      opponentNickname: null,
      status: "waiting",
      createdAt: new Date().toISOString(),
      botJoined: false,
      creatorChoice: null,
      opponentChoice: null,
      winnerId: null,
      pointStake: 50,
      resultMessage: null,
      creatorCharacterId: student.character_id,
      creatorEquippedItems: student.equipped_items
    };

    db.rpsRooms.push(newRoom);
    saveStore();

    res.json({ success: true, room: newRoom });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/rps/join-room (random auto-join matching engine)
app.post("/api/rps/join-room", (req, res) => {
  try {
    const { studentId } = req.body;
    if (!studentId) {
      res.status(400).json({ error: "studentId가 필요하며 로그인된 상태여야 합니다." });
      return;
    }

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(404).json({ error: "학생 정보를 찾을 수 없습니다." });
      return;
    }

    if (student.points < 50) {
      res.status(400).json({ error: "포인트가 부족해요! 50P 이상 필요해요." });
      return;
    }

    // Constraint: check if student is already creator or player in another active game
    const playingRoom = db.rpsRooms.find(
      r => (r.creatorId === studentId || r.opponentId === studentId) && r.status === "playing"
    );
    if (playingRoom) {
      res.json({ success: true, room: playingRoom, message: "이미 진행 중인 가위바위보 결투장으로 입장합니다!" });
      return;
    }

    // Matchmaking filters: rooms waiting where creator is NOT self
    const elegibleRooms = db.rpsRooms.filter(r => r.status === "waiting" && r.creatorId !== studentId);

    if (elegibleRooms.length === 0) {
      res.status(404).json({ error: "참여할 수 있는 방이 없어요. 직접 방을 만들어보세요!" });
      return;
    }

    // Random matchmaking room
    const randomIndex = Math.floor(Math.random() * elegibleRooms.length);
    const chosenRoom = elegibleRooms[randomIndex];

    // Deduct 50P
    student.points -= 50;

    db.pointLogs.push({
      id: "log_" + Math.random().toString(36).substring(2, 11),
      student_id: studentId,
      type: "GAME",
      amount: -50,
      balance_after: student.points,
      memo: "가위바위보 대결 참가 매칭 판돈 걸기",
      created_at: new Date().toISOString()
    });

    // Update Room matching
    chosenRoom.opponentId = studentId;
    chosenRoom.opponentNickname = student.nickname;
    chosenRoom.opponentCharacterId = student.character_id;
    chosenRoom.opponentEquippedItems = student.equipped_items;
    chosenRoom.status = "playing";

    saveStore();

    res.json({ success: true, room: chosenRoom });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/rps/room-status
app.get("/api/rps/room-status", (req, res) => {
  try {
    const { roomId, studentId } = req.query;
    if (!roomId) {
      res.status(400).json({ error: "roomId가 필요합니다." });
      return;
    }

    const room = db.rpsRooms.find(r => r.roomId === roomId);
    if (!room) {
      res.status(404).json({ error: "가위바위보 대결 방을 찾을 수 없습니다." });
      return;
    }

    // Trigger AI bot entry if waiting > 3 minutes (180000ms) or allow quick test bot entry
    const now = new Date().getTime();
    const ageMs = now - new Date(room.createdAt).getTime();

    // If client queries and wants to trigger immediately or if age condition met:
    const triggerBot = req.query.triggerBot === "true" || ageMs > 180000;

    if (room.status === "waiting" && triggerBot) {
      room.opponentId = "robot";
      room.opponentNickname = "조용식_봇";
      room.opponentCharacterId = 1;
      room.opponentEquippedItems = {};
      room.botJoined = true;
      room.status = "playing";
      saveStore();
    }

    res.json({ success: true, room });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/rps/submit-choice
app.post("/api/rps/submit-choice", (req, res) => {
  try {
    const { roomId, studentId, choice } = req.body;
    if (!roomId || !studentId || !choice) {
      res.status(400).json({ error: "필수 데이터(roomId, studentId, choice)가 누락되었습니다." });
      return;
    }

    const room = db.rpsRooms.find(r => r.roomId === roomId);
    if (!room) {
      res.status(404).json({ error: "방을 찾을 수 없습니다." });
      return;
    }

    if (room.status !== "playing") {
      res.status(400).json({ error: "진행 중인 게임방 상태가 아닙니다." });
      return;
    }

    // Set player choice
    if (studentId === room.creatorId) {
      room.creatorChoice = choice;
    } else if (studentId === room.opponentId) {
      room.opponentChoice = choice;
    } else {
      res.status(403).json({ error: "이 방의 참가원이 아닙니다." });
      return;
    }

    // If opponent is bot (AI)
    if (room.botJoined) {
      const pChoice = room.creatorChoice; // student is creator
      if (pChoice) {
        // AI chooses choice based on probability:
        // Bot wins: 65%, Bot loses: 25%, Tie: 10%
        const rand = Math.random() * 100;
        let bChoice: "rock" | "paper" | "scissors" = "rock";
        
        if (rand < 65) {
          // Bot wins (paper wins rock, scissors wins paper, rock wins scissors)
          bChoice = pChoice === "rock" ? "paper" : pChoice === "paper" ? "scissors" : "rock";
        } else if (rand < 90) {
          // Bot loses
          bChoice = pChoice === "rock" ? "scissors" : pChoice === "paper" ? "rock" : "paper";
        } else {
          // Tie
          bChoice = pChoice;
        }
        room.opponentChoice = bChoice;
      }
    }

    // Resolve game if both made choice
    if (room.creatorChoice && room.opponentChoice) {
      // Set completed details & immediately update status to prevent dual points processing
      room.status = "finished";

      const cCh = room.creatorChoice;
      const oCh = room.opponentChoice;

      if (cCh === oCh) {
        room.winnerId = "tie";
      } else if (
        (cCh === "rock" && oCh === "scissors") ||
        (cCh === "paper" && oCh === "rock") ||
        (cCh === "scissors" && oCh === "paper")
      ) {
        room.winnerId = room.creatorId;
      } else {
        room.winnerId = room.opponentId; // can be "robot"
      }

      // Distribute points safely
      if (room.winnerId === "tie" || room.winnerId === "draw" || room.winnerId === null) {
        // Refund 50P each if student
        const creator = db.students.find(s => s.id === room.creatorId);
        if (creator) {
          creator.points += 50;
          db.pointLogs.push({
            id: "log_" + Math.random().toString(36).substring(2, 11),
            student_id: room.creatorId,
            type: "GAME",
            amount: 50,
            balance_after: creator.points,
            memo: "가위바위보 비김에 의한 판돈 50P 즉시 환불",
            created_at: new Date().toISOString()
          });
        }

        if (room.opponentId && !room.botJoined) {
          const opponent = db.students.find(s => s.id === room.opponentId);
          if (opponent) {
            opponent.points += 50;
            db.pointLogs.push({
              id: "log_" + Math.random().toString(36).substring(2, 11),
              student_id: room.opponentId,
              type: "GAME",
              amount: 50,
              balance_after: opponent.points,
              memo: "가위바위보 비김에 의한 판돈 50P 즉시 환불",
              created_at: new Date().toISOString()
            });
          }
        }
        room.resultMessage = `🤝 무승부! 서로 '${cCh === "rock" ? "👊 주먹" : cCh === "paper" ? "✋ 보" : "✌️ 가위"}'를 선사해 무승부가 되었습니다. 50포인트를 돌려받았습니다.`;
      } else {
        // Award 100P to winner
        const winId = room.winnerId;
        const creator = db.students.find(s => s.id === room.creatorId);
        const opponent = room.botJoined ? null : db.students.find(s => s.id === room.opponentId!);

        let winnerName = "";
        let creatorMsg = "";
        let opponentMsg = "";

        if (winId === room.creatorId && creator) {
          creator.points += 100;
          winnerName = creator.nickname;
          
          db.pointLogs.push({
            id: "log_" + Math.random().toString(36).substring(2, 11),
            student_id: room.creatorId,
            type: "GAME",
            amount: 100,
            balance_after: creator.points,
            memo: `가위바위보 대결 승리 (+100P)`,
            created_at: new Date().toISOString()
          });

          db.gameLogs.push({
            id: "gamelog_" + Math.random().toString(36).substring(2, 11),
            game_type: "RPS",
            student_id: room.creatorId,
            result: "가위바위보 대전 최고 승자",
            point_change: 50,
            created_at: new Date().toISOString()
          });
          
          if (opponent) {
            db.gameLogs.push({
              id: "gamelog_" + Math.random().toString(36).substring(2, 11),
              game_type: "RPS",
              student_id: room.opponentId!,
              result: "가위바위보 쓰라린 패배",
              point_change: -50,
              created_at: new Date().toISOString()
            });
          }
        } else if (winId === room.opponentId) {
          if (room.botJoined) {
            winnerName = "조용식_봇";
            
            db.gameLogs.push({
              id: "gamelog_" + Math.random().toString(36).substring(2, 11),
              game_type: "RPS",
              student_id: room.creatorId,
              result: "조용식_봇에게 무참한 패배",
              point_change: -50,
              created_at: new Date().toISOString()
            });
          } else if (opponent) {
            opponent.points += 100;
            winnerName = opponent.nickname;

            db.pointLogs.push({
              id: "log_" + Math.random().toString(36).substring(2, 11),
              student_id: room.opponentId!,
              type: "GAME",
              amount: 100,
              balance_after: opponent.points,
              memo: `가위바위보 대결 승리 (+100P)`,
              created_at: new Date().toISOString()
            });

            db.gameLogs.push({
              id: "gamelog_" + Math.random().toString(36).substring(2, 11),
              game_type: "RPS",
              student_id: room.opponentId!,
              result: "가위바위보 대전 최고 승자",
              point_change: 50,
              created_at: new Date().toISOString()
            });

            db.gameLogs.push({
              id: "gamelog_" + Math.random().toString(36).substring(2, 11),
              game_type: "RPS",
              student_id: room.creatorId,
              result: "가위바위보 쓰라린 패배",
              point_change: -50,
              created_at: new Date().toISOString()
            });
          }
        }

        const transKorean = (ch: string) => ch === "rock" ? "👊 바위" : ch === "paper" ? "✋ 보" : "✌️ 가위";
        room.resultMessage = `🏆 결투 결정! ${winnerName}님의 완벽한 승리! (방장: ${transKorean(cCh)} VS 참가자: ${transKorean(oCh)})`;
      }
    }

    saveStore();
    res.json({ success: true, room });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/rps/rematch (rematch in tie)
app.post("/api/rps/rematch", (req, res) => {
  try {
    const { roomId, studentId } = req.body;
    if (!roomId || !studentId) {
      res.status(400).json({ error: "roomId와 studentId가 필요합니다." });
      return;
    }

    const room = db.rpsRooms.find(r => r.roomId === roomId);
    if (!room) {
      res.status(404).json({ error: "방을 찾을 수 없습니다." });
      return;
    }

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(404).json({ error: "학생 정보를 찾을 수 없습니다." });
      return;
    }

    if (student.points < 50) {
      res.status(400).json({ error: "포인트가 부족해요! 50P 이상 필요해요." });
      return;
    }

    // Rematch buy-in deduction
    student.points -= 50;
    db.pointLogs.push({
      id: "log_" + Math.random().toString(36).substring(2, 11),
      student_id: studentId,
      type: "GAME",
      amount: -50,
      balance_after: student.points,
      memo: "가위바위보 리매치 재도전 판돈 걸기",
      created_at: new Date().toISOString()
    });

    // Reset choices and statuses
    room.creatorChoice = null;
    room.opponentChoice = null;
    room.winnerId = null;
    room.resultMessage = null;
    room.status = "playing";

    saveStore();

    res.json({ success: true, room });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/rps/cancel-room
app.post("/api/rps/cancel-room", (req, res) => {
  try {
    const { roomId, studentId } = req.body;
    const room = db.rpsRooms.find(r => r.roomId === roomId);
    if (!room) {
      res.status(404).json({ error: "방이 존재하지 않습니다." });
      return;
    }

    if (room.creatorId !== studentId) {
      res.status(403).json({ error: "방 개설자 본인만 취소할 수 있습니다." });
      return;
    }

    if (room.status === "waiting") {
      room.status = "cancelled";
      
      const creator = db.students.find(s => s.id === studentId);
      if (creator) {
        creator.points += 50;
        db.pointLogs.push({
          id: "log_" + Math.random().toString(36).substring(2, 11),
          student_id: studentId,
          type: "GAME",
          amount: 50,
          balance_after: creator.points,
          memo: "가위바위보 매칭 대기방 취소에 따른 판돈 반환",
          created_at: new Date().toISOString()
        });
      }
      
      saveStore();
      res.json({ success: true, message: "대기방이 성공적으로 파기되고 50포인트가 복구되었습니다." });
    } else {
      res.status(400).json({ error: "이미 시작되었거나 정산 완료된 방은 파기할 수 없습니다." });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/admin/rps/delete-room
app.post("/api/admin/rps/delete-room", (req, res) => {
  try {
    const { adminId, roomId } = req.body;
    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    const room = db.rpsRooms.find(r => r.roomId === roomId);
    if (!room) {
      res.status(404).json({ error: "방이 존재하지 않습니다." });
      return;
    }

    // Refund creator if pending
    if (room.status === "waiting" || room.status === "playing") {
      const creator = db.students.find(s => s.id === room.creatorId);
      if (creator && creator.role !== "admin") {
        creator.points += 50;
        db.pointLogs.push({
          id: "log_" + Math.random().toString(36).substring(2, 11),
          student_id: creator.id,
          type: "GAME",
          amount: 50,
          balance_after: creator.points,
          memo: "선생님 가위바위보 직권 파기에 따른 판돈 50P 귀환",
          created_at: new Date().toISOString()
        });
      }
    }

    // Refund opponent if pending
    if (room.status === "playing" && room.opponentId && room.opponentId !== "robot") {
      const opponent = db.students.find(s => s.id === room.opponentId);
      if (opponent && opponent.role !== "admin") {
        opponent.points += 50;
        db.pointLogs.push({
          id: "log_" + Math.random().toString(36).substring(2, 11),
          student_id: opponent.id,
          type: "GAME",
          amount: 50,
          balance_after: opponent.points,
          memo: "선생님 가위바위보 직권 파기에 따른 판돈 50P 귀환",
          created_at: new Date().toISOString()
        });
      }
    }

    room.status = "cancelled";
    saveStore();

    res.json({ success: true, message: "가위바위보 대전 방을 무사히 파기 및 복구 완료했습니다." });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 💡 OMOK (GOMOKU) GAME ENGINE ENDPOINTS
// ==========================================

// Helper to check 5-in-a-row win condition
function checkOmokWin(board: ("black" | "white" | null)[][], r: number, c: number, color: "black" | "white"): boolean {
  const directions = [
    [0, 1],   // Horizontal
    [1, 0],   // Vertical
    [1, 1],   // Diagonal down-right
    [1, -1]   // Diagonal down-left
  ];

  for (const [dr, dc] of directions) {
    let count = 1;

    // Check forward
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < 15 && nc >= 0 && nc < 15 && board[nr][nc] === color) {
      count++;
      nr += dr;
      nc += dc;
    }

    // Check backward
    nr = r - dr;
    nc = c - dc;
    while (nr >= 0 && nr < 15 && nc >= 0 && nc < 15 && board[nr][nc] === color) {
      count++;
      nr -= dr;
      nc -= dc;
    }

    if (count >= 5) {
      return true;
    }
  }
  return false;
}

// Helper to update player records
function updateOmokRecord(studentId: string, type: 'win' | 'loss' | 'draw') {
  if (!db.omokRecords) {
    db.omokRecords = [];
  }
  let record = db.omokRecords.find(rec => rec.studentId === studentId);
  if (!record) {
    record = {
      studentId,
      wins: 0,
      losses: 0,
      draws: 0,
      totalGames: 0,
      winRate: 0
    };
    db.omokRecords.push(record);
  }

  if (type === 'win') record.wins++;
  else if (type === 'loss') record.losses++;
  else if (type === 'draw') record.draws++;

  record.totalGames = record.wins + record.losses + record.draws;
  record.winRate = record.totalGames > 0 ? Math.round((record.wins / record.totalGames) * 100) : 0;
}

// Helper to passively clean expired/inactive rooms
function cleanExpiredOmokRooms() {
  const now = Date.now();
  let changed = false;

  if (!db.omokRooms) {
    db.omokRooms = [];
  }

  db.omokRooms.forEach(room => {
    // 1. Waiting status cleanup (10 minutes)
    if (room.status === "waiting") {
      const createdTime = new Date(room.createdAt).getTime();
      if (now - createdTime > 600000) { // 10 minutes in ms (600,000)
        room.status = "cancelled";
        room.resultMessage = "10분 동안 상대가 들어오지 않아 대기방이 자동 취소 환불 처리되었습니다.";
        const creator = db.students.find(s => s.id === room.creatorId);
        if (creator) {
          creator.points += 10;
          db.pointLogs.push({
            id: "log_" + Math.random().toString(36).substring(2, 11),
            student_id: creator.id,
            type: "GAME",
            amount: 10,
            balance_after: creator.points,
            memo: "오목 대기 시간 초과 자동 취소 환불",
            created_at: new Date().toISOString()
          });
        }
        changed = true;
      }
    }

    // 2. Playing status cleanup (5 minutes without moves)
    if (room.status === "playing") {
      const refTime = room.lastMoveAt ? new Date(room.lastMoveAt).getTime() : (room.startedAt ? new Date(room.startedAt).getTime() : new Date(room.createdAt).getTime());
      if (now - refTime > 300000) { // 5 minutes in ms (300,000)
        room.status = "cancelled";
        room.resultMessage = "5분 동안 오목 대결에 진행이 없어 무효 중단 환불(양쪽 10P 반환) 처리되었습니다.";
        
        // Refund black
        const black = db.students.find(s => s.id === room.blackPlayerId);
        if (black) {
          black.points += 10;
          db.pointLogs.push({
            id: "log_" + Math.random().toString(36).substring(2, 11),
            student_id: black.id,
            type: "GAME",
            amount: 10,
            balance_after: black.points,
            memo: "오목 무진행으로 인한 참가비 환불(흑돌)",
            created_at: new Date().toISOString()
          });
        }

        // Refund white
        if (room.whitePlayerId) {
          const white = db.students.find(s => s.id === room.whitePlayerId);
          if (white) {
            white.points += 10;
            db.pointLogs.push({
              id: "log_" + Math.random().toString(36).substring(2, 11),
              student_id: white.id,
              type: "GAME",
              amount: 10,
              balance_after: white.points,
              memo: "오목 무진행으로 인한 참가비 환불(백돌)",
              created_at: new Date().toISOString()
            });
          }
        }
        changed = true;
      }
    }
  });

  if (changed) {
    saveStore();
  }
}

// GET /api/omok/rooms - Active/Waiting Room list
app.get("/api/omok/rooms", (req, res) => {
  try {
    cleanExpiredOmokRooms();
    const activeRooms = (db.omokRooms || []).filter(r => r.status === "waiting" || r.status === "playing");
    res.json({ success: true, rooms: activeRooms });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/omok/records - Get user Omok statistical records
app.get("/api/omok/records", (req, res) => {
  try {
    const { studentId } = req.query;
    if (!studentId) {
      res.status(400).json({ error: "studentId가 명시되지 않았습니다." });
      return;
    }
    let record = (db.omokRecords || []).find(r => r.studentId === studentId);
    if (!record) {
      record = {
        studentId: studentId as string,
        wins: 0,
        losses: 0,
        draws: 0,
        totalGames: 0,
        winRate: 0
      };
    }
    res.json({ success: true, record });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/omok/create-room - Create new Gomoku arena slot
app.post("/api/omok/create-room", (req, res) => {
  try {
    const { studentId } = req.body;
    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(400).json({ error: "등록되지 않은 학생 세션입니다." });
      return;
    }

    if (student.points < 10) {
      res.status(400).json({ error: "포인트가 부족해요! 오목은 10P 이상 필요해요." });
      return;
    }

    if (!db.omokRooms) {
      db.omokRooms = [];
    }

    // Safety checks: Simultaneous multiple Omok rooms creation prevention
    const existingRoom = db.omokRooms.find(r => r.creatorId === studentId && (r.status === "waiting" || r.status === "playing"));
    if (existingRoom) {
      res.json({ success: true, room: existingRoom, msg: "이미 매칭 진행 중인 대결 방이 있어 자동으로 이동했습니다." });
      return;
    }

    // Deduct entry point
    student.points -= 10;
    db.pointLogs.push({
      id: "log_" + Math.random().toString(36).substring(2, 11),
      student_id: studentId,
      type: "GAME",
      amount: -10,
      balance_after: student.points,
      memo: "오목 대결 개설 참가비 차감",
      created_at: new Date().toISOString()
    });

    const board = Array(15).fill(null).map(() => Array(15).fill(null));

    const newRoom: OmokRoom = {
      roomId: "omok_" + Math.random().toString(36).substring(2, 11),
      gameType: "omok",
      creatorId: studentId,
      creatorNickname: student.nickname,
      opponentId: null,
      opponentNickname: null,
      blackPlayerId: studentId,
      whitePlayerId: null,
      currentTurnPlayerId: null,
      board,
      selectedPosition: null,
      status: "waiting",
      createdAt: new Date().toISOString(),
      startedAt: null,
      finishedAt: null,
      winnerId: null,
      loserId: null,
      pointStake: 10,
      rewardPoint: 100,
      resultMessage: null,
      settled: false,
      creatorCharacterId: student.character_id,
      creatorEquippedItems: student.equipped_items,
      lastMoveAt: new Date().toISOString(),
      lastMove: null
    };

    db.omokRooms.push(newRoom);
    saveStore();

    res.json({ success: true, room: newRoom });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/omok/join-room - Join a random waiting Omok room
app.post("/api/omok/join-room", (req, res) => {
  try {
    const { studentId } = req.body;
    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(400).json({ error: "학생 회원을 조회할 수 없습니다." });
      return;
    }

    if (student.points < 10) {
      res.status(400).json({ error: "포인트가 부족해요! 오목은 10P 이상 필요해요." });
      return;
    }

    if (!db.omokRooms) {
      db.omokRooms = [];
    }
    cleanExpiredOmokRooms();

    // Check if is already in a playing room to avoid double billing
    const existingPlaying = db.omokRooms.find(r => (r.creatorId === studentId || r.opponentId === studentId) && r.status === "playing");
    if (existingPlaying) {
      res.json({ success: true, room: existingPlaying });
      return;
    }

    // Find waiting rooms NOT created by self
    const availableRooms = db.omokRooms.filter(r => r.status === "waiting" && r.creatorId !== studentId);
    if (availableRooms.length === 0) {
      res.status(400).json({ error: "참여할 수 있는 오목방이 없어요. 직접 방을 만들어보세요!" });
      return;
    }

    // Random choice amongst pools
    const randomIndex = Math.floor(Math.random() * availableRooms.length);
    const chosenRoom = availableRooms[randomIndex];

    // Deduct joining fee
    student.points -= 10;
    db.pointLogs.push({
      id: "log_" + Math.random().toString(36).substring(2, 11),
      student_id: studentId,
      type: "GAME",
      amount: -10,
      balance_after: student.points,
      memo: "오목 대결 참여 참가비 차감",
      created_at: new Date().toISOString()
    });

    chosenRoom.opponentId = studentId;
    chosenRoom.opponentNickname = student.nickname;
    chosenRoom.opponentCharacterId = student.character_id;
    chosenRoom.opponentEquippedItems = student.equipped_items;
    chosenRoom.whitePlayerId = studentId;
    chosenRoom.status = "playing";
    chosenRoom.startedAt = new Date().toISOString();
    chosenRoom.currentTurnPlayerId = chosenRoom.blackPlayerId; // Creator (black) takes first step
    chosenRoom.lastMoveAt = new Date().toISOString();

    saveStore();

    res.json({ success: true, room: chosenRoom });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/omok/room-status - Obtain live status of the slot
app.get("/api/omok/room-status", (req, res) => {
  try {
    const { roomId } = req.query;
    if (!roomId) {
      res.status(400).json({ error: "결투장 식별키가 누락되었습니다." });
      return;
    }
    cleanExpiredOmokRooms();
    const room = (db.omokRooms || []).find(r => r.roomId === roomId);
    if (!room) {
      res.status(404).json({ error: "해당 오목경기 대전방이 발견되지 않거나 자동 취소되었습니다." });
      return;
    }
    res.json({ success: true, room });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/omok/submit-move - Handle placing stone
app.post("/api/omok/submit-move", (req, res) => {
  try {
    const { roomId, studentId, row, col } = req.body;
    const room = (db.omokRooms || []).find(r => r.roomId === roomId);
    if (!room) {
      res.status(404).json({ error: "대전방이 무효하거나 정리되었습니다." });
      return;
    }

    if (room.status !== "playing") {
      res.status(400).json({ error: "활성 게임 실행 상태가 아닙니다." });
      return;
    }

    if (room.currentTurnPlayerId !== studentId) {
      res.status(400).json({ error: "아직 내 차례가 아니에요." });
      return;
    }

    const r = parseInt(row);
    const c = parseInt(col);

    if (isNaN(r) || isNaN(c) || r < 0 || r >= 15 || c < 0 || c >= 15) {
      res.status(400).json({ error: "오목판 규격을 이탈한 위치 정보입니다." });
      return;
    }

    if (room.board[r][c] !== null) {
      res.status(400).json({ error: "이미 돌이 놓인 자리예요." });
      return;
    }

    const color = (studentId === room.blackPlayerId) ? "black" : "white";
    room.board[r][c] = color;
    room.lastMoveAt = new Date().toISOString();
    room.lastMove = { r, c };

    // Check Win condition
    const isWin = checkOmokWin(room.board, r, c, color);
    if (isWin) {
      room.status = "finished";
      room.winnerId = studentId;
      room.loserId = (studentId === room.blackPlayerId) ? room.whitePlayerId : room.blackPlayerId;
      room.finishedAt = new Date().toISOString();

      const winner = db.students.find(s => s.id === room.winnerId);
      room.resultMessage = `🎉 ${winner ? winner.nickname : "상대방"}님이 오목 오연성을 맞추며 최종 승리했습니다! (+100P)`;

      if (!room.settled) {
        // Grand 100 points reward
        if (winner) {
          winner.points += 100;
          db.pointLogs.push({
            id: "log_" + Math.random().toString(36).substring(2, 11),
            student_id: winner.id,
            type: "GAME",
            amount: 100,
            balance_after: winner.points,
            memo: "오목 대결 최종 승리 보상",
            created_at: new Date().toISOString()
          });

          db.gameLogs.push({
            id: "gamelog_" + Math.random().toString(36).substring(2, 11),
            game_type: "OMOK_WIN",
            student_id: winner.id,
            result: "오목 승리 보상 획득(+100P)",
            point_change: 100,
            created_at: new Date().toISOString()
          });

          updateOmokRecord(winner.id, 'win');
        }

        if (room.loserId) {
          const loser = db.students.find(s => s.id === room.loserId);
          if (loser) {
            db.gameLogs.push({
              id: "gamelog_" + Math.random().toString(36).substring(2, 11),
              game_type: "OMOK_LOSS",
              student_id: loser.id,
              result: "오목 패배 기록",
              point_change: 0,
              created_at: new Date().toISOString()
            });

            updateOmokRecord(loser.id, 'loss');
          }
        }
        room.settled = true;
      }
    } else {
      // Check if grid is entirely full (Draw state)
      let isDraw = true;
      for (let ri = 0; ri < 15; ri++) {
        for (let ci = 0; ci < 15; ci++) {
          if (room.board[ri][ci] === null) {
            isDraw = false;
            break;
          }
        }
        if (!isDraw) break;
      }

      if (isDraw) {
        room.status = "finished";
        room.winnerId = "tie";
        room.finishedAt = new Date().toISOString();
        room.resultMessage = "오목판에 더 이상 둘 곳이 없는 무승부 상태입니다. 양쪽에 각각 10P씩 즉각 전액 환불합니다.";

        if (!room.settled) {
          const creator = db.students.find(s => s.id === room.creatorId);
          if (creator) {
            creator.points += 10;
            db.pointLogs.push({
              id: "log_" + Math.random().toString(36).substring(2, 11),
              student_id: creator.id,
              type: "GAME",
              amount: 10,
              balance_after: creator.points,
              memo: "오목 무승부에 따른 개설 참가비 환불",
              created_at: new Date().toISOString()
            });
            updateOmokRecord(creator.id, 'draw');
          }

          if (room.opponentId) {
            const opponent = db.students.find(s => s.id === room.opponentId);
            if (opponent) {
              opponent.points += 10;
              db.pointLogs.push({
                id: "log_" + Math.random().toString(36).substring(2, 11),
                student_id: opponent.id,
                type: "GAME",
                amount: 10,
                balance_after: opponent.points,
                memo: "오목 무승부에 따른 참여 참가비 환불",
                created_at: new Date().toISOString()
              });
              updateOmokRecord(opponent.id, 'draw');
            }
          }
          room.settled = true;
        }
      } else {
        // Toggle turn
        room.currentTurnPlayerId = (studentId === room.blackPlayerId) ? room.whitePlayerId : room.blackPlayerId;
      }
    }

    saveStore();
    res.json({ success: true, room });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/omok/concede-room - Student surrenders/concedes game
app.post("/api/omok/concede-room", (req, res) => {
  try {
    const { roomId, studentId } = req.body;
    const room = (db.omokRooms || []).find(r => r.roomId === roomId);
    if (!room) {
      res.status(404).json({ error: "오목 방 정보가 누락되었거나 존재하지 않습니다." });
      return;
    }

    if (room.status !== "playing") {
      res.status(400).json({ error: "활성화되어 기권할 수 있는 대전이 아닙니다." });
      return;
    }

    room.status = "finished";
    room.loserId = studentId;
    room.winnerId = (studentId === room.blackPlayerId) ? room.whitePlayerId : room.blackPlayerId;
    room.finishedAt = new Date().toISOString();

    const concedingUser = db.students.find(s => s.id === studentId);
    const winnerUser = db.students.find(s => s.id === room.winnerId);

    room.resultMessage = `🏳️ ${concedingUser ? concedingUser.nickname : "상대방"}님이 기권하여 백기를 들었습니다. 상대방 ${winnerUser ? winnerUser.nickname : "동지"}의 즉각적인 기권승! (+100P)`;

    if (!room.settled) {
      if (winnerUser) {
        winnerUser.points += 100;
        db.pointLogs.push({
          id: "log_" + Math.random().toString(36).substring(2, 11),
          student_id: winnerUser.id,
          type: "GAME",
          amount: 100,
          balance_after: winnerUser.points,
          memo: "오목 상대방 기권에 따른 승리 보상",
          created_at: new Date().toISOString()
        });

        db.gameLogs.push({
          id: "gamelog_" + Math.random().toString(36).substring(2, 11),
          game_type: "OMOK_WIN",
          student_id: winnerUser.id,
          result: "오목 기권승 보상 획득(+100P)",
          point_change: 100,
          created_at: new Date().toISOString()
        });

        updateOmokRecord(winnerUser.id, 'win');
      }

      if (concedingUser) {
        db.gameLogs.push({
          id: "gamelog_" + Math.random().toString(36).substring(2, 11),
          game_type: "OMOK_LOSS",
          student_id: concedingUser.id,
          result: "오목 기권패 기록",
          point_change: 0,
          created_at: new Date().toISOString()
        });

        updateOmokRecord(concedingUser.id, 'loss');
      }

      room.settled = true;
    }

    saveStore();
    res.json({ success: true, room });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/omok/cancel-room - Creators wipes slot when still waiting
app.post("/api/omok/cancel-room", (req, res) => {
  try {
    const { roomId, studentId } = req.body;
    const room = (db.omokRooms || []).find(r => r.roomId === roomId);
    if (!room) {
      res.status(404).json({ error: "해당 방 발견 불가" });
      return;
    }

    if (room.status === "waiting" && room.creatorId === studentId) {
      room.status = "cancelled";
      room.resultMessage = "방 개설자에 의해 취소 파기되었습니다.";

      const creator = db.students.find(s => s.id === studentId);
      if (creator) {
        creator.points += 10;
        db.pointLogs.push({
          id: "log_" + Math.random().toString(36).substring(2, 11),
          student_id: studentId,
          type: "GAME",
          amount: 10,
          balance_after: creator.points,
          memo: "오목 대기방 취소 철회에 따른 10P 반환",
          created_at: new Date().toISOString()
        });
      }
      saveStore();
      res.json({ success: true, message: "대기방이 무사히 철회되었습니다. 참가 적립금 10P가 환원되었습니다." });
    } else {
      res.status(400).json({ error: "대기 중인 방에 한해 직접 수동 취소 가능합니다." });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/omok/rooms - Admin lists all Omok slots
app.get("/api/admin/omok/rooms", (req, res) => {
  try {
    const { adminId } = req.query;
    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }
    cleanExpiredOmokRooms();
    res.json({ success: true, rooms: db.omokRooms || [] });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/admin/omok/delete-room - Admin force removes / refunds Omok room
app.post("/api/admin/omok/delete-room", (req, res) => {
  try {
    const { adminId, roomId } = req.body;
    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    const room = (db.omokRooms || []).find(r => r.roomId === roomId);
    if (!room) {
      res.status(404).json({ error: "오목 대전방이 존재하지 않습니다." });
      return;
    }

    // Refund creator & opponent if waiting or playing and not settled
    if (room.status === "waiting" || room.status === "playing") {
      const creator = db.students.find(s => s.id === room.creatorId);
      if (creator) {
        creator.points += 10;
        db.pointLogs.push({
          id: "log_" + Math.random().toString(36).substring(2, 11),
          student_id: creator.id,
          type: "GAME",
          amount: 10,
          balance_after: creator.points,
          memo: "선생님 오목 직권 파기에 따른 원금 10P 환급",
          created_at: new Date().toISOString()
        });
      }

      if (room.opponentId) {
        const opponent = db.students.find(s => s.id === room.opponentId);
        if (opponent) {
          opponent.points += 10;
          db.pointLogs.push({
            id: "log_" + Math.random().toString(36).substring(2, 11),
            student_id: opponent.id,
            type: "GAME",
            amount: 10,
            balance_after: opponent.points,
            memo: "선생님 오목 직권 파기에 따른 원금 10P 환급",
            created_at: new Date().toISOString()
          });
        }
      }
    }

    room.status = "cancelled";
    saveStore();

    res.json({ success: true, message: "선생님 권한으로 오목 결투 대형을 완전 해체 및 환불 처리하였습니다." });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// DROPLET PLAZA (방울 광장) API ENDPOINTS
// ============================================================================

const lastChatTimeMap = new Map<string, number>();
const lastEmotionTimeMap = new Map<string, number>();

async function savePlazaToCloud() {
  try {
    await setDoc(doc(firestoreDb, "datacenter", getDocId("plaza")), {
      players: db.plazaPlayers || [],
      chats: db.plazaChats || [],
      emotions: db.plazaEmotions || []
    }, { merge: false });
  } catch (err) {
    console.error("[Plaza Sync Error]:", err);
  }
}

function calculateStudentLevel(points: number) {
  const level = Math.max(1, Math.floor(points / 300) + 1);
  let levelTitle = "새싹방울";
  if (level >= 10) levelTitle = "전설방울";
  else if (level >= 7) levelTitle = "골드방울";
  else if (level >= 5) levelTitle = "푸른방울";
  else if (level >= 3) levelTitle = "꽃잎방울";
  return { level, levelTitle };
}

// GET /api/plaza/status - Fetch alive players, chats, emotions
app.get("/api/plaza/status", (req, res) => {
  try {
    const { studentId } = req.query;
    const now = Date.now();
    let changed = false;

    if (db.plazaPlayers) {
      db.plazaPlayers = db.plazaPlayers.map(p => {
        // If inactive for more than 5 minutes (300,000 ms), flag as offline
        if (p.isOnline && (now - new Date(p.lastActiveAt).getTime() > 5 * 60 * 1000)) {
          changed = true;
          return { ...p, isOnline: false };
        }
        return p;
      });
    } else {
      db.plazaPlayers = [];
    }

    if (db.plazaEmotions) {
      const initEmCount = db.plazaEmotions.length;
      db.plazaEmotions = db.plazaEmotions.filter(e => new Date(e.expiresAt).getTime() > now);
      if (db.plazaEmotions.length !== initEmCount) {
        changed = true;
      }
    } else {
      db.plazaEmotions = [];
    }

    if (changed) {
      savePlazaToCloud();
    }

    let isKicked = false;
    if (studentId) {
      const myProfile = db.plazaPlayers.find(p => p.studentId === studentId);
      if (myProfile && (myProfile as any).kicked) {
        isKicked = true;
        (myProfile as any).kicked = false;
        myProfile.isOnline = false;
        savePlazaToCloud();
      }
    }

    res.json({
      success: true,
      kicked: isKicked,
      players: db.plazaPlayers.filter(p => p.isOnline),
      chats: (db.plazaChats || []).filter(c => !c.isDeleted),
      emotions: db.plazaEmotions
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/plaza/join - Enter plaza
app.post("/api/plaza/join", (req, res) => {
  try {
    const { studentId } = req.body;
    if (!studentId) {
      res.status(400).json({ error: "학생 아이디가 누락되었습니다." });
      return;
    }

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      res.status(404).json({ error: "존재하지 않는 학생입니다." });
      return;
    }

    const levelInfo = calculateStudentLevel(student.points);

    if (!db.plazaPlayers) {
      db.plazaPlayers = [];
    }

    let p = db.plazaPlayers.find(pl => pl.studentId === studentId);
    if (p) {
      p.isOnline = true;
      (p as any).kicked = false;
      p.lastActiveAt = new Date().toISOString();
      p.equippedOutfit = student.equipped_items ? student.equipped_items["body"] : undefined;
      p.equippedHat = student.equipped_items ? student.equipped_items["hat"] : undefined;
      p.equippedFace = student.equipped_items ? (student.equipped_items["face"] || student.equipped_items["glass"]) : undefined;
      p.level = levelInfo.level;
      p.levelTitle = levelInfo.levelTitle;
      p.character_id = student.character_id;
      p.droplet_color_gradient_from = student.droplet_color_gradient_from;
      p.droplet_color_gradient_to = student.droplet_color_gradient_to;
    } else {
      p = {
        studentId,
        studentNickname: student.nickname,
        x: 150 + Math.floor(Math.random() * 450),
        y: 150 + Math.floor(Math.random() * 250),
        lastActiveAt: new Date().toISOString(),
        isOnline: true,
        equippedOutfit: student.equipped_items ? student.equipped_items["body"] : undefined,
        equippedHat: student.equipped_items ? student.equipped_items["hat"] : undefined,
        equippedFace: student.equipped_items ? (student.equipped_items["face"] || student.equipped_items["glass"]) : undefined,
        level: levelInfo.level,
        levelTitle: levelInfo.levelTitle,
        character_id: student.character_id,
        droplet_color_gradient_from: student.droplet_color_gradient_from,
        droplet_color_gradient_to: student.droplet_color_gradient_to
      };
      db.plazaPlayers.push(p);
    }

    savePlazaToCloud();
    res.json({ success: true, player: p });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/plaza/move - Move player
app.post("/api/plaza/move", (req, res) => {
  try {
    const { studentId, x, y } = req.body;
    if (!studentId) {
      res.status(400).json({ error: "학생 아이디가 누락되었습니다." });
      return;
    }

    const p = (db.plazaPlayers || []).find(pl => pl.studentId === studentId);
    if (!p) {
      res.status(404).json({ error: "광장에 입장하지 않은 회원입니다." });
      return;
    }

    p.x = Math.max(0, Math.min(800, x));
    p.y = Math.max(0, Math.min(600, y));
    p.lastActiveAt = new Date().toISOString();
    p.isOnline = true;

    savePlazaToCloud();
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/plaza/chat - Send plaza chat message
app.post("/api/plaza/chat", (req, res) => {
  try {
    const { studentId, message } = req.body;
    if (!studentId || !message) {
      res.status(400).json({ error: "메시지를 입력해주세요." });
      return;
    }

    const trimmedMsg = message.trim();
    if (trimmedMsg.length === 0) {
      res.status(400).json({ error: "메시지를 입력해주세요." });
      return;
    }

    if (trimmedMsg.length > 50) {
      res.status(400).json({ error: "메시지는 최대 50자까지만 입력 가능합니다." });
      return;
    }

    // Cooldown check (2 seconds)
    const now = Date.now();
    const lastTime = lastChatTimeMap.get(studentId) || 0;
    if (now - lastTime < 2000) {
      res.status(429).json({ error: "채팅은 2초에 한 번만 보낼 수 있어요!" });
      return;
    }
    lastChatTimeMap.set(studentId, now);

    // Bad words filter
    const profanities = ["시발", "씨발", "병신", "개새끼", "쌍년", "지랄", "존나", "썅", "미친년", "미친놈", "꺼져", "닥쳐", "새끼"];
    let hasProfanity = false;
    const msgLower = trimmedMsg.toLowerCase();
    for (const bad of profanities) {
      if (msgLower.includes(bad)) {
        hasProfanity = true;
        break;
      }
    }
    if (hasProfanity) {
      res.status(400).json({ error: "친구들이 함께 보는 공간이에요. 예쁜 말을 사용해주세요." });
      return;
    }

    const student = db.students.find(s => s.id === studentId);
    
    // Update player activity
    const p = (db.plazaPlayers || []).find(pl => pl.studentId === studentId);
    if (p) {
      p.lastActiveAt = new Date().toISOString();
      p.isOnline = true;
    }

    if (!db.plazaChats) {
      db.plazaChats = [];
    }

    const chat: PlazaChat = {
      chatId: "chat_" + Math.random().toString(36).substring(2, 11),
      studentId,
      studentNickname: student ? student.nickname : "학생",
      message: trimmedMsg,
      createdAt: new Date().toISOString(),
      isDeleted: false
    };

    db.plazaChats.push(chat);
    if (db.plazaChats.length > 150) {
      db.plazaChats.shift();
    }

    savePlazaToCloud();
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/plaza/emotion - Set active emotion balloon
app.post("/api/plaza/emotion", (req, res) => {
  try {
    const { studentId, emoji, label } = req.body;
    if (!studentId || !emoji) {
      res.status(400).json({ error: "표현할 무드 정보가 누락되었습니다." });
      return;
    }

    // Cooldown check (3 seconds)
    const now = Date.now();
    const lastTime = lastEmotionTimeMap.get(studentId) || 0;
    if (now - lastTime < 3000) {
      res.status(429).json({ error: "감정표현은 3초에 한 번만 사용할 수 있어요!" });
      return;
    }
    lastEmotionTimeMap.set(studentId, now);

    const student = db.students.find(s => s.id === studentId);
    const p = (db.plazaPlayers || []).find(pl => pl.studentId === studentId);
    if (p) {
      p.lastActiveAt = new Date().toISOString();
      p.isOnline = true;
    }

    if (!db.plazaEmotions) {
      db.plazaEmotions = [];
    }

    // Clear previous emotion balloon for this specific student
    db.plazaEmotions = db.plazaEmotions.filter(e => e.studentId !== studentId);

    const emotion: PlazaEmotion = {
      emotionId: "em_" + Math.random().toString(36).substring(2, 11),
      studentId,
      studentNickname: student ? student.nickname : "학생",
      emoji,
      label,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 3000).toISOString()
    };

    db.plazaEmotions.push(emotion);
    savePlazaToCloud();
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/plaza/leave - Leave plaza
app.post("/api/plaza/leave", (req, res) => {
  try {
    const { studentId } = req.body;
    if (!studentId) {
      res.status(400).json({ error: "학생 아이디가 누락되었습니다." });
      return;
    }

    const p = (db.plazaPlayers || []).find(pl => pl.studentId === studentId);
    if (p) {
      p.isOnline = false;
      p.lastActiveAt = new Date().toISOString();
    }

    savePlazaToCloud();
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/plaza/chats - Admin logs
app.get("/api/admin/plaza/chats", (req, res) => {
  try {
    const { adminId } = req.query;
    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }
    res.json({ success: true, chats: db.plazaChats || [] });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/admin/plaza/delete-chat - Admin soft deletes chat
app.post("/api/admin/plaza/delete-chat", (req, res) => {
  try {
    const { adminId, chatId } = req.body;
    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    const chat = (db.plazaChats || []).find(c => c.chatId === chatId);
    if (chat) {
      chat.isDeleted = true;
      savePlazaToCloud();
    }

    res.json({ success: true, message: "부적절한 내용의 채팅을 성공적으로 숨김/삭제 처리했습니다." });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/admin/plaza/kick - Admin kicks student player from plaza
app.post("/api/admin/plaza/kick", (req, res) => {
  try {
    const { adminId, studentId } = req.body;
    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }

    const p = (db.plazaPlayers || []).find(pl => pl.studentId === studentId);
    if (p) {
      p.isOnline = false;
      (p as any).kicked = true;
      savePlazaToCloud();
    }

    res.json({ success: true, message: "선택한 학생을 방울 광장에서 강제 추방하였습니다." });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Vite Middleware & Dev Server runner
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Fast-loading classroom full-stack backend running on port ${PORT}`);
  });
}

startServer();
