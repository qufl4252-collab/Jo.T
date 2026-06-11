import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { 
  Student, 
  PointLog, 
  BingoRoom, 
  BingoPlayer, 
  BingoCard, 
  BingoCall, 
  BingoWinner, 
  GameLog 
} from "./src/types/database";
import { DROPLET_COLORS } from "./src/data/colors";

const app = express();
const PORT = 3000;

app.use(express.json());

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
  bingoRooms: [] as BingoRoom[],
  bingoPlayers: [] as BingoPlayer[],
  bingoCards: [] as BingoCard[],
  bingoCalls: [] as BingoCall[],
  bingoWinners: [] as BingoWinner[],
  items: [] as any[],
  inventory: [] as any[]
};

// Character constants (Seeded default)
const CHARACTERS = [
  { id: 1, name: "파란 방울", color: "sky", rarity: "common", is_default: true, emoji: "💧" },
  { id: 2, name: "분홍 방울", color: "pink", rarity: "common", is_default: true, emoji: "🌸" },
  { id: 3, name: "노란 방울", color: "amber", rarity: "common", is_default: true, emoji: "☀️" },
  { id: 4, name: "초록 방울", color: "emerald", rarity: "common", is_default: true, emoji: "🍃" },
  { id: 5, name: "주황 방울", color: "orange", rarity: "common", is_default: true, emoji: "🍊" }
];

