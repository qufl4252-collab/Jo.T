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
  const [gifticons, setGifticons] = useState<any[]>([]);
  const [ownedItemIds, setOwnedItemIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasingId, setPurchasingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [activeCategory, setActiveCategory] = useState<"all" | "outfit" | "hat" | "face" | "gifticon">("all");
  const [activeRarity, setActiveRarity] = useState<"all" | "common" | "rare" | "epic" | "legendary" | "special">("all");

  const filteredItems = items.filter(item => {
    const isSpecial = item.rarity === "special" || !!(item as any).isSpecialItem;
    const isInactivePackage = (item as any).packageId && !(item as any).isPackageActive;
    const isOwned = ownedItemIds.includes(item.id);

    // 1. Hide of OFF package items if not owned by this student
    if (isInactivePackage && !isOwned) {
      return false;
    }

    // 2. Category matching
    const matchCategory = activeCategory === "all" || item.type === activeCategory;

    // 3. Rarity matching
    let matchRarity = false;
    if (activeRarity === "all") {
      // By default the main "all" tab shows only regular shop goods
      matchRarity = !isSpecial;
    } else {
      matchRarity = item.rarity === activeRarity;
    }

    return matchCategory && matchRarity;
  });

  const CATEGORY_LABELS: Record<string, string> = {
    outfit: "의상",
    hat: "모자",
    face: "얼굴장식",
    gifticon: "기프티콘"
  };

  const RARITY_DETAILS: Record<string, { label: string; bg: string; text: string; border: string }> = {
    common: { label: "🟢 일반", bg: "bg-slate-50", text: "text-slate-600", border: "border-slate-200" },
    rare: { label: "🔵 희귀", bg: "bg-sky-50", text: "text-sky-600", border: "border-sky-200" },
    epic: { label: "🟣 영웅", bg: "bg-purple-50", text: "text-purple-600", border: "border-purple-200" },
    legendary: { label: "🟡 전설", bg: "bg-amber-50", text: "text-amber-600", border: "border-amber-200" },
    special: { label: "✨ 특별 등급", bg: "bg-rose-50/65", text: "text-rose-600", border: "border-rose-200/50" }
  };

  const fetchShopData = async () => {
    try {
      setLoading(true);
      const [itemsResp, invResp, giftResp] = await Promise.all([
        fetch("/api/shop/items"),
        fetch(`/api/shop/inventory?studentId=${user.id}`),
        fetch("/api/gifticons")
      ]);
      
      if (itemsResp.ok && invResp.ok) {
        const itemsData = await itemsResp.json();
        const invData = await invResp.json();
        
        setItems(itemsData.items || []);
        setOwnedItemIds((invData.inventory || []).map((inv: any) => inv.item_id));
      }

      if (giftResp.ok) {
        const giftData = await giftResp.json();
        setGifticons(giftData.gifticons || []);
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
      
      setMessage({ text: data.message || "아이템을 구매했어요! 꾸미기에서 장착해보세요.", type: "success" });
      onRefreshUser(data.student);
      setOwnedItemIds((prev) => [...prev, itemId]);
    } catch (err: any) {
      setMessage({ text: err.message || "오류가 발생했습니다.", type: "error" });
    } finally {
      setPurchasingId(null);
    }
  };

  const handleBuyGifticon = async (gifticonId: string, price: number) => {
    if (user.points < price) {
      setMessage({ text: "포인트가 부족해서 기프티콘을 살 수 없습니다.", type: "error" });
      return;
    }

    setPurchasingId(gifticonId);
    setMessage(null);
    try {
      const resp = await fetch("/api/gifticons/buy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id, gifticonId })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "구매에 실패했습니다.");
      }

      setMessage({ text: data.message || "기프티콘을 구매했습니다! 보관함으로 전송되었습니다.", type: "success" });
      onRefreshUser(data.student);
      await fetchShopData(); // refresh remaining stock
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
      <div className="flex flex-col gap-4 border-b border-[#E8E6D9] pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-extrabold text-[#8C5A3C] mr-2">부위별:</span>
          {[
            { id: "all", label: "✨ 전체" },
            { id: "outfit", label: "👕 의상" },
            { id: "hat", label: "👒 모자" },
            { id: "face", label: "👓 얼굴장식" },
            { id: "gifticon", label: "🎫 기프티콘" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveCategory(tab.id as any);
                if (tab.id === "gifticon") {
                  setActiveRarity("all");
                }
              }}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-xl border transition-all duration-200 ${
                activeCategory === tab.id
                  ? "bg-[#8C5A3C] text-white border-[#8C5A3C] shadow-2xs"
                  : "bg-white text-[#5A5A40] border-[#E8E6D9] hover:bg-[#FDFCF0]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeCategory !== "gifticon" && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-extrabold text-[#8C5A3C] mr-2">등급별:</span>
            {[
              { id: "all", label: "✨ 전체 등급" },
              { id: "common", label: "🟢 일반" },
              { id: "rare", label: "🔵 희귀" },
              { id: "epic", label: "🟣 영웅" },
              { id: "legendary", label: "🟡 전설" },
              { id: "special", label: "✨ 특별판매" }
            ].map((rarityTab) => (
              <button
                key={rarityTab.id}
                onClick={() => setActiveRarity(rarityTab.id as any)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-xl border transition-all duration-200 ${
                  activeRarity === rarityTab.id
                    ? "bg-[#8C7B44] text-white border-[#8C7B44] shadow-2xs"
                    : "bg-white text-[#5A5A40] border-[#E8E6D9] hover:bg-[#FDFCF0]"
                }`}
              >
                {rarityTab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Item Shelf */}
      {loading ? (
        <Card variant="white" className="p-12 text-center border-[#E8E6D9]">
          <p className="text-sm font-bold text-[#9A9A80] animate-pulse">상점가에 아이템 진열 중...</p>
        </Card>
      ) : activeCategory === "gifticon" ? (
        gifticons.length === 0 ? (
          <Card variant="white" className="p-12 text-center border-[#E8E6D9]">
            <p className="text-sm font-bold text-[#9A9A80]">판매 중인 기프티콘 상품이 없습니다.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gifticons.map((gift) => {
              const isSoldOut = gift.limit_qty !== -1 && (gift.sold_qty || 0) >= gift.limit_qty;
              const remaining = gift.limit_qty === -1 ? -1 : gift.limit_qty - (gift.sold_qty || 0);
              
              let ticketBg = "from-[#FFEDD5] to-[#FED7AA] border-orange-200"; 
              let ticketText = "text-orange-900";
              let badgeColor = "bg-orange-500 text-white";
              
              if (gift.css_type === "ticket") {
                ticketBg = "from-[#E0F2FE] to-[#BAE6FD] border-sky-200"; 
                ticketText = "text-sky-900";
                badgeColor = "bg-sky-500 text-white";
              } else if (gift.css_type === "premium_ticket") {
                ticketBg = "from-[#F3E8FF] to-[#E9D5FF] border-purple-200"; 
                ticketText = "text-purple-800";
                badgeColor = "bg-purple-600 text-white";
              }

              return (
                <div key={gift.id} className="relative select-none">
                  {/* Notch styling ticket emulation */}
                  <div className={`bg-gradient-to-br ${ticketBg} border-2 border-dashed p-6 rounded-3xl shadow-xs flex flex-col justify-between min-h-[220px] transition-all hover:-translate-y-1 relative overflow-hidden`}>
                    <div className="absolute top-1/2 -translate-y-1/2 -left-3.5 w-7 h-7 bg-[#FDFCF0] rounded-full border-2 border-[#E8E6D9]/50 z-10" />
                    <div className="absolute top-1/2 -translate-y-1/2 -right-3.5 w-7 h-7 bg-[#FDFCF0] rounded-full border-2 border-[#E8E6D9]/50 z-10" />

                    <div>
                      <div className="flex items-center justify-between">
                        <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${badgeColor} uppercase tracking-wider`}>
                          {gift.css_type === 'coupon' ? '🎫 쿠폰' : '🎟️ 티켓'}
                        </span>
                        {gift.limit_qty !== -1 && (
                          <span className="text-[10px] bg-white/80 text-rose-700 font-extrabold px-2 py-0.5 rounded-full border border-rose-200">
                            {isSoldOut ? "🔴 품절" : `수량: ${remaining}개`}
                          </span>
                        )}
                      </div>

                      <div className="mt-4">
                        <h4 className={`text-lg font-black font-display ${ticketText}`}>{gift.name}</h4>
                        <p className="text-[11px] text-slate-700/80 font-bold mt-1.5 leading-snug">
                          {gift.css_type === 'coupon' ? "매점 혹은 쿠폰 교환소에서 바로 유용한 상품으로 수령 가능한 만능 물방울 바우처 쿠폰" : "수업 참관 및 특별 지정 활동 교환권으로 교사에게 제출하여 승인받는 스무스 교환권 티켓"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-dashed border-slate-500/25 flex items-center justify-between gap-2">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1">
                          <Coins className="w-3.5 h-3.5 text-[#FACC15]" />
                          <span className={`text-base font-extrabold ${ticketText}`}>{gift.price} P</span>
                        </div>
                        <div className="text-[8px] font-mono tracking-widest text-slate-500 mt-1 font-bold">
                          |||| || | | ||| 00{gift.id.replace('gift_','')}
                        </div>
                      </div>

                      {isSoldOut ? (
                        <span className="text-xs text-rose-700 font-extrabold bg-red-100/80 px-3.5 py-1.5 border border-red-200 rounded-xl">
                          매진
                        </span>
                      ) : (
                        <Button
                          onClick={() => handleBuyGifticon(gift.id, gift.price)}
                          disabled={purchasingId === gift.id}
                          variant="primary"
                          size="sm"
                          className="px-4 font-extrabold"
                        >
                          {purchasingId === gift.id ? "신청중..." : "구매하기"}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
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
                  <div className="absolute top-4 left-4 flex gap-1.5 flex-wrap">
                    <span className="bg-slate-100 text-slate-800 text-[9px] font-bold px-2 py-0.5 rounded-full border border-slate-200 uppercase tracking-wider">
                      유형: {CATEGORY_LABELS[item.type] || item.type}
                    </span>
                    <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border ${rarityConfig.bg} ${rarityConfig.text} ${rarityConfig.border}`}>
                      {rarityConfig.label}
                    </span>
                    {(item as any).packageId && (
                      <span className="bg-rose-50 text-rose-700 text-[9px] font-extrabold px-2 py-0.5 rounded-full border border-rose-200/50">
                        📦 {(item as any).packageName || "특별패키지"}
                      </span>
                    )}
                  </div>

                  {isOwned && (
                    <span className="absolute top-4 right-4 bg-[#B5EAD7] text-[#2F5245] text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-[#83CCA1] flex items-center gap-0.5 shadow-2xs">
                      <Check className="w-3 h-3" />
                      구매함
                    </span>
                  )}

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
                      ) : (item as any).packageId && !(item as any).isPackageActive ? (
                        <span className="text-xs text-rose-500 font-extrabold bg-rose-50/10 px-4 py-2 rounded-xl border border-rose-200">
                          판매 종료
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
