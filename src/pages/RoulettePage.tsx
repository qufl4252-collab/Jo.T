import { useState } from "react";
import Card from "../components/Card";
import Button from "../components/Button";
import CharacterBubble from "../components/CharacterBubble";
import { Student } from "../types/database";
import { ArrowLeft, RefreshCw, Trophy, Coins, Info } from "lucide-react";

interface RoulettePageProps {
  id?: string;
  user: Student;
  onNavigate: (page: "home" | "bingo" | "roulette" | "admin") => void;
  onRefreshPoints: (newPoints: number) => void;
}

const SECTIONS = [
  { amount: 0, label: "꽝 (0P)", color: "bg-slate-300 text-slate-800" },
  { amount: 5, label: "5P", color: "bg-orange-200 text-orange-950" },
  { amount: 15, label: "15P", color: "bg-sky-200 text-sky-950" },
  { amount: 30, label: "30P", color: "bg-purple-200 text-purple-950" },
  { amount: 60, label: "60P", color: "bg-emerald-200 text-emerald-950" },
  { amount: 150, label: "150P 🥉", color: "bg-yellow-200 text-yellow-950" },
  { amount: 1000, label: "1000P 🥈", color: "bg-pink-300 text-pink-950" },
  { amount: 5000, label: "5000P 🥇", color: "bg-amber-400 text-amber-950" }
];