// Seed default items (30 items: 10 outfits, 10 hats, 10 face decorations)
const SEED_ITEMS = [
  // 의상 (outfit) - 10개
  { id: "item_raincoat", name: "비옷", type: "outfit", price: 120, css_key: "raincoat", description: "비 오는 날도 신나는 노란 비옷", rarity: "common", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_overalls", name: "멜빵바지", type: "outfit", price: 150, css_key: "overalls", description: "장난꾸러기 물방울에게 딱 어울리는 멜빵바지", rarity: "rare", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_star_cape", name: "별무늬 망토", type: "outfit", price: 220, css_key: "star_cape", description: "반짝반짝 별빛이 담긴 작은 망토", rarity: "epic", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_explorer_vest", name: "탐험 조끼", type: "outfit", price: 180, css_key: "explorer_vest", description: "모험을 떠나는 물방울 탐험가의 조끼", rarity: "rare", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_strawberry_apron", name: "딸기 앞치마", type: "outfit", price: 160, css_key: "strawberry_apron", description: "새콤달콤 딸기 모양 앞치마", rarity: "rare", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_rainbow_shirt", name: "무지개 티셔츠", type: "outfit", price: 250, css_key: "rainbow_shirt", description: "기분이 좋아지는 알록달록 무지개 옷", rarity: "legendary", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_pajama", name: "잠옷", type: "outfit", price: 130, css_key: "pajama", description: "포근하게 쉬고 싶은 날 입는 잠옷", rarity: "common", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_royal_cape", name: "왕자/공주 망토", type: "outfit", price: 300, css_key: "royal_cape", description: "특별한 날 입는 반짝이는 왕실 망토", rarity: "legendary", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_sportswear", name: "체육복", type: "outfit", price: 140, css_key: "sportswear", description: "씩씩하게 움직이는 물방울 체육복", rarity: "common", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_cloud_hoodie", name: "구름 후드티", type: "outfit", price: 200, css_key: "cloud_hoodie", description: "폭신폭신 구름처럼 편안한 후드티", rarity: "epic", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },

  // 모자 (hat) - 10개
  { id: "item_sprout_cap", name: "새싹 모자", type: "hat", price: 100, css_key: "sprout_cap", description: "머리 위에 작은 새싹이 쏙 자라는 모자", rarity: "common", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_flower_hat", name: "꽃모자", type: "hat", price: 130, css_key: "flower_hat", description: "활짝 핀 꽃처럼 사랑스러운 모자", rarity: "rare", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_chick_hat", name: "병아리 모자", type: "hat", price: 180, css_key: "chick_hat", description: "삐약삐약 병아리처럼 귀여운 모자", rarity: "rare", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_wizard_hat", name: "마법사 모자", type: "hat", price: 260, css_key: "wizard_hat", description: "신비한 힘이 느껴지는 별무늬 마법사 모자", rarity: "epic", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_explorer_hat", name: "탐험가 모자", type: "hat", price: 170, css_key: "explorer_hat", description: "숲속 탐험을 떠나는 작은 탐험가 모자", rarity: "rare", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_crown", name: "왕관", type: "hat", price: 350, css_key: "crown", description: "오늘의 주인공이 되는 반짝이는 왕관", rarity: "legendary", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_cloud_hat", name: "구름 모자", type: "hat", price: 160, css_key: "cloud_hat", description: "머리 위에 폭신한 구름이 둥실", rarity: "rare", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_frog_hat", name: "개구리 모자", type: "hat", price: 190, css_key: "frog_hat", description: "폴짝폴짝 개구리처럼 장난스러운 모자", rarity: "rare", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_santa_hat", name: "산타 모자", type: "hat", price: 220, css_key: "santa_hat", description: "겨울에 어울리는 포근한 산타 모자", rarity: "epic", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_star_headband", name: "별 머리띠", type: "hat", price: 210, css_key: "star_headband", description: "반짝이는 별이 달린 귀여운 머리띠", rarity: "epic", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },

  // 얼굴장식 (face) - 10개
  { id: "item_sunglasses", name: "선글라스", type: "face", price: 100, css_key: "sunglasses", description: "물방울 친구가 멋쟁이가 되는 선글라스", rarity: "common", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_round_glasses", name: "동그란 안경", type: "face", price: 120, css_key: "round_glasses", description: "똑똑해 보이는 동그란 안경", rarity: "rare", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_heart_glasses", name: "하트 안경", type: "face", price: 180, css_key: "heart_glasses", description: "사랑스러운 하트 모양 안경", rarity: "epic", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_blush", name: "볼터치", type: "face", price: 80, css_key: "blush", description: "부끄부끄 귀여운 분홍 볼터치", rarity: "common", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_bandage", name: "반창고", type: "face", price: 90, css_key: "bandage", description: "씩씩한 모험가처럼 보이는 작은 반창고", rarity: "common", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_cat_whiskers", name: "고양이 수염", type: "face", price: 150, css_key: "cat_whiskers", description: "냥냥 귀여운 고양이 수염", rarity: "rare", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_star_sticker", name: "별 스티커", type: "face", price: 130, css_key: "star_sticker", description: "얼굴에 붙은 반짝이는 작은 별", rarity: "epic", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_tear_sticker", name: "눈물방울 스티커", type: "face", price: 110, css_key: "tear_sticker", description: "또르르 귀여운 눈물방울 스티커", rarity: "common", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_mask", name: "마스크", type: "face", price: 160, css_key: "mask", description: "안전하고 귀여운 작은 마스크", rarity: "rare", is_active: true, created_at: "2026-06-11T03:00:00.000Z" },
  { id: "item_sparkle_face", name: "반짝이 얼굴가루", type: "face", price: 230, css_key: "sparkle_face", description: "얼굴 주변이 반짝반짝 빛나는 장식", rarity: "epic", is_active: true, created_at: "2026-06-11T03:00:00.000Z" }
];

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
  db.items = SEED_ITEMS;
  console.log(`[Store] Synced ${db.items.length} shop items and saved.`);
}

// Load from File if exists
function loadStore() {
  try {
    if (fs.existsSync(DATASTORE_FILE)) {
      const data = fs.readFileSync(DATASTORE_FILE, "utf-8");
      const parsed = JSON.parse(data);
      db = {
        ...db,
        ...parsed,
        items: parsed.items || [],
        inventory: parsed.inventory || []
      };

      // Sanitize students' equipped_items and droplet colors
      if (db.students) {
        db.students.forEach((s: any) => {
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
      console.log(`[Store] Loaded ${db.students.length} students, ${db.items.length} items, ${db.bingoRooms.length} rooms from backup.`);
    } else {
      console.log("[Store] No previous store found. Initialized fresh state.");
      seedItems();
      saveStore();
    }
  } catch (err) {
    console.error("[Store] Error loading database:", err);
  }
}

// Save to File
function saveStore() {
  try {
    fs.writeFileSync(DATASTORE_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (err) {
    console.error("[Store] Error saving database:", err);
  }
}

loadStore();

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
  let bingos = 0;
  // rows (5 lines)
  for (let r = 0; r < 5; r++) {
    if (marked[r * 5] && marked[r * 5 + 1] && marked[r * 5 + 2] && marked[r * 5 + 3] && marked[r * 5 + 4]) {
      bingos++;
    }
  }
  // cols (5 lines)
  for (let c = 0; c < 5; c++) {
    if (marked[c] && marked[c + 5] && marked[c + 10] && marked[c + 15] && marked[c + 20]) {
      bingos++;
    }
  }
  // diagonals (2 lines)
  if (marked[0] && marked[6] && marked[12] && marked[18] && marked[24]) {
    bingos++;
  }
  if (marked[4] && marked[8] && marked[12] && marked[16] && marked[20]) {
    bingos++;
  }
  return bingos;
}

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
      let nextTurnId = callToResolve.submitter_id;
      if (callToResolve.first_responder_id) {
        nextTurnId = callToResolve.first_responder_id;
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
       res.status(400).json({ error: "올바른 닉네임과 PIN을 입력하세요." });
       return;
    }

    const cleanName = nickname.trim();
    const existing = db.students.find(s => s.nickname.toLowerCase() === cleanName.toLowerCase());
    
    if (existing) {
       res.status(400).json({ error: "이미 존재하는 닉네임입니다." });
       return;
    }

    // Pick random waterdrop character id
    const randChar = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
    const studentId = "student_" + Math.random().toString(36).substr(2, 9);
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10); // YYYY-MM-DD

    // Rule: Admins are identified if role is manually set or if they sign up with prefix 'admin_teacher'
    let initialRole: 'student' | 'admin' = 'student';
    if (cleanName.startsWith("admin_")) {
      initialRole = 'admin';
    }

    const defaults = getDefaultColorForCharacter(randChar.id);
    const newStudent: Student = {
      id: studentId,
      nickname: cleanName,
      pin_hash: hashPin(pin),
      character_id: randChar.id,
      points: 200, // Rule: 가입 시 200포인트 지급
      created_at: now.toISOString(),
      last_login_date: todayStr,
      status: "active",
      equipped_items: {},
      role: initialRole,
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
       res.status(400).json({ error: "올바른 닉네임과 PIN을 입력해주세요." });
       return;
    }

    const cleanName = nickname.trim();
    const student = db.students.find(s => s.nickname.toLowerCase() === cleanName.toLowerCase());

    if (!student) {
       res.status(404).json({ error: "가입되지 않은 닉네임입니다. 새로 가입해주세요!" });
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
    res.json({ success: true, user: student });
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

// Get Active Game Room
app.get("/api/rooms/active", (req, res) => {
  const activeRoom = db.bingoRooms.find(r => r.status !== "ended");
  res.json({ room: activeRoom || null });
});

// Admin Create Bingo Room
app.post("/api/rooms/create", (req, res) => {
  try {
    const { title, include_admin, studentId } = req.body;
    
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

    // Force end any previous rooms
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
      extra_calls_remaining: null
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
    // Recent class calls
    const calls = db.bingoCalls.filter(c => c.room_id === roomId).sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    // Winners list
    const winners = db.bingoWinners.filter(w => w.room_id === roomId).sort((a,b) => a.rank - b.rank);

    res.json({
      room,
      players: roomPlayers,
      card: card || null,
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

// Submit 25 Words Bingo Card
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

    if (!Array.isArray(words) || words.length !== 25) {
       res.status(400).json({ error: "제시어는 정확히 25개여야 합니다." });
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
      marked_json: Array(25).fill(false),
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

// Submit BINGO Action (Student hits BINGO! button when having >= 4 bingos)
app.post("/api/rooms/claim-bingo", (req, res) => {
  try {
    const { roomId, studentId } = req.body;
    
    const room = db.bingoRooms.find(r => r.id === roomId);
    if (!room || room.status !== "playing") {
       res.status(400).json({ error: "빙고게임이 진행 중인 상태에서만 신고 가능합니다." });
       return;
    }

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
    if (bingos < 4) {
       res.status(400).json({ error: `아직 ${bingos}개 빙고입니다! 4개 이상이어야 버튼이 활성화됩니다.` });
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

    // Pay points reward depending on rank
    const winnerStudent = db.students.find(s => s.id === studentId);
    if (winnerStudent) {
      let prize = 30; // standard participant prize
      if (currentRank === 1) prize = 150;
      else if (currentRank === 2) prize = 100;
      else if (currentRank === 3) prize = 70;

      winnerStudent.points += prize;
      
      // Log points
      const logId = "log_" + Math.random().toString(36).substr(2, 9);
      db.pointLogs.push({
        id: logId,
        student_id: studentId,
        type: "GAME",
        amount: prize,
        balance_after: winnerStudent.points,
        memo: `빙고게임 ${currentRank}등 완료 축하 상금`,
        created_at: new Date().toISOString()
      });

      // Log game
      db.gameLogs.push({
        id: "gamelog_" + Math.random().toString(36).substr(2, 9),
        game_type: "BINGO",
        student_id: studentId,
        result: `${currentRank}등 통과 (빙고 ${bingos}개)`,
        point_change: prize,
        created_at: new Date().toISOString()
      });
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

    if (student.points < 500) {
      res.status(400).json({ error: "포인트가 부족해요. 색상 변경에는 500P가 필요해요." });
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
    student.points -= 500;

    // Record in point_logs
    const logId = "log_" + Math.random().toString(36).substr(2, 9);
    const colorLog: PointLog = {
      id: logId,
      student_id: student.id,
      type: "COLOR_CHANGE" as any,
      amount: -500,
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

// GET Admin List of All Students
app.get("/api/admin/list-students", (req, res) => {
  try {
    const adminId = req.query.adminId as string;
    const admin = db.students.find(s => s.id === adminId);
    if (!admin || admin.role !== "admin") {
      res.status(403).json({ error: "선생님(관리자) 권한이 필요합니다." });
      return;
    }
    res.json({ success: true, students: db.students });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Admin Update Student Info (points, role)
app.post("/api/admin/update-student", (req, res) => {
  try {
    const { adminId, targetStudentId, points, role } = req.body;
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
