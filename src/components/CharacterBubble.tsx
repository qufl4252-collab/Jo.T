import { useId } from "react";

export const CHARACTERS = [
  { id: 1, name: "파란 방울", color: "blue" as const, accessory: "sprout" as const, rarity: "common", is_default: true, emoji: "💧" },
  { id: 2, name: "분홍 방울", color: "pink" as const, accessory: "flower" as const, rarity: "common", is_default: true, emoji: "🌸" },
  { id: 3, name: "노란 방울", color: "yellow" as const, accessory: "star" as const, rarity: "common", is_default: true, emoji: "☀️" },
  { id: 4, name: "초록 방울", color: "green" as const, accessory: "leaf" as const, rarity: "common", is_default: true, emoji: "🍃" },
  { id: 5, name: "보라 방울", color: "purple" as const, accessory: "pencil" as const, rarity: "rare", is_default: true, emoji: "💜" },
  { id: 6, name: "무지개 방울", color: "rainbow" as const, accessory: "droplet" as const, rarity: "epic", is_default: false, emoji: "🌈" }
];

export const OUTFIT_OFFSETS: Record<string, { dx?: number; dy?: number }> = {
  raincoat: { dy: 7.0 },
  overalls: { dy: 6.0 },
  star_cape: { dy: 6.0 },
  explorer_vest: { dy: 6.0 },
  strawberry_apron: { dy: 8.4 },
  rainbow_shirt: { dy: 6.0 },
  pajama: { dy: 7.0 },
  royal_cape: { dy: 6.4 },
  sportswear: { dy: 6.0 },
  cloud_hoodie: { dy: 6.4 },
};

export const HAT_OFFSETS: Record<string, { dx?: number; dy?: number }> = {
  sprout_cap: { dy: 13.0 },
  flower_hat: { dy: 13.5 },
  chick_hat: { dy: 13.0 },
  wizard_hat: { dy: 12.0 },
  explorer_hat: { dy: 13.0 },
  crown: { dy: 11.5 },
  cloud_hat: { dy: 14.0 },
  frog_hat: { dy: 13.0 },
  santa_hat: { dy: 13.0 },
  star_headband: { dy: 10.0 },
};

export const ACCESSORY_OFFSETS: Record<string, { dx?: number; dy?: number }> = {
  sprout: { dy: 12.0 },
  leaf: { dy: 12.0 },
  flower: { dy: 11.5 },
  star: { dy: 11.0 },
  pencil: { dy: 11.5 },
  droplet: { dy: 11.0 },
};

export const FACE_OFFSETS: Record<string, { dx?: number; dy?: number }> = {
  sunglasses: { dy: 0 },
  round_glasses: { dy: 0 },
  heart_glasses: { dy: 0 },
  blush: { dy: 0 },
  bandage: { dy: 0 },
  cat_whiskers: { dy: 0 },
  star_sticker: { dy: 0 },
  tear_sticker: { dy: 0 },
  mask: { dy: 0 },
  sparkle_face: { dy: 0 },
};

export interface CharacterBubbleProps {
  id?: string;
  characterId?: number;
  color?: 'blue' | 'pink' | 'yellow' | 'green' | 'purple' | 'rainbow';
  accessory?: 'sprout' | 'leaf' | 'flower' | 'star' | 'pencil' | 'droplet' | 'none';
  mood?: 'idle' | 'happy' | 'excited' | 'waiting' | 'myTurn' | 'bingoReady' | 'win' | 'sad';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showLabel?: boolean;
  showSparkle?: boolean;
  equippedItems?: string[] | Record<string, string> | null;
  dropletColor?: {
    key: string;
    name: string;
    color_value: string;
    gradient_from: string;
    gradient_to: string;
    rarity: string;
  } | null;
}