export default function RoulettePage({
  id,
  user,
  onNavigate,
  onRefreshPoints
}: RoulettePageProps) {
  const [spinning, setSpinning] = useState(false);
  const [dropletMood, setDropletMood] = useState<'idle' | 'happy' | 'excited' | 'waiting' | 'myTurn' | 'bingoReady' | 'win' | 'sad'>('idle');
  const [rotation, setRotation] = useState(0);
  const [resultAmount, setResultAmount] = useState<number | null>(null);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  const [recentLogs, setRecentLogs] = useState<{ id: string; gain: number; date: string }[]>([]);

  const handleSpin = async () => {
    if (spinning) return;
    if (user.points < 30) {
      setErrorLocal("최소 30포인트 이상 가지고 있어야 룰렛을 돌릴 수 있어요.");
      return;
    }

    setErrorLocal(null);
    setResultAmount(null);
    setSpinning(true);
    setDropletMood('waiting');

    try {
      const resp = await fetch("/api/roulette/spin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id })
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "실패!");
      }

      // Find the segment matching the gain
      const targetGain = data.gain;
      const targetIndex = SECTIONS.findIndex(s => s.amount === targetGain);
      
      // Calculate rotation degree
      // We divide 360 deg by 8 sections (45 deg each)
      const segmentDeg = 45;
      const targetAngle = 360 - (targetIndex * segmentDeg) - (segmentDeg / 2);
      
      // 4 full spins (1440 deg) + angle
      const finalSpinDegrees = rotation + 1440 + targetAngle;
      setRotation(finalSpinDegrees);

      // Wait for spin transition (3.5 seconds)
      setTimeout(() => {
        setSpinning(false);
        setResultAmount(targetGain);
        onRefreshPoints(data.balance);
        
        // Update character reaction based on roulette points won
        if (targetGain === 0) {
          setDropletMood('sad');
        } else if (targetGain <= 10) {
          setDropletMood('happy');
        } else if (targetGain <= 100) {
          setDropletMood('excited');
        } else {
          setDropletMood('win');
        }
        
        // Log outcome locally
        setRecentLogs(prev => [
          {
            id: Math.random().toString(36).substr(2, 5),
            gain: targetGain,
            date: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          },
          ...prev.slice(0, 4)
        ]);
      }, 3500);

    } catch (err: any) {
      setSpinning(false);
      setDropletMood('sad');
      setErrorLocal(err.message || "오류가 발생해 룰렛을 진행할 수 없습니다.");
    }
  };

  return (
    <div id={id || "roulette_activity"} className="space-y-6">
      
      {/* 1. Back and title header */}
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => onNavigate("home")}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          <span>로비 가기</span>
        </Button>
        <span className="text-[#E8E6D9]">|</span>
        <h3 className="text-xl font-bold font-display text-[#5A5A40]">
          🎡 물방울 행운의 포인트 룰렛
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        
        {/* 2. Left side: The Wheel viewport (md:col-span-7) */}
        <Card className="md:col-span-7 p-6 flex flex-col justify-center items-center text-center bg-white border-[#E8E6D9] relative overflow-hidden">
          
          {/* Top arrow pointer */}
          <div className="relative z-20 mb-3">
            <div className="w-0 h-0 border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-t-[24px] border-t-[#5A5A40] filter drop-shadow-xs" />
            <div className="absolute top-[-30px] left-1/2 -translate-x-1/2 text-[10px] font-bold bg-[#5A5A40] text-white px-2.5 py-0.5 rounded-full select-none whitespace-nowrap">
              당첨선
            </div>
          </div>

          {/* Circular Wheel container */}
          <div className="relative w-72 h-72 rounded-full border-8 border-[#5A5A40] shadow-md overflow-hidden bg-[#FFFDF5] flex items-center justify-center">
            
            {/* Spinning layer */}
            <div 
              className="absolute inset-0 transition-transform"
              style={{ 
                transform: `rotate(${rotation}deg)`,
                transition: spinning ? 'transform 3.5s cubic-bezier(0.15, 0.85, 0.35, 1)' : 'none'
              }}
            >
              {SECTIONS.map((sec, idx) => {
                const angle = idx * 45;
                // Alternate background fills inside segments
                const sectionBg = idx % 2 === 0 ? "bg-[#FFF9DB]/10" : "bg-[#B5EAD7]/10";
                return (
                  <div
                    key={idx}
                    className={`absolute inset-0 origin-center ${sectionBg}`}
                    style={{ transform: `rotate(${angle}deg)` }}
                  >
                    {/* Visual segment border */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[2px] h-1/2 bg-[#5A5A40]/15" />
                    
                    {/* Wedge value centered */}
                    <span 
                      className={`absolute top-6 left-1/2 -translate-x-1/2 font-extrabold text-sm filter select-none tracking-tight`}
                      style={{ 
                        transform: 'rotate(22.5deg)', 
                        transformOrigin: 'top center',
                        color: sec.amount === 5000 ? '#A0522D' :
                               sec.amount === 1000 ? '#8C3A5A' :
                               sec.amount === 150 ? '#8C7B44' :
                               sec.amount === 60 ? '#454D32' :
                               sec.amount === 30 ? '#513663' :
                               sec.amount === 15 ? '#5A5A40' :
                               sec.amount === 5 ? '#8C5A3C' : '#8A8A70'
                      }}
                    >
                      {sec.label}
                    </span>
                  </div>
                );
              })}

              {/* Decorative design stripes circles */}
              <div className="absolute inset-4 rounded-full border border-[#5A5A40]/5 pointer-events-none" />
              <div className="absolute inset-12 rounded-full border border-[#5A5A40]/5 pointer-events-none" />
              <div className="absolute inset-20 rounded-full border border-[#5A5A40]/10 pointer-events-none" />
            </div>

            {/* Inner center gold core hub */}
            <div className="absolute w-14 h-14 rounded-full bg-[#FFF9DB] border-4 border-[#5A5A40] flex items-center justify-center z-10 shadow-sm">
              <span className="text-xl filter drop-shadow-xs">💧</span>
            </div>

          </div>

          {/* Trigger Panel */}
          <div className="mt-8 space-y-4 w-full max-w-sm flex flex-col items-center">
            
            {/* Cute Droplet Companion Reaction Banner */}
            <div className="flex items-center gap-3.5 bg-[#FDFCF0]/60 border border-[#E8E6D9] px-4 py-2.5 rounded-2xl w-full justify-start text-left">
              <div className="flex-shrink-0">
                <CharacterBubble 
                  characterId={user.character_id} 
                  size="sm" 
                  mood={dropletMood} 
                  equippedItems={user.equipped_items} 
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
              <div className="flex-1">
                <span className="text-[9px] font-bold text-[#9A9A80] block uppercase tracking-wide">내 룰렛 응원 요정</span>
                <span className="text-xs font-bold text-[#5A5A40]">
                  {dropletMood === 'idle' && "기다리는 중... 대박 가볼까요? 💧"}
                  {dropletMood === 'waiting' && "두근두근! 높은 점수로 슝슝~! ⏱️"}
                  {dropletMood === 'sad' && "앗... 우울하지만 다음엔 꼭 성공해요! 😭"}
                  {dropletMood === 'happy' && "짝짝짜작! 따끈따끈 포인트 획득! 🌻"}
                  {dropletMood === 'excited' && "어머나! 기쁜 점수가 쏟아졌어요! ⭐"}
                  {dropletMood === 'win' && "와아아아!! 진짜 신급 초대박 당첨!! 🏆"}
                </span>
              </div>
            </div>

            {errorLocal && (
              <div className="p-3 bg-red-50 text-[#7A3631] border border-[#FFDAC1] text-xs font-semibold rounded-xl">
                ⚠️ {errorLocal}
              </div>
            )}

            {resultAmount !== null && (
              <div className="p-4 bg-[#FFF9DB]/40 border border-[#F2E8A6] rounded-2xl animate-scaleUp text-center">
                <span className="text-sm font-semibold text-[#8C7B44] block">축하합니다! 당첨 결과</span>
                <span className="text-3xl font-extrabold font-display text-[#5A5A40] mt-1 block">
                  {resultAmount === 0 ? "😭 다음 기회에 (0P)" : `🎉 +${resultAmount}P 당첨!`}
                </span>
                <span className="text-[11px] text-[#8C7B44] mt-1 block">
                  {resultAmount === 0 
                    ? "앗, 지출한 참가비 30P가 소멸되었습니다." 
                    : `참가비 30P를 차감하고 차액 ${resultAmount - 30 >= 0 ? "+" : ""}${resultAmount - 30}P가 가산되었습니다.`}
                </span>
              </div>
            )}

            <Button
              variant="amber"
              size="xl"
              onClick={handleSpin}
              disabled={spinning}
              className="w-full py-4 text-slate-950 text-lg flex items-center justify-center gap-1.5"
            >
              <RefreshCw className={`w-5 h-5 text-[#8C5A3C] ${spinning ? 'animate-spin' : ''}`} />
              <span>{spinning ? "행운의 물방울 회전 중..." : "🎯 룰렛 돌리기 (30P 필요)"}</span>
            </Button>

            <div className="text-[11px] text-[#9A9A80] font-bold">
              * 내 현재 보관 포인트: <span className="font-extrabold text-[#8C7B44] bg-[#FFF9DB] border border-[#F2E8A6] px-2.5 py-0.5 rounded-full">{user.points} P</span>
            </div>
          </div>

        </Card>

        {/* 3. Right side: Table and results history log (md:col-span-5) */}
        <div className="md:col-span-5 flex flex-col gap-6">
          
          {/* Rewards probability description */}
          <Card variant="white">
            <h4 className="text-sm font-bold text-[#5A5A40] flex items-center gap-1.5 mb-3 border-b border-[#E8E6D9] pb-2">
              <Info className="w-4 h-4 text-[#5A5A40]" />
              <span>룰렛 등급별 당첨 안내</span>
            </h4>
            <div className="divide-y divide-[#E8E6D9] text-xs text-[#4A4A4A]">
              <div className="py-2 flex justify-between">
                <span className="font-semibold text-[#5A5A40] flex items-center gap-1">🥇 신화급 찬란한 왕관 (5000P)</span>
                <span className="font-extrabold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-md">0.12% 극악 확률!</span>
              </div>
              <div className="py-2 flex justify-between">
                <span className="font-semibold text-[#5A5A40] flex items-center gap-1">🥈 전설급 지존의 손길 (1000P)</span>
                <span className="font-bold text-orange-600 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-md">0.38% 기적 확률!</span>
              </div>
              <div className="py-2 flex justify-between">
                <span className="font-semibold text-[#5A5A40] flex items-center gap-1">🥉 에픽급 무지개 응원봉 (150P)</span>
                <span className="font-bold text-purple-600 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-md">1.0% 대박 확률</span>
              </div>
              <div className="py-2 flex justify-between">
                <span className="font-semibold text-[#5A5A40]">🌿 레어급 푸른 물방울 (60P)</span>
                <span className="font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">3.5% 희귀 확률</span>
              </div>
              <div className="py-2 flex justify-between">
                <span className="font-semibold text-slate-700">🔋 본전 충전 보석 (30P)</span>
                <span className="font-bold text-[#4A4A4A]">10.0% 확률</span>
              </div>
              <div className="py-2 flex justify-between">
                <span className="font-semibold text-slate-700">🧪 일반 무지개 가루 (15P)</span>
                <span className="font-bold text-[#4A4A4A]">15.0% 확률</span>
              </div>
              <div className="py-2 flex justify-between">
                <span className="font-semibold text-slate-700">🍃 일반 찌그러진 껍데기 (5P)</span>
                <span className="font-bold text-[#4A4A4A]">20.0% 확률</span>
              </div>
              <div className="py-2 flex justify-between">
                <span className="font-semibold text-slate-700">💀 꽝 - 흔한 흙먼지 (0P)</span>
                <span className="font-bold text-[#4A4A4A]">50.0% 확률</span>
              </div>
            </div>
            <p className="text-[10px] text-[#9A9A80] mt-2.5 leading-snug">
              * 확률합계는 100%이며, MapleStory / Dungeon & Fighter 급의 짜릿한 최고급 드롭율을 즐겨보세요!
            </p>
          </Card>

          {/* Session history logs */}
          <Card variant="white">
            <h4 className="text-sm font-bold text-[#5A5A40] flex items-center gap-1.5 mb-3">
              <Trophy className="w-4 h-4 text-[#8C7B44]" />
              <span>방금 내가 거둔 성적 ({recentLogs.length}회)</span>
            </h4>
            
            {recentLogs.length === 0 ? (
              <div className="py-12 text-center text-[#9A9A80] text-xs border border-dashed border-[#E8E6D9] rounded-xl bg-[#FDFCF0]/55">
                🎲 아래 룰렛을 돌려 이번 시간 성과를 확인하세요!
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
                {recentLogs.map((log) => (
                  <div key={log.id} className="p-2 bg-[#F5F5F0] border border-[#E8E6D9] rounded-xl text-xs flex justify-between items-center">
                    <span className="text-[#9A9A80] font-semibold">{log.date} 돌림</span>
                    <span className={`font-bold ${log.gain >= 10 ? "text-[#2F5245]" : "text-[#7A3631]"}`}>
                      {log.gain === 0 ? "꽝 (0P)" : `+${log.gain} P 획득!`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>

        </div>

      </div>

    </div>
  );
}
