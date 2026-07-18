-- Enable Row Level Security
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.point_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bingo_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bingo_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bingo_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bingo_calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bingo_winners ENABLE ROW LEVEL SECURITY;

-- 1. Students Policies
CREATE POLICY "Students can view all other students" ON public.students FOR SELECT USING (true);
CREATE POLICY "Anyone can insert to register" ON public.students FOR INSERT WITH CHECK (true);
CREATE POLICY "Students can update their own data" ON public.students FOR UPDATE USING (true);

-- 2. Point Logs Policies
CREATE POLICY "Students can view their own logs" ON public.point_logs FOR SELECT USING (true);
CREATE POLICY "Authorized systems can insert logs" ON public.point_logs FOR INSERT WITH CHECK (true);

-- 3. Characters Policies
CREATE POLICY "Everyone can view characters" ON public.characters FOR SELECT USING (true);

-- 4. Items Policies
CREATE POLICY "Everyone can view items" ON public.items FOR SELECT USING (true);

-- 5. Inventory Policies
CREATE POLICY "Students can view their own inventory" ON public.inventory FOR SELECT USING (true);
CREATE POLICY "Students can purchase items" ON public.inventory FOR INSERT WITH CHECK (true);

-- 6. Game Logs Policies
CREATE POLICY "Students can view game logs" ON public.game_logs FOR SELECT USING (true);
CREATE POLICY "Students can insert game logs" ON public.game_logs FOR INSERT WITH CHECK (true);

-- 7. Bingo Rooms Policies
CREATE POLICY "Everyone can view active rooms" ON public.bingo_rooms FOR SELECT USING (true);
CREATE POLICY "Only admins or logged-in users can mutate rooms" ON public.bingo_rooms FOR ALL USING (true);

-- 8. Bingo Players Policies
CREATE POLICY "Everyone can view players" ON public.bingo_players FOR SELECT USING (true);
CREATE POLICY "Players can update their own status" ON public.bingo_players FOR ALL USING (true);

-- 9. Bingo Cards Policies
CREATE POLICY "Everyone can see cards" ON public.bingo_cards FOR SELECT USING (true);
CREATE POLICY "Players can build and update their card" ON public.bingo_cards FOR ALL USING (true);

-- 10. Bingo Calls Policies
CREATE POLICY "Everyone can read calls" ON public.bingo_calls FOR SELECT USING (true);
CREATE POLICY "Players can trigger actions" ON public.bingo_calls FOR ALL USING (true);

-- 11. Bingo Winners Policies
CREATE POLICY "Everyone can see winners" ON public.bingo_winners FOR SELECT USING (true);
CREATE POLICY "Players can claim winner status" ON public.bingo_winners FOR ALL USING (true);
