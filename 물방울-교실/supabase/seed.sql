-- Seed default waterdrop characters
INSERT INTO public.characters (id, name, color, rarity, is_default, image_url) VALUES
(1, '파란 방울', 'sky', 'common', true, NULL),
(2, '분홍 방울', 'pink', 'common', true, NULL),
(3, '노란 방울', 'amber', 'common', true, NULL),
(4, '초록 방울', 'emerald', 'common', true, NULL),
(5, '주황 방울', 'orange', 'common', true, NULL)
ON CONFLICT (id) DO NOTHING;
