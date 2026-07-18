export interface Student {
  id: string;
  login_id?: string;
  nickname: string;
  pin_hash: string;
  character_id: number;
  points: number;
  created_at: string;
  last_login_date: string; // YYYY-MM-DD
  status: 'active' | 'blocked';
  equipped_items: Record<string, string>; // JSON map of item_type to css_key
  role: 'student' | 'admin';
  droplet_color_key?: string;
  droplet_color_name?: string;
  droplet_color_value?: string;
  droplet_color_gradient_from?: string;
  droplet_color_gradient_to?: string;
  droplet_color_rarity?: string;
  quizChallengesToday?: number;
  group_name?: string;
}

export interface PointLog {
  id: string;
  student_id: string;
  type: 'JOIN' | 'DAILY' | 'GAME' | 'TEACHER' | 'SHOP' | 'ROULETTE';
  amount: number;
  balance_after: number;
  memo: string;
  created_at: string;
}

export interface CharacterItem {
  id: number;
  name: string;
  color: string;
  rarity: 'common' | 'rare' | 'epic';
  is_default: boolean;
  image_url?: string;
}

export interface Item {
  id: string;
  name: string;
  type: 'body' | 'hat' | 'glass' | 'custom' | 'face' | string;
  price: number;
  image_url?: string;
  css_key: string;
  description: string;
  rarity?: 'common' | 'rare' | 'epic' | 'legendary' | string;
  is_active: boolean;
  created_at?: string;
}

export interface InventoryItem {
  id: string;
  student_id: string;
  item_id: string;
  purchased_at: string;
}

export interface GameLog {
  id: string;
  game_type: string;
  student_id: string;
  result: string;
  point_change: number;
  created_at: string;
}

export interface BingoRoom {
  id: string;
  title: string;
  status: 'waiting' | 'card' | 'playing' | 'ended';
  include_admin: boolean;
  current_turn_student_id: string | null;
  created_by: string;
  created_at: string;
  started_at?: string;
  ended_at?: string;
  first_bingo_at?: string;
  extra_calls_remaining: number | null;
  gameType?: string; // "bingo_5x5" | "bingo_4x4"
  consecutive_no_respondent_count?: number;
}

export interface BingoPlayer {
  room_id: string;
  student_id: string;
  nickname: string;
  role: 'student' | 'admin';
  joined_at: string;
  last_seen_at: string;
  is_active: boolean;
  marked_count: number;
  bingo_count: number;
  submitted_count: number;
  has_card: boolean;
}

export interface BingoCard {
  room_id: string;
  student_id: string;
  words_json: string[];
  marked_json: boolean[];
  submitted: boolean;
  created_at: string;
  updated_at: string;
}

export interface BingoCall {
  id: string;
  room_id: string;
  submitter_id: string | null;
  submitter_nickname: string;
  word: string;
  matched_student_ids: string[];
  first_responder_id: string | null;
  next_turn_student_id: string | null;
  response_deadline: string; // ISO date string
  resolved: boolean;
  created_at: string;
}

export interface BingoWinner {
  id: string;
  room_id: string;
  student_id: string;
  nickname: string;
  rank: number;
  bingo_count: number;
  created_at: string;
  character_id?: number;
  equipped_items?: Record<string, string>;
  droplet_color_key?: string;
  droplet_color_name?: string;
  droplet_color_value?: string;
  droplet_color_gradient_from?: string;
  droplet_color_gradient_to?: string;
  droplet_color_rarity?: string;
}

export interface RpsRoom {
  roomId: string;
  creatorId: string;
  creatorNickname: string;
  opponentId: string | null;
  opponentNickname: string | null;
  status: 'waiting' | 'playing' | 'finished' | 'cancelled';
  createdAt: string;
  botJoined: boolean;
  creatorChoice: 'rock' | 'paper' | 'scissors' | null;
  opponentChoice: 'rock' | 'paper' | 'scissors' | null;
  winnerId: string | 'draw' | 'tie' | null;
  pointStake: number;
  resultMessage: string | null;
  creatorCharacterId?: number;
  creatorEquippedItems?: Record<string, string>;
  opponentCharacterId?: number;
  opponentEquippedItems?: Record<string, string>;
}

export interface Suggestion {
  suggestionId: string;
  studentId: string;
  studentNickname: string;
  type: 'message';
  title: string;
  content: string;
  createdAt: string;
  isChecked: boolean;
}

export interface StudentDesign {
  designId: string;
  studentId: string;
  studentNickname: string;
  fileUrl: string; // Base64 data URL
  fileName: string;
  createdAt: string;
  isChecked: boolean;
}

export interface BlueprintTemplate {
  id: string;
  fileName: string;
  fileUrl: string; // Base64 data URL
  createdAt: string;
}

export interface OmokRecord {
  studentId: string;
  wins: number;
  losses: number;
  draws: number;
  totalGames: number;
  winRate: number; // 0 to 100
}

export interface OmokRoom {
  roomId: string;
  gameType: "omok";
  creatorId: string;
  creatorNickname: string;
  opponentId: string | null;
  opponentNickname: string | null;
  blackPlayerId: string;
  whitePlayerId: string | null;
  currentTurnPlayerId: string | null;
  board: ("black" | "white" | null)[][]; // 15x15 board
  selectedPosition: { r: number; c: number } | null;
  status: 'waiting' | 'playing' | 'finished' | 'cancelled';
  createdAt: string;
  startedAt?: string | null;
  finishedAt?: string | null;
  winnerId: string | null;
  loserId: string | null;
  pointStake: number;
  rewardPoint: number;
  resultMessage: string | null;
  settled: boolean;
  creatorCharacterId?: number;
  creatorEquippedItems?: Record<string, string>;
  opponentCharacterId?: number;
  opponentEquippedItems?: Record<string, string>;
  lastMoveAt?: string;
  lastMove?: { r: number; c: number } | null;
}

export interface PlazaPlayer {
  studentId: string;
  studentNickname: string;
  x: number;
  y: number;
  lastActiveAt: string;
  isOnline: boolean;
  equippedOutfit?: string;
  equippedHat?: string;
  equippedFace?: string;
  level?: number;
  levelTitle?: string;
  character_id?: number;
  droplet_color_gradient_from?: string;
  droplet_color_gradient_to?: string;
}

export interface PlazaChat {
  chatId: string;
  studentId: string;
  studentNickname: string;
  message: string;
  createdAt: string;
  isDeleted: boolean;
}

export interface PlazaEmotion {
  emotionId: string;
  studentId: string;
  studentNickname: string;
  emoji: string;
  label: string;
  createdAt: string;
  expiresAt: string;
}

export interface DrawLog {
  drawId: string;
  studentId: string;
  studentNickname: string;
  cost: number;
  selectedPart: "outfit" | "hat" | "face";
  selectedRarity: "common" | "rare" | "epic" | "legendary";
  itemId: string | null;
  itemName: string | null;
  isDuplicate: boolean;
  result: "new_item" | "duplicate_miss" | "failed_not_enough_point";
  createdAt: string;
}

export interface ClassroomNotice {
  noticeId: string;
  title: string;
  content: string;
  updatedAt: string;
  updatedBy: string;
}

export interface NicknameChangeLog {
  logId: string;
  studentId: string;
  oldNickname: string;
  newNickname: string;
  changedAt: string;
  changedBy: string;
}



