import React from "react";

interface ItemSvgProps {
  cssKey: string;
}

// Global cache to prevent multiple duplicate fetch triggers
let globalCustomOverrides: Record<string, string> = {};
const listeners = new Set<() => void>();
let isLoadingOverrides = false;
let isLoadedOverrides = false;

const loadCustomOverrides = () => {
  if (isLoadingOverrides || isLoadedOverrides) return;
  isLoadingOverrides = true;
  fetch("/api/custom-asset-overrides")
    .then((res) => res.json())
    .then((data) => {
      if (data && data.success && data.overrides) {
        globalCustomOverrides = data.overrides;
      }
      isLoadedOverrides = true;
      isLoadingOverrides = false;
      listeners.forEach((cb) => cb());
    })
    .catch(() => {
      isLoadingOverrides = false;
    });
};

export const ItemSvg: React.FC<ItemSvgProps> = ({ cssKey }) => {
  const [, setTick] = React.useState(0);

  React.useEffect(() => {
    const forceUpdate = () => setTick((t) => t + 1);
    listeners.add(forceUpdate);
    loadCustomOverrides();
    return () => {
      listeners.delete(forceUpdate);
    };
  }, []);

  // Use override if exists
  if (globalCustomOverrides[cssKey]) {
    return (
      <div 
        className="w-full h-full flex items-center justify-center svg-override-container"
        dangerouslySetInnerHTML={{ __html: globalCustomOverrides[cssKey] }}
      />
    );
  }

  // Common colors
  const gold = "#FACC15";
  const softGold = "#FEFAEC";
  const darkGold = "#CA8A04";
  const pink = "#F472B6";
  const softPink = "#FDE8F3";
  const hotPink = "#E11D48";
  const blue = "#38BDF8";
  const navy = "#1D4ED8";
  const mint = "#34D399";
  const darkMint = "#059669";
  const purple = "#A78BFA";
  const darkPurple = "#6D28D9";
  const red = "#EF4444";
  const orange = "#F97316";
  const yellow = "#FDE047";
  const white = "#FFFFFF";
  const gray = "#94A3B8";
  const darkGray = "#475569";
  const frogGreen = "#4ADE80";
  const darkFrogGreen = "#16A34A";

  switch (cssKey) {
    // ==========================================
    // OUTFITS (37 items)
    // ==========================================
    case "yellow_raincoat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 15,75 C 15,55 30,48 50,48 C 70,48 85,55 85,75 L 82,82 Q 50,101 18,82 Z" fill={yellow} stroke={darkGold} strokeWidth="3" />
          <path d="M 50,48 L 50,91" stroke={darkGold} strokeWidth="2.5" />
          <circle cx="50" cy="62" r="3.5" fill="#B45309" />
          <circle cx="50" cy="74" r="3.5" fill="#B45309" />
          <path d="M 15,70 Q 5,73 10,77" stroke={darkGold} strokeWidth="3" fill="none" />
          <path d="M 85,70 Q 95,73 90,77" stroke={darkGold} strokeWidth="3" fill="none" />
        </svg>
      );
    case "blue_overalls":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 20,65 C 20,55 35,50 50,50 C 65,50 80,55 80,65 L 80,82 Q 50,101 20,82 Z" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="3" />
          <rect x="38" y="62" width="24" height="16" rx="3" fill="#1D4ED8" />
          <path d="M 20,50 L 35,66 M 80,50 L 65,66" stroke="#3B82F6" strokeWidth="6" strokeLinecap="round" />
          <circle cx="35" cy="66" r="3" fill={gold} />
          <circle cx="65" cy="66" r="3" fill={gold} />
        </svg>
      );
    case "strawberry_apron":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 30,50 L 70,50 L 65,82 Q 50,101 35,82 Z" fill={softPink} stroke={hotPink} strokeWidth="3" />
          <path d="M 42,63 Q 50,81 58,63 Q 50,58 42,63" fill={red} />
          <path d="M 45,61 Q 50,55 55,61" fill={mint} />
          <circle cx="48" cy="68" r="0.8" fill={white} />
          <circle cx="52" cy="71" r="0.8" fill={white} />
          <path d="M 30,50 Q 20,40 32,35 M 70,50 Q 80,40 68,35" stroke={hotPink} strokeWidth="2.5" fill="none" />
        </svg>
      );
    case "chick_vest":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 18,70 C 18,55 35,45 50,45 C 65,45 82,55 82,70 L 78,82 Q 50,101 22,82 Z" fill="#FEF08A" stroke="#CA8A04" strokeWidth="3" />
          <circle cx="50" cy="65" r="10" fill={yellow} stroke={darkGold} strokeWidth="1.5" />
          <circle cx="46" cy="63" r="1.5" fill="#1F2937" />
          <circle cx="54" cy="63" r="1.5" fill="#1F2937" />
          <polygon points="50,65 47,69 53,69" fill={orange} />
        </svg>
      );
    case "blue_hoodie":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 15,75 C 15,55 30,48 50,48 C 70,48 85,55 85,75 L 80,82 Q 50,101 20,82 Z" fill={blue} stroke="#0284C7" strokeWidth="3" />
          <path d="M 32,71 L 68,71 L 62,83 L 38,83 Z" fill="#0284C7" />
          <circle cx="45" cy="54" r="2" fill={white} />
          <circle cx="55" cy="54" r="2" fill={white} />
        </svg>
      );
    case "green_explorer_vest":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 15,70 C 15,55 30,45 50,45 C 70,45 85,55 85,70 L 80,82 Q 50,101 20,82 Z" fill="#A1A1AA" fillOpacity="0.1" />
          <path d="M 15,70 C 15,55 32,45 44,45 L 41,82 Q 30,95 20,82 Z" fill="#166534" stroke="#14532D" strokeWidth="3" />
          <path d="M 85,70 C 85,55 68,45 56,45 L 59,82 Q 70,95 80,82 Z" fill="#166534" stroke="#14532D" strokeWidth="3" />
          <rect x="23" y="62" width="10" height="8" rx="1" fill="#14532D" />
          <rect x="67" y="62" width="10" height="8" rx="1" fill="#14532D" />
        </svg>
      );
    case "striped_tshirt":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 17,70 C 17,55 32,48 50,48 C 68,48 83,55 83,70 L 80,82 Q 50,101 20,82 Z" fill={white} stroke={darkGray} strokeWidth="3" />
          <path d="M 18,58 Q 50,65 82,58" stroke={blue} strokeWidth="5" fill="none" />
          <path d="M 18,70 Q 50,77 82,70" stroke={blue} strokeWidth="5" fill="none" />
        </svg>
      );
    case "pink_ribbon_dress":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 22,65 C 22,55 35,46 50,46 C 65,46 78,55 78,65 L 80,82 Q 50,101 20,82 Z" fill="#F472B6" stroke="#BE185D" strokeWidth="3" />
          <path d="M 40,53 L 60,63 L 60,53 L 40,63 Z" fill={yellow} stroke={darkGold} strokeWidth="1.5" />
          <circle cx="50" cy="58" r="3" fill="#BE185D" />
        </svg>
      );
    case "cloud_pajama":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 16,70 C 16,55 30,48 50,48 C 70,48 84,55 84,70 L 80,82 Q 50,101 20,82 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="3" />
          <circle cx="34" cy="59" r="5" fill={white} />
          <circle cx="39" cy="59" r="4" fill={white} />
          <circle cx="62" cy="73" r="6" fill={white} />
          <circle cx="68" cy="73" r="5" fill={white} />
        </svg>
      );
    case "tracksuit_set":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 16,72 C 16,55 30,48 50,48 C 70,48 84,55 84,72 L 80,82 Q 50,101 20,82 Z" fill={orange} stroke="#C2410C" strokeWidth="3" />
          <path d="M 24,56 L 24,80 M 76,56 L 76,80" stroke={white} strokeWidth="3" />
        </svg>
      );
    case "rainbow_tshirt":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 16,70 C 16,55 30,48 50,48 C 70,48 84,55 84,70 L 80,82 Q 50,101 20,82 Z" fill={white} stroke={darkGray} strokeWidth="2.5" />
          <path d="M 18,56 Q 50,62 82,56" stroke={red} strokeWidth="4.5" fill="none" />
          <path d="M 18,65 Q 50,71 82,65" stroke={orange} strokeWidth="4.5" fill="none" />
          <path d="M 18,74 Q 50,80 82,74" stroke={yellow} strokeWidth="4.5" fill="none" />
        </svg>
      );
    case "carrot_farmer_outfit":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 20,68 C 20,55 35,48 50,48 C 65,48 80,55 80,68 L 80,82 Q 50,101 20,82 Z" fill="#B45309" stroke="#78350F" strokeWidth="3" />
          <path d="M 45,58 Q 50,81 55,58" fill={orange} />
          <path d="M 44,54 Q 50,50 56,54" fill={frogGreen} stroke={darkFrogGreen} strokeWidth="1" />
        </svg>
      );
    case "painter_apron":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 28,52 L 72,52 L 67,82 Q 50,101 33,82 Z" fill={softGold} stroke={darkGold} strokeWidth="2.5" />
          <circle cx="43" cy="65" r="4.5" fill={red} />
          <circle cx="58" cy="71" r="3.5" fill={blue} />
          <circle cx="48" cy="77" r="4" fill={yellow} />
        </svg>
      );
    case "milk_delivery_outfit":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 18,70 C 18,55 32,48 50,48 C 68,48 82,55 82,70 L 78,82 Q 50,101 22,82 Z" fill={white} stroke={gray} strokeWidth="3" />
          <path d="M 45,59 L 55,59 L 55,75 L 45,75 Z" fill={blue} />
          <polygon points="45,59 50,54 55,59" fill={white} stroke={blue} strokeWidth="1" />
        </svg>
      );
    case "bookworm_cape":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 15,62 C 15,50 30,42 50,42 C 70,42 85,50 85,62 L 78,82 Q 50,101 22,82 Z" fill="#854D0E" stroke="#502F0C" strokeWidth="3" />
          <circle cx="50" cy="52" r="4" fill={gold} />
        </svg>
      );
    case "choco_cookie_vest":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 18,70 C 18,55 35,46 50,46 C 65,46 82,55 82,70 L 78,82 Q 50,101 22,82 Z" fill="#78350F" stroke="#451A03" strokeWidth="3" />
          <circle cx="35" cy="59" r="2.5" fill="#451A03" />
          <circle cx="65" cy="59" r="2.5" fill="#451A03" />
          <circle cx="50" cy="70" r="3" fill="#451A03" />
          <circle cx="40" cy="80" r="2.5" fill="#451A03" />
          <circle cx="60" cy="80" r="2.5" fill="#451A03" />
        </svg>
      );
    case "mint_cardigan":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 16,72 C 16,55 30,46 50,46 C 70,46 84,55 84,72 L 80,82 Q 50,101 20,82 Z" fill="#A7F3D0" stroke="#047857" strokeWidth="3" />
          <path d="M 50,46 L 50,72 M 38,46 L 50,65 L 62,46" stroke="#047857" strokeWidth="1.8" fill="none" />
          <circle cx="50" cy="72" r="2.5" fill="#047857" />
          <circle cx="50" cy="81" r="2.5" fill="#047857" />
        </svg>
      );
    case "marine_swimsuit":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 22,65 C 22,55 35,48 50,48 C 65,48 78,55 78,65 L 75,82 Q 50,101 25,82 Z" fill="#1E3A8A" stroke="#172554" strokeWidth="3" />
          <circle cx="50" cy="63" r="3" fill={white} />
          <path d="M 50,66 L 50,78 M 43,72 L 57,72" stroke={white} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "floral_pattern_vest":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 18,70 C 18,55 32,45 50,45 C 68,45 82,55 82,70 L 78,82 Q 50,101 22,82 Z" fill={softPink} stroke="#DB2777" strokeWidth="2.5" />
          <circle cx="34" cy="58" r="3" fill={yellow} />
          <circle cx="34" cy="58" r="1.2" fill={white} />
          <circle cx="66" cy="58" r="3" fill={yellow} />
          <circle cx="66" cy="58" r="1.2" fill={white} />
          <circle cx="50" cy="73" r="4" fill={yellow} />
          <circle cx="50" cy="73" r="1.5" fill={white} />
        </svg>
      );
    case "starlight_tshirt":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 16,70 C 16,55 32,48 50,48 C 68,48 84,55 84,70 L 80,82 Q 50,101 20,82 Z" fill="#1E1B4B" stroke="#312E81" strokeWidth="3" />
          <polygon points="50,54 53,60 60,60 55,64 57,70 50,66 43,70 45,64 40,60 47,60" fill={gold} />
        </svg>
      );

    // [OUTFIT - RARE - 10]
    case "frog_raincoat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 15,72 C 15,55 30,48 50,48 C 70,48 85,72 85,72 L 80,82 Q 50,101 20,82 Z" fill={frogGreen} stroke={darkFrogGreen} strokeWidth="3" />
          <circle cx="36" cy="70" r="5" fill={white} stroke={darkFrogGreen} strokeWidth="1.5" />
          <circle cx="36" cy="70" r="2.5" fill="#111" />
          <circle cx="64" cy="70" r="5" fill={white} stroke={darkFrogGreen} strokeWidth="1.5" />
          <circle cx="64" cy="70" r="2.5" fill="#111" />
        </svg>
      );
    case "baby_space_suit":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 15,72 C 15,55 30,46 50,46 C 70,46 85,55 85,72 L 78,82 Q 50,101 22,82 Z" fill="#E2E8F0" stroke="#64748B" strokeWidth="3" />
          <rect x="36" y="55" width="28" height="20" rx="6" fill="#0284C7" stroke="#0369A1" strokeWidth="1.5" />
          <ellipse cx="44" cy="62" rx="3" ry="5" fill={white} fillOpacity="0.4" transform="rotate(-30 44 62)" />
        </svg>
      );
    case "honeybee_overalls":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 20,65 C 20,55 35,48 50,48 C 65,48 80,65 80,65 L 80,82 Q 50,101 20,82 Z" fill={yellow} stroke="#B45309" strokeWidth="3" />
          <path d="M 20,67 L 80,67" stroke="#1E293B" strokeWidth="6" />
          <path d="M 20,77 L 80,77" stroke="#1E293B" strokeWidth="6" />
        </svg>
      );
    case "rabbit_overalls_set":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 20,65 C 20,55 35,48 50,48 C 65,48 80,65 80,65 L 80,82 Q 50,101 20,82 Z" fill="#FBCFE8" stroke="#DB2777" strokeWidth="3" />
          <circle cx="50" cy="70" r="10" fill={white} stroke="#DB2777" strokeWidth="1" />
          <circle cx="47" cy="68" r="1" fill="#1E293B" />
          <circle cx="53" cy="68" r="1" fill="#1E293B" />
          <polygon points="50,70 48,72 52,72" fill="#F472B6" />
        </svg>
      );
    case "pirate_vest":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 15,70 C 15,55 30,45 50,45 C 70,45 85,55 85,70 L 80,82 Q 50,101 20,82 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="3" />
          <path d="M 40,57 L 60,73 M 60,57 L 40,73" stroke={white} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "little_wizard_robe":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 15,65 C 15,52 30,42 50,42 C 70,42 85,65 85,65 L 75,82 Q 50,101 25,82 Z" fill="#6D28D9" stroke="#4C1D95" strokeWidth="3" />
          <polygon points="50,48 52,53 58,53 54,56 56,62 50,58 44,62 46,56 42,53 48,53" fill={gold} />
        </svg>
      );
    case "lemon_chef_outfit":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 17,70 C 17,55 32,48 50,48 C 68,48 83,55 83,70 L 80,82 Q 50,101 20,82 Z" fill={softGold} stroke="#CA8A04" strokeWidth="3" />
          <circle cx="42" cy="59" r="2" fill="#CA8A04" />
          <circle cx="58" cy="59" r="2" fill="#CA8A04" />
          <circle cx="42" cy="71" r="2" fill="#CA8A04" />
          <circle cx="58" cy="71" r="2" fill="#CA8A04" />
          <path d="M 38,48 Q 50,56 62,48" stroke={orange} strokeWidth="4" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "forest_elf_tunic":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 16,68 C 16,55 30,44 50,44 C 70,44 84,55 84,68 L 81,82 Q 50,101 19,82 Z" fill="#15803D" stroke="#166534" strokeWidth="3" />
          <path d="M 50,44 Q 38,65 50,85" stroke={gold} strokeWidth="2.5" fill="none" />
        </svg>
      );
    case "dinosaur_hoodie_outfit":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 15,70 C 15,55 30,46 50,46 C 70,46 85,55 85,70 L 80,82 Q 50,101 20,82 Z" fill={frogGreen} stroke={darkFrogGreen} strokeWidth="3" />
          <polygon points="50,46 54,34 50,30 46,34" fill={orange} />
        </svg>
      );
    case "snowman_padded_jacket":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 14,70 C 14,52 28,45 50,45 C 72,45 86,52 86,70 L 80,82 Q 50,101 20,82 Z" fill={softGold} stroke={gray} strokeWidth="3.5" />
          <path d="M 15,59 Q 50,65 85,59" stroke={gray} strokeWidth="1.5" fill="none" />
          <path d="M 16,71 Q 50,77 84,71" stroke={gray} strokeWidth="1.5" fill="none" />
          <circle cx="50" cy="65" r="3" fill="#5C4033" />
          <circle cx="50" cy="76" r="3" fill="#5C4033" />
        </svg>
      );

    // [OUTFIT - EPIC - 5]
    case "rainbow_knight_armor":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 15,70 C 15,55 30,46 50,46 C 70,46 85,55 85,70 L 80,82 Q 50,101 20,82 Z" fill="url(#rainbow-armor)" stroke={gold} strokeWidth="3" />
          <path d="M 50,46 L 50,85" stroke={gold} strokeWidth="2.5" />
          <path d="M 30,65 H 70" stroke={gold} strokeWidth="2" />
          <defs>
            <linearGradient id="rainbow-armor" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF9AA2" />
              <stop offset="33%" stopColor="#E2F0CB" />
              <stop offset="66%" stopColor="#B5EAD7" />
              <stop offset="100%" stopColor="#C7CEEA" />
            </linearGradient>
          </defs>
        </svg>
      );
    case "stardust_magic_robe":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 14,64 C 14,50 28,40 50,40 C 72,40 86,50 86,64 L 75,82 Q 50,101 25,82 Z" fill="#4C1D95" stroke={purple} strokeWidth="3" />
          <polygon points="34,51 36,55 40,55 37,57 38,61 34,59 30,61 31,57 28,55 32,55" fill={white} />
          <polygon points="66,51 68,55 72,55 69,57 70,61 66,59 62,61 63,57 60,55 64,55" fill={yellow} />
          <polygon points="50,65 52,69 56,69 53,71 54,75 50,73 46,75 47,71 44,69 48,69" fill={white} />
        </svg>
      );
    case "moonlight_explorer_suit":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 15,72 C 15,55 30,45 50,45 C 70,45 85,55 85,72 L 78,82 Q 50,101 22,82 Z" fill="#1E3A8A" stroke={blue} strokeWidth="3" />
          <path d="M 46,54 A 12,12 0 1,0 58,72 A 9,9 0 1,1 46,54 Z" fill={yellow} stroke={white} strokeWidth="1" />
        </svg>
      );
    case "cloud_prince_cape":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 15,64 C 15,50 28,42 50,42 C 72,42 85,50 85,64 L 76,82 Q 50,101 24,82 Z" fill={blue} stroke={white} strokeWidth="3" />
          <circle cx="50" cy="45" r="8" fill={white} />
          <circle cx="42" cy="48" r="6" fill={white} />
          <circle cx="58" cy="48" r="6" fill={white} />
          <circle cx="50" cy="54" r="3" fill={gold} />
        </svg>
      );
    case "four_seasons_fairy_dress":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 20,65 C 20,53 35,45 50,45 C 65,45 80,53 80,65 L 85,82 Q 50,101 15,82 Z" fill="#F472B6" stroke={white} strokeWidth="2" />
          <path d="M 23,73 L 77,73 L 70,82 Q 50,101 30,82 Z" fill="#34D399" />
          <path d="M 30,82 L 70,82 L 65,85 Q 50,101 35,85 Z" fill="#F59E0B" />
          <circle cx="50" cy="53" r="4" fill={white} />
          <circle cx="50" cy="53" r="1" fill={blue} />
        </svg>
      );

    // [OUTFIT - LEGENDARY - 2]
    case "milky_way_guardian_outfit":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 14,64 C 14,50 28,40 50,40 C 72,40 86,50 86,64 L 76,82 Q 50,101 24,82 Z" fill="#1E1B4B" stroke={gold} strokeWidth="3.5" />
          <ellipse cx="50" cy="65" rx="28" ry="12" fill="none" stroke="#DB2777" strokeWidth="2" transform="rotate(-15 50 65)" />
          <polygon points="50,53 52,57 56,57 53,59 54,63 50,61 46,63 47,59 44,57 48,57" fill={white} />
        </svg>
      );
    case "golden_droplet_royal_suit":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 14,64 C 14,50 28,40 50,40 C 72,40 86,50 86,64 L 76,82 Q 50,101 24,82 Z" fill="#FCD34D" stroke={gold} strokeWidth="4" />
          <polygon points="50,45 56,55 50,65 44,55" fill={red} stroke={gold} strokeWidth="1.5" />
          <circle cx="50" cy="55" r="2.5" fill={white} />
        </svg>
      );

    // ==========================================
    // HATS (37 items)
    // ==========================================
    case "yellow_safety_helmet":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 15,70 C 15,35 32,25 50,25 C 68,25 85,35 85,70 C 85,73 80,75 50,75 C 20,75 15,73 15,70 Z" fill={yellow} stroke={darkGold} strokeWidth="3" />
          {/* Shield logo / stripe */}
          <rect x="46" y="25" width="8" height="42" rx="1.5" fill={white} />
          <path d="M 10,70 L 90,70" stroke={darkGold} strokeWidth="4.5" />
        </svg>
      );
    case "red_baseball_cap":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Dome */}
          <path d="M 20,68 C 20,38 35,28 50,28 C 65,28 80,38 80,68 Z" fill={red} stroke="#991B1B" strokeWidth="3" />
          {/* Visor brim */}
          <path d="M 72,64 Q 92,64 96,73 Q 86,77 70,72" stroke="#991B1B" strokeWidth="2.5" fill={red} />
          <circle cx="50" cy="28" r="3" fill="#991B1B" />
        </svg>
      );
    case "blue_bucket_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 24,60 C 24,35 36,30 50,30 C 64,30 76,35 76,60 Z" fill={blue} stroke={navy} strokeWidth="3" />
          {/* Flared brim */}
          <path d="M 12,70 C 24,65 50,65 88,70 L 76,60 L 24,60 Z" fill={blue} stroke={navy} strokeWidth="3" />
        </svg>
      );
    case "strawberry_stem_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Red dome */}
          <path d="M 20,68 C 20,35 35,28 50,28 C 65,28 80,35 80,68 Z" fill={red} stroke="#991B1B" strokeWidth="3" />
          {/* Green stem */}
          <rect x="47" y="16" width="6" height="13" fill={mint} />
          <path d="M 50,16 C 58,10 66,16 52,22 Z" fill={mint} stroke={darkMint} strokeWidth="0.8" />
        </svg>
      );
    case "chick_headband":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Chick floating */}
          <circle cx="50" cy="36" r="14" fill={yellow} stroke={darkGold} strokeWidth="1.5" />
          <circle cx="45" cy="33" r="1.5" fill="#111" />
          <circle cx="55" cy="33" r="1.5" fill="#111" />
          <polygon points="50,35 48,39 52,39" fill={orange} />
        </svg>
      );
    case "cloud_sleep_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Drooped long cap */}
          <path d="M 22,68 C 22,35 44,22 66,22 C 80,22 84,36 84,52 C 84,65 74,68 64,68" fill={blue} stroke={navy} strokeWidth="3" />
          <circle cx="64" cy="68" r="8" fill={white} stroke={gray} strokeWidth="1" />
        </svg>
      );
    case "green_sprout_hairpin":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 48,65 L 53,42" stroke="#502F0C" strokeWidth="3" strokeLinecap="round" />
          {/* Leaves */}
          <path d="M 53,42 C 60,32 72,38 56,44 Z" fill={frogGreen} stroke={darkFrogGreen} strokeWidth="1" />
          <path d="M 53,42 C 43,32 32,38 48,44 Z" fill={frogGreen} stroke={darkFrogGreen} strokeWidth="1" />
        </svg>
      );
    case "carrot_stem_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 30,68 C 30,50 42,42 50,42 C 58,42 70,50 70,68 Z" fill={orange} stroke="#C2410C" strokeWidth="2.5" />
          {/* Green sprouts */}
          <rect x="47" y="28" width="6" height="15" fill={mint} />
          <circle cx="50" cy="24" r="4" fill={mint} />
        </svg>
      );
    case "mint_ribbon_pin":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 30,48 L 70,60 L 70,48 L 30,60 Z" fill={mint} stroke={darkMint} strokeWidth="2.5" />
          <circle cx="50" cy="54" r="5" fill={white} stroke={darkMint} strokeWidth="1" />
        </svg>
      );
    case "heart_headband":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Bouncy hearts */}
          <path d="M 30,32 C 26,24 16,30 30,44 C 44,30 34,24 30,32 Z" fill={red} />
          <path d="M 70,32 C 66,24 56,30 70,44 C 84,30 74,24 70,32 Z" fill={red} />
        </svg>
      );
    case "star_hairpin":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="50,25 54,38 68,38 57,46 61,59 50,51 39,59 43,46 32,38 46,38" fill={gold} stroke={darkGold} strokeWidth="2" />
        </svg>
      );
    case "little_crown":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="25,65 30,45 42,55 50,35 58,55 70,45 75,65" fill={gold} stroke={darkGold} strokeWidth="2" />
          <rect x="25" y="62" width="50" height="4" fill={darkGold} />
        </svg>
      );
    case "flower_coronal":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <ellipse cx="50" cy="55" rx="35" ry="12" fill="none" stroke={darkFrogGreen} strokeWidth="2.5" />
          <circle cx="30" cy="50" r="5.5" fill={pink} />
          <circle cx="30" cy="50" r="2.2" fill={yellow} />
          <circle cx="50" cy="45" r="5.5" fill={white} />
          <circle cx="50" cy="45" r="2.2" fill={yellow} />
          <circle cx="70" cy="50" r="5.5" fill={pink} />
          <circle cx="70" cy="50" r="2.2" fill={yellow} />
        </svg>
      );
    case "cat_ears_headband":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Furry white ears with pink inside */}
          <polygon points="24,48 18,22 38,36" fill={white} stroke={gray} strokeWidth="2" />
          <polygon points="25,43 21,28 34,35" fill={pink} />
          <polygon points="76,48 82,22 62,36" fill={white} stroke={gray} strokeWidth="2" />
          <polygon points="75,43 79,28 66,35" fill={pink} />
        </svg>
      );
    case "rabbit_ears_headband":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Long floppy bunny ears */}
          <path d="M 24,46 C 18,18 36,12 34,42 Z" fill={white} stroke={gray} strokeWidth="2" />
          <path d="M 25,41 C 21,24 31,18 31,38 Z" fill={pink} />
          <path d="M 76,46 C 82,18 64,12 66,42 Z" fill={white} stroke={gray} strokeWidth="2" />
          <path d="M 75,41 C 79,24 69,18 69,38 Z" fill={pink} />
        </svg>
      );
    case "bear_ears_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 22,68 C 22,35 38,28 50,28 C 62,28 78,35 78,68 Z" fill="#854D0E" stroke="#502F0C" strokeWidth="3" />
          {/* Round ears */}
          <circle cx="25" cy="36" r="10" fill="#854D0E" stroke="#502F0C" strokeWidth="2" />
          <circle cx="25" cy="36" r="5" fill={softPink} />
          <circle cx="75" cy="36" r="10" fill="#854D0E" stroke="#502F0C" strokeWidth="2" />
          <circle cx="75" cy="36" r="5" fill={softPink} />
        </svg>
      );
    case "apple_stem_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 20,68 C 20,35 35,26 50,26 C 65,26 80,35 80,68 Z" fill={red} stroke="#991B1B" strokeWidth="3" />
          {/* Small twig leaf */}
          <rect x="47" y="15" width="6" height="13" fill="#5C4033" />
          <path d="M 50,15 C 57,8 63,14 51,20 Z" fill={mint} />
        </svg>
      );
    case "fish_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 18,65 C 18,30 32,22 50,22 C 68,22 82,30 82,65 Z" fill={blue} stroke={navy} strokeWidth="3" />
          <circle cx="36" cy="40" r="5.5" fill={white} stroke="#111" strokeWidth="1" />
          <circle cx="36" cy="40" r="2.5" fill="#111" />
          <path d="M 76,28 L 88,16 L 85,34 Z" fill={blue} stroke={navy} strokeWidth="2.5" />
        </svg>
      );
    case "book_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="12,58 50,38 88,58 50,68" fill={mint} stroke={darkMint} strokeWidth="3" />
          <path d="M 12,58 L 12,65 L 50,75 L 88,65 L 88,58" fill={white} stroke={darkMint} strokeWidth="2" />
        </svg>
      );
    case "color_pencil_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="50,18 28,68 72,68" fill={red} stroke="#991B1B" strokeWidth="3" />
          <polygon points="50,18 39,43 61,43" fill={softGold} />
          <polygon points="50,18 45,28 55,28" fill={red} />
        </svg>
      );

    // [HAT - RARE - 10]
    case "frog_crown_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <ellipse cx="50" cy="62" rx="30" ry="12" fill={frogGreen} stroke={darkFrogGreen} strokeWidth="3" />
          <polygon points="38,52 42,38 50,45 58,38 62,52" fill={gold} stroke={darkGold} strokeWidth="1.5" />
          <circle cx="38" cy="52" r="3" fill={red} />
          <circle cx="62" cy="52" r="3" fill={red} />
        </svg>
      );
    case "space_helmet":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="35" fill="none" stroke={white} strokeWidth="4" />
          <ellipse cx="50" cy="50" rx="28" ry="22" fill={blue} fillOpacity="0.25" stroke={blue} strokeWidth="2" />
          <ellipse cx="38" cy="42" rx="4" ry="8" fill={white} fillOpacity="0.45" transform="rotate(-30 38 42)" />
        </svg>
      );
    case "bee_antenna_headband":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Antennas */}
          <path d="M 38,48 Q 25,24 30,16" fill="none" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="30" cy="16" r="6" fill={gold} stroke="#B45309" strokeWidth="1.5" />
          <path d="M 62,48 Q 75,24 70,16" fill="none" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="70" cy="16" r="6" fill={gold} stroke="#B45309" strokeWidth="1.5" />
        </svg>
      );
    case "pirate_tricorn":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="12,56 50,22 88,56 50,70" fill="#78350F" stroke="#451A03" strokeWidth="3" />
          <ellipse cx="50" cy="50" rx="8" ry="6" fill={white} />
          {/* Jolly Roger water droplet */}
          <path d="M 50,47 C 54,52 57,54 57,57 A 7,7 0 1,1 43,57 C 43,54 46,52 50,47 Z" fill={blue} />
        </svg>
      );
    case "wizard_pointed_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="50,15 24,65 76,65" fill="#5B21B6" stroke="#3B0764" strokeWidth="3" />
          <ellipse cx="50" cy="65" rx="34" ry="6" fill="#3B0764" />
          <polygon points="50,34 52,38 56,38 53,40 54,44 50,42 46,44 47,40 44,38 48,38" fill={gold} />
        </svg>
      );
    case "dinosaur_hood_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 20,68 C 20,35 35,26 50,26 C 65,26 80,35 80,68 Z" fill={frogGreen} stroke={darkFrogGreen} strokeWidth="3" />
          <polygon points="35,26 40,16 45,26" fill={orange} />
          <polygon points="55,26 60,16 65,26" fill={orange} />
        </svg>
      );
    case "snowflake_bean_cap":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 22,65 C 22,35 38,28 50,28 C 62,28 78,35 78,65 Z" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="3" />
          <circle cx="50" cy="22" r="7.5" fill={white} stroke="#1D4ED8" strokeWidth="1.5" />
          {/* Tiny Snowflake icon */}
          <path d="M 50,38 L 50,56 M 41,47 L 59,47" stroke={white} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "chef_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 25,50 C 20,38 30,22 42,25 C 50,16 64,22 66,34 C 76,28 82,42 76,55 Z" fill={white} stroke={gray} strokeWidth="3" />
          <rect x="28" y="52" width="44" height="15" fill={white} stroke={gray} strokeWidth="2.5" />
        </svg>
      );
    case "explorer_camp_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 24,62 C 24,40 36,35 50,35 C 64,35 76,40 76,62 Z" fill="#D97706" stroke="#92400E" strokeWidth="3" />
          <ellipse cx="50" cy="64" rx="36" ry="6" fill="#B45309" stroke="#92400E" strokeWidth="2" />
        </svg>
      );
    case "moon_sleep_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 22,65 C 22,35 44,22 66,22 C 80,22 84,36 84,52" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="3" />
          <circle cx="84" cy="52" r="6" fill={yellow} />
        </svg>
      );

    // [HAT - EPIC - 5]
    case "rainbow_crown":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="20,62 25,40 38,52 50,28 62,52 75,40 80,62" fill="url(#rainbow-crown-grad)" stroke={gold} strokeWidth="2.5" />
          <rect x="20" y="58" width="60" height="4" fill={gold} />
          <defs>
            <linearGradient id="rainbow-crown-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF9AA2" />
              <stop offset="50%" stopColor="#FFFFD2" />
              <stop offset="100%" stopColor="#C7CEEA" />
            </linearGradient>
          </defs>
        </svg>
      );
    case "stardust_magic_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="50,12 24,65 76,65" fill="#1E1B4B" stroke={purple} strokeWidth="3" />
          <ellipse cx="50" cy="65" rx="35" ry="7" fill="#3B0764" stroke={purple} strokeWidth="1.5" />
          {/* Swirling celestial sparks */}
          <circle cx="44" cy="42" r="1.5" fill={white} />
          <circle cx="56" cy="46" r="2" fill={yellow} />
        </svg>
      );
    case "cloud_angel_halo":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full animate-bounce">
          <ellipse cx="50" cy="35" rx="28" ry="10" fill="none" stroke="#FBBF24" strokeWidth="4.5" />
          <ellipse cx="50" cy="35" rx="28" ry="10" fill="none" stroke={white} strokeWidth="1.5" />
        </svg>
      );
    case "moonlight_knight_helmet":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 22,65 C 22,35 34,26 50,26 C 66,26 78,35 78,65 Z" fill="#94A3B8" stroke="#334155" strokeWidth="3" />
          {/* Side wings */}
          <path d="M 22,46 Q 10,40 18,32" stroke="#64748B" strokeWidth="3" fill="none" />
          <path d="M 78,46 Q 90,40 82,32" stroke="#64748B" strokeWidth="3" fill="none" />
        </svg>
      );
    case "four_seasons_flower_crown":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <ellipse cx="50" cy="55" rx="34" ry="11" fill="none" stroke={gold} strokeWidth="3.5" />
          <circle cx="28" cy="51" r="6" fill={red} />
          <circle cx="50" cy="44" r="6" fill={blue} />
          <circle cx="72" cy="51" r="6" fill={orange} />
        </svg>
      );

    // [HAT - LEGENDARY - 2]
    case "milky_way_crown":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="15,62 25,32 40,48 50,18 60,48 75,32 85,62" fill="#1E1B4B" stroke={gold} strokeWidth="3.5" />
          <ellipse cx="50" cy="52" rx="38" ry="6" fill="none" stroke="#DB2777" strokeWidth="2.5" />
          <circle cx="50" cy="18" r="4" fill={white} />
        </svg>
      );
    case "golden_droplet_crown":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="15,62 25,30 40,48 50,15 60,48 75,30 85,62" fill="url(#gold-crown-grad)" stroke="#CA8A04" strokeWidth="3.5" />
          <circle cx="50" cy="15" r="5.5" fill={red} stroke={gold} strokeWidth="1.5" />
          <rect x="15" y="58" width="70" height="5" fill={gold} />
          <defs>
            <linearGradient id="gold-crown-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFE082" />
              <stop offset="100%" stopColor="#FFA000" />
            </linearGradient>
          </defs>
        </svg>
      );

    // ==========================================
    // FACE DECORATIONS (37 items)
    // ==========================================
    case "sunglasses":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="34" cy="50" r="14" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
          <circle cx="66" cy="50" r="14" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
          <path d="M 46,46 Q 50,42 54,46" stroke="#0F172A" strokeWidth="4.5" fill="none" />
          <ellipse cx="28" cy="44" rx="3" ry="7" fill={white} fillOpacity="0.4" transform="rotate(-28 28 44)" />
          <ellipse cx="60" cy="44" rx="3" ry="7" fill={white} fillOpacity="0.4" transform="rotate(-28 60 44)" />
        </svg>
      );
    case "round_glasses":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="34" cy="50" r="12" fill="none" stroke="#1E293B" strokeWidth="3" />
          <circle cx="66" cy="50" r="12" fill="none" stroke="#1E293B" strokeWidth="3" />
          <path d="M 44,50 Q 50,46 56,50" stroke="#1E293B" strokeWidth="3" fill="none" />
        </svg>
      );
    case "heart_glasses":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 34,58 L 24,46 A 8,8 0 0 1 34,36 A 8,8 0 0 1 44,46 Z" fill="none" stroke={hotPink} strokeWidth="3.5" />
          <path d="M 66,58 L 56,46 A 8,8 0 0 1 66,36 A 8,8 0 0 1 76,46 Z" fill="none" stroke={hotPink} strokeWidth="3.5" />
          <path d="M 43,46 Q 50,43 57,46" stroke={hotPink} strokeWidth="3" fill="none" />
        </svg>
      );
    case "pink_blush":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-80">
          <circle cx="15" cy="58" r="11" fill="#FFA2B6" />
          <circle cx="85" cy="58" r="11" fill="#FFA2B6" />
        </svg>
      );
    case "little_bandage":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <g transform="translate(18, 54) rotate(22)">
            <rect x="-18" y="-7" width="36" height="14" rx="3" fill="#FFE4C4" stroke="#B45309" strokeWidth="1.5" />
            <rect x="-5" y="-5" width="10" height="10" fill={white} />
          </g>
        </svg>
      );
    case "heart_sticker":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 22,54 C 18,48 10,52 22,64 C 34,52 26,48 22,54 Z" fill={hotPink} />
        </svg>
      );
    case "star_sticker":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="20,44 23,50 30,51 25,55 26,62 20,58 14,62 15,55 10,51 17,50" fill={gold} stroke="#B45309" strokeWidth="1" />
        </svg>
      );
    case "cat_whiskers":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" stroke={darkGray} strokeWidth="2.5" strokeLinecap="round">
          <line x1="5" y1="46" x2="25" y2="50" />
          <line x1="5" y1="54" x2="25" y2="54" />
          <line x1="5" y1="62" x2="25" y2="58" />
          <line x1="95" y1="46" x2="75" y2="50" />
          <line x1="95" y1="54" x2="75" y2="54" />
          <line x1="95" y1="62" x2="75" y2="58" />
        </svg>
      );
    case "rabbit_teeth":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="42" y="66" width="7" height="10" fill={white} stroke={darkGray} strokeWidth="1.5" />
          <rect x="51" y="66" width="7" height="10" fill={white} stroke={darkGray} strokeWidth="1.5" />
        </svg>
      );
    case "choco_stained_lips":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="34" cy="65" r="4.5" fill="#5C4033" />
          <path d="M 44,65 Q 50,68 56,65" stroke="#5C4033" strokeWidth="2.5" />
        </svg>
      );
    case "milk_mustache":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 32,58 Q 50,46 68,58" stroke={white} strokeWidth="8.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "petal_cheek_sticker":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 20,54 C 18,48 10,50 18,58 C 26,62 24,56 20,54 Z" fill="#F472B6" />
          <path d="M 80,54 C 78,48 70,50 78,58 C 86,62 84,56 80,54 Z" fill="#F472B6" />
        </svg>
      );
    case "tear_drop_sticker":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full animate-pulse">
          <path d="M 28,52 C 28,52 32,58 28,62 C 24,62 24,58 28,52 Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="1" />
        </svg>
      );
    case "rainbow_face_painting":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 10,54 Q 50,62 90,54" stroke={red} strokeWidth="2" fill="none" />
          <path d="M 10,57 Q 50,65 90,57" stroke={yellow} strokeWidth="2" fill="none" />
          <path d="M 10,60 Q 50,68 90,60" stroke={blue} strokeWidth="2" fill="none" />
        </svg>
      );
    case "little_freckles":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" fill="#CA8A04">
          <circle cx="22" cy="52" r="1.5" />
          <circle cx="26" cy="55" r="1.2" />
          <circle cx="18" cy="56" r="1.5" />
          <circle cx="78" cy="52" r="1.5" />
          <circle cx="74" cy="55" r="1.2" />
          <circle cx="82" cy="56" r="1.5" />
        </svg>
      );
    case "blue_sunglasses":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="18" y="44" width="28" height="20" rx="4" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2" />
          <rect x="54" y="44" width="28" height="20" rx="4" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2" />
          <path d="M 44,52 L 56,52" stroke="#1D4ED8" strokeWidth="4.5" />
        </svg>
      );
    case "yellow_sunglasses":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="18" y="44" width="28" height="20" rx="4" fill={yellow} stroke={darkGold} strokeWidth="2" />
          <rect x="54" y="44" width="28" height="20" rx="4" fill={yellow} stroke={darkGold} strokeWidth="2" />
          <path d="M 44,52 L 56,52" stroke={darkGold} strokeWidth="4.5" />
        </svg>
      );
    case "smiley_mouth_sticker":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 40,64 Q 50,75 60,64" stroke={orange} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "lightning_bolt_sticker":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="22,46 12,54 18,54 14,64 24,54 18,54" fill={yellow} stroke={darkGold} strokeWidth="1" />
        </svg>
      );
    case "strawberry_cheek_sticker":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="20" cy="54" r="5" fill={red} />
          <polygon points="20,49 18,47 22,47" fill={mint} />
        </svg>
      );
    case "cloud_cheek_sticker":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="20" cy="54" r="5" fill={white} />
          <circle cx="24" cy="54" r="4.2" fill={white} />
        </svg>
      );
    case "color_pencil_doodle":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" stroke={hotPink} strokeWidth="2" strokeLinecap="round">
          <line x1="16" y1="52" x2="26" y2="58" />
          <line x1="20" y1="48" x2="28" y2="54" />
        </svg>
      );

    // [FACE - RARE - 10]
    case "starlight_glasses":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="34,35 37,44 47,44 39,50 42,59 34,53 26,59 29,50 21,44 31,44" fill="none" stroke={gold} strokeWidth="2.5" />
          <polygon points="66,35 69,44 79,44 71,50 74,59 66,53 58,59 61,50 53,44 63,44" fill="none" stroke={gold} strokeWidth="2.5" />
          <line x1="43" y1="48" x2="57" y2="48" stroke={gold} strokeWidth="3.5" />
        </svg>
      );
    case "frog_blush":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-80">
          <circle cx="16" cy="56" r="10" fill={frogGreen} />
          <circle cx="84" cy="56" r="10" fill={frogGreen} />
        </svg>
      );
    case "bee_stripe_painting":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" stroke={yellow} strokeWidth="4.5">
          <line x1="10" y1="50" x2="26" y2="56" />
          <line x1="11" y1="56" x2="25" y2="62" opacity="0.5" />
        </svg>
      );
    case "pirate_eyepatch":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Eyepatch strap and patch */}
          <line x1="12" y1="36" x2="88" y2="56" stroke="#1E293B" strokeWidth="3" />
          <circle cx="34" cy="48" r="13" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
        </svg>
      );
    case "crystal_magic_glasses":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="34,38 45,46 34,54 23,46" fill={purple} fillOpacity="0.4" stroke={darkPurple} strokeWidth="2" />
          <polygon points="66,38 77,46 66,54 55,46" fill={purple} fillOpacity="0.4" stroke={darkPurple} strokeWidth="2" />
          <line x1="44" y1="46" x2="56" y2="46" stroke={darkPurple} strokeWidth="3" />
        </svg>
      );
    case "dinosaur_teeth_sticker":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="40,60 43,68 46,60" fill={white} stroke={darkGray} strokeWidth="1" />
          <polygon points="54,60 57,68 60,60" fill={white} stroke={darkGray} strokeWidth="1" />
        </svg>
      );
    case "snowflake_cheek_sticker":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 22,46 L 22,64 M 13,55 L 31,55 M 15,48 L 29,62 M 15,62 L 29,48" stroke={blue} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "half_moon_monocle":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="66" cy="48" r="11" fill="none" stroke={gold} strokeWidth="2.5" />
          <path d="M 66,59 Q 60,78 40,80" fill="none" stroke={gold} strokeWidth="1.5" />
        </svg>
      );
    case "explorer_goggles":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <ellipse cx="32" cy="48" rx="12" ry="10" fill="#7DD3FC" stroke="#92400E" strokeWidth="2.5" />
          <ellipse cx="68" cy="48" rx="12" ry="10" fill="#7DD3FC" stroke="#92400E" strokeWidth="2.5" />
          <line x1="42" y1="48" x2="58" y2="48" stroke="#92400E" strokeWidth="4.5" />
        </svg>
      );
    case "fairy_glitter_blush":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" fill={pink}>
          <circle cx="16" cy="54" r="2" />
          <circle cx="21" cy="50" r="1.5" />
          <circle cx="24" cy="56" r="1" />
          <polygon points="12,58 13.5,60 16,60 14,61 14.5,63 12,61.5" />
        </svg>
      );

    // [FACE - EPIC - 5]
    case "rainbow_sunglasses":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="12,44 88,44 82,64 18,64" fill="url(#rainbow-glass-grad)" stroke={gold} strokeWidth="2.5" />
          <path d="M 44,48 L 56,48" stroke={gold} strokeWidth="3" />
          <defs>
            <linearGradient id="rainbow-glass-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={red} />
              <stop offset="25%" stopColor={orange} />
              <stop offset="50%" stopColor={yellow} />
              <stop offset="75%" stopColor={mint} />
              <stop offset="100%" stopColor={blue} />
            </linearGradient>
          </defs>
        </svg>
      );
    case "stardust_face_painting":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Glowing galaxy stripes under eyes */}
          <path d="M 12,50 Q 50,65 88,50" stroke={purple} strokeWidth="4" fill="none" opacity="0.6" />
          <circle cx="34" cy="54" r="1.5" fill={white} />
          <circle cx="66" cy="54" r="1.5" fill={white} />
        </svg>
      );
    case "moonlight_knight_mask":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 14,48 C 14,48 28,34 50,48 C 72,34 86,48 86,48 L 76,64 L 24,64 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
          <circle cx="34" cy="56" r="3" fill="#1e293b" />
          <circle cx="66" cy="56" r="3" fill="#1e293b" />
        </svg>
      );
    case "cloud_angel_blush":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-80">
          <ellipse cx="20" cy="55" rx="12" ry="7" fill={white} />
          <ellipse cx="80" cy="55" rx="12" ry="7" fill={white} />
        </svg>
      );
    case "four_seasons_petal_decoration":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="16" cy="54" r="3" fill={pink} />
          <circle cx="21" cy="58" r="3.2" fill={mint} />
          <circle cx="84" cy="54" r="3" fill={pink} />
          <circle cx="79" cy="58" r="3.2" fill={mint} />
        </svg>
      );

    // [FACE - LEGENDARY - 2]
    case "milky_way_aurora_mask":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 14,46 Q 50,30 86,46 L 76,66 Q 50,75 24,66 Z" fill="url(#aurora-mask-grad)" stroke={gold} strokeWidth="2.5" />
          <defs>
            <linearGradient id="aurora-mask-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4C1D95" />
              <stop offset="50%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>
        </svg>
      );
    case "golden_droplet_face_jewel":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Forehead Bindi: Gold diamond container */}
          <polygon points="50,37 55.5,44 50,51 44.5,44" fill={gold} />
          {/* Inner Red diamond */}
          <polygon points="50,39.5 53.2,44 50,48.5 46.8,44" fill={red} />
          {/* Center White light point */}
          <circle cx="50" cy="44" r="1.3" fill={white} />

          {/* Temples flanking the eyes */}
          <circle cx="25" cy="43.5" r="2.5" fill={gold} />
          <circle cx="75" cy="43.5" r="2.5" fill={gold} />
        </svg>
      );

    // ==========================================
    // SPECIAL - SANRIO FEELING SERIES (20 items)
    // ==========================================
    case "special_sanrio_cat_ears":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Left Cat Ear */}
          <path d="M 24,46 C 21,37 22,29 28,29 C 34,29 37,36 38,40" fill={white} stroke="#000000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 26,42 C 24,38 25,33 28,33 C 31,33 33,37 34,39" fill={softPink} />

          {/* Right Cat Ear */}
          <path d="M 62,39 C 63,33 66,28 72,28 C 77,28 78,35 77,44" fill={white} stroke="#000000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 65,37 C 66,33 68,31 71,31 C 74,31 75,34 75,39" fill={softPink} />

          {/* Cute Hello Kitty Big Red Ribbon on the right side */}
          <g id="kitty-ribbon">
            {/* Left Ribbon Wing */}
            <path d="M 61,41 C 54,30 45,34 47,45 C 49,53 57,48 61,41 Z" fill={red} stroke="#000000" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 52,38 Q 54,41 52,43" fill="none" stroke="#000000" strokeWidth="1.8" strokeLinecap="round" />

            {/* Right Ribbon Wing */}
            <path d="M 67,42 C 74,31 83,35 81,46 C 79,54 71,49 67,42 Z" fill={red} stroke="#000000" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 76,39 Q 74,42 76,44" fill="none" stroke="#000000" strokeWidth="1.8" strokeLinecap="round" />

            {/* Center Knot Circle */}
            <circle cx="64" cy="42" r="6.5" fill={red} stroke="#000000" strokeWidth="2.2" />
          </g>
        </svg>
      );
    case "special_sanrio_bunny_hood":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Ears first so they render behind the hood */}
          {/* Left standing ear */}
          <path d="M 23,38 C 12,24 16,5 29,5 C 41,5 40,24 37,38 Z" fill="#FF8EAD" stroke="#5E2312" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 27,33 C 20,22 22,9 29,9 C 36,9 35,24 33,33 Z" fill="#FFE2EB" stroke="#5E2312" strokeWidth="1.2" />

          {/* Right standing ear */}
          <path d="M 63,38 C 60,24 59,5 71,5 C 84,5 88,24 77,38 Z" fill="#FF8EAD" stroke="#5E2312" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 67,33 C 65,24 64,9 71,9 C 78,9 80,22 73,33 Z" fill="#FFE2EB" stroke="#5E2312" strokeWidth="1.2" />

          {/* Main pink hood dome utilizing winding hole so droplet's face can be seen */}
          <path 
            d="M 50 18 C 70 42, 84 55, 84 72 A 34 34 0 0 1 16 72 C 16 55, 30 42, 50 18 Z M 50,45 A 23,17 0 1 0 50,79 A 23,17 0 1 0 50,45 Z" 
            fill="#FF8EAD" 
            stroke="#5E2312" 
            strokeWidth="2.2" 
            fillRule="evenodd" 
            strokeLinejoin="round" 
          />

          {/* Face-opening highlight outline */}
          <ellipse cx="50" cy="62" rx="23" ry="17" fill="none" stroke="#5E2312" strokeWidth="2.2" />

          {/* My Melody's sweet pink ribbon bow on her left ear base */}
          <g>
            {/* Left wing */}
            <path d="M 30,36 C 20,28 14,36 22,44 C 26,48 30,42 30,36" fill="#FF7F9F" stroke="#5E2312" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M 23,37 Q 30,40 27,42" fill="none" stroke="#5E2312" strokeWidth="1.5" strokeLinecap="round" />

            {/* Right wing */}
            <path d="M 34,38 C 44,30 50,38 42,46 C 38,50 34,44 34,38" fill="#FF7F9F" stroke="#5E2312" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M 41,41 Q 34,42 37,45" fill="none" stroke="#5E2312" strokeWidth="1.5" strokeLinecap="round" />

            {/* Center knot */}
            <circle cx="32" cy="40.5" r="4.5" fill="#FF7F9F" stroke="#5E2312" strokeWidth="2.2" />
          </g>

          {/* Sweet little hood tie flaps wrapping beneath her chin */}
          <path d="M 24,75 C 22,86 44,92 46,80 Q 50,78 54,80 C 56,92 78,86 76,75" fill="#FF8EAD" stroke="#5E2312" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "special_sanrio_mischief_ears":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Pointy devil horns/ears first so they render behind */}
          {/* Left Ear */}
          <g>
            <path d="M 37,24 L 18,14 C 18,14 18,28 22,35 Z" fill="#3B234E" stroke="#1A0A26" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="18" cy="14" r="3.2" fill="#C084FC" stroke="#1A0A26" strokeWidth="2.2" />
          </g>
          {/* Right Ear */}
          <g>
            <path d="M 63,24 L 82,14 C 82,14 82,28 78,35 Z" fill="#3B234E" stroke="#1A0A26" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="82" cy="14" r="3.2" fill="#C084FC" stroke="#1A0A26" strokeWidth="2.2" />
          </g>

          {/* Deep Purple Hood with a custom skull-face cutout matching Kuromi's downward V point forehead */}
          <path 
            d="M 50 18 C 70 42, 84 55, 84 72 A 34 34 0 0 1 16 72 C 16 55, 30 42, 50 18 Z M 50,48 C 45,43 38,44 27,58 C 23,72 38,79 50,79 C 62,79 77,72 73,58 C 62,44 55,43 50,48 Z" 
            fill="#3B234E" 
            stroke="#1A0A26" 
            strokeWidth="2.2" 
            fillRule="evenodd" 
            strokeLinejoin="round" 
          />

          {/* Cutout Highlight Stroke */}
          <path d="M 50,48 C 45,43 38,44 27,58 C 23,72 38,79 50,79 C 62,79 77,72 73,58 C 62,44 55,43 50,48 Z" fill="none" stroke="#1A0A26" strokeWidth="2.2" strokeLinejoin="round" />

          {/* Lilac skull bindi emblem right on her forehead */}
          <g>
            {/* Main Skull Path */}
            <path d="M 43.5,38 C 43.5,34 46,31 50,31 C 54,31 56.5,34 56.5,38 C 56.5,41.5 54,42.5 53.5,42.5 L 53.5,45 C 53.5,46 46.5,46 46.5,45 L 46.5,42.5 C 46,42.5 43.5,41.5 43.5,38 Z" fill="#D1A5FF" stroke="#1A0A26" strokeWidth="1.5" strokeLinejoin="round" />
            {/* Teeth dividing strokes */}
            <line x1="48.5" y1="42.5" x2="48.5" y2="45" stroke="#1A0A26" strokeWidth="1.2" />
            <line x1="51.5" y1="42.5" x2="51.5" y2="45" stroke="#1A0A26" strokeWidth="1.2" />
            {/* Skull Eyes */}
            <circle cx="47.5" cy="37.5" r="1.3" fill="#1A0A26" />
            <circle cx="52.5" cy="37.5" r="1.3" fill="#1A0A26" />
          </g>

          {/* Autograph details - Kuromi sweet badge logo */}
          <text x="59" y="42" fill="#1A0A26" fontSize="3.5" fontWeight="900" fontFamily="sans-serif" transform="rotate(12 59 42)">Kuromi</text>

          {/* Jester collar nodes: 5 points with miniature purple bells radiating out */}
          {/* Point 1 (leftmost) */}
          <g>
            <path d="M 23,74 L 15,79 L 27,78 Z" fill="#3B234E" stroke="#1A0A26" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="15" cy="79" r="2.8" fill="#C084FC" stroke="#1A0A26" strokeWidth="2.2" />
          </g>
          {/* Point 2 */}
          <g>
            <path d="M 28,77 L 35,89 L 41,79 Z" fill="#3B234E" stroke="#1A0A26" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="35" cy="89" r="2.8" fill="#C084FC" stroke="#1A0A26" strokeWidth="2.2" />
          </g>
          {/* Point 3 */}
          <g>
            <path d="M 42,79 L 50,85 L 58,79 Z" fill="#3B234E" stroke="#1A0A26" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="50" cy="85" r="2.8" fill="#C084FC" stroke="#1A0A26" strokeWidth="2.2" />
          </g>
          {/* Point 4 */}
          <g>
            <path d="M 59,79 L 65,89 L 72,77 Z" fill="#3B234E" stroke="#1A0A26" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="65" cy="89" r="2.8" fill="#C084FC" stroke="#1A0A26" strokeWidth="2.2" />
          </g>
          {/* Point 5 (rightmost) */}
          <g>
            <path d="M 73,78 L 85,79 L 77,74 Z" fill="#3B234E" stroke="#1A0A26" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="85" cy="79" r="2.8" fill="#C084FC" stroke="#1A0A26" strokeWidth="2.2" />
          </g>
        </svg>
      );
    case "special_sanrio_puppy_ears":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Floppy puppy ears hanging down */}
          <path d="M 24,64 C 12,64 10,96 20,96 C 26,96 28,79 28,68 Z" fill="#BAE6FD" stroke="#38BDF8" strokeWidth="2.5" />
          <path d="M 76,64 C 88,64 90,96 80,96 C 74,96 72,79 72,68 Z" fill="#BAE6FD" stroke="#38BDF8" strokeWidth="2.5" />
        </svg>
      );
    case "special_sanrio_pudding_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Floppy brown dog ears draped down either side of the head */}
          <path d="M 33,28 C 24,25 10,38 8,56 C 6,70 18,74 24,68 C 30,62 31,48 31,34 Z" fill="#DF9F28" stroke="#3A2012" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 67,28 C 76,25 90,38 92,56 C 94,70 82,74 76,68 C 70,62 69,48 69,34 Z" fill="#DF9F28" stroke="#3A2012" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

          {/* Classic Pompompurin chocolate brown beret on top */}
          <path d="M 30,26 C 30,19 40,16 50,16 C 60,16 70,19 70,26 C 70,33 60,34 50,34 C 40,34 30,33 30,26 Z" fill="#54311F" stroke="#3A2012" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Tiny beret stem */}
          <path d="M 50,16 C 48,11 52,11 52,16 Z" fill="#54311F" stroke="#3A2012" strokeWidth="2.2" strokeLinejoin="round" />

          {/* Under-chin pink bow collar with a caramel pudding central charm */}
          <g>
            {/* Collar wrapping behind pudding */}
            <path d="M 36,75 C 42,75 48,79 50,76 C 52,79 58,75 64,75" fill="none" stroke="#F48FB1" strokeWidth="3" strokeLinecap="round" />
            {/* Left and right elegant ribbons */}
            <ellipse cx="43" cy="77" rx="6" ry="4.5" fill="#F48FB1" stroke="#3A2012" strokeWidth="1.8" />
            <ellipse cx="57" cy="77" rx="6" ry="4.5" fill="#F48FB1" stroke="#3A2012" strokeWidth="1.8" />
            {/* Ribbon dangling tails */}
            <path d="M 42,80 L 39,85 Q 43,84 43,80" fill="#F48FB1" stroke="#3A2012" strokeWidth="1.5" />
            <path d="M 58,80 L 61,85 Q 57,84 57,80" fill="#F48FB1" stroke="#3A2012" strokeWidth="1.5" />
            
            {/* Custard pudding charm in the center */}
            <path d="M 46,80 L 54,80 L 52.5,74 L 47.5,74 Z" fill="#FFEB3B" stroke="#3A2012" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M 47.5,74 L 52.5,74 L 51.5,72 L 48.5,72 Z" fill="#54311F" stroke="#3A2012" strokeWidth="1.2" strokeLinejoin="round" />
          </g>
        </svg>
      );
    case "special_sanrio_frog_hood":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Green hood base wrapping */}
          <path d="M 24,68 Q 50,54 76,68" fill="none" stroke={frogGreen} strokeWidth="8" strokeLinecap="round" />
          {/* Frog Big Eyes */}
          <circle cx="33" cy="56" r="7" fill={white} stroke={darkFrogGreen} strokeWidth="2" />
          <circle cx="33" cy="56" r="3" fill="#111827" />
          <circle cx="67" cy="56" r="7" fill={white} stroke={darkFrogGreen} strokeWidth="2" />
          <circle cx="67" cy="56" r="3" fill="#111827" />
          {/* Pink round frog cheeks */}
          <ellipse cx="28" cy="70" rx="3.5" ry="2" fill={pink} />
          <ellipse cx="72" cy="70" rx="3.5" ry="2" fill={pink} />
        </svg>
      );
    case "special_sanrio_bear_vest":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Brownish-beige simple vest */}
          <path d="M 17,72 C 17,56 32,48 50,48 C 68,48 83,56 83,72 L 80,82 Q 50,101 20,82 Z" fill="#EDD8C4" stroke="#A78BFA" strokeWidth="3" />
          {/* Bear muzzle center decorative plate */}
          <ellipse cx="50" cy="68" rx="8" ry="6" fill={white} />
          {/* Bear mini nose */}
          <polygon points="50,65 48,63 52,63" fill="#5C4033" />
          <path d="M 50,65 Q 50,68 48,68 M 50,65 Q 50,68 52,68" stroke="#5C4033" strokeWidth="1.5" fill="none" />
        </svg>
      );
    case "special_sanrio_strawberry_dress":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Pastel Red skirt/gown */}
          <path d="M 16,74 C 16,56 30,50 50,50 C 70,50 84,56 84,74 L 81,83 Q 50,101 19,83 Z" fill="#FDA4AF" stroke="#F43F5E" strokeWidth="3" />
          {/* Tiny strawberries decors */}
          <circle cx="34" cy="65" r="2.5" fill="#E11D48" />
          <polygon points="33,62 35,62 34,60" fill={mint} />
          <circle cx="66" cy="65" r="2.5" fill="#E11D48" />
          <polygon points="65,62 67,62 66,60" fill={mint} />
          {/* White middle aprons */}
          <path d="M 40,50 C 40,68 60,68 60,50 Z" fill={white} />
          <circle cx="50" cy="54" r="2" fill="#E11D48" />
        </svg>
      );
    case "special_sanrio_mint_cape":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Rounded scalloped cloud design cape */}
          <path d="M 18,68 C 18,52 32,46 50,46 C 68,46 82,52 82,68 C 82,76 75,76 68,76 C 61,76 56,76 50,76 C 44,76 39,76 32,76 C 25,76 18,76 18,68 Z" fill="#A7F3D0" stroke="#059669" strokeWidth="3" />
          {/* Center tiny bow ribbon */}
          <circle cx="50" cy="51" r="3.5" fill="#F472B6" />
          <ellipse cx="44" cy="51" rx="4" ry="2.5" fill="#F472B6" />
          <ellipse cx="56" cy="51" rx="4" ry="2.5" fill="#F472B6" />
        </svg>
      );
    case "special_sanrio_pink_blush":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-80">
          {/* Soft pink heart blush shapes placed beautifully on cheeks */}
          <path d="M 18,56 C 14,50 22,46 22,54 C 22,46 30,50 26,56 L 22,60 Z" fill="#F472B6" />
          <path d="M 82,56 C 78,50 86,46 86,54 C 86,46 94,50 90,56 L 86,60 Z" fill="#F472B6" />
        </svg>
      );
    case "special_sanrio_star_glasses":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Pastel Purple connecting bridge */}
          <rect x="36" y="52" width="28" height="3.5" fill="#C084FC" />
          {/* Star Left Frame */}
          <polygon points="26,42 29,48 35,49 31,54 32,60 26,57 20,60 21,54 17,49 23,48" fill="none" stroke="#C084FC" strokeWidth="3" />
          {/* Star Right Frame */}
          <polygon points="74,42 77,48 83,49 79,54 80,60 74,57 68,60 69,54 65,49 71,48" fill="none" stroke="#C084FC" strokeWidth="3" />
        </svg>
      );
    case "special_sanrio_cherry_pin":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Double cherry ornament on top-right hair corner */}
          <path d="M 66,54 Q 74,44 80,54" stroke="#10B981" strokeWidth="2" fill="none" />
          <circle cx="66" cy="56" r="5" fill="#EF4444" />
          <circle cx="80" cy="56" r="5" fill="#EF4444" />
          {/* Pink decoration bow */}
          <path d="M 73,47 Q 73,40 70,43 Q 73,47 73,47 Z" fill="#F472B6" />
          <path d="M 73,47 Q 73,40 76,43 Q 73,47 73,47 Z" fill="#F472B6" />
          <circle cx="73" cy="47" r="2.2" fill="#FDF8F3" />
        </svg>
      );
    case "special_sanrio_pastel_scarf":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Scarf wrapped around neck line */}
          <path d="M 28,49 L 72,49 L 68,58 L 32,58 Z" fill="#93C5FD" stroke="#2563EB" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Scarf tail hanging down left-center */}
          <path d="M 33,56 L 43,56 L 40,78 L 31,76 Z" fill="#3B82F6" stroke="#2563EB" strokeWidth="2.5" />
          {/* Yellow stripes on scarf tail */}
          <rect x="33" y="62" width="8" height="3.5" fill="#FDE047" />
          <rect x="32" y="70" width="8" height="3.5" fill="#FDE047" />
        </svg>
      );
    case "special_sanrio_purple_eyepatch":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Eye band strap */}
          <path d="M 12,48 Q 50,44 88,48" stroke="#6D28D9" strokeWidth="2.5" fill="none" />
          {/* Playful Purple Patch */}
          <rect x="18" y="40" width="18" height="18" rx="4" fill="#8B5CF6" stroke="#6D28D9" strokeWidth="2.5" />
          {/* Cross/x mark in hot pink on top */}
          <line x1="23" y1="45" x2="31" y2="53" stroke={hotPink} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="31" y1="45" x2="23" y2="53" stroke={hotPink} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "special_sanrio_cinnamon_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Soft wavy sky blue muffin cloud hat */}
          <path d="M 24,68 L 76,68 C 76,60 70,50 50,50 C 30,50 24,60 24,68 Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" />
          {/* Side cloud puff ears */}
          <circle cx="21" cy="62" r="7" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
          <circle cx="79" cy="62" r="7" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
          {/* Little pastry curl pattern inside */}
          <path d="M 44,58 Q 50,54 56,58" stroke="#0284C7" strokeWidth="2" fill="none" />
        </svg>
      );
    case "special_sanrio_melody_hood":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Rich hot pink decorative hood base */}
          <path d="M 18,74 C 18,52 30,48 50,48 C 70,48 82,52 82,74 L 79,83 Q 50,101 21,83 Z" fill="#F472B6" stroke="#BE185D" strokeWidth="3" />
          {/* Gigantic yellow-gold heart ribbon under chin */}
          <path d="M 50,58 L 44,52 Q 35,46 42,56 L 50,65 L 58,56 Q 65,46 56,52 Z" fill="#FACC15" stroke="#D97706" strokeWidth="2" />
        </svg>
      );
    case "special_sanrio_cat_whiskers":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Playful whiskers stickers */}
          <line x1="14" y1="52" x2="26" y2="50" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="13" y1="56" x2="25" y2="55" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="15" y1="60" x2="27" y2="60" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
          
          <line x1="86" y1="52" x2="74" y2="50" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="87" y1="56" x2="75" y2="55" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="85" y1="60" x2="73" y2="60" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "special_sanrio_star_pudding":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Yellow star cheeks decal and dessert style sticker */}
          <polygon points="20,48 22,53 27,54 23,57 24,62 20,59 16,62 17,57 13,54 18,53" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.2" />
          <polygon points="80,48 82,53 87,54 83,57 84,62 80,59 76,62 77,57 73,54 78,53" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.2" />
          {/* Drop of whipped cream */}
          <circle cx="23" cy="56" r="1.5" fill={white} />
          <circle cx="77" cy="56" r="1.5" fill={white} />
        </svg>
      );
    case "special_sanrio_animal_pajama":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Pastel animal-print pajamas */}
          <path d="M 16,74 C 16,56 30,50 50,50 C 70,50 84,56 84,74 L 81,83 Q 50,101 19,83 Z" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="3" />
          {/* Hearts, stars, mini polka-dots print */}
          <circle cx="30" cy="62" r="2.5" fill="#FDA4AF" />
          <circle cx="70" cy="62" r="2.5" fill="#FED7AA" />
          <circle cx="50" cy="74" r="2.5" fill="#A7F3D0" />
          <circle cx="40" cy="66" r="2" fill="#F3E8FF" />
          <circle cx="60" cy="66" r="2" fill="#F3E8FF" />
        </svg>
      );
    case "special_sanrio_ribbon_crown":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Floating crown arches */}
          <polygon points="40,63 44,49 50,56 56,49 60,63" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" strokeLinejoin="miter" />
          {/* Jewels */}
          <circle cx="44" cy="49" r="1.5" fill={pink} />
          <circle cx="50" cy="56" r="1.5" fill={pink} />
          <circle cx="56" cy="49" r="1.5" fill={pink} />
        </svg>
      );

    // ==========================================
    // SPECIAL - SUMMER SERIES (20 items)
    // ==========================================
    case "special_summer_watermelon_suit":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Watermelon red inner slice swimwear */}
          <path d="M 16,74 C 16,56 30,50 50,50 C 70,50 84,56 84,74 L 81,83 Q 50,101 19,83 Z" fill="#F43F5E" stroke="#10B981" strokeWidth="4" />
          {/* Green side belts */}
          <ellipse cx="14" cy="65" rx="3" ry="5" fill="#047857" />
          <ellipse cx="86" cy="65" rx="3" ry="5" fill="#047857" />
          {/* Watermelon seeds inside */}
          <ellipse cx="40" cy="64" rx="1" ry="1.8" fill="#1E2937" />
          <ellipse cx="60" cy="64" rx="1" ry="1.8" fill="#1E2937" />
          <ellipse cx="50" cy="73" rx="1" ry="1.8" fill="#1E2937" />
        </svg>
      );
    case "special_summer_wave_tube":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Rounded beach swim tube circling bottom part */}
          <path d="M 12,70 C 12,56 88,56 88,70 C 88,84 12,84 12,70 Z" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="4.5" />
          {/* White wave lines on the tube */}
          <path d="M 20,70 Q 30,62 40,70 Q 50,78 60,70 Q 70,62 80,70" stroke={white} strokeWidth="3" fill="none" />
        </svg>
      );
    case "special_summer_duck_tube":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Yellow rings */}
          <path d="M 15,70 C 15,56 85,56 85,70 C 85,84 15,84 15,70 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="4" />
          {/* Duck neck & head extending out on left side */}
          <path d="M 24,70 L 24,52 C 24,46 32,46 32,52 L 32,70" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          <ellipse cx="28" cy="49" rx="5" ry="5" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          {/* Orange beak */}
          <polygon points="19,48 24,46 24,52" fill="#F97316" />
          {/* Dot eye */}
          <circle cx="28" cy="48" r="1" fill="#111827" />
        </svg>
      );
    case "special_summer_straw_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Hat dome crown */}
          <path d="M 28,30 C 28,15 36,10 50,10 C 64,10 72,15 72,30 Z" fill="#FDE047" fillOpacity="0.85" stroke="#D97706" strokeWidth="2.5" />
          {/* Wide rim plate */}
          <ellipse cx="50" cy="31" rx="42" ry="7" fill="#FDE047" stroke="#D97706" strokeWidth="2.5" />
          {/* Cool Blue Ribbon */}
          <path d="M 29,28 Q 50,33 71,28" stroke="#3B82F6" strokeWidth="3.5" fill="none" />
          {/* Tiny flower pin */}
          <circle cx="68" cy="27" r="3" fill={white} />
          <circle cx="68" cy="27" r="1" fill={red} />
        </svg>
      );
    case "special_summer_goggles":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Blue swim mask strap */}
          <path d="M 12,50 Q 50,45 88,50" stroke="#0284C7" strokeWidth="3.5" fill="none" />
          {/* Main glass frame glass goggles */}
          <rect x="22" y="44" width="24" height="13" rx="5" fill="#38BDF8" fillOpacity="0.75" stroke="#0284C7" strokeWidth="2.5" />
          <rect x="54" y="44" width="24" height="13" rx="5" fill="#38BDF8" fillOpacity="0.75" stroke="#0284C7" strokeWidth="2.5" />
          {/* Connectors */}
          <rect x="46" y="48" width="8" height="3" fill="#0284C7" />
          {/* Shine reflection white bar */}
          <line x1="26" y1="47" x2="33" y2="52" stroke={white} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="58" y1="47" x2="65" y2="52" stroke={white} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "special_summer_shell_pin":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Cute pink seashell accessory on top right */}
          <path d="M 72,21 Q 62,8 76,14 C 82,18 78,28 72,21 Z" fill="#FDA4AF" stroke="#E11D48" strokeWidth="2" />
          {/* shell grooves */}
          <line x1="72" y1="21" x2="69" y2="12" stroke="#E11D48" strokeWidth="1.5" />
          <line x1="72" y1="21" x2="74" y2="11" stroke="#E11D48" strokeWidth="1.5" />
          <line x1="72" y1="21" x2="79" y2="15" stroke="#E11D48" strokeWidth="1.5" />
        </svg>
      );
    case "special_summer_starfish_head":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Starfish sitting on top of the head */}
          <polygon points="50,6 55,20 68,17 58,26 65,39 50,31 35,39 42,26 32,17 45,20" fill="#FB923C" stroke="#EA580C" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Cute dot cheeks on starfish */}
          <circle cx="46" cy="24" r="1" fill="#EA580C" />
          <circle cx="54" cy="24" r="1" fill="#EA580C" />
        </svg>
      );
    case "special_summer_icecream_blush":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-80">
          {/* Icecream dollop cheeks blush decal */}
          <circle cx="20" cy="56" r="4.5" fill="#FDA4AF" />
          <polygon points="17,59 23,59 20,67" fill="#FDBA74" stroke="#D97706" strokeWidth="1" />
          
          <circle cx="80" cy="56" r="4.5" fill="#FDA4AF" />
          <polygon points="77,59 83,59 80,67" fill="#FDBA74" stroke="#D97706" strokeWidth="1" />
        </svg>
      );
    case "special_summer_sunscreen":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-90">
          {/* Tiny cream smudge on middle of face (nose area) */}
          <ellipse cx="50" cy="54" rx="4.5" ry="3" fill={white} />
          <path d="M 47,54 Q 50,50 53,54" stroke="#E2E8F0" strokeWidth="1" fill="none" />
        </svg>
      );
    case "special_summer_sunflower_cap":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Sun cap visor line */}
          <path d="M 22,34 Q 50,42 78,34" fill="none" stroke="#FB923C" strokeWidth="5.5" strokeLinecap="round" />
          {/* Floating big organic Sunflower on top right front */}
          <circle cx="68" cy="22" r="3.5" fill="#78350F" />
          {/* Petals */}
          <circle cx="68" cy="15" r="3.2" fill="#FDE047" />
          <circle cx="68" cy="29" r="3.2" fill="#FDE047" />
          <circle cx="61" cy="22" r="3.2" fill="#FDE047" />
          <circle cx="75" cy="22" r="3.2" fill="#FDE047" />
          <circle cx="63" cy="17" r="3.2" fill="#FDE047" />
          <circle cx="73" cy="27" r="3.2" fill="#FDE047" />
          <circle cx="73" cy="17" r="3.2" fill="#FDE047" />
          <circle cx="63" cy="27" r="3.2" fill="#FDE047" />
        </svg>
      );
    case "special_summer_explorer_vest":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Explorer vest (Beige/brown khaki style) */}
          <path d="M 16,74 C 16,56 30,50 50,50 C 70,50 84,56 84,74 L 81,83 Q 50,101 19,83 Z" fill="#F5F5DC" stroke="#78350F" strokeWidth="3" />
          {/* Pockets */}
          <rect x="25" y="65" width="10" height="9" rx="1.5" fill="#D2B48C" stroke="#78350F" strokeWidth="1.5" />
          <rect x="65" y="65" width="10" height="9" rx="1.5" fill="#D2B48C" stroke="#78350F" strokeWidth="1.5" />
          {/* Green map badge in center */}
          <rect x="47" y="55" width="6" height="6" fill="#10B981" />
        </svg>
      );
    case "special_summer_watermelon_band":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Watermelon slice shape standing on top right center */}
          <path d="M 52,20 Q 64,12 72,25 Z" fill="#EF4444" stroke="#047857" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="61" cy="20" rx="0.5" ry="1.2" fill="#111827" />
        </svg>
      );
    case "special_summer_wave_glasses":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Connecting bridge */}
          <rect x="36" y="50" width="28" height="4" fill="#0284C7" />
          {/* Left wave-cut round frame */}
          <circle cx="28" cy="50" r="11" fill="#0EA5E9" fillOpacity="0.75" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M 18,52 Q 23,45 28,52 Q 33,59 38,52" stroke={white} strokeWidth="1.5" fill="none" />
          {/* Right wave-cut round frame */}
          <circle cx="72" cy="50" r="11" fill="#0EA5E9" fillOpacity="0.75" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M 62,52 Q 67,45 72,52 Q 77,59 82,52" stroke={white} strokeWidth="1.5" fill="none" />
        </svg>
      );
    case "special_summer_palm_shirt":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Palm shirt with colorful resort colors */}
          <path d="M 16,74 C 16,56 30,50 50,50 C 70,50 84,56 84,74 L 81,83 Q 50,101 19,83 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
          {/* Floating tiny palm silhouette patterns */}
          <path d="M 32,60 Q 30,72 30,72 M 30,60 Q 25,58 30,60 Q 35,58 30,60" stroke="#0369A1" strokeWidth="2" strokeLinecap="round" />
          <path d="M 68,60 Q 66,72 66,72 M 66,60 Q 61,58 66,60 Q 71,58 66,60" stroke="#0369A1" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "special_summer_turtle_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Green rounded turtle shell hat */}
          <path d="M 25,38 C 25,22 34,18 50,18 C 66,18 75,22 75,38 Z" fill="#10B981" stroke="#047857" strokeWidth="3" />
          {/* Honeycomb scale patterns inside shell */}
          <line x1="38" y1="26" x2="62" y2="26" stroke="#047857" strokeWidth="2" />
          <line x1="50" y1="18" x2="50" y2="38" stroke="#047857" strokeWidth="2" />
          {/* Tiny flippers */}
          <ellipse cx="22" cy="34" rx="4.5" ry="3" fill="#10B981" stroke="#047857" strokeWidth="1.5" />
          <ellipse cx="78" cy="34" rx="4.5" ry="3" fill="#10B981" stroke="#047857" strokeWidth="1.5" />
        </svg>
      );
    case "special_summer_shell_necklace":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Hawaiian red floral shirt line */}
          <path d="M 16,74 C 16,56 30,50 50,50 C 70,50 84,56 84,74 L 81,83 Q 50,101 19,83 Z" fill="#F43F5E" stroke="#10B981" strokeWidth="2" />
          {/* Golden shell necklace chain wrapping */}
          <path d="M 32,53 Q 50,68 68,53" fill="none" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
          {/* Seashell pendant in current center */}
          <polygon points="50,63 46,57 54,57" fill={white} stroke="#CA8A04" strokeWidth="1.5" />
        </svg>
      );
    case "special_summer_snorkel_mask":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Mask frames */}
          <rect x="25" y="44" width="45" height="13" rx="5" fill="#38BDF8" fillOpacity="0.75" stroke="#1D4ED8" strokeWidth="2.5" />
          {/* Breather vertical snorkel pipe on the right side */}
          <path d="M 72,64 L 72,36 A 4,4 0 0,1 80,36" fill="none" stroke="#F43F5E" strokeWidth="3" strokeLinecap="round" />
          <rect x="67" y="49" width="6" height="3" fill="#1D4ED8" />
        </svg>
      );
    case "special_summer_lemonade_hat":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Wavy Lemonade cup dome sitting on top of head */}
          <path d="M 30,36 L 70,36 C 70,24 64,18 50,18 C 36,18 30,24 30,36 Z" fill="#FEF08A" fillOpacity="0.8" stroke="#CA8A04" strokeWidth="3" />
          {/* Little green straw */}
          <line x1="50" y1="18" x2="44" y2="8" stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
          {/* Lemon wheel segment pinned in front */}
          <circle cx="63" cy="28" r="6" fill="#FACC15" stroke={white} strokeWidth="1.5" />
        </svg>
      );
    case "special_summer_ice_cube":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-85">
          {/* Cool Ice cube crystal squares stickers on cheeks */}
          <rect x="15" y="52" width="7.5" height="7.5" rx="1.5" transform="rotate(15 15 52)" fill="#38BDF8" stroke="#D0ECFC" strokeWidth="1" />
          <rect x="76" y="52" width="7.5" height="7.5" rx="1.5" transform="rotate(-15 76 52)" fill="#38BDF8" stroke="#D0ECFC" strokeWidth="1" />
          {/* Spark lines */}
          <line x1="12" y1="48" x2="15" y2="50" stroke="#38BDF8" strokeWidth="1" />
          <line x1="88" y1="48" x2="85" y2="50" stroke="#38BDF8" strokeWidth="1" />
        </svg>
      );
    case "special_summer_rainbow_robe":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Colorful Rainbow vertical columns */}
          <path d="M 15,75 C 15,55 30,48 50,48 C 70,48 85,55 85,75 L 82,82 Q 50,101 18,82 Z" fill="none" stroke="#E2E8F0" strokeWidth="1" />
          <path d="M 15,74 C 15,55 25,50 32,50 L 32,86 Q 22,81 18,82 Z" fill="#FDA4AF" />
          <path d="M 32,50 C 35,50 42,48 44,48 L 44,91 Q 38,91 32,86 Z" fill="#FEF08A" />
          <path d="M 44,48 C 50,48 56,48 56,48 L 56,91 L 44,91 Z" fill="#A7F3D0" />
          <path d="M 56,48 C 58,48 65,50 68,50 L 68,86 Q 62,91 56,91 Z" fill="#BAE6FD" />
          <path d="M 68,50 C 75,50 85,55 85,74 L 81,83 Q 78,81 68,86 Z" fill="#C084FC" />
          
          {/* Wrap outline line */}
          <path d="M 15,75 C 15,55 30,48 50,48 C 70,48 85,55 85,75 L 82,82 Q 50,101 18,82 Z" fill="none" stroke="#64748B" strokeWidth="3" />
        </svg>
      );

    default:
      // Return placeholder
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="30" fill="gray" />
        </svg>
      );
  }
};