export default function CharacterBubble({
  id: customId,
  characterId,
  color,
  accessory,
  mood = "idle",
  size = "md",
  showLabel = false,
  showSparkle = false,
  equippedItems,
  dropletColor,
}: CharacterBubbleProps) {
  const uniqId = useId().replace(/:/g, "");
  
  let eqOutfit = "";
  let eqHat = "";
  let eqFace = "";

  if (equippedItems) {
    if (Array.isArray(equippedItems)) {
      equippedItems.forEach(itemKey => {
        if (typeof itemKey === 'string') {
          if (["raincoat", "overalls", "star_cape", "explorer_vest", "strawberry_apron", "rainbow_shirt", "pajama", "royal_cape", "sportswear", "cloud_hoodie"].includes(itemKey)) {
            eqOutfit = itemKey;
          } else if (["sprout_cap", "flower_hat", "chick_hat", "wizard_hat", "explorer_hat", "crown", "cloud_hat", "frog_hat", "santa_hat", "star_headband"].includes(itemKey)) {
            eqHat = itemKey;
          } else if (["sunglasses", "round_glasses", "heart_glasses", "blush", "bandage", "cat_whiskers", "star_sticker", "tear_sticker", "mask", "sparkle_face"].includes(itemKey)) {
            eqFace = itemKey;
          }
        }
      });
    } else {
      eqOutfit = equippedItems.outfit || "";
      eqHat = equippedItems.hat || "";
      eqFace = equippedItems.face || "";
    }
  }
  
  // Backwards compatibility for characterId
  const info = CHARACTERS.find(c => c.id === characterId) || CHARACTERS[0];
  const finalColor = color || info.color;
  const finalAccessory = accessory || info.accessory;
  const finalLabelName = dropletColor ? dropletColor.name : info.name;

  const outfitOffset = OUTFIT_OFFSETS[eqOutfit] || { dy: 0 };
  const outfitTransform = `translate(${outfitOffset.dx || 0}, ${outfitOffset.dy || 0})`;

  const hatOffset = HAT_OFFSETS[eqHat] || { dy: 0 };
  const hatTransform = `translate(${hatOffset.dx || 0}, ${hatOffset.dy || 0})`;

  const faceOffset = FACE_OFFSETS[eqFace] || { dy: 0 };
  const faceTransform = `translate(${faceOffset.dx || 0}, ${faceOffset.dy || 0})`;

  const accOffset = ACCESSORY_OFFSETS[finalAccessory] || { dy: 0 };
  const accTransform = `translate(${accOffset.dx || 0}, ${accOffset.dy || 0})`;

  const getSizeStyles = () => {
    switch (size) {
      case 'sm': return 'w-10 h-10';
      case 'lg': return 'w-24 h-24';
      case 'xl': return 'w-32 h-32';
      case 'md':
      default: return 'w-16 h-16';
    }
  };

  // Select body color fill or gradient reference
  const getGradientRef = () => {
    if (dropletColor) {
      return `url(#grad-custom-${dropletColor.key}-${uniqId})`;
    }
    return `url(#grad-${finalColor}-${uniqId})`;
  };

  // Determine animations
  const animClass = (() => {
    switch (mood) {
      case 'happy': return 'droplet-animate-happy';
      case 'excited': return 'droplet-animate-excited';
      case 'waiting': return 'droplet-animate-waiting';
      case 'myTurn': return 'droplet-animate-myTurn';
      case 'bingoReady': return 'droplet-animate-bingoReady';
      case 'win': return 'droplet-animate-win';
      case 'sad': return 'droplet-animate-sad';
      case 'idle':
      default: return 'droplet-animate-idle';
    }
  })();

  const isWaving = mood === 'happy' || mood === 'excited' || mood === 'win' || mood === 'myTurn';
  const showActiveSparkles = showSparkle || mood === 'excited' || mood === 'win' || mood === 'bingoReady' || (dropletColor && (dropletColor.rarity === 'rare' || dropletColor.rarity === 'legendary'));

  const getRarityGlowClass = () => {
    if (!dropletColor) return "";
    if (dropletColor.rarity === "epic") {
      return "shadow-[0_0_12px_rgba(192,132,252,0.6)] rounded-full";
    }
    if (dropletColor.rarity === "legendary") {
      return "shadow-[0_0_18px_rgba(250,204,21,0.8)] border border-[rgba(250,204,21,0.4)] rounded-full p-0.5 animate-pulse";
    }
    return "";
  };

  return (
    <div id={customId} className="flex flex-col items-center justify-center select-none">
      <div 
        className={`relative ${getSizeStyles()} ${mood === 'myTurn' || mood === 'bingoReady' ? 'droplet-pulse-glow rounded-full p-0.5' : ''} ${getRarityGlowClass()}`}
      >
        <svg 
          viewBox="0 0 100 110" 
          className={`w-full h-full transform transition-all duration-300 ${animClass}`}
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {dropletColor && (
              <linearGradient id={`grad-custom-${dropletColor.key}-${uniqId}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={dropletColor.gradient_from || dropletColor.color_value}>
                  {dropletColor.rarity === 'legendary' && (
                    <animate attributeName="stop-color" values={`${dropletColor.gradient_from};#FFFFFF;${dropletColor.gradient_from}`} dur="3s" repeatCount="indefinite" />
                  )}
                </stop>
                <stop offset="50%" stopColor={dropletColor.color_value}>
                  {dropletColor.rarity === 'legendary' && (
                    <animate attributeName="stop-color" values={`${dropletColor.color_value};${dropletColor.gradient_to};${dropletColor.color_value}`} dur="3s" repeatCount="indefinite" />
                  )}
                </stop>
                <stop offset="100%" stopColor={dropletColor.gradient_to || dropletColor.color_value}>
                  {dropletColor.rarity === 'legendary' && (
                    <animate attributeName="stop-color" values={`${dropletColor.gradient_to};#FFFFFF;${dropletColor.gradient_to}`} dur="3s" repeatCount="indefinite" />
                  )}
                </stop>
              </linearGradient>
            )}

            {/* Blue Teardrop Gradient */}
            <linearGradient id={`grad-blue-${uniqId}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7DD3FC" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>

            {/* Pink Teardrop Gradient */}
            <linearGradient id={`grad-pink-${uniqId}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F9A8D4" />
              <stop offset="50%" stopColor="#F472B6" />
              <stop offset="100%" stopColor="#BE185D" />
            </linearGradient>

            {/* Yellow Teardrop Gradient */}
            <linearGradient id={`grad-yellow-${uniqId}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="50%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#C2410C" />
            </linearGradient>

            {/* Green Teardrop Gradient */}
            <linearGradient id={`grad-green-${uniqId}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#86EFAC" />
              <stop offset="50%" stopColor="#4ADE80" />
              <stop offset="100%" stopColor="#15803D" />
            </linearGradient>

            {/* Purple Teardrop Gradient */}
            <linearGradient id={`grad-purple-${uniqId}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#D8B4FE" />
              <stop offset="50%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#6D28D9" />
            </linearGradient>

            {/* Rainbow Teardrop Gradient */}
            <linearGradient id={`grad-rainbow-${uniqId}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF9AA2" />
              <stop offset="20%" stopColor="#FFDAC1" />
              <stop offset="40%" stopColor="#E2F0CB" />
              <stop offset="60%" stopColor="#B5EAD7" />
              <stop offset="80%" stopColor="#C7CEEA" />
              <stop offset="100%" stopColor="#FFB7B2" />
            </linearGradient>
          </defs>

          {/* Sparkles Particle Layer */}
          {showActiveSparkles && (
            <g>
              <path 
                className="droplet-sparkle-1" 
                d="M 15 25 Q 15 28 18 28 Q 15 28 15 31 Q 15 28 12 28 Q 15 28 15 25 Z" 
                fill="#FFD700" 
              />
              <path 
                className="droplet-sparkle-2" 
                d="M 82 20 Q 82 23 85 23 Q 82 23 82 26 Q 82 23 79 23 Q 82 23 82 20 Z" 
                fill="#FF80BF" 
              />
              <path 
                className="droplet-sparkle-3" 
                d="M 85 82 Q 85 85 88 85 Q 85 85 85 88 Q 85 85 82 85 Q 85 85 85 82 Z" 
                fill="#82CAFF" 
              />
            </g>
          )}

          {/* Dropshadow/Base Ellipse on Ground */}
          {mood !== 'happy' && mood !== 'excited' && mood !== 'win' && (
            <ellipse 
              cx="50" 
              cy="98" 
              rx="24" 
              ry="4" 
              fill="#5A5A40" 
              fillOpacity="0.15" 
            />
          )}

          {/* Feet/Legs */}
          <g>
            {/* Left foot */}
            <ellipse 
              cx={mood === 'sad' ? "36" : "34"} 
              cy={mood === 'happy' || mood === 'excited' || mood === 'win' ? "95" : "96"} 
              rx="6" 
              ry="4" 
              fill={getGradientRef()} 
              transform={mood === 'happy' || mood === 'excited' || mood === 'win' ? "rotate(-12 34 95)" : undefined}
            />
            {/* Right foot */}
            <ellipse 
              cx={mood === 'sad' ? "64" : "66"} 
              cy={mood === 'happy' || mood === 'excited' || mood === 'win' ? "95" : "96"} 
              rx="6" 
              ry="4" 
              fill={getGradientRef()} 
              transform={mood === 'happy' || mood === 'excited' || mood === 'win' ? "rotate(12 66 95)" : undefined}
            />
          </g>

          {/* Left Hand/Arm */}
          <ellipse 
            cx={isWaving ? "13" : "15"} 
            cy={isWaving ? "54" : "71"} 
            rx="5" 
            ry="4" 
            fill={getGradientRef()} 
            transform={isWaving ? "rotate(-35 13 54)" : "rotate(-15 15 71)"} 
          />

          {/* Right Hand/Arm */}
          <ellipse 
            cx={isWaving ? "87" : "85"} 
            cy={isWaving ? "54" : "71"} 
            rx="5" 
            ry="4" 
            fill={getGradientRef()} 
            transform={isWaving ? "rotate(35 87 54)" : "rotate(15 85 71)"} 
          />

          {/* MAIN DROPLET BODY */}
          <path 
            d="M 50 18 C 70 42, 84 55, 84 72 A 34 34 0 0 1 16 72 C 16 55, 30 42, 50 18 Z" 
            fill={getGradientRef()} 
          />

          {/* Glass highlight glare (For 3D wet look) */}
          <ellipse 
            cx="34" 
            cy="42" 
            rx="3.5" 
            ry="7.5" 
            fill="white" 
            fillOpacity="0.45" 
            transform="rotate(-28 34 42)" 
          />
          <circle 
            cx="28" 
            cy="52" 
            r="1.8" 
            fill="white" 
            fillOpacity="0.4" 
          />

          {/* Cheek Blush */}
          <g opacity="0.7">
            <circle cx="28" cy="65" r="4.5" fill="#FF8093" />
            <circle cx="72" cy="65" r="4.5" fill="#FF8093" />
          </g>

          {/* EYES LAYER */}
          <g>
            {mood === 'idle' && (
              <>
                <ellipse 
                  cx="38" 
                  cy="58" 
                  rx="4.5" 
                  ry="7" 
                  fill="#2C351D" 
                  className="droplet-eye-blink" 
                  style={{ transformOrigin: '38px 58px' }} 
                />
                <ellipse 
                  cx="62" 
                  cy="58" 
                  rx="4.5" 
                  ry="7" 
                  fill="#2C351D" 
                  className="droplet-eye-blink" 
                  style={{ transformOrigin: '62px 58px' }} 
                />
                {/* Shiny Eye Speck */}
                <circle cx="36" cy="56" r="1.5" fill="white" />
                <circle cx="60" cy="56" r="1.5" fill="white" />
              </>
            )}

            {mood === 'waiting' && (
              <>
                <circle cx="38" cy="58" r="4.5" fill="#2C351D" />
                <circle cx="62" cy="58" r="4.5" fill="#2C351D" />
                <circle cx="37" cy="57" r="1.2" fill="white" />
                <circle cx="61" cy="57" r="1.2" fill="white" />
              </>
            )}

            {mood === 'sad' && (
              <>
                <path 
                  d="M 33 59 Q 38 54 43 59" 
                  stroke="#2C351D" 
                  strokeWidth="3.5" 
                  strokeLinecap="round" 
                  fill="none" 
                />
                <path 
                  d="M 57 59 Q 62 54 67 59" 
                  stroke="#2C351D" 
                  strokeWidth="3.5" 
                  strokeLinecap="round" 
                  fill="none" 
                />
                {/* Dripping tears */}
                <path 
                  className="droplet-tear" 
                  d="M 32 63 C 32 63, 34 68, 32 69 C 30 69, 30 63, 31 63 Z" 
                  fill="#38BDF8" 
                  style={{ transformOrigin: '32px 63px' }}
                />
                <path 
                  className="droplet-tear" 
                  d="M 68 63 C 68 63, 70 68, 68 69 C 66 69, 66 63, 67 63 Z" 
                  fill="#38BDF8" 
                  style={{ transformOrigin: '68px 63px', animationDelay: '0.9s' }}
                />
              </>
            )}

            {(mood === 'happy' || mood === 'win') && (
              <>
                <path 
                  d="M 32 59 Q 38 52 44 59" 
                  stroke="#2C351D" 
                  strokeWidth="4" 
                  strokeLinecap="round" 
                  fill="none" 
                />
                <path 
                  d="M 56 59 Q 62 52 68 59" 
                  stroke="#2C351D" 
                  strokeWidth="4" 
                  strokeLinecap="round" 
                  fill="none" 
                />
              </>
            )}

            {mood === 'excited' && (
              <>
                {/* 4-point Star eyes */}
                <path 
                  d="M 38 51 Q 38 58 45 58 Q 38 58 38 65 Q 38 58 31 58 Q 38 58 38 51 Z" 
                  fill="#FFFFFF" 
                  stroke="#2C351D" 
                  strokeWidth="1.5" 
                />
                <path 
                  d="M 62 51 Q 62 58 69 58 Q 62 58 62 65 Q 62 58 55 58 Q 62 58 62 51 Z" 
                  fill="#FFFFFF" 
                  stroke="#2C351D" 
                  strokeWidth="1.5" 
                />
              </>
            )}

            {mood === 'myTurn' && (
              <>
                <path 
                  d="M 32 55 L 43 60" 
                  stroke="#2C351D" 
                  strokeWidth="4" 
                  strokeLinecap="round" 
                />
                <path 
                  d="M 68 55 L 57 60" 
                  stroke="#2C351D" 
                  strokeWidth="4" 
                  strokeLinecap="round" 
                />
              </>
            )}

            {mood === 'bingoReady' && (
              <>
                <ellipse cx="38" cy="57" rx="6" ry="6.5" fill="#2C351D" />
                <ellipse cx="62" cy="57" rx="6" ry="6.5" fill="#2C351D" />
                <circle cx="36" cy="55" r="2.2" fill="white" />
                <circle cx="60" cy="55" r="2.2" fill="white" />
                <circle cx="41" cy="59" r="1" fill="white" />
                <circle cx="65" cy="59" r="1" fill="white" />
              </>
            )}
          </g>

          {/* MOUTH LAYER */}
          <g>
            {(mood === 'idle' || mood === 'waiting') && (
              <path 
                d="M 46 68 Q 50 71 54 68" 
                stroke="#2C351D" 
                strokeWidth="3" 
                strokeLinecap="round" 
                fill="none" 
              />
            )}

            {mood === 'sad' && (
              <path 
                d="M 46 72 Q 50 68 54 72" 
                stroke="#2C351D" 
                strokeWidth="2.8" 
                strokeLinecap="round" 
                fill="none" 
              />
            )}

            {(mood === 'happy' || mood === 'excited' || mood === 'win' || mood === 'bingoReady') && (
              <path 
                d="M 44 68 Q 50 78 56 68 Z" 
                fill="#FF5E7E" 
                stroke="#2C351D" 
                strokeWidth="1.8" 
                strokeLinecap="round" 
              />
            )}

            {mood === 'myTurn' && (
              <ellipse 
                cx="50" 
                cy="69" 
                rx="3.2" 
                ry="5" 
                fill="#FF5E7E" 
                stroke="#2C351D" 
                strokeWidth="1.8" 
              />
            )}
          </g>

          {/* BUILT-IN CHARACTER ACCESSORY LAYER */}
          {finalAccessory === 'sprout' && (
            <g transform={accTransform}>
              <path 
                d="M 50 18 Q 50 10 51 5" 
                stroke="#8B5A2B" 
                strokeWidth="3" 
                strokeLinecap="round" 
                fill="none" 
              />
              <path 
                d="M 51 5 C 56 -2, 65 3, 52 6 Z" 
                fill="#4ADE80" 
                stroke="#16A34A" 
                strokeWidth="1" 
              />
              <path 
                d="M 51 5 C 46 -2, 37 3, 50 6 Z" 
                fill="#4ADE80" 
                stroke="#16A34A" 
                strokeWidth="1" 
              />
            </g>
          )}

          {finalAccessory === 'leaf' && (
            <path 
              d="M 50 17 Q 44 6 48 1 C 58 3, 58 11, 50 17 Z" 
              fill="#22C55E" 
              stroke="#15803D" 
              strokeWidth="1" 
              transform={accTransform}
            />
          )}

          {finalAccessory === 'flower' && (
            <g transform={`${accTransform} translate(50, 13)`}>
              {/* 5 Petals */}
              <circle cx="0" cy="-6" r="3.2" fill="white" stroke="#E2E8F0" strokeWidth="0.5" />
              <circle cx="6" cy="-2" r="3.2" fill="white" stroke="#E2E8F0" strokeWidth="0.5" />
              <circle cx="4" cy="4" r="3.2" fill="white" stroke="#E2E8F0" strokeWidth="0.5" />
              <circle cx="-4" cy="4" r="3.2" fill="white" stroke="#E2E8F0" strokeWidth="0.5" />
              <circle cx="-6" cy="-2" r="3.2" fill="white" stroke="#E2E8F0" strokeWidth="0.5" />
              {/* Yellow core */}
              <circle cx="0" cy="0" r="3.5" fill="#FACC15" />
            </g>
          )}

          {finalAccessory === 'star' && (
            <path 
              d="M 50 2 Q 50 8 56 8 Q 50 8 50 14 Q 50 8 44 8 Q 50 8 50 2 Z" 
              fill="#FFF9DB" 
              stroke="#FACC15" 
              strokeWidth="1.5" 
              transform={accTransform}
            />
          )}

          {finalAccessory === 'pencil' && (
            <g transform={`${accTransform} translate(42, 3) rotate(22)`}>
              <rect x="0" y="0" width="16" height="7" rx="1.5" fill="#EAB308" stroke="#CA8A04" strokeWidth="0.5" />
              <rect x="12" y="0" width="4" height="7" fill="#F43F5E" />
              <polygon points="0,0 0,7 -4,3.5" fill="#FEF08A" />
              <polygon points="-2,1.8 -2,5.2 -4,3.5" fill="#1E293B" />
            </g>
          )}

          {finalAccessory === 'droplet' && (
            <g transform={accTransform}>
              <g className="droplet-animate-waiting" style={{ transformOrigin: '80px 48px' }}>
                <path 
                  d="M 80 34 C 85 41, 88 45, 88 50 A 8 8 0 0 1 72 50 C 72 45, 75 41, 80 34 Z" 
                  fill={finalColor === 'rainbow' ? '#A3E635' : '#FFD93D'} 
                  opacity="0.9" 
                  stroke="#5A5A40"
                  strokeWidth="0.5"
                />
              </g>
            </g>
          )}

          {/* EQUIPPED DECORATIONS LAYER (Always on top of everything Else!) */}
          {/* 1. Outfits */}
          {eqOutfit && (
            <g id="outfit-acc-layer" transform={outfitTransform}>
              {eqOutfit === "raincoat" && (
                <g>
                  {/* Yellow rain coat */}
                  <path d="M 18 72 C 18 85, 30 92, 50 92 C 70 92, 82 85, 82 72 Q 78 70, 70 70 C 65 73, 60 74, 50 74 C 40 74, 35 73, 30 70 Q 22 70, 18 72 Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" strokeLinecap="round" />
                  {/* Coat buttons */}
                  <circle cx="50" cy="79" r="1.5" fill="#B45309" />
                  <circle cx="50" cy="85" r="1.5" fill="#B45309" />
                </g>
              )}
              {eqOutfit === "overalls" && (
                <g>
                  {/* Blue pants */}
                  <path d="M 19 75 C 19 86, 31 92, 50 92 C 69 92, 81 86, 81 75 Q 73 78, 50 78 Q 27 78, 19 75 Z" fill="#2563EB" stroke="#1D4ED8" strokeWidth="1.5" />
                  {/* Straps */}
                  <path d="M 28 66 L 33 77 M 72 66 L 67 77" stroke="#2563EB" strokeWidth="2.8" strokeLinecap="round" />
                  {/* Buckles */}
                  <circle cx="33" cy="77" r="1.2" fill="#FDE047" />
                  <circle cx="67" cy="77" r="1.2" fill="#FDE047" />
                  {/* Little pocket */}
                  <rect x="44" y="80" width="12" height="7" rx="1.5" fill="#1D4ED8" stroke="#1E40AF" strokeWidth="0.5" />
                </g>
              )}
              {eqOutfit === "star_cape" && (
                <g>
                  {/* Star Cape */}
                  <path d="M 17 73 C 17 66, 30 63, 50 63 C 70 63, 83 66, 83 73 Q 81 81, 76 89 Q 50 83, 24 89 Q 19 81, 17 73 Z" fill="#7C3AED" stroke="#5B21B6" strokeWidth="1.5" />
                  {/* Yellow star on chest */}
                  <polygon points="50,67 52,71 56,71 53,74 54,78 50,75 46,78 47,74 44,71 48,71" fill="#FDE047" stroke="#EAB308" strokeWidth="0.5" />
                </g>
              )}
              {eqOutfit === "explorer_vest" && (
                <g>
                  <path d="M 20 72 C 20 86, 32 91, 50 91 C 68 91, 80 86, 80 72 Z" fill="#D97706" fillOpacity="0.1" />
                  {/* Flaps */}
                  <path d="M 19 72 C 19 86, 34 91, 44 91 L 41 72 Z" fill="#D97706" stroke="#B45309" strokeWidth="1.5" />
                  <path d="M 81 72 C 81 86, 66 91, 56 91 L 59 72 Z" fill="#D97706" stroke="#B45309" strokeWidth="1.5" />
                  {/* Cargo pockets */}
                  <rect x="24" y="78" width="8" height="6" rx="1" fill="#B45309" />
                  <rect x="68" y="78" width="8" height="6" rx="1" fill="#B45309" />
                  {/* Small collar */}
                  <path d="M 41 72 L 45 76 M 59 71 L 55 76" stroke="#78350F" strokeWidth="1.5" />
                </g>
              )}
              {eqOutfit === "strawberry_apron" && (
                <g>
                  {/* Apron bib */}
                  <path d="M 32 68 L 68 68 L 64 88 C 50 92, 50 92, 36 88 Z" fill="#FF839F" stroke="#E11D48" strokeWidth="1.5" />
                  {/* Straps */}
                  <path d="M 34 68 Q 28 58 35 58" stroke="#E11D48" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                  <path d="M 66 68 Q 72 58 65 58" stroke="#E11D48" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                  {/* Strawberry design */}
                  <path d="M 47 74 Q 50 82 53 74 Q 50 72 47 74" fill="#EF4444" />
                  <path d="M 48 72 Q 50 70 52 72" fill="#22C55E" />
                  {/* Seeds dots on strawberry */}
                  <circle cx="49" cy="75" r="0.4" fill="white" />
                  <circle cx="51" cy="76" r="0.4" fill="white" />
                  <circle cx="50" cy="78" r="0.4" fill="white" />
                </g>
              )}
              {eqOutfit === "rainbow_shirt" && (
                <g>
                  {/* Colorful bands */}
                  <path d="M 19 73 C 19 85, 31 91, 50 91 C 69 91, 81 85, 81 73 L 78 70 L 22 70 Z" fill="#FF5E7E" />
                  <path d="M 21 76 Q 50 84, 79 76 L 80 80 Q 50 88, 20 80 Z" fill="#FFAF5E" />
                  <path d="M 22 81 Q 50 88, 78 81 L 76 85 Q 50 91, 24 85 Z" fill="#6EE7B7" />
                  <path d="M 28 86 Q 50 92, 72 86 L 68 89 Q 50 93, 32 89 Z" fill="#60A5FA" />
                </g>
              )}
              {eqOutfit === "pajama" && (
                <g>
                  {/* Blue Sleeping wear */}
                  <path d="M 19 72 C 19 84, 31 91, 50 91 C 69 91, 81 84, 81 72 Q 78 69, 50 69 Q 22 69, 19 72 Z" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="1.5" />
                  {/* Moon icon */}
                  <path d="M 47 75 A 3 3 0 1 0 54 81 A 2.2 2.2 0 1 1 47 75" fill="#FDE047" stroke="#EAB308" strokeWidth="0.5" />
                  {/* Soft dots styling */}
                  <circle cx="34" cy="78" r="0.8" fill="white" opacity="0.8" />
                  <circle cx="66" cy="78" r="0.8" fill="white" opacity="0.8" />
                </g>
              )}
              {eqOutfit === "royal_cape" && (
                <g>
                  {/* Red and gold royal cloak */}
                  <path d="M 17 73 C 17 65, 30 62, 50 62 C 70 62, 83 65, 83 73 Q 81 81, 76 89 Q 50 84, 24 89 Q 19 81, 17 73 Z" fill="#DC2626" stroke="#FACC15" strokeWidth="2.5" />
                  {/* Gold medallion clasp */}
                  <circle cx="50" cy="65" r="3" fill="#FACC15" stroke="#D97706" strokeWidth="1" />
                  {/* Diamond highlight on medallion */}
                  <polygon points="50,63.2 51.5,65 50,66.8 48.5,65" fill="white" />
                </g>
              )}
              {eqOutfit === "sportswear" && (
                <g>
                  {/* Sporty mint suit */}
                  <path d="M 19 73 C 19 85, 31 91, 50 91 C 69 91, 81 85, 81 73 L 78 70 L 22 70 Z" fill="#34D399" stroke="#059669" strokeWidth="1.5" />
                  {/* White side lines */}
                  <path d="M 28 71 L 32 89" stroke="white" strokeWidth="1.5" />
                  <path d="M 72 71 L 68 89" stroke="white" strokeWidth="1.5" />
                  {/* Center sporty circle number */}
                  <circle cx="50" cy="79" r="4.5" fill="white" />
                  <path d="M 49 76.5 L 51 76.5 L 51 81.5 M 48 81.5 L 52 81.5" stroke="#059669" strokeWidth="1" strokeLinecap="round" />
                </g>
              )}
              {eqOutfit === "cloud_hoodie" && (
                <g>
                  {/* Soft cloud hoodie */}
                  <path d="M 18 72 C 18 85, 30 91, 50 91 C 70 91, 82 85, 82 72 Q 78 66, 50 66 Q 22 66, 18 72 Z" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.5" />
                  {/* Soft hood lining loop */}
                  <path d="M 21 72 Q 50 68, 79 72" stroke="#38BDF8" strokeWidth="2" fill="none" strokeLinecap="round" />
                  {/* Fluffy Cloud design */}
                  <path d="M 44 80 Q 44 76, 48 76 Q 50 74, 53 76 Q 56 76, 56 80 Q 56 82, 50 82 Q 44 82, 44 80 Z" fill="white" stroke="#E2E8F0" strokeWidth="0.5" />
                  {/* Dangles */}
                  <path d="M 47 71 L 45 77" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M 53 71 L 55 77" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" />
                  <circle cx="45" cy="77" r="1" fill="#0284C7" />
                  <circle cx="55" cy="77" r="1" fill="#0284C7" />
                </g>
              )}
            </g>
          )}

          {/* 2. Face Decorations */}
          {eqFace && (
            <g id="face-acc-layer" transform={faceTransform}>
              {eqFace === "sunglasses" && (
                <g>
                  {/* Left temple */}
                  <path d="M 28 58 Q 23 57 20 59" stroke="#1E293B" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                  {/* Right temple */}
                  <path d="M 72 58 Q 77 57 80 59" stroke="#1E293B" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                  {/* Left lens */}
                  <circle cx="36" cy="58" r="10.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
                  <ellipse cx="33" cy="55" rx="2.5" ry="5.5" fill="white" fillOpacity="0.45" transform="rotate(-28 33 55)" />
                  {/* Right lens */}
                  <circle cx="64" cy="58" r="10.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
                  <ellipse cx="61" cy="55" rx="2.5" ry="5.5" fill="white" fillOpacity="0.45" transform="rotate(-28 61 55)" />
                  {/* Bridge */}
                  <path d="M 45 58 Q 50 54 55 58" stroke="#0F172A" strokeWidth="3" fill="none" strokeLinecap="round" />
                </g>
              )}
              {eqFace === "round_glasses" && (
                <g>
                  {/* Temples */}
                  <path d="M 28 58 Q 23 57 20 59" stroke="#1E293B" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                  <path d="M 72 58 Q 77 57 80 59" stroke="#1E293B" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                  {/* Lenses */}
                  <circle cx="36" cy="58" r="8.5" fill="none" stroke="#1E293B" strokeWidth="1.8" />
                  <circle cx="64" cy="58" r="8.5" fill="none" stroke="#1E293B" strokeWidth="1.8" />
                  <ellipse cx="34" cy="55" rx="1.5" ry="3.5" fill="white" fillOpacity="0.55" transform="rotate(-28 34 55)" />
                  <ellipse cx="62" cy="55" rx="1.5" ry="3.5" fill="white" fillOpacity="0.55" transform="rotate(-28 62 55)" />
                  {/* Bridge */}
                  <path d="M 44.5 58 Q 50 55 55.5 58" stroke="#1E293B" strokeWidth="1.8" fill="none" strokeLinecap="round" />
                </g>
              )}
              {eqFace === "heart_glasses" && (
                <g>
                  {/* Temples */}
                  <path d="M 30 57 Q 23 55 20 57" stroke="#DB2777" strokeWidth="1.5" fill="none" />
                  <path d="M 70 57 Q 77 55 80 57" stroke="#DB2777" strokeWidth="1.5" fill="none" />
                  {/* Pink hearts outlines & translucent lenses */}
                  <path d="M 36 63 L 30 57 A 4 4 0 0 1 36 53 A 4 4 0 0 1 42 57 Z" fill="#F472B6" fillOpacity="0.4" stroke="#DB2777" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M 64 63 L 58 57 A 4 4 0 0 1 64 53 A 4 4 0 0 1 70 57 Z" fill="#F472B6" fillOpacity="0.4" stroke="#DB2777" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  {/* Bridge */}
                  <path d="M 42 58 Q 50 55 58 58" stroke="#DB2777" strokeWidth="2" fill="none" />
                </g>
              )}
              {eqFace === "blush" && (
                <g opacity="0.85">
                  {/* Extended blushes */}
                  <ellipse cx="27" cy="65" rx="6" ry="4" fill="#FF4D6D" />
                  <ellipse cx="73" cy="65" rx="6" ry="4" fill="#FF4D6D" />
                </g>
              )}
              {eqFace === "bandage" && (
                <g transform="translate(26, 68) rotate(22)">
                  {/* Bandage */}
                  <rect x="-6.5" y="-2.5" width="13" height="5" rx="1.5" fill="#FFE4C4" stroke="#CD853F" strokeWidth="1" />
                  <rect x="-2" y="-2" width="4" height="4" fill="#FEF08A" opacity="0.6" />
                </g>
              )}
              {eqFace === "cat_whiskers" && (
                <g stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round">
                  {/* Whiskers */}
                  <line x1="22" y1="64" x2="11" y2="61" />
                  <line x1="22" y1="67" x2="9" y2="67" />
                  <line x1="22" y1="70" x2="11" y2="73" />
                  <line x1="78" y1="64" x2="89" y2="61" />
                  <line x1="78" y1="67" x2="91" y2="67" />
                  <line x1="78" y1="70" x2="89" y2="73" />
                  {/* nose */}
                  <polygon points="50,65 48.2,63 51.8,63" fill="#FB7185" />
                </g>
              )}
              {eqFace === "star_sticker" && (
                <g>
                  {/* Star stickers on cheeks */}
                  <polygon points="26,67 27.5,69.5 30,70 28.2,71.5 28.8,74 26,72.5 23.2,74 23.8,71.5 22,70 24.5,69.5" fill="#FACC15" stroke="#D97706" strokeWidth="1" />
                </g>
              )}
              {eqFace === "tear_sticker" && (
                <g>
                  {/* Blue cartoon tear */}
                  <path d="M 64 66 C 64 69, 67 69, 67 66 C 67 63, 64 64, 64 66" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="1" />
                </g>
              )}
              {eqFace === "mask" && (
                <g>
                  {/* Face mask covering mouth area */}
                  <path d="M 32 68 Q 50 63 68 68 L 65 79 Q 50 83 35 79 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
                  <path d="M 32 68 Q 23 68 20 62" stroke="#CBD5E1" strokeWidth="1" fill="none" />
                  <path d="M 68 68 Q 77 68 80 62" stroke="#CBD5E1" strokeWidth="1" fill="none" />
                </g>
              )}
              {eqFace === "sparkle_face" && (
                <g fill="#FFF59D" stroke="#EAB308" strokeWidth="0.5">
                  {/* Sparkle face dust */}
                  <polygon points="23,52 24.2,54.2 26.5,54.2 24.8,55.5 25.3,57.8 23,56.2 20.7,57.8 21.2,55.5 19.5,54.2 21.8,54.2" />
                  <polygon points="77,52 78.2,54.2 80.5,54.2 78.8,55.5 79.3,57.8 77,56.2 74.7,57.8 75.2,55.5 73.5,54.2 75.8,54.2" />
                  <polygon points="50,47 51.2,49.2 53.5,49.2 51.8,50.5 52.3,52.8 50,51.2 47.7,52.8 48.2,50.5 46.5,49.2 48.8,49.2" />
                </g>
              )}
            </g>
          )}

          {/* 3. Hats */}
          {eqHat && (
            <g id="eq-hat-layer" transform={hatTransform}>
              {eqHat === "sprout_cap" && (
                <g>
                  {/* Small green baseball cap */}
                  <ellipse cx="50" cy="18" rx="13" ry="5.5" fill="#4ADE80" stroke="#16A34A" strokeWidth="1.2" />
                  <path d="M 58 19 Q 71 18, 73 23" stroke="#16A34A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                  {/* Leaf on top */}
                  <path d="M 50 14 Q 52 7, 56 6 Q 52 11, 50 14" fill="#22C55E" />
                </g>
              )}
              {eqHat === "flower_hat" && (
                <g transform="translate(50, 16)">
                  {/* Floral blossom cap */}
                  <circle cx="0" cy="0" r="8" fill="#F472B6" stroke="#DB2777" strokeWidth="1" />
                  <circle cx="-9" cy="0" r="5" fill="#FB7185" stroke="#E11D48" strokeWidth="0.5" />
                  <circle cx="9" cy="0" r="5" fill="#FB7185" stroke="#E11D48" strokeWidth="0.5" />
                  <circle cx="0" cy="-9" r="5" fill="#FB7185" stroke="#E11D48" strokeWidth="0.5" />
                  <circle cx="0" cy="9" r="5" fill="#FB7185" stroke="#E11D48" strokeWidth="0.5" />
                  <circle cx="0" cy="0" r="3.5" fill="#FACC15" />
                </g>
              )}
              {eqHat === "chick_hat" && (
                <g>
                  {/* Snug little chick hat */}
                  <path d="M 37 18 C 37 6, 63 6, 63 18 Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.5" />
                  {/* mini details */}
                  <polygon points="50,14 47,16 53,16" fill="#F97316" />
                  <circle cx="45" cy="11.5" r="1.2" fill="#1E293B" />
                  <circle cx="55" cy="11.5" r="1.2" fill="#1E293B" />
                  {/* Pink chick cheeks */}
                  <circle cx="42" cy="14" r="1" fill="#FF8093" />
                  <circle cx="58" cy="14" r="1" fill="#FF8093" />
                </g>
              )}
              {eqHat === "wizard_hat" && (
                <g>
                  {/* Wizard peaked hat */}
                  <polygon points="50,1 32,17 68,17" fill="#7C3AED" stroke="#5B21B6" strokeWidth="1.8" />
                  <ellipse cx="50" cy="17" rx="19" ry="3.5" fill="#6D28D9" stroke="#581C87" strokeWidth="1.5" />
                  {/* Yellow celestial moon star */}
                  <path d="M 50 6 L 51 9 L 54 9 L 51.5 11 L 52.5 14 L 50 12 L 47.5 14 L 48.5 11 L 46 9 L 49 9 Z" fill="#FACC15" />
                </g>
              )}
              {eqHat === "explorer_hat" && (
                <g>
                  {/* Khaki wilderness camp hat */}
                  <path d="M 34 18 C 34 10, 66 10, 66 18 Z" fill="#D97706" stroke="#B45309" strokeWidth="1.5" />
                  <rect x="34.5" y="15" width="31" height="3" fill="#78350F" />
                  <ellipse cx="50" cy="18.5" rx="20" ry="3.5" fill="#D97706" stroke="#B45309" strokeWidth="1.5" />
                </g>
              )}
              {eqHat === "crown" && (
                <g>
                  {/* Shiny golden crown */}
                  <polygon points="34,20 37,10 44,15 50,8 56,15 63,10 66,20" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
                  <rect x="34" y="19" width="32" height="2" fill="#D97706" />
                  {/* Little rubies */}
                  <circle cx="50" cy="9.5" r="1.2" fill="#EF4444" />
                  <circle cx="37" cy="11" r="1" fill="#EF4444" />
                  <circle cx="63" cy="11" r="1" fill="#EF4444" />
                </g>
              )}
              {eqHat === "cloud_hat" && (
                <g transform="translate(50, 16)" fill="white" stroke="#CBD5E1" strokeWidth="1.5">
                  {/* Cloud crown puff ball */}
                  <circle cx="0" cy="-3" r="6.2" />
                  <circle cx="-7.5" cy="0" r="5" />
                  <circle cx="7.5" cy="0" r="5" />
                  <rect x="-7.5" y="-2" width="15" height="5.5" fill="white" stroke="none" />
                  <path d="M -12 2 L 12 2" stroke="#CBD5E1" strokeWidth="1.2" />
                </g>
              )}
              {eqHat === "frog_hat" && (
                <g>
                  {/* Green frog cap */}
                  <ellipse cx="50" cy="18" rx="14" ry="5.5" fill="#22C55E" stroke="#15803D" strokeWidth="1.5" />
                  {/* Eyes pop up */}
                  <circle cx="43" cy="12" r="4" fill="#22C55E" stroke="#15803D" strokeWidth="1" />
                  <circle cx="43" cy="12" r="2" fill="white" />
                  <circle cx="43" cy="11.8" r="1" fill="black" />
                  <circle cx="57" cy="12" r="4" fill="#22C55E" stroke="#15803D" strokeWidth="1" />
                  <circle cx="57" cy="12" r="2" fill="white" />
                  <circle cx="57" cy="11.8" r="1" fill="black" />
                </g>
              )}
              {eqHat === "santa_hat" && (
                <g>
                  {/* Red Santa hat */}
                  <path d="M 50 17 L 34 17 Q 50 5, 60 7 L 68 15 Q 63 15, 50 17 Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="1.5" />
                  <ellipse cx="48" cy="18" rx="14" ry="3" fill="white" stroke="#CBD5E1" strokeWidth="1" />
                  <circle cx="68" cy="15" r="3.2" fill="white" stroke="#CBD5E1" strokeWidth="0.8" />
                </g>
              )}
              {eqHat === "star_headband" && (
                <g>
                  {/* Metal headband frame */}
                  <path d="M 28 26 Q 50 11 72 26" stroke="#475569" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                  {/* Star sprigs left */}
                  <line x1="38" y1="18" x2="35" y2="9" stroke="#64748B" strokeWidth="1.2" />
                  <polygon points="35,6 36.5,8 39,8 37.2,9.5 37.8,11.5 35,10 32.2,11.5 32.8,9.5 31,8 33.5,8" fill="#FACC15" />
                  {/* Star sprigs right */}
                  <line x1="62" y1="18" x2="65" y2="9" stroke="#64748B" strokeWidth="1.2" />
                  <polygon points="65,6 66.5,8 69,8 67.2,9.5 67.8,11.5 65,10 62.2,11.5 62.8,9.5 61,8 63.5,8" fill="#FACC15" />
                </g>
              )}
            </g>
          )}
        </svg>
      </div>

      {showLabel && (
        <span className="text-xs font-bold px-2.5 py-0.5 mt-2 bg-white/85 rounded-full border border-[#E8E6D9] text-[#5A5A40] shadow-2xs">
          {finalLabelName}
        </span>
      )}
    </div>
  );
}
