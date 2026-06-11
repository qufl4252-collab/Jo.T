export interface DropletColor {
  key: string;
  name: string;
  color_value: string;
  gradient_from: string;
  gradient_to: string;
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
}

export const DROPLET_COLORS: DropletColor[] = [
  // --- Common (30) ---
  {
    key: "sky_blue",
    name: "하늘방울",
    color_value: "#7DD3FC",
    gradient_from: "#BAE6FD",
    gradient_to: "#38BDF8",
    rarity: "common"
  },
  {
    key: "ocean_blue",
    name: "바다방울",
    color_value: "#38BDF8",
    gradient_from: "#7DD3FC",
    gradient_to: "#0284C7",
    rarity: "common"
  },
  {
    key: "mint",
    name: "민트방울",
    color_value: "#6EE7B7",
    gradient_from: "#A7F3D0",
    gradient_to: "#34D399",
    rarity: "common"
  },
  {
    key: "soft_green",
    name: "연두방울",
    color_value: "#86EFAC",
    gradient_from: "#BBF7D0",
    gradient_to: "#4ADE80",
    rarity: "common"
  },
  {
    key: "lemon",
    name: "레몬방울",
    color_value: "#FDE68A",
    gradient_from: "#FEF3C7",
    gradient_to: "#FACC15",
    rarity: "common"
  },
  {
    key: "peach",
    name: "복숭아방울",
    color_value: "#FDBA74",
    gradient_from: "#FED7AA",
    gradient_to: "#FB923C",
    rarity: "common"
  },
  {
    key: "pink",
    name: "분홍방울",
    color_value: "#F9A8D4",
    gradient_from: "#FBCFE8",
    gradient_to: "#F472B6",
    rarity: "common"
  },
  {
    key: "lavender",
    name: "라벤더방울",
    color_value: "#C4B5FD",
    gradient_from: "#DDD6FE",
    gradient_to: "#A78BFA",
    rarity: "common"
  },
  {
    key: "cream",
    name: "크림방울",
    color_value: "#FEF3C7",
    gradient_from: "#FFFBEB",
    gradient_to: "#FDE68A",
    rarity: "common"
  },
  {
    key: "milk",
    name: "우유방울",
    color_value: "#F8FAFC",
    gradient_from: "#FFFFFF",
    gradient_to: "#E2E8F0",
    rarity: "common"
  },
  {
    key: "apricot",
    name: "살구방울",
    color_value: "#FED7AA",
    gradient_from: "#FFEDD5",
    gradient_to: "#FDBA74",
    rarity: "common"
  },
  {
    key: "lime",
    name: "라임방울",
    color_value: "#BEF264",
    gradient_from: "#D9F99D",
    gradient_to: "#84CC16",
    rarity: "common"
  },
  {
    key: "cocoa",
    name: "코코아방울",
    color_value: "#D6A77A",
    gradient_from: "#EBCBA8",
    gradient_to: "#A16207",
    rarity: "common"
  },
  {
    key: "cotton_candy",
    name: "솜사탕방울",
    color_value: "#F0ABFC",
    gradient_from: "#FAE8FF",
    gradient_to: "#E879F9",
    rarity: "common"
  },
  {
    key: "grass",
    name: "풀잎방울",
    color_value: "#4ADE80",
    gradient_from: "#86EFAC",
    gradient_to: "#22C55E",
    rarity: "common"
  },
  {
    key: "aqua",
    name: "물빛방울",
    color_value: "#67E8F9",
    gradient_from: "#CFFAFE",
    gradient_to: "#22D3EE",
    rarity: "common"
  },
  {
    key: "soft_purple",
    name: "연보라방울",
    color_value: "#D8B4FE",
    gradient_from: "#F3E8FF",
    gradient_to: "#C084FC",
    rarity: "common"
  },
  {
    key: "cherry",
    name: "체리방울",
    color_value: "#FDA4AF",
    gradient_from: "#FFE4E6",
    gradient_to: "#FB7185",
    rarity: "common"
  },
  {
    key: "vanilla",
    name: "바닐라방울",
    color_value: "#FEF08A",
    gradient_from: "#FEFCE8",
    gradient_to: "#FDE047",
    rarity: "common"
  },
  {
    key: "wave",
    name: "파도방울",
    color_value: "#93C5FD",
    gradient_from: "#DBEAFE",
    gradient_to: "#60A5FA",
    rarity: "common"
  },
  {
    key: "choco_milk",
    name: "초코우유방울",
    color_value: "#C4A484",
    gradient_from: "#E7C9A9",
    gradient_to: "#B08968",
    rarity: "common"
  },
  {
    key: "grapefruit",
    name: "자몽방울",
    color_value: "#FDA4A4",
    gradient_from: "#FEE2E2",
    gradient_to: "#F87171",
    rarity: "common"
  },
  {
    key: "melon",
    name: "멜론방울",
    color_value: "#A7F3D0",
    gradient_from: "#D1FAE5",
    gradient_to: "#6EE7B7",
    rarity: "common"
  },
  {
    key: "blueberry",
    name: "블루베리방울",
    color_value: "#93C5FD",
    gradient_from: "#BFDBFE",
    gradient_to: "#3B82F6",
    rarity: "common"
  },
  {
    key: "lotus",
    name: "연꽃방울",
    color_value: "#FBCFE8",
    gradient_from: "#FDF2F8",
    gradient_to: "#F9A8D4",
    rarity: "common"
  },
  {
    key: "morning_sun",
    name: "아침햇살방울",
    color_value: "#FCD34D",
    gradient_from: "#FEF3C7",
    gradient_to: "#FBBF24",
    rarity: "common"
  },
  {
    key: "pale_mint",
    name: "은은한민트방울",
    color_value: "#CCFBF1",
    gradient_from: "#F0FDFA",
    gradient_to: "#99F6E4",
    rarity: "common"
  },
  {
    key: "cloudy_sky",
    name: "구름하늘방울",
    color_value: "#BFDBFE",
    gradient_from: "#EFF6FF",
    gradient_to: "#93C5FD",
    rarity: "common"
  },
  {
    key: "rose_milk",
    name: "장미우유방울",
    color_value: "#FECACA",
    gradient_from: "#FFF1F2",
    gradient_to: "#FDA4AF",
    rarity: "common"
  },
  {
    key: "sprout_green",
    name: "새싹방울",
    color_value: "#BBF7D0",
    gradient_from: "#F0FDF4",
    gradient_to: "#86EFAC",
    rarity: "common"
  },

  // --- Uncommon (20) ---
  {
    key: "green_grape",
    name: "청포도방울",
    color_value: "#A3E635",
    gradient_from: "#D9F99D",
    gradient_to: "#65A30D",
    rarity: "uncommon"
  },
  {
    key: "mango",
    name: "망고방울",
    color_value: "#FDBA74",
    gradient_from: "#FFEDD5",
    gradient_to: "#F97316",
    rarity: "uncommon"
  },
  {
    key: "tulip",
    name: "튤립방울",
    color_value: "#FB7185",
    gradient_from: "#FFE4E6",
    gradient_to: "#E11D48",
    rarity: "uncommon"
  },
  {
    key: "purple_cloud",
    name: "보라구름방울",
    color_value: "#A78BFA",
    gradient_from: "#EDE9FE",
    gradient_to: "#8B5CF6",
    rarity: "uncommon"
  },
  {
    key: "emerald",
    name: "에메랄드방울",
    color_value: "#34D399",
    gradient_from: "#A7F3D0",
    gradient_to: "#059669",
    rarity: "uncommon"
  },
  {
    key: "teal",
    name: "청록방울",
    color_value: "#2DD4BF",
    gradient_from: "#CCFBF1",
    gradient_to: "#0D9488",
    rarity: "uncommon"
  },
  {
    key: "coral",
    name: "코랄방울",
    color_value: "#FB7185",
    gradient_from: "#FFE4E6",
    gradient_to: "#F43F5E",
    rarity: "uncommon"
  },
  {
    key: "sunny_orange",
    name: "햇살오렌지방울",
    color_value: "#FB923C",
    gradient_from: "#FED7AA",
    gradient_to: "#EA580C",
    rarity: "uncommon"
  },
  {
    key: "grape",
    name: "포도방울",
    color_value: "#8B5CF6",
    gradient_from: "#DDD6FE",
    gradient_to: "#7C3AED",
    rarity: "uncommon"
  },
  {
    key: "pastel_rainbow",
    name: "파스텔레인보우방울",
    color_value: "#F0ABFC",
    gradient_from: "#BAE6FD",
    gradient_to: "#FBCFE8",
    rarity: "uncommon"
  },
  {
    key: "cookie",
    name: "쿠키방울",
    color_value: "#D2A679",
    gradient_from: "#F5DEB3",
    gradient_to: "#B45309",
    rarity: "uncommon"
  },
  {
    key: "mint_choco",
    name: "민트초코방울",
    color_value: "#5EEAD4",
    gradient_from: "#99F6E4",
    gradient_to: "#7C2D12",
    rarity: "uncommon"
  },
  {
    key: "candy",
    name: "캔디방울",
    color_value: "#F472B6",
    gradient_from: "#FBCFE8",
    gradient_to: "#C084FC",
    rarity: "uncommon"
  },
  {
    key: "night_sky",
    name: "밤하늘방울",
    color_value: "#60A5FA",
    gradient_from: "#1E3A8A",
    gradient_to: "#60A5FA",
    rarity: "uncommon"
  },
  {
    key: "sunset",
    name: "노을방울",
    color_value: "#FB7185",
    gradient_from: "#FDE68A",
    gradient_to: "#FB7185",
    rarity: "uncommon"
  },
  {
    key: "aurora_mint",
    name: "오로라민트방울",
    color_value: "#5EEAD4",
    gradient_from: "#A7F3D0",
    gradient_to: "#C4B5FD",
    rarity: "uncommon"
  },
  {
    key: "berry",
    name: "복분자방울",
    color_value: "#C084FC",
    gradient_from: "#F0ABFC",
    gradient_to: "#7E22CE",
    rarity: "uncommon"
  },
  {
    key: "ice_blue",
    name: "아이스블루방울",
    color_value: "#A5F3FC",
    gradient_from: "#ECFEFF",
    gradient_to: "#67E8F9",
    rarity: "uncommon"
  },
  {
    key: "honey",
    name: "허니방울",
    color_value: "#FBBF24",
    gradient_from: "#FEF3C7",
    gradient_to: "#D97706",
    rarity: "uncommon"
  },
  {
    key: "plum",
    name: "자두방울",
    color_value: "#A855F7",
    gradient_from: "#E9D5FF",
    gradient_to: "#9333EA",
    rarity: "uncommon"
  },

  // --- Rare (10) ---
  {
    key: "starlight",
    name: "별빛방울",
    color_value: "#FDE047",
    gradient_from: "#FEF9C3",
    gradient_to: "#A78BFA",
    rarity: "rare"
  },
  {
    key: "moonlight",
    name: "달빛방울",
    color_value: "#CBD5E1",
    gradient_from: "#F8FAFC",
    gradient_to: "#94A3B8",
    rarity: "rare"
  },
  {
    key: "sea_glass",
    name: "바다유리방울",
    color_value: "#5EEAD4",
    gradient_from: "#ECFEFF",
    gradient_to: "#14B8A6",
    rarity: "rare"
  },
  {
    key: "cherry_night",
    name: "벚꽃밤방울",
    color_value: "#F9A8D4",
    gradient_from: "#312E81",
    gradient_to: "#F9A8D4",
    rarity: "rare"
  },
  {
    key: "galaxy",
    name: "은하수방울",
    color_value: "#818CF8",
    gradient_from: "#1E1B4B",
    gradient_to: "#A78BFA",
    rarity: "rare"
  },
  {
    key: "jewel_mint",
    name: "보석민트방울",
    color_value: "#2DD4BF",
    gradient_from: "#99F6E4",
    gradient_to: "#0F766E",
    rarity: "rare"
  },
  {
    key: "ruby",
    name: "루비방울",
    color_value: "#F43F5E",
    gradient_from: "#FFE4E6",
    gradient_to: "#BE123C",
    rarity: "rare"
  },
  {
    key: "sapphire",
    name: "사파이어방울",
    color_value: "#2563EB",
    gradient_from: "#DBEAFE",
    gradient_to: "#1D4ED8",
    rarity: "rare"
  },
  {
    key: "lilac",
    name: "라일락방울",
    color_value: "#C084FC",
    gradient_from: "#FAE8FF",
    gradient_to: "#9333EA",
    rarity: "rare"
  },
  {
    key: "forest_dew",
    name: "숲속이슬방울",
    color_value: "#22C55E",
    gradient_from: "#DCFCE7",
    gradient_to: "#166534",
    rarity: "rare"
  },

  // --- Epic (7) ---
  {
    key: "rainbow",
    name: "무지개방울",
    color_value: "#F472B6",
    gradient_from: "#FDE68A",
    gradient_to: "#7DD3FC",
    rarity: "epic"
  },
  {
    key: "aurora",
    name: "오로라방울",
    color_value: "#A78BFA",
    gradient_from: "#22D3EE",
    gradient_to: "#C084FC",
    rarity: "epic"
  },
  {
    key: "star_candy",
    name: "별사탕방울",
    color_value: "#F0ABFC",
    gradient_from: "#FDE047",
    gradient_to: "#F0ABFC",
    rarity: "epic"
  },
  {
    key: "dream",
    name: "꿈빛방울",
    color_value: "#C4B5FD",
    gradient_from: "#FBCFE8",
    gradient_to: "#93C5FD",
    rarity: "epic"
  },
  {
    key: "magic_ink",
    name: "마법잉크방울",
    color_value: "#7C3AED",
    gradient_from: "#312E81",
    gradient_to: "#F0ABFC",
    rarity: "epic"
  },
  {
    key: "sparkling_sea",
    name: "반짝바다방울",
    color_value: "#06B6D4",
    gradient_from: "#67E8F9",
    gradient_to: "#2563EB",
    rarity: "epic"
  },
  {
    key: "spring_festival",
    name: "봄축제방울",
    color_value: "#FB7185",
    gradient_from: "#BBF7D0",
    gradient_to: "#FBCFE8",
    rarity: "epic"
  },

  // --- Legendary (3) ---
  {
    key: "golden",
    name: "황금방울",
    color_value: "#FACC15",
    gradient_from: "#FEF9C3",
    gradient_to: "#D97706",
    rarity: "legendary"
  },
  {
    key: "diamond",
    name: "다이아방울",
    color_value: "#E0F2FE",
    gradient_from: "#FFFFFF",
    gradient_to: "#38BDF8",
    rarity: "legendary"
  },
  {
    key: "cosmic",
    name: "우주방울",
    color_value: "#6366F1",
    gradient_from: "#020617",
    gradient_to: "#A855F7",
    rarity: "legendary"
  }
];
