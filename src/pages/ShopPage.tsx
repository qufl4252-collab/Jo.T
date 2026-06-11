import { useState, useEffect } from "react";
import Card from "../components/Card";
import Button from "../components/Button";
import CharacterBubble from "../components/CharacterBubble";
import { Student, Item } from "../types/database";
import { ArrowLeft, ShoppingBag, Coins, Sparkles, Check, Info } from "lucide-react";

interface ShopPageProps {
  user: Student;
  onNavigate: (page: "home" | "bingo" | "roulette" | "admin" | "shop" | "decorate") => void;
  onRefreshUser: (updatedUser: Student) => void;
}

export default function ShopPage({ user, onNavigate, onRefreshUser }: ShopPageProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [ownedItemIds, setOwnedItemIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasingId, setPurchasingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [activeCategory, setActiveCategory] = useState<"all" | "outfit" | "hat" | "face">("all");

  const filteredItems = items.filter(item => activeCategory === "all" || item.type === activeCategory);

  const CATEGORY_LABELS: Record<string, string> = {
    outfit: "의상",
    hat: "모자",
    face: "얼굴장식"
  };

  const RARITY_DETAILS: Record<string, { label: string; bg: string; text: string; border: string }> = {
    common: { label: "🟢 일반", bg: "bg-slate-50", text: "text-slate-600", border: "border-slate-200" },
    rare: { label: "🔵 희귀", bg: "bg-sky-50", text: "text-sky-600", border: "border-sky-200" },
    epic: { label: "🟣 영웅", bg: "bg-purple-50", text: "text-purple-600", border: "border-purple-200" },
    legendary: { label: "🟡 전설", bg: "bg-amber-50", text: "text-amber-600", border: "border-amber-200" }
  };

  const fetchShopData = async () => {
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
      console.error("Failed to load shop data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShopData();
  }, [user.id]);

  const handleBuyItem = async (itemId: string, price: number) => {
    if (user.points < price) {
      setMessage({ text: "포인트가 부족해요.", type: "error" });
      return;
    }
    
    setPurchasingId(itemId);
    setMessage(null);
    try {
      const resp = await fetch("/api/shop/buy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id, itemId })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "구매에 실패했습니다.");
      }
      
      setMessage({ text: data.message || "선글라스를 구매했어요! 꾸미기에서 장착해보세요.", type: "success" });
      onRefreshUser(data.student);
      setOwnedItemIds((prev) => [...prev, itemId]);
    } catch (err: any) {
      setMessage({ text: err.message || "오류가 발생했습니다.", type: "error" });
    } finally {
      setPurchasingId(null);
    }
  };

  return (
    <div id="shop_page_container" className="space-y-6">
      {/* Top action header bar */}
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

        <div className="flex items-center gap-2 bg-[#FFF9DB] border border-[#F2E8A6] px-4 py-1.5 rounded-full text-sm font-bold text-[#8C7B44]">
          <Coins className="w-4 h-4 text-[#FACC15]" />
          <span>보유 포인트: {user.points} P</span>
        </div>
      </div>

      {/* Decorative Title Card */}
      <Card variant="accent" className="border-[#FFDAC1]">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <div className="w-14 h-14 bg-[#FFDAC1] rounded-2xl flex items-center justify-center text-3xl shadow-xs">
            🛍️
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#8C5A3C] font-display flex items-center gap-1.5">
              포근포근 물방울 상점
            </h3>
            <p className="text-xs text-[#8C7B44]/85 mt-1 font-semibold leading-relaxed">
              모은 포인트로 귀여운 물방울 아이템을 장만해보세요! 상점에서 아이템을 구매한 뒤, 꾸미기 화면에서 자유롭게 장착할 수 있어요.
            </p>
          </div>
        </div>
      </Card>

      {message && (
        <div 
          className={`p-4 border rounded-2xl text-sm font-bold ${
            message.type === "success" 
              ? "bg-[#B5EAD7]/45 border-[#83CCA1] text-[#2F5245]" 
              : "bg-red-50/50 border-[#FFDAC1] text-[#7A3631]"
          }`}
        >
          {message.type === "success" ? "🎉 " : "⚠️ "}
          {message.text}
        </div>
      )}

      {/* Category Filter Tab Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E8E6D9] pb-3">
        {[
          { id: "all", label: "✨ 전체" },
          { id: "outfit", label: "👕 의상" },
          { id: "hat", label: "👒 모자" },
          { id: "face", label: "👓 얼굴장식" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveCategory(tab.id as any)}
            className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all duration-200 ${
              activeCategory === tab.id
                ? "bg-[#8C5A3C] text-white border-[#8C5A3C] hover:opacity-95 shadow-xs"
                : "bg-white text-[#5A5A40] border-[#E8E6D9] hover:bg-[#FDFCF0]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Item Shelf */}
      {loading ? (
        <Card variant="white" className="p-12 text-center border-[#E8E6D9]">
          <p className="text-sm font-bold text-[#9A9A80] animate-pulse">상점가에 아이템 진열 중...</p>
        </Card>
      ) : items.length === 0 ? (
        <Card variant="white" className="p-12 text-center border-[#E8E6D9]">
          <p className="text-sm font-bold text-[#9A9A80]">상점에 활성화된 판매 아이템이 없습니다.</p>
        </Card>
      ) : filteredItems.length === 0 ? (
        <Card variant="white" className="p-12 text-center border-[#E8E6D9]">
          <p className="text-sm font-bold text-[#9A9A80]">선택한 카테고리에 해당하는 아이템이 없습니다.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const isOwned = ownedItemIds.includes(item.id);
            const rarityConfig = RARITY_DETAILS[item.rarity || 'common'] || RARITY_DETAILS.common;
            return (
              <div key={item.id} className="h-full flex flex-col">
                <Card 
                  variant="white" 
                  className="flex flex-col border-[#E8E6D9] p-5 hover:shadow-md transition-all duration-300 relative group flex-1"
                >
                  {/* Item Type Badge */}
                  <div className="absolute top-4 left-4 flex gap-1.5 flex-wrap">
                    <span className="bg-slate-100 text-slate-800 text-[9px] font-bold px-2 py-0.5 rounded-full border border-slate-200 uppercase tracking-wider">
                      유형: {CATEGORY_LABELS[item.type] || item.type}
                    </span>
                    <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border ${rarityConfig.bg} ${rarityConfig.text} ${rarityConfig.border}`}>
                      {rarityConfig.label}
                    </span>
                  </div>

                  {/* Owned Badge */}
                  {isOwned && (
                    <span className="absolute top-4 right-4 bg-[#B5EAD7] text-[#2F5245] text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-[#83CCA1] flex items-center gap-0.5 shadow-2xs">
                      <Check className="w-3 h-3" />
                      구매함
                    </span>
                  )}

                  {/* Visual Item Demo box */}
                  <div className="w-full h-40 bg-radial from-[#FDFCF0] to-[#F5F5F0] rounded-xl flex items-center justify-center p-4 border border-[#E8E6D9]/50 mt-4 overflow-hidden relative">
                    <div className="transform scale-110 group-hover:scale-115 transition-transform duration-300">
                      <CharacterBubble 
                        characterId={user.character_id} 
                        size="lg" 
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
                    {/* Accessories badge sticker */}
                    <div className="absolute bottom-2 right-2 bg-white/70 border border-[#E8E6D9] text-[9px] px-1.5 py-0.5 rounded text-[#9A9A80] font-mono">
                      미리보기
                    </div>
                  </div>

                  <div className="mt-4 flex-1 flex flex-col">
                    <h4 className="text-lg font-bold text-[#5A5A40] font-display">
                      {item.name}
                    </h4>
                    <p className="text-xs text-[#9A9A80] font-bold mt-1.5 leading-snug flex-1">
                      {item.description}
                    </p>

                    <div className="mt-4 pt-3 border-t border-[#F5F5F0] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        <Coins className="w-4 h-4 text-[#FACC15]" />
                        <span className="text-base font-extrabold text-[#8C5A3C]">{item.price} P</span>
                      </div>

                      {isOwned ? (
                        <span className="text-xs text-[#9A9A80] font-bold bg-[#F5F5F0] px-4 py-2 rounded-xl border border-[#E8E6D9]">
                          구매 완료
                        </span>
                      ) : (
                        <Button
                          onClick={() => handleBuyItem(item.id, item.price)}
                          disabled={purchasingId === item.id}
                          variant="yellow"
                          size="md"
                          className="px-5 font-bold"
                        >
                          {purchasingId === item.id ? "구매 중..." : "구매하기"}
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              </div>
            );
          })}
        </div>
      )}

      {/* Mandatory bottom instruction guidance */}
      <div className="flex items-start gap-2.5 bg-[#FFF9DB]/45 border border-[#F2E8A6]/75 p-4 rounded-2xl text-xs font-bold text-[#8C7B44]/90 sm:leading-relaxed">
        <Info className="w-4 h-4 text-[#FACC15] flex-shrink-0 mt-0.5" />
        <p>
          안내: 아이템을 구매한 뒤, <strong>꾸미기</strong> 화면에서 장착할 수 있어요. 상점 화면은 구매만 가능한 가판대이며, 장착 상태는 물방울의 꾸미기 옷방에서만 착용 및 해제할 수 있습니다.
        </p>
      </div>
    </div>
  );
}
