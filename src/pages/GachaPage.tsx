import { useState, useEffect } from "react";
import Card from "../components/Card";
import Button from "../components/Button";
import CharacterBubble from "../components/CharacterBubble";
import { ItemSvg } from "../components/ItemAssets";
import { Student } from "../types/database";
import { ArrowLeft, Coins, Sparkles, Gift, RefreshCw, AlertCircle, Award, CheckCircle, Info } from "lucide-react";

interface GachaPageProps {
  user: Student;
  onNavigate: (page: "home" | "games" | "roulette" | "admin" | "shop" | "decorate" | "gacha") => void;
  onRefreshPoints: (newPoints: number) => void;
}

interface DrawLog {
  drawId: string;
  itemName: string;
  selectedPart: string;
  selectedRarity: string;
  isDuplicate: boolean;
  result: string;
  createdAt: string;
}

export default function GachaPage({ user, onNavigate, onRefreshPoints }: GachaPageProps) {
  const [drawState, setDrawState] = useState<"idle" | "inserting" | "crunching" | "revealed">("idle");
  const [drawnItem, setDrawnItem] = useState<any | null>(null);
  const [isDuplicateLocal, setIsDuplicateLocal] = useState<boolean>(false);
  const [selectedPartLocal, setSelectedPartLocal] = useState<string>("");
  const [selectedRarityLocal, setSelectedRarityLocal] = useState<string>("");
  const [drawLogs, setDrawLogs] = useState<DrawLog[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successAnimation, setSuccessAnimation] = useState(false);
  const [activeTab, setActiveTab] = useState<"machine" | "odds">("machine");

  // Fetch recent draw logs from server if any, or seed with empty logs
  const fetchMyDrawLogs = async () => {
    try {
      const res = await fetch("/api/notice/latest"); // quick server check / refresh helper if custom endpoint was added
      // Or we can record locally for active session
    } catch (e) {}
  };

  useEffect(() => {
    fetchMyDrawLogs();
  }, []);

  const handleStartGachaDraw = async () => {
    if (drawState !== "idle") return;
    if (user.points < 120) {
      setErrorMessage("포인트가 부족합니다! 의상뽑기 1회에는 120P가 필요해요.");
      return;
    }

    setErrorMessage(null);
    setDrawState("inserting");

    try {
      // Step 1: Request draw
      const resp = await fetch("/api/gacha/draw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id })
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "뽑기 실패");
      }

      // Spend points locally first
      onRefreshPoints(data.student.points);

      // Play neat mechanical crunching sound effect style state transitions
      setTimeout(() => {
        setDrawState("crunching");
      }, 600);

      setTimeout(() => {
        setDrawnItem(data.item);
        setIsDuplicateLocal(data.isDuplicate);
        setSelectedPartLocal(data.selectedPart);
        setSelectedRarityLocal(data.selectedRarity);
        setDrawState("revealed");

        if (!data.isDuplicate) {
          setSuccessAnimation(true);
        }

        // Add to local draw history
        setDrawLogs(prev => [
          {
            drawId: "draw_" + Math.random().toString(36).substr(2, 7),
            itemName: data.item.name,
            selectedPart: data.selectedPart,
            selectedRarity: data.selectedRarity,
            isDuplicate: data.isDuplicate,
            result: data.result,
            createdAt: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
          },
          ...prev
        ]);
      }, 2000);

    } catch (err: any) {
      setDrawState("idle");
      setErrorMessage(err.message || "의상뽑기 중 에러가 발생해 임시 복원되었습니다.");
    }
  };

  const getRarityBadge = (rarity: string) => {
    switch (rarity) {
      case "legendary":
        return <span className="bg-amber-100 text-amber-700 border border-amber-200 text-[10px] font-black px-2 py-0.5 rounded-full">★ 전설 (Legendary)</span>;
      case "epic":
        return <span className="bg-purple-100 text-purple-700 border border-purple-200 text-[10px] font-black px-2 py-0.5 rounded-full">★ 영웅 (Epic)</span>;
      case "rare":
        return <span className="bg-sky-100 text-sky-700 border border-sky-200 text-[10px] font-bold px-2 py-0.5 rounded-full">★ 희귀 (Rare)</span>;
      default:
        return <span className="bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-bold px-2 py-0.5 rounded-full">일반 (Common)</span>;
    }
  };

  const getRarityCardStyle = (rarity: string) => {
    switch (rarity) {
      case "legendary":
        return "from-amber-100 via-yellow-50 to-orange-100 border-amber-300 ring-4 ring-amber-400/20";
      case "epic":
        return "from-purple-100 via-fuchsia-50 to-pink-100 border-purple-300 ring-4 ring-purple-400/20";
      case "rare":
        return "from-sky-100 via-blue-50 to-indigo-100 border-sky-300";
      default:
        return "from-slate-50 via-gray-50 to-slate-100 border-slate-200";
    }
  };

  const getPartKorean = (part: string) => {
    switch (part) {
      case "outfit": return "의상 코스튬 👕";
      case "hat": return "모자 헤드기어 👒";
      case "face": return "얼굴 장식 액세서리 👓";
      default: return "수풀 소품";
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Navigation */}
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => onNavigate("home")}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          <span>로비 가기</span>
        </Button>
        <span className="text-[#E8E6D9]">|</span>
        <h3 className="text-xl font-bold font-display text-[#5A5A40] flex items-center gap-2">
          🎪 물방울 의상뽑기 랜덤 가챠 ROULETTE
        </h3>
      </div>

      {/* 2. Top Banner / Description */}
      <div className="bg-gradient-to-r from-sky-50 to-indigo-50 border border-sky-100 rounded-3xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 text-left">
        <div>
          <h4 className="text-sm font-black text-indigo-900 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
            <span>최신 업데이트! 신비한 코스튬 캡슐 자판기 오픈!</span>
          </h4>
          <p className="text-xs text-indigo-700 leading-relaxed mt-1">
            보유하신 학급 포인트를 활용하여 무작위 의상, 모자, 얼굴장식 소품들을 획득해보세요!<br />
            <strong>1회 뽑기 비용은 120 포인트</strong>이며, 만약 이미 인벤토리에 보유 중인 중복 소품이 나온 경우 <strong>[꽝]</strong> 처리됩니다.
          </p>
        </div>
        
        {/* Token Balance Indicator */}
        <div className="bg-white border-2 border-indigo-200 px-5 py-3 rounded-2xl flex items-center gap-3 shrink-0 shadow-sm">
          <div className="w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shadow-3xs shrink-0 font-bold text-lg">💰</div>
          <div>
            <span className="text-[10px] font-black text-slate-400 block tracking-wider">이용가능 잔여 포인트</span>
            <span className="text-base font-extrabold text-[#5A5A40] font-mono leading-none">{user.points} P</span>
          </div>
        </div>
      </div>

      {/* 3. Main Stage Row (Machine + Logs) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Col: Vending Machine Stage (8 Cols) */}
        <div className="lg:col-span-8 flex flex-col justify-between">
          <Card variant="white" className="p-6 md:p-8 flex flex-col items-center justify-center text-center bg-white border-[#E8E6D9] relative overflow-hidden flex-grow min-h-[520px]">
            
            {/* Visual Glass Machine Capsule Tube Backdrop Decoration */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-50/40 via-white to-sky-50/20 pointer-events-none" />

            {/* ERROR CARD */}
            {errorMessage && (
              <div id="gacha-error-banner" className="w-full max-w-md p-3.5 mb-5 bg-rose-50 border border-rose-150 rounded-2xl text-xs font-bold text-rose-700 flex items-center gap-2 animate-bounce z-10 text-left">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* TAB SELECT FOR MACHINE VS ODDS INFO */}
            <div className="flex gap-1.5 mb-8 bg-slate-100 p-1 rounded-xl z-20">
              <button
                type="button"
                onClick={() => setActiveTab("machine")}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                  activeTab === "machine" ? "bg-white text-indigo-700 font-black shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                🔮 의상뽑기 크랭크
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("odds")}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                  activeTab === "odds" ? "bg-white text-indigo-700 font-black shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                📊 실시간 획득 확률표
              </button>
            </div>

            {activeTab === "machine" ? (
              <div className="w-full max-w-lg flex flex-col items-center relative z-10">
                
                {/* 1. STATE: IDLE */}
                {drawState === "idle" && (
                  <div className="space-y-6 flex flex-col items-center py-6 w-full">
                    
                    {/* Retro Vending Machine Drawing */}
                    <div className="w-56 h-72 bg-gradient-to-b from-indigo-500 to-indigo-700 rounded-t-[48px] rounded-b-[24px] border-4 border-indigo-800 shadow-lg relative flex flex-col justify-between p-4 my-2">
                      {/* Glass Capsule container */}
                      <div className="w-full h-32 bg-sky-200/50 border-2 border-indigo-900/40 rounded-t-[32px] rounded-b-[12px] relative overflow-hidden flex flex-wrap items-center justify-center p-2.5 gap-1.5">
                        <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent pointer-events-none" />
                        
                        {/* Interactive floating visual capsules */}
                        <div className="w-6 h-6 rounded-full bg-red-400 border border-white/60 animate-bounce" style={{ animationDelay: '0.1s' }} />
                        <div className="w-6 h-6 rounded-full bg-yellow-400 border border-white/60 animate-bounce" style={{ animationDelay: '0.3s' }} />
                        <div className="w-6 h-6 rounded-full bg-pink-400 border border-white/60 animate-bounce" style={{ animationDelay: '0.6s' }} />
                        <div className="w-6 h-6 rounded-full bg-cyan-400 border border-white/60 animate-bounce" style={{ animationDelay: '0.2s' }} />
                        <div className="w-6 h-6 rounded-full bg-emerald-400 border border-white/60 animate-bounce" style={{ animationDelay: '0.5s' }} />
                        <div className="w-6 h-6 rounded-full bg-purple-400 border border-white/60 animate-bounce" style={{ animationDelay: '0.4s' }} />
                      </div>

                      {/* Turning Crank dial center */}
                      <div className="flex flex-col items-center mt-3">
                        <div className="w-14 h-14 rounded-full bg-slate-200 border-4 border-indigo-900/60 shadow-inner flex items-center justify-center relative cursor-pointer hover:rotate-45 transition-transform duration-300">
                          <div className="w-12 h-2.5 bg-slate-400 rounded-full" />
                          <div className="w-2.5 h-12 bg-slate-400 rounded-full absolute" />
                          <div className="w-4 h-4 rounded-full bg-amber-500 absolute" />
                        </div>
                        <span className="text-[10px] font-black text-indigo-100 mt-1 uppercase tracking-wider">TURN CLOCKWISE</span>
                      </div>

                      {/* Outlet slot where capsule falls */}
                      <div className="w-full h-11 bg-indigo-950 border-t-2 border-indigo-900 rounded-xl mt-2 flex items-center justify-center relative p-1">
                        <div className="w-16 h-8 bg-slate-900 border-2 border-slate-700 rounded shadow-inner" />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h5 className="text-xl font-extrabold text-slate-800 tracking-tight">수풀 코스튬 행운 뽑기! 🔮</h5>
                      <p className="text-[11.5px] font-bold text-slate-500 leading-relaxed max-w-sm">
                        의상/모자/얼굴 소품 중 한 가지 카테고리 아이템이 확률에 의해 즉시 매칭 롤링 처리됩니다!
                      </p>
                    </div>

                    <Button
                      id="btn-spin-gacha"
                      variant="primary"
                      onClick={handleStartGachaDraw}
                      disabled={user.points < 120}
                      className="bg-indigo-600 hover:bg-indigo-700 border-indigo-800 text-white font-extrabold text-sm px-10 py-3.5 rounded-2xl cursor-pointer shadow-md flex items-center gap-2 select-none hover:scale-105 transition-all text-center shrink-0"
                    >
                      <Gift className="w-5 h-5 text-amber-200" />
                      <span>신나게 1회 뽑기 (120 포인트 소지)</span>
                    </Button>
                  </div>
                )}

                {/* 2. STATE: INSERTING */}
                {drawState === "inserting" && (
                  <div className="py-12 flex flex-col items-center space-y-6">
                    <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center border-4 border-indigo-200 animate-pulse">
                      <Coins className="w-8 h-8 text-indigo-600 animate-spin" />
                    </div>
                    <div className="space-y-1.5">
                      <h5 className="text-lg font-black text-indigo-900">학급 포인트 충전 조준... ⚡️</h5>
                      <p className="text-xs text-slate-500">포인트 120P를 자판기 코인 슬롯에 투입하였습니다.</p>
                    </div>
                  </div>
                )}

                {/* 3. STATE: CRUNCHING (ANIMATING SELECT) */}
                {drawState === "crunching" && (
                  <div className="py-10 flex flex-col items-center space-y-7">
                    
                    {/* Shaking Capsule Machine Animation */}
                    <div className="w-48 h-60 bg-indigo-600 rounded-t-[40px] rounded-b-[20px] border-4 border-indigo-800 animate-bounce flex flex-col justify-between p-4 relative shadow-lg">
                      {/* Glass Capsule container */}
                      <div className="w-full h-24 bg-sky-100/50 border-2 border-indigo-900/40 rounded-t-[28px] rounded-b-[10px] relative overflow-hidden flex flex-wrap items-center justify-center p-2 gap-1 bg-yellow-250">
                        {/* Shaking capsules */}
                        <div className="w-6 h-6 rounded-full bg-red-400 border border-white/60 animate-ping absolute" />
                        <div className="w-6 h-6 rounded-full bg-yellow-400 border border-white/60 animate-ping absolute" style={{ animationDelay: '0.2s' }} />
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-teal-400 to-indigo-500 border-2 border-white animate-spin absolute" />
                      </div>

                      {/* Turning Crank */}
                      <div className="flex flex-col items-center">
                        <div className="w-12 h-12 rounded-full bg-slate-200 border-4 border-indigo-900/60 shadow-lg animate-spin">
                          <div className="w-10 h-2 bg-slate-400 rounded-full" />
                        </div>
                      </div>

                      {/* Outlet slot */}
                      <div className="w-full h-10 bg-indigo-950 border-t-2 border-indigo-900 rounded-lg mt-1 flex items-center justify-center">
                        <span className="text-[9px] font-black text-yellow-300 animate-pulse">CAPSULE ROLLING!</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h5 className="text-base font-black text-indigo-900 flex items-center justify-center gap-1">
                        <RefreshCw className="w-4 h-4 animate-spin text-indigo-500" />
                        <span>의상 자판기 가동 슬롯 정밀 추적 중...</span>
                      </h5>
                      <p className="text-xs text-slate-400 font-semibold">드르륵 탁! 두구두구 물방울 캡슐이 굴러떨어집니다!</p>
                    </div>
                  </div>
                )}

                {/* 4. STATE: REVEALED CARD */}
                {drawState === "revealed" && drawnItem && (
                  <div className="w-full flex flex-col items-center space-y-6 py-4">
                    
                    {/* Celebration Alert or Crack alert */}
                    {isDuplicateLocal ? (
                      <div className="p-3.5 bg-rose-50 border border-rose-150 rounded-2xl text-xs font-bold text-rose-700 flex items-center gap-2 max-w-sm animate-pulse shadow-3xs text-left">
                        <span className="text-xl">⚠️</span>
                        <div>
                          <p className="font-extrabold text-rose-800">아쉬운 중복 [꽝] 당첨!</p>
                          <p className="text-[11px] text-rose-600 mt-0.5 leading-relaxed font-semibold">
                            벌써 인벤토리에 보관된 코스튬입니다. 이번 기회에는 꽝 처리되어 중복 수령되지 않습니다.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3.5 bg-emerald-50 border border-emerald-150 rounded-2xl text-xs font-bold text-emerald-800 flex items-center gap-2 max-w-sm shadow-3xs text-left animate-bounce">
                        <span className="text-xl">🎉</span>
                        <div>
                          <p className="font-extrabold text-emerald-900 text-sm">축하합니다! 새 소품 획득 성공!</p>
                          <p className="text-[11px] text-emerald-700 mt-0.5 leading-relaxed font-semibold">
                            획득한 의상이 보관함에 즉시 추가되었습니다! 코디 센터에서 귀엽게 코디해 주세요.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Capsule-Crack Opened Showcase Card */}
                    <div className={`w-full max-w-xs p-6 rounded-3xl border bg-gradient-to-b ${getRarityCardStyle(selectedRarityLocal)} shadow-md flex flex-col items-center relative transition-all duration-500`}>
                      
                      {/* Shiny Particles Background for new legendary/epic items */}
                      {(selectedRarityLocal === "legendary" || selectedRarityLocal === "epic") && !isDuplicateLocal && (
                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#FAF0C0]/40 via-transparent to-transparent pointer-events-none animate-pulse" />
                      )}

                      {/* Display Part Category badge */}
                      <div className="mb-3.5">
                        <span className="bg-slate-800/80 text-white font-black text-[9px] uppercase tracking-widest px-2.5 py-0.75 rounded-full shadow-3xs block">
                          {getPartKorean(selectedPartLocal)}
                        </span>
                      </div>

                      {/* SVG Illustration Vector of the Drawn Item */}
                      <div className="w-32 h-32 bg-white/80 rounded-2xl border border-white flex items-center justify-center p-4 shadow-inner mb-4 relative">
                        <ItemSvg cssKey={drawnItem.css_key} />
                        
                        {/* Crack Overlays for Duplicates */}
                        {isDuplicateLocal && (
                          <div className="absolute inset-0 bg-rose-50/45 rounded-2xl flex items-center justify-center select-none font-sans">
                            <span className="text-6xl opacity-70">💔</span>
                          </div>
                        )}
                      </div>

                      {/* Item Meta */}
                      <div className="text-center space-y-1">
                        <div className="mb-1 flex items-center justify-center">
                          {getRarityBadge(selectedRarityLocal)}
                        </div>
                        <h4 className="text-base font-black text-slate-800 block">
                          {drawnItem.name}
                        </h4>
                        <p className="text-[11px] font-bold text-slate-450 leading-relaxed max-w-[220px]">
                          {drawnItem.description || "이쁜 물방울 전용 수풀 코스튬 소품 코디 자재입니다."}
                        </p>
                      </div>

                      {/* Stamp tag */}
                      <span className={`absolute -bottom-2 -right-2 text-[9px] font-black px-2.5 py-1 rounded-lg border shadow-3xs uppercase tracking-wider select-none ${
                        isDuplicateLocal 
                          ? "bg-rose-100 text-rose-700 border-rose-250 -rotate-12" 
                          : "bg-emerald-100 text-emerald-700 border-emerald-250 -rotate-12"
                      }`}>
                        {isDuplicateLocal ? "MISS (꽝)" : "NEW (신규)"}
                      </span>

                    </div>

                    <div className="flex gap-2">
                      <Button
                        id="btn-retry-gacha"
                        variant="primary"
                        disabled={user.points < 120}
                        onClick={handleStartGachaDraw}
                        className="bg-indigo-600 hover:bg-indigo-700 border-indigo-800 text-white font-extrabold text-xs px-6 py-3 rounded-xl cursor-pointer"
                      >
                        🔄 다른 소품 한 번 더 뽑기!
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setDrawState("idle");
                          setDrawnItem(null);
                        }}
                        className="px-6 py-3 text-xs text-slate-500 font-bold border-slate-200"
                      >
                        창 닫기
                      </Button>
                    </div>

                  </div>
                )}

              </div>
            ) : (
              <div className="w-full max-w-lg text-left space-y-5 py-2 z-10">
                <div className="bg-sky-50 p-4 rounded-2xl border border-sky-100 flex items-start gap-2">
                  <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                  <p className="text-xs font-bold text-sky-700 leading-relaxed">
                    의상뽑기 확률은 수학적 난수로 작동하며, 일반(Common), 희귀(Rare), 영웅(Epic), 전설(Legendary) 등급에 맞춰 실시간으로 당첨 구간을 연출합니다.
                  </p>
                </div>

                <div className="border border-slate-100 rounded-2xl overflow-hidden bg-white shadow-xs">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-700 border-b font-extrabold">
                        <th className="p-3">당첨 등급 (Rarity)</th>
                        <th className="p-3 text-center w-28">확률 (Probability)</th>
                        <th className="p-3">포함 아이템 목록 및 설명</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-semibold text-slate-600">
                      <tr>
                        <td className="p-3 font-black text-amber-600">★ 전설 (Legendary)</td>
                        <td className="p-3 text-center text-amber-700 font-bold font-mono">3.0%</td>
                        <td className="p-3 text-[11px] text-slate-500 leading-normal">
                          은하수 우라늄 왕관, 황금 물방울 왕복 등 전설급 최고 스킨 2종류
                        </td>
                      </tr>
                      <tr>
                        <td className="p-3 font-black text-purple-600">★ 영웅 (Epic)</td>
                        <td className="p-3 text-center text-purple-700 font-bold font-mono">12.0%</td>
                        <td className="p-3 text-[11px] text-slate-500 leading-normal">
                          무지개 보호구 갑옷, 별가루 로망 망토 등 고귀한 정예 스킨 5종류
                        </td>
                      </tr>
                      <tr>
                        <td className="p-3 font-extrabold text-sky-600">★ 희귀 (Rare)</td>
                        <td className="p-3 text-center text-sky-700 font-bold font-mono">30.0%</td>
                        <td className="p-3 text-[11px] text-slate-500 leading-normal">
                          개구리 조끼, 꼬마 우주 비활성 헬멧 등 이색적인 특화 스킨 10종류
                        </td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold text-slate-600">일반 (Common)</td>
                        <td className="p-3 text-center text-slate-500 font-bold font-mono">55.0%</td>
                        <td className="p-3 text-[11px] text-slate-450 leading-normal">
                          노란 우비 꼭지모자, 별빛 샌드위치 티셔츠 등 기본 클래식 스킨 20종류
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="bg-[#FAF9F5] border border-[#E8E6D9] p-3 text-[10.5px] text-[#8A8A70] rounded-xl leading-relaxed">
                  ※ <strong>참고자료:</strong> 이미 보유 중인 아이템이 당출되면 꽝(Duplicate Miss)으로 귀속될 수 있으니 미리 보관함을 확인해보시는 것이 권장됩니다.
                </div>
              </div>
            )}

          </Card>
        </div>

        {/* Right Col: Personal Sessions Live Logs (4 Cols) */}
        <div className="lg:col-span-4 flex flex-col">
          <Card variant="white" className="p-5 border-[#E8E6D9] flex flex-col justify-between flex-grow text-left">
            <div>
              <h4 className="text-sm font-black text-slate-700 flex items-center gap-1.5 border-b border-[#E8E6D9] pb-3 mb-3 shrink-0">
                <Award className="w-4 h-4 text-indigo-500" />
                <span>방금 뽑은 의상 가챠 내역</span>
              </h4>

              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                {drawLogs.length === 0 ? (
                  <div className="py-20 text-center text-slate-450 text-xs">
                    🎰 이번 세션에서 실행한 가챠 내역이 공란입니다. 자판기를 돌려보세요!
                  </div>
                ) : (
                  drawLogs.map(log => {
                    const isDup = log.isDuplicate;
                    return (
                      <div key={log.drawId} className={`p-2.5 rounded-xl border flex flex-col gap-1 transition-all ${
                        isDup ? "bg-slate-50/50 border-slate-100" : "bg-emerald-50/40 border-emerald-100"
                      }`}>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className={`font-black uppercase text-[9px] px-1.5 py-0.25 rounded ${
                            isDup ? "bg-slate-200 text-slate-650" : "bg-[#B5EAD7] text-[#2F5245]"
                          }`}>
                            {isDup ? "꽝 (보유중)" : "수령완료!"}
                          </span>
                          <span className="font-mono text-slate-400 font-bold">{log.createdAt}</span>
                        </div>
                        <div className="flex items-center justify-between mt-0.5">
                          <span className="font-bold text-slate-700 text-xs truncate max-w-[120px]">{log.itemName}</span>
                          <span className="text-[10px] text-indigo-600 font-bold">{getPartKorean(log.selectedPart).split(" ")[0]}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 shrink-0 mt-4">
              <div className="bg-[#FAF9F5] p-3 rounded-xl border border-[#E8E6D9]/70 text-[10px] text-[#8A8A70] leading-relaxed">
                👉 <strong>Tip!</strong> 뽑은 아이템은 홈 화면 하단 <strong>[방울 꾸미기]</strong> 메뉴로 이동해서 장착할 수 있습니다.
              </div>
            </div>
          </Card>
        </div>

      </div>

    </div>
  );
}
