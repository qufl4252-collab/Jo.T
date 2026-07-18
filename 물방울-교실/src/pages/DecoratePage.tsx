import { useState, useEffect } from "react";
import Card from "../components/Card";
import Button from "../components/Button";
import CharacterBubble from "../components/CharacterBubble";
import { Student, Item } from "../types/database";
import { DROPLET_COLORS } from "../data/colors";
import { ArrowLeft, Sparkles, Smile, Eye, ShoppingCart, Check, ShieldAlert, Palette, Dices, Coins, Gift } from "lucide-react";

interface DecoratePageProps {
  user: Student;
  onNavigate: (page: "home" | "bingo" | "roulette" | "admin" | "shop" | "decorate") => void;
  onRefreshUser: (updatedUser: Student) => void;
}

export default function DecoratePage({ user, onNavigate, onRefreshUser }: DecoratePageProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [ownedItemIds, setOwnedItemIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [equippingId, setEquippingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [activeCategory, setActiveCategory] = useState<"all" | "outfit" | "hat" | "face" >("all");

  // New Nickname customize states
  const [nicknameInput, setNicknameInput] = useState(user.nickname);
  const [updatingNickname, setUpdatingNickname] = useState(false);
  const [nicknameMessage, setNicknameMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    setNicknameInput(user.nickname);
  }, [user.nickname]);

  const handleUpdateNickname = async (e: any) => {
    e.preventDefault();
    const cleanNick = nicknameInput.trim();
    if (!cleanNick) {
      setNicknameMessage({ text: "닉네임을 한 글자 이상 입력해주세요.", type: "error" });
      return;
    }
    if (cleanNick.length > 15) {
      setNicknameMessage({ text: "닉네임은 최대 15자 까지만 가능합니다.", type: "error" });
      return;
    }
    
    setUpdatingNickname(true);
    setNicknameMessage(null);
    try {
      const resp = await fetch("/api/customize/update-nickname", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id, newNickname: cleanNick })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "닉네임 교체에 실패했습니다.");
      }
      onRefreshUser(data.student);
      setNicknameMessage({ text: data.message || "성공적으로 닉네임을 변경하였습니다!", type: "success" });
      setTimeout(() => setNicknameMessage(null), 4500);
    } catch (err: any) {
      setNicknameMessage({ text: err.message || "오류가 발생했습니다.", type: "error" });
    } finally {
      setUpdatingNickname(false);
    }
  };

  // Random Droplet Color Changing State Variables
  const [colorChanging, setColorChanging] = useState(false);
  const [colorMessage, setColorMessage] = useState<{ text: string; type: "success" | "error"; rarity?: string } | null>(null);
  const [previewColorOverride, setPreviewColorOverride] = useState<{
    key: string;
    name: string;
    color_value: string;
    gradient_from: string;
    gradient_to: string;
    rarity: string;
  } | null>(null);

  const CATEGORY_LABELS: Record<string, string> = {
    outfit: "의상",
    hat: "모자",
    face: "얼굴장식"
  };

  const RARITY_DETAILS: Record<string, { label: string; bg: string; text: string; border: string }> = {
    common: { label: "🟢 일반", bg: "bg-slate-50", text: "text-slate-600", border: "border-slate-200" },
    rare: { label: "🔵 희귀", bg: "bg-sky-50", text: "text-sky-600", border: "border-sky-200" },
    epic: { label: "🟣 영웅", bg: "bg-[#F3EBF9]", text: "text-purple-600", border: "border-purple-200/50" },
    legendary: { label: "🟡 전설", bg: "bg-amber-50", text: "text-amber-600", border: "border-amber-200" },
    special: { label: "✨ 특별 등급", bg: "bg-rose-50/65", text: "text-rose-600", border: "border-rose-200/50" }
  };

  const getItemName = (category: string, cssKey: string) => {
    const found = items.find(it => it.type === category && it.css_key === cssKey);
    return found ? found.name : cssKey;
  };

  const fetchDecorateData = async () => {
    try {
      setLoading(true);
      const [itemsResp, invResp] = await Promise.all([
        fetch("/api/shop/items"),
        fetch(`/api/shop/inventory?studentId=${user.id}`)
      ]);
      
      if (itemsResp.ok && invResp.ok) {
        const itemsData = await itemsResp.json();
        const invData = await invResp.json();
        
        setItems(itemsData.items || []);
        setOwnedItemIds((invData.inventory || []).map((inv: any) => inv.item_id));
      }
    } catch (err) {
      console.error("Failed to load decorate room", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDecorateData();
  }, [user.id]);

  const handleEquip = async (item: Item) => {
    setEquippingId(item.id);
    setMessage(null);
    try {
      const resp = await fetch("/api/shop/equip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id, itemId: item.id })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "장착에 실패했습니다.");
      }
      onRefreshUser(data.student);
      setMessage({ text: `${item.name}를 장착했어요!`, type: "success" });
    } catch (err: any) {
      setMessage({ text: err.message || "오류가 발생했습니다.", type: "error" });
    } finally {
      setEquippingId(null);
    }
  };

  const handleUnequip = async (item: Item) => {
    setEquippingId(item.id);
    setMessage(null);
    try {
      const resp = await fetch("/api/shop/unequip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id, itemId: item.id })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "해제에 실패했습니다.");
      }
      onRefreshUser(data.student);
      setMessage({ text: `${item.name}를 벗었어요!`, type: "success" });
    } catch (err: any) {
      setMessage({ text: err.message || "오류가 발생했습니다.", type: "error" });
    } finally {
      setEquippingId(null);
    }
  };

  const handleRandomColorChange = async () => {
    if (user.points < 20) {
      setColorMessage({ text: "포인트가 부족해요. 색상 변경에는 20P가 필요해요.", type: "error" });
      return;
    }

    setColorChanging(true);
    setColorMessage(null);
    setPreviewColorOverride(null);

    try {
      const resp = await fetch("/api/customize/random-color", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "색상 변경에 실패했습니다.");
      }

      const finalColorObj = data.chosenColor;

      // 1.8s drawing roulette animation (18 steps x 100ms)
      let step = 0;
      const totalSteps = 18;
      const t = setInterval(() => {
        const randChoice = DROPLET_COLORS[Math.floor(Math.random() * DROPLET_COLORS.length)];
        setPreviewColorOverride({
          key: randChoice.key,
          name: randChoice.name,
          color_value: randChoice.color_value,
          gradient_from: randChoice.gradient_from,
          gradient_to: randChoice.gradient_to,
          rarity: randChoice.rarity
        });
        step++;

        if (step >= totalSteps) {
          clearInterval(t);
          setPreviewColorOverride(null);
          onRefreshUser(data.student);
          setColorChanging(false);

          let rLabel = "";
          if (finalColorObj.rarity === "common") rLabel = "🟢 일반";
          else if (finalColorObj.rarity === "uncommon") rLabel = "🔵 우수";
          else if (finalColorObj.rarity === "rare") rLabel = "✨ 희귀";
          else if (finalColorObj.rarity === "epic") rLabel = "🔮 영웅";
          else rLabel = "👑 전설";

          setColorMessage({
            text: `[${rLabel}] 등급의 '${finalColorObj.name}' 색상 뽑기 성공!`,
            type: "success",
            rarity: finalColorObj.rarity
          });
        }
      }, 100);

    } catch (err: any) {
      setColorChanging(false);
      setPreviewColorOverride(null);
      setColorMessage({ text: err.message || "오류가 발생했습니다.", type: "error" });
    }
  };

  // Safe fetch of equipped state
  const equipped = user.equipped_items || {};

  return (
    <div id="decorate_page_container" className="space-y-6">
      {/* Top Header Navigation */}
      <div className="flex items-center justify-between">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => onNavigate("home")}
          className="flex items-center gap-1 bg-white border-[#E8E6D9]"
        >
          <ArrowLeft className="w-4 h-4 text-[#8C5A3C]" />
          <span>학급 광장으로</span>
        </Button>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onNavigate("shop")}
            className="text-xs bg-white border-dashed border-[#FFDAC1] text-[#8C5A3C] font-bold hover:bg-[#FFF9DB]/30"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>상점 구경 가기</span>
          </Button>
        </div>
      </div>

      {/* Grid containing clothes dress board */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Showcase Preview */}
        <div className="lg:col-span-5 space-y-4">
          <Card variant="white" className="border-[#E8E6D9] p-6 flex flex-col items-center justify-center text-center">
            <h4 className="text-sm font-extrabold text-[#5A5A40] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              👗 물방울 옷방 쇼룸
            </h4>
            
            <div className="w-full aspect-square max-w-xs bg-linear-to-b from-[#FFFDF0] to-[#E2F0CB]/30 border border-[#E8E6D9] rounded-3xl flex flex-col items-center justify-center p-6 shadow-xs relative overflow-hidden my-4 group">
              <div className="absolute top-3 left-3 bg-[#B5EAD7] text-[#2F5245] text-[10px] font-bold px-2 py-0.5 rounded-full">
                LIVE STYLES
              </div>
              
              {/* Massive active preview */}
              <div className="transform scale-120 group-hover:scale-125 transition-transform duration-300">
                <CharacterBubble 
                  characterId={user.character_id}
                  size="xl"
                  mood={colorChanging ? "excited" : "happy"}
                  equippedItems={equipped}
                  showSparkle={colorChanging || user.droplet_color_rarity === 'rare' || user.droplet_color_rarity === 'legendary'}
                  dropletColor={previewColorOverride || (user.droplet_color_key ? {
                    key: user.droplet_color_key,
                    name: user.droplet_color_name || "",
                    color_value: user.droplet_color_value || "",
                    gradient_from: user.droplet_color_gradient_from || "",
                    gradient_to: user.droplet_color_gradient_to || "",
                    rarity: user.droplet_color_rarity || "common"
                  } : null)}
                />
              </div>

              {/* Summary sticker */}
              <div className="absolute bottom-3 text-center">
                <p className="text-xs font-bold text-[#8C5A3C]">{user.nickname} 친구</p>
                <p className="text-[10px] text-[#9A9A80] font-mono mt-0.5">CHARACTER PROFILE</p>
              </div>
            </div>

            {/* List Active Equipped types for info */}
            <div className="w-full bg-[#F5F5F0] border border-[#E8E6D9] rounded-2xl p-3.5 text-left space-y-1.5 text-xs">
              <p className="font-bold text-[#5A5A40] mb-1">현재 장착 중인 아이템</p>
              {Object.keys(equipped).length === 0 ? (
                <p className="text-[#9A9A80] italic">장착하고 있는 아이템이 없습니다.</p>
              ) : (
                <div className="space-y-1">
                  {Object.entries(equipped).map(([category, value]) => (
                    <div key={category} className="flex justify-between items-center bg-white px-2.5 py-1 rounded-md border border-[#E8E6D9]/50">
                      <span className="font-semibold text-slate-500 uppercase text-[9px]">{CATEGORY_LABELS[category] || category}</span>
                      <span className="font-bold text-[#8C5A3C]">{getItemName(category, value as string)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* Real-time Nickname Changer Card */}
          <Card variant="white" className="border-[#E8E6D9] p-5 space-y-4 text-left">
            <div className="flex items-center gap-2 border-b border-[#E8E6D9] pb-3">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <div>
                <h4 className="font-bold text-[#5A5A40] text-sm">닉네임 변경하기</h4>
                <p className="text-[11px] text-[#9A9A80] font-semibold">언제든 원하는 학급 닉네임으로 바꿀 수 있어요! (무료)</p>
              </div>
            </div>

            <form onSubmit={handleUpdateNickname} className="space-y-3">
              <div>
                <input
                  type="text"
                  value={nicknameInput}
                  onChange={(e) => setNicknameInput(e.target.value)}
                  maxLength={15}
                  disabled={updatingNickname}
                  placeholder="지정할 닉네임을 적어주세요"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>

              {nicknameMessage && (
                <div className={`p-3 border rounded-xl text-xs font-bold ${
                  nicknameMessage.type === "success" 
                    ? "bg-[#B5EAD7]/45 border-[#83CCA1] text-[#2F5245]" 
                    : "bg-red-50/50 border-[#FFDAC1] text-[#7A3631]"
                }`}>
                  {nicknameMessage.text}
                </div>
              )}

              <Button
                type="submit"
                disabled={updatingNickname || nicknameInput.trim() === user.nickname}
                variant="yellow"
                size="sm"
                className="w-full font-bold text-xs"
              >
                {updatingNickname ? "변경 사항 저장 중..." : "새로운 닉네임 저장하기"}
              </Button>
            </form>
          </Card>

          {/* Color Changer Card */}
          <Card variant="white" className="border-[#E8E6D9] p-5 space-y-4 text-left">
            <div className="flex items-center gap-2 border-b border-[#E8E6D9] pb-3">
              <Palette className="w-5 h-5 text-indigo-500" />
              <div>
                <h4 className="font-bold text-[#5A5A40] text-sm">물방울 색 바꾸기</h4>
                <p className="text-[11px] text-[#9A9A80] font-semibold">100P를 사용해서 내 물방울 색을 랜덤으로 바꿔보세요!</p>
              </div>
            </div>

            {/* Current droplet color display status */}
            <div className="bg-[#FDFCF0] rounded-xl border border-[#E8E6D9] p-3 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-[#9A9A80] font-bold block">현재 물방울 색상</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-3.5 h-3.5 rounded-full border border-black/10" style={{ backgroundColor: user.droplet_color_value }} />
                  <span className="font-bold text-[#5A5A40] text-sm">{user.droplet_color_name || "하늘방울"}</span>
                </div>
              </div>
              <div>
                <span className="text-[10px] text-[#9A9A80] font-bold block text-right">희귀도 등급</span>
                <span className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded border mt-0.5 ${
                  RARITY_DETAILS[user.droplet_color_rarity || "common"]?.bg || "bg-slate-50"
                } ${
                  RARITY_DETAILS[user.droplet_color_rarity || "common"]?.text || "text-slate-600"
                } ${
                  RARITY_DETAILS[user.droplet_color_rarity || "common"]?.border || "border-slate-200"
                }`}>
                  {RARITY_DETAILS[user.droplet_color_rarity || "common"]?.label || "일반"}
                </span>
              </div>
            </div>

            {/* Color message box */}
            {colorMessage && (
              <div className={`p-3 border rounded-xl text-xs font-bold leading-relaxed shadow-3xs ${
                colorMessage.type === "success"
                  ? colorMessage.rarity === "legendary"
                    ? "bg-amber-500/10 border-amber-300 text-amber-700 shadow-[0_0_10px_rgba(245,158,11,0.2)] animate-pulse"
                    : "bg-[#B5EAD7]/45 border-[#83CCA1] text-[#2F5245]"
                  : "bg-red-50/50 border-[#FFDAC1] text-[#7A3631]"
              }`}>
                {colorMessage.type === "success" ? "🎉 " : "⚠️ "}
                {colorMessage.text}
              </div>
            )}

            {/* Action Point cost button */}
            <div className="space-y-2">
            <Button
              onClick={handleRandomColorChange}
              disabled={colorChanging}
              variant={user.points < 20 ? "outline" : "primary"}
              className="w-full py-3.5 flex items-center justify-center gap-2 text-xs font-bold font-display cursor-pointer"
            >
                {colorChanging ? (
                  <>
                    <Dices className="w-4 h-4 animate-spin text-white" />
                    <span>물방울 섞는 중... (두근두근)</span>
                  </>
                ) : (
                  <>
                    <Dices className="w-4 h-4 text-white" />
                    <span>20P로 색상 변경하기</span>
                  </>
                )}
              </Button>

              <div className="flex items-center justify-between text-[11px] font-bold px-1 select-none">
                <span className="text-[#9A9A80] flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-amber-500" />
                  내 보유 포인트
                </span>
                <span className={user.points < 20 ? "text-rose-500 font-extrabold" : "text-[#5A5A40]"}>
                  {user.points} P {user.points < 20 && "(부족함)"}
                </span>
              </div>
            </div>

            {/* Odds information segment */}
            <div className="bg-[#F5F5F0] rounded-xl p-3 border border-[#E8E6D9]/50 space-y-1.5 select-none">
              <div className="flex items-center justify-between border-b border-[#E8E6D9] pb-1.5 mb-1.5">
                <span className="text-[10px] text-[#5A5A40] font-extrabold flex items-center gap-1">
                  🍀 색상 등급별 획득 확률
                </span>
                <span className="text-[9px] text-[#9A9A80] font-mono">총 70여종색상</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 text-center text-[9px] font-semibold text-[#8C8C70]">
                <div className="bg-white/80 p-1 rounded-md border border-[#E8E6D9]">
                  <span className="block text-slate-500">일반</span>
                  <span className="font-extrabold text-[#5A5A40]">50%</span>
                </div>
                <div className="bg-white/80 p-1 rounded-md border border-[#E8E6D9]">
                  <span className="block text-sky-500">우수</span>
                  <span className="font-extrabold text-[#5A5A40]">25%</span>
                </div>
                <div className="bg-[#B5EAD7]/30 p-1 rounded-md border border-emerald-200">
                  <span className="block text-emerald-500">희귀</span>
                  <span className="font-extrabold text-emerald-600">15%</span>
                </div>
                <div className="bg-purple-500/10 p-1 rounded-md border border-purple-200">
                  <span className="block text-purple-500 font-bold">영웅</span>
                  <span className="font-extrabold text-purple-600">8%</span>
                </div>
                <div className="bg-amber-500/10 p-1 rounded-md border border-amber-200">
                  <span className="block text-amber-600 font-bold">전설</span>
                  <span className="font-extrabold text-amber-600 animate-pulse">2%</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right column: Dress closet inventory stack */}
        <div className="lg:col-span-7 space-y-4">
          <Card variant="white" className="border-[#E8E6D9] p-6">
            <div className="mb-4">
              <h3 className="text-lg font-bold text-[#5A5A40] font-display">
                내 악세서리 보관함
              </h3>
              <p className="text-xs text-[#9A9A80] mt-1 font-semibold leading-relaxed">
                아이템을 장착하면 왼쪽 쇼룸에 즉시 반영되며, 반 학생들에게 멋지게 노출됩니다!
              </p>
            </div>

            {message && (
              <div 
                className={`p-3 border rounded-xl text-xs font-bold mb-4 ${
                  message.type === "success" 
                    ? "bg-[#B5EAD7]/45 border-[#83CCA1] text-[#2F5245]" 
                    : "bg-red-50/50 border-[#FFDAC1] text-[#7A3631]"
                }`}
              >
                {message.type === "success" ? "✨ " : "⚠️ "}
                {message.text}
              </div>
            )}

            {/* Category Filter Tab Bar */}
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E8E6D9] pb-3 mb-4">
              {[
                { id: "all", label: "✨ 전체" },
                { id: "outfit", label: "👕 의상" },
                { id: "hat", label: "👒 모자" },
                { id: "face", label: "👓 얼굴장식" }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveCategory(tab.id as any)}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-xl border transition-all duration-200 ${
                    activeCategory === tab.id
                      ? "bg-[#8C5A3C] text-white border-[#8C5A3C] hover:opacity-95 shadow-xs"
                      : "bg-white text-[#5A5A40] border-[#E8E6D9] hover:bg-[#FDFCF0]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {loading ? (
              <p className="text-xs font-bold text-[#9A9A80] animate-pulse py-8 text-center">아이템 보관함 여는 중...</p>
            ) : (() => {
              const ownedItems = items.filter(item => ownedItemIds.includes(item.id));
              
              if (ownedItems.length === 0) {
                return (
                  <div className="text-center py-12 space-y-4 border border-dashed border-[#E8E6D9] rounded-2xl bg-[#F5F5F0]/30">
                    <p className="text-sm font-bold text-[#9A9A80]">아직 보유 중인 멋쟁이 아이템이 없습니다.</p>
                    <p className="text-xs text-[#9A9A80]/70 font-semibold max-w-sm mx-auto">
                      포근포근 학급 상점에서 귀여운 꾸미기 용품(의상, 모자, 얼굴장식)들을 먼저 구경하고 장만해보세요!
                    </p>
                    <Button
                      onClick={() => onNavigate("shop")}
                      variant="yellow"
                      size="sm"
                      className="font-bold gap-1 mt-2 mx-auto"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>상점 아이템 보러 가기</span>
                    </Button>
                  </div>
                );
              }

              const filteredOwnedItems = ownedItems.filter(item => activeCategory === "all" || item.type === activeCategory);

              if (filteredOwnedItems.length === 0) {
                return (
                  <div className="text-center py-10 border border-dashed border-[#E8E6D9] rounded-2xl">
                    <p className="text-xs font-bold text-[#9A9A80]">선택한 카테고리에 해당하는 소장 아이템이 없습니다.</p>
                  </div>
                );
              }

              return (
                <div className="space-y-4">
                  {filteredOwnedItems.map((item) => {
                    const isEquipped = equipped[item.type] === item.css_key;
                    const rarityConfig = RARITY_DETAILS[item.rarity || 'common'] || RARITY_DETAILS.common;
                    
                    return (
                      <div 
                        key={item.id} 
                        className={`p-4 border rounded-2xl flex flex-col sm:flex-row items-center gap-4 transition-all duration-200 ${
                          isEquipped 
                            ? "border-[#83CCA1] bg-[#B5EAD7]/10" 
                            : "border-[#E8E6D9] bg-white hover:bg-[#FDFCF0]/50"
                        }`}
                      >
                        {/* Thumbnail frame with item previewed */}
                        <div className="w-16 h-16 rounded-xl border border-[#E8E6D9] bg-slate-50 flex items-center justify-center p-2 relative shrink-0">
                          <CharacterBubble 
                            characterId={user.character_id}
                            size="sm"
                            equippedItems={{ [item.type]: item.css_key }}
                            dropletColor={user.droplet_color_key ? {
                              key: user.droplet_color_key,
                              name: user.droplet_color_name || "",
                              color_value: user.droplet_color_value || "",
                              gradient_from: user.droplet_color_gradient_from || "",
                              gradient_to: user.droplet_color_gradient_to || "",
                              rarity: user.droplet_color_rarity || "common"
                            } : null}
                          />
                        </div>

                        {/* Item descriptive info */}
                        <div className="flex-1 text-center sm:text-left">
                          <div className="flex flex-wrap items-center gap-1.5 justify-center sm:justify-start">
                            <h4 className="text-sm font-bold text-[#5A5A40]">
                              {item.name}
                            </h4>
                            <span className="text-[9px] font-extrabold text-[#8C5A3C] bg-[#FFF9DB] border border-[#F2E8A6] px-1.5 py-0.5 rounded uppercase">
                              {CATEGORY_LABELS[item.type] || item.type}
                            </span>
                            <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded border ${rarityConfig.bg} ${rarityConfig.text} ${rarityConfig.border}`}>
                              {rarityConfig.label}
                            </span>
                          </div>
                          <p className="text-xs text-[#9A9A80] font-semibold mt-1">
                            {item.description}
                          </p>
                        </div>

                        {/* Equip or lock action triggers */}
                        <div className="shrink-0">
                          {isEquipped ? (
                            <Button
                              onClick={() => handleUnequip(item)}
                              disabled={equippingId === item.id}
                              variant="outline"
                              size="sm"
                              className="font-bold border-[#F5C2C2] text-red-500 hover:bg-red-50 hover:text-red-600"
                            >
                              {equippingId === item.id ? "해제 중.." : "착장해제"}
                            </Button>
                          ) : (
                            <Button
                              onClick={() => handleEquip(item)}
                              disabled={equippingId === item.id}
                              variant="yellow"
                              size="sm"
                              className="font-bold text-xs"
                            >
                              {equippingId === item.id ? "장착 중.." : "장착하기"}
                            </Button>
                          )}
                        </div>

                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </Card>
        </div>

      </div>
    </div>
  );
}
