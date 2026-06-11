export interface Student {
  id: string;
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
}
