import { useState } from "react";
import Card from "../components/Card";
import Button from "../components/Button";
import CharacterBubble from "../components/CharacterBubble";
import { Student } from "../types/database";
import { ArrowLeft, RefreshCw, Trophy, Coins, Info } from "lucide-react";

interface RoulettePageProps {
  id?: string;
  user: Student;
  onNavigate: (page: "home" | "bingo" | "games" | "roulette" | "admin" | "shop" | "decorate") => void;
  onRefreshPoints: (newPoints: number) => void;
}

const SECTIONS = [
  { amount: 0, label: "꽝 (0P)", color: "bg-slate-300 text-slate-800" },
  { amount: 5, label: "5P", color: "bg-orange-200 text-orange-950" },
  { amount: 15, label: "15P", color: "bg-sky-200 text-sky-950" },
  { amount: 30, label: "30P", color: "bg-purple-200 text-purple-950" },
  { amount: 60, label: "60P", color: "bg-emerald-200 text-emerald-950" },
  { amount: 150, label: "150P 🏅", color: "bg-yellow-200 text-yellow-950" },
  { amount: 1000, label: "1000P 🥈", color: "bg-pink-300 text-pink-950" },
  { amount: 5000, label: "5000P 🥇", color: "bg-amber-400 text-amber-950" }
];

