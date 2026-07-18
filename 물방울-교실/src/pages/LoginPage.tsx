import { useState, useEffect } from "react";
import Button from "../components/Button";
import Card from "../components/Card";
import CharacterBubble from "../components/CharacterBubble";
import { Student } from "../types/database";

interface LoginPageProps {
  id?: string;
  onLoginSuccess: (user: Student, dailyEarned: boolean) => void;
}

export default function LoginPage({ id, onLoginSuccess }: LoginPageProps) {
  const [liveDateText, setLiveDateText] = useState<string>("");

  useEffect(() => {
    const KstDateString = () => {
      const d = new Date();
      const formatter = new Intl.DateTimeFormat("ko-KR", {
        timeZone: "Asia/Seoul",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
      const parts = formatter.formatToParts(d);
      const val = (t: string) => parts.find(p => p.type === t)?.value || "";
      return `${val("year")}-${val("month")}-${val("day")} 맑음 ☀️`;
    };
    
    setLiveDateText(KstDateString());
    const interval = setInterval(() => {
      setLiveDateText(KstDateString());
    }, 60000); // refresh every minute

    return () => clearInterval(interval);
  }, []);

  const [isRegister, setIsRegister] = useState(false);
  const [nickname, setNickname] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!nickname.trim() || !pin) {
      setError("닉네임과 PIN 번호를 알맞게 적어주세요.");
      return;
    }

    if (pin.length < 4) {
      setError("비밀 PIN 번호는 안전을 위해 최소 4자 이상이어야 합니다.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const endpoint = isRegister ? "/api/auth/signup" : "/api/auth/login";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname, pin })
      });

      const resData = await response.json();
      
      if (!response.ok) {
        throw new Error(resData.error || "인증 실패!");
      }

      // Success
      onLoginSuccess(resData.user, Boolean(resData.earnedDailyBonus));
    } catch (err: any) {
      setError(err.message || "오류가 발생해 처리하지 못했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id={id || "login_page_container"} className="flex-1 flex flex-col items-center justify-center py-10 px-4">
      
      {/* Decorative Classroom Board */}
      <div className="blackboard p-8 mb-6 relative w-full max-w-lg">
        <div className="absolute top-2 right-4 text-slate-300 text-xs font-mono font-bold">
          {liveDateText || "2026-06-12 맑음 ☀️"}
        </div>
        <h2 className="text-3xl font-bold text-center text-amber-200 mt-2 mb-2 select-none tracking-wide">
          💧 물방울 교실 입장
        </h2>
        <p className="text-center text-sm text-emerald-200 font-sans px-2 leading-relaxed">
          닉네임과 4글자 이상의 PIN 번호만 있으면 로그인 완료!<br />
          첫 만남이라면 지금 가입하면 <span className="text-amber-300 font-extrabold text-base">200P</span>를 드려요!
        </p>
      </div>

      <Card className="w-full max-w-md shadow-lg border-2 border-slate-100" variant="white">
        
        {/* Tab Headers */}
        <div className="grid grid-cols-2 gap-2 mb-6">
          <button
            type="button"
            onClick={() => { setIsRegister(false); setError(null); }}
            className={`py-3.5 text-center font-bold text-base rounded-2xl transition-all cursor-pointer ${
              !isRegister
                ? "bg-[#5A5A40] text-white shadow-xs"
                : "bg-[#F5F5F0] text-[#8A8A70] hover:bg-[#E8E6D9]"
            }`}
          >
            🏫 학생 로그인
          </button>
          <button
            type="button"
            onClick={() => { setIsRegister(true); setError(null); }}
            className={`py-3.5 text-center font-bold text-base rounded-2xl transition-all cursor-pointer ${
              isRegister
                ? "bg-[#E2F0CB] text-[#454D32] shadow-xs"
                : "bg-[#F5F5F0] text-[#8A8A70] hover:bg-[#E8E6D9]"
            }`}
          >
            🌱 물방울 새로 가입
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-[#7A3631] border border-[#FFDAC1] text-xs font-semibold rounded-xl animate-shake">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div>
            <label className="text-xs font-bold text-[#8A8A70] block mb-1.5 pl-1 uppercase tracking-wide">
              👤 닉네임 (닉네임)
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="예: 홍길동, 귀여운지니"
              disabled={loading}
              className="w-full px-4 py-3 border border-[#E8E6D9] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5A5A40] text-sm transition-all"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-[#8A8A70] block mb-1.5 pl-1 uppercase tracking-wide">
              🔑 비밀 PIN (비밀번호)
            </label>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="최소 4글자 이상의 PIN 입력"
              maxLength={12}
              disabled={loading}
              className="w-full px-4 py-3 border border-[#E8E6D9] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5A5A40] text-sm transition-all"
            />
            <p className="text-[10px] text-[#9A9A80] mt-1 pl-1">
              * PIN은 암호화 해시되어 안전하게 암호 저장됩니다.
            </p>
          </div>

          {isRegister ? (
            <div className="bg-[#FFF5EE] border border-[#FFDAC1] rounded-xl p-3 flex items-center gap-3">
              <CharacterBubble characterId={1 + Math.floor(Math.random() * 5)} size="sm" />
              <div className="text-xs text-[#8C3A5A] leading-normal">
                <span className="font-bold">✨ 물방울 자동 지급!</span><br />
                가입하면 귀여운 물방울 캐릭터를 랜덤으로 부화해 지급받습니다!
              </div>
            </div>
          ) : null}

          <Button
            type="submit"
            variant={isRegister ? "secondary" : "primary"}
            disabled={loading}
            className="w-full py-3.5 text-base mt-2 flex items-center justify-center gap-2"
          >
            {loading ? (
              <span>처리 중입니다...</span>
            ) : isRegister ? (
              <span>🎉 가입 축하장 수령 및 등록</span>
            ) : (
              <span>🏫 문 열고 교실 들어가기</span>
            )}
          </Button>

        </form>

        {/* Encouraging message for students */}
        <div className="mt-6 pt-4 border-t border-slate-100 text-center">
          <div className="inline-block bg-amber-50/50 border border-amber-100 px-4 py-2.5 rounded-xl text-center w-full">
            <span className="text-sm font-semibold text-[#5A5A40] leading-relaxed block">
              🎒 성실히 출석하고, 게임을 참여해서<br />기프티콘을 얻어봐요.
            </span>
          </div>
        </div>

      </Card>

    </div>
  );
}
