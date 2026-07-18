-- 1. Students Table
CREATE TABLE public.students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nickname VARCHAR(50) UNIQUE NOT NULL,
    pin_hash VARCHAR(255) NOT NULL,
    character_id INT NOT NULL,
    points INT NOT NULL DEFAULT 200,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login_date VARCHAR(10) NOT NULL, -- YYYY-MM-DD
    status VARCHAR(20) NOT NULL DEFAULT 'active', -- active, blocked
    equipped_items JSONB DEFAULT '[]'::jsonb,
    role VARCHAR(20) NOT NULL DEFAULT 'student' -- student, admin
);

-- 2. Point Logs Table
CREATE TABLE public.point_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL, -- JOIN, DAILY, GAME, TEACHER, SHOP, ROULETTE
    amount INT NOT NULL,
    balance_after INT NOT NULL,
    memo TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Characters Table
CREATE TABLE public.characters (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    color VARCHAR(50) NOT NULL,
    image_url TEXT,
    rarity VARCHAR(20) NOT NULL DEFAULT 'common',
    is_default BOOLEAN DEFAULT true
);

-- 4. Items Table
CREATE TABLE public.items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL,
    type VARCHAR(20) NOT NULL, -- body, hat, glass, custom
    price INT NOT NULL DEFAULT 50,
    image_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true
);

-- 5. Inventory Table
CREATE TABLE public.inventory (
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES public.items(id) ON DELETE CASCADE,
    purchased_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (student_id, item_id)
);

-- 6. Game Logs Table
CREATE TABLE public.game_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    game_type VARCHAR(50) NOT NULL, -- ROULETTE, BINGO
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    result VARCHAR(255) NOT NULL,
    point_change INT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Bingo Rooms Table
CREATE TABLE public.bingo_rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'waiting', -- waiting, card, playing, ended
    include_admin BOOLEAN DEFAULT false,
    current_turn_student_id UUID REFERENCES public.students(id) ON DELETE SET NULL,
    created_by UUID NOT NULL REFERENCES public.students(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP WITH TIME ZONE,
    ended_at TIMESTAMP WITH TIME ZONE,
    first_bingo_at TIMESTAMP WITH TIME ZONE,
    extra_calls_remaining INT DEFAULT NULL
);

-- 8. Bingo Players Table
CREATE TABLE public.bingo_players (
    room_id UUID NOT NULL REFERENCES public.bingo_rooms(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    nickname VARCHAR(50) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'student',
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_seen_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    marked_count INT DEFAULT 0,
    bingo_count INT DEFAULT 0,
    submitted_count INT DEFAULT 0,
    has_card BOOLEAN DEFAULT false,
    PRIMARY KEY (room_id, student_id)
);

-- 9. Bingo Cards Table
CREATE TABLE public.bingo_cards (
    room_id UUID NOT NULL REFERENCES public.bingo_rooms(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    words_json JSONB NOT NULL, -- ["word1", "word2", ...]
    marked_json JSONB NOT NULL, -- [false, false, true, ...]
    submitted BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (room_id, student_id)
);

-- 10. Bingo Calls Table
CREATE TABLE public.bingo_calls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id UUID NOT NULL REFERENCES public.bingo_rooms(id) ON DELETE CASCADE,
    submitter_id UUID REFERENCES public.students(id) ON DELETE SET NULL,
    submitter_nickname VARCHAR(50) NOT NULL,
    word VARCHAR(50) NOT NULL,
    matched_student_ids JSONB DEFAULT '[]'::jsonb, -- array of UUIDs
    first_responder_id UUID REFERENCES public.students(id) ON DELETE SET NULL,
    next_turn_student_id UUID REFERENCES public.students(id) ON DELETE SET NULL,
    response_deadline TIMESTAMP WITH TIME ZONE NOT NULL,
    resolved BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. Bingo Winners Table
CREATE TABLE public.bingo_winners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id UUID NOT NULL REFERENCES public.bingo_rooms(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    nickname VARCHAR(50) NOT NULL,
    rank INT NOT NULL,
    bingo_count INT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (room_id, student_id)
);