export default function RoulettePage({
  id,
  user,
  onNavigate,
  onRefreshPoints
}: RoulettePageProps) {
  const [spinningState, setSpinningState] = useState<'idle' | 'spinning' | 'stopping'>('idle');
  const [dropletMood, setDropletMood] = useState<'idle' | 'happy' | 'excited' | 'waiting' | 'myTurn' | 'bingoReady' | 'win' | 'sad'>('idle');
  const [rotation, setRotation] = useState(0);
  const [startTime, setStartTime] = useState<number>(0);
  const [resultAmount, setResultAmount] = useState<number | null>(null);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  const [recentLogs, setRecentLogs] = useState<{ id: string; gain: number; date: string }[]>([]);

  // 1대 가상 라디안 삼각함수 그리기 헬퍼
  const d2r = (deg: number) => (deg * Math.PI) / 180;
  
  const getPiePath = (cx: number, cy: number, r: number, startDeg: number, endDeg: number) => {
    const x1 = cx + r * Math.cos(d2r(startDeg));
    const y1 = cy + r * Math.sin(d2r(startDeg));
    const x2 = cx + r * Math.cos(d2r(endDeg));
    const y2 = cy + r * Math.sin(d2r(endDeg));
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`;
  };

  // 1. 룰렛 돌리기 시작! (포인트 소지 검사 후 무제한 회전 돌입)
  const handleStartSpin = () => {
    if (spinningState !== "idle") return;
    if (user.points < 30) {
      setErrorLocal("최소 30포인트 이상 가지고 있어야 룰렛을 돌릴 수 있어요.");
      return;
    }

    setErrorLocal(null);
    setResultAmount(null);
    setSpinningState("spinning");
    setDropletMood('waiting');
    
    // 시작 타임스탬프 기록 (현재 각도 계산용)
    setStartTime(Date.now());
  };

  // 2. STOP 버튼 클릭! (비동기 당첨 결정 후 누적 각도에서 부드러운 안착 제동 시작)
  const handleStopSpin = async () => {
    if (spinningState !== "spinning") return;
    setSpinningState("stopping");

    // STOP을 누르는 찰나의 누적 각도 구하기 (1회전 800ms 속도 기준, ms당 0.45도 가속)
    const elapsed = Date.now() - startTime;
    const currentAngle = elapsed * 0.45;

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

      const targetGain = data.gain;
      const targetIndex = SECTIONS.findIndex(s => s.amount === targetGain);
      
      // 당첨 화살표(12시, 0도)에 기적처럼 중심선을 조준하기 위한 수학 수식
      const targetAngle = 360 - (targetIndex * 45) - 22.5;
      
      // 감속 시 3바퀴(1080)를 힘차게 회전하면서 타겟 세그먼트 정중앙으로 흡수 제동
      const finalSpinDegrees = Math.ceil(currentAngle / 360) * 360 + 1080 + targetAngle;
      setRotation(finalSpinDegrees);

      // 2.5초 브레이크 감속 연출 완료 시점 정산
      setTimeout(() => {
        setSpinningState("idle");
        setResultAmount(targetGain);
        onRefreshPoints(data.balance);
        
        // 결과 등급별 피드백 기분
        if (targetGain === 0) {
          setDropletMood('sad');
        } else if (targetGain <= 15) {
          setDropletMood('happy');
        } else if (targetGain <= 150) {
          setDropletMood('excited');
        } else {
          setDropletMood('win');
        }
        
        // 이력 로깅
        setRecentLogs(prev => [
          {
            id: Math.random().toString(36).substring(2, 7),
            gain: targetGain,
            date: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          },
          ...prev.slice(0, 4)
        ]);
      }, 2500);

    } catch (err: any) {
      setSpinningState("idle");
      setDropletMood('sad');
      setErrorLocal(err.message || "오류가 발생해 룰렛을 제어하지 못했습니다.");
    }
  };

  return (
    <div id={id || "roulette_activity"} className="space-y-6">
      
      {/* 귀여운 CSS 애니메이션 스타일 정의 헤더 */}
      <style>{`
        @keyframes spin-constant {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
      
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
          <div className="relative z-20 mb-3 animate-pulse">
            <div className="w-0 h-0 border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-t-[24px] border-t-red-500 filter drop-shadow-md" />
            <div className="absolute top-[-30px] left-1/2 -translate-x-1/2 text-[10px] font-extrabold bg-red-500 text-white px-2.5 py-0.5 rounded-full select-none whitespace-nowrap shadow-xs">
              당첨선 📌
            </div>
          </div>

          {/* Circular Wheel container */}
          <div className="relative w-72 h-72 rounded-full border-8 border-[#5A5A40] shadow-xl overflow-hidden bg-[#FFFDF5] flex items-center justify-center">
            
            {/* spinning layer */}
            <div 
              className={`w-full h-full flex items-center justify-center`}
              style={
                spinningState === "spinning" 
                  ? { animation: 'spin-constant 0.8s linear infinite' } 
                  : { 
                      transform: `rotate(${rotation}deg)`,
                      transition: spinningState === "stopping" ? 'transform 2.5s cubic-bezier(0.15, 0.85, 0.35, 1)' : 'none'
                    }
              }
            >
              <svg viewBox="0 0 300 300" className="w-full h-full select-none overflow-visible">
                {SECTIONS.map((sec, idx) => {
                  const startDeg = -90 + idx * 45;
                  const endDeg = startDeg + 45;
                  
                  // 눈부시게 러블리한 파스텔톤 조합
                  const colors = [
                    { bg: "#F1F5F9", text: "#475569" }, // 0P (꽝)
                    { bg: "#FFEDD5", text: "#EA580C" }, // 5P
                    { bg: "#E0F2FE", text: "#0284C7" }, // 15P
                    { bg: "#FAE8FF", text: "#C084FC" }, // 30P
                    { bg: "#D1FAE5", text: "#059669" }, // 60P
                    { bg: "#FEF9C3", text: "#CA8A04" }, // 150P
                    { bg: "#FCE7F3", text: "#DB2777" }, // 1000P
                    { bg: "#FEF08A", text: "#D97706" }  // 5000P
                  ];
                  
                  const activeColor = colors[idx] || { bg: "#ffffff", text: "#333333" };
                  
                  // 중심 기준 텍스트 정밀 구형 좌표
                  const textR = 98;
                  const midDeg = startDeg + 22.5; 
                  const tx = 150 + textR * Math.cos(d2r(midDeg));
                  const ty = 150 + textR * Math.sin(d2r(midDeg));
                  
                  // 수지 방사형 정렬
                  const fontRotation = midDeg + 90;

                  return (
                    <g key={idx}>
                      <path 
                        d={getPiePath(150, 150, 138, startDeg, endDeg)}
                        fill={activeColor.bg}
                        stroke="#5A5A40"
                        strokeWidth="1.5"
                      />
                      <text
                        x={tx}
                        y={ty}
                        transform={`rotate(${fontRotation}, ${tx}, ${ty})`}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill={activeColor.text}
                        className="font-black"
                        style={{ fontSize: "11px", letterSpacing: "-0.05em" }}
                      >
                        {sec.label}
                      </text>
                    </g>
                  );
                })}

                {/* 테두리 정원 데코 */}
                <circle cx="150" cy="150" r="138" fill="none" stroke="#5A5A40" strokeWidth="5" />
                <circle cx="150" cy="150" r="132" fill="none" stroke="#5A5A40" strokeOpacity="0.1" strokeWidth="0.8" />
              </svg>
            </div>

            {/* Inner center gold core hub */}
            <div className="absolute w-14 h-14 rounded-full bg-[#FFF9DB] border-4 border-[#5A5A40] flex items-center justify-center z-10 shadow-md">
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
              <div className="p-3 bg-red-50 text-[#7A3631] border border-[#FFDAC1] text-xs font-semibold rounded-xl w-full">
                ⚠️ {errorLocal}
              </div>
            )}

            {resultAmount !== null && (
              <div className="p-4 bg-[#FFF9DB]/40 border border-[#F2E8A6] rounded-2xl animate-scaleUp text-center w-full">
                <span className="text-sm font-semibold text-[#8C7B44] block">축하합니다! 당첨 결과</span>
                <span className="text-3xl font-extrabold font-display text-[#5A5A40] mt-1 block">
                  {resultAmount === 0 ? "😭 다음 기회에 (0P)" : `🎉 +${resultAmount}P 당첨!`}
                </span>
                <span className="text-[11px] text-[#8C7B44] mt-1 block leading-normal">
                  {resultAmount === 0 
                    ? "앗, 지출한 참가비 30P가 소멸되었습니다." 
                    : `참가비 30P를 차감하고 차액 ${resultAmount - 30 >= 0 ? "+" : ""}${resultAmount - 30}P가 가산되었습니다.`}
                </span>
              </div>
            )}

            {spinningState === "idle" ? (
              <Button
                variant="amber"
                size="xl"
                onClick={handleStartSpin}
                className="w-full py-4 text-slate-950 text-lg flex items-center justify-center gap-1.5 shadow-md active:scale-98 transition-all"
              >
                <RefreshCw className="w-5 h-5 text-[#8C5A3C]" />
                <span>🎯 룰렛 돌리기 (30P 필요)</span>
              </Button>
            ) : (
              <Button
                variant="danger"
                size="xl"
                onClick={handleStopSpin}
                disabled={spinningState === "stopping"}
                className={`w-full py-4 text-white text-lg flex items-center justify-center gap-1.5 shadow-lg active:scale-95 transition-all ${
                  spinningState === "stopping" 
                    ? "bg-slate-400 border-slate-500 cursor-not-allowed" 
                    : "bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 border-rose-700 animate-pulse font-black"
                }`}
              >
                {spinningState === "spinning" ? (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
                    <span>🛑 스톱 (STOP) 누르기!</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin text-white" />
                    <span>브레이크 감속 중... ⏱️</span>
                  </>
                )}
              </Button>
            )}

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
                <span className="font-semibold text-[#5A5A40] flex items-center gap-1">🏅 에픽급 무지개 응원봉 (150P)</span>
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
              <div className="py-12 text-center text-[#9A9A80] text-xs border border-dashed border-[#E8E6D9] rounded-xl bg-[#FDFCF0]/55 font-semibold">
                🎲 아래 룰렛을 돌려 이번 시간 성과를 확인하세요!
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
                {recentLogs.map((log) => (
                  <div key={log.id} className="p-2 bg-[#F5F5F0] border border-[#E8E6D9] rounded-xl text-xs flex justify-between items-center">
                    <span className="text-[#9A9A80] font-bold">{log.date} 돌림</span>
                    <span className={`font-extrabold ${log.gain >= 30 ? "text-emerald-700" : "text-rose-600"}`}>
                      {log.gain === 0 ? "꽝 (0P) 😭" : `+${log.gain} P 획득!`}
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
