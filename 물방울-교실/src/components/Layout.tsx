import { ReactNode, useState, useEffect } from "react";
import { Student } from "../types/database";
import CharacterBubble from "./CharacterBubble";
import Button from "./Button";
import { LogOut, ShieldAlert, Award, ExternalLink, Link2, Clock } from "lucide-react";

interface LayoutProps {
  children: ReactNode;
  user: Student | null;
  onLogout: () => void;
  onToggleAdmin?: () => void;
  title?: string;
}

export default function Layout({ children, user, onLogout, onToggleAdmin, title = "" }: LayoutProps) {
  const [liveKst, setLiveKst] = useState<string>("");

  useEffect(() => {
    const KstTicker = () => {
      const now = new Date();
      const formatter = new Intl.DateTimeFormat("ko-KR", {
        timeZone: "Asia/Seoul",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      });
      const parts = formatter.formatToParts(now);
      const val = (t: string) => parts.find(p => p.type === t)?.value || "";
      setLiveKst(`${val("year")}-${val("month")}-${val("day")} ${val("hour")}:${val("minute")}:${val("second")} (KST)`);
    };
    KstTicker();
    const interval = setInterval(KstTicker, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#FDFCF0] flex flex-col font-sans text-[#4A4A4A]">
      {/* Organic soft top banner */}
      <div className="h-2 bg-gradient-to-r from-[#E2F0CB] via-[#B5EAD7] to-[#FFDAC1] w-full" />

      {/* Classroom header */}
      <header className="bg-white border-b border-[#E8E6D9] shadow-xs sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
          
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-12 h-12 bg-[#B5EAD7] rounded-2xl flex items-center justify-center text-2xl shadow-xs">💧</div>
            <div>
              <h1 className="text-2xl font-bold font-display tracking-wide text-[#5A5A40] leading-tight">
                물방울 교실
              </h1>
              <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 mt-0.5">
                <span className="text-[10px] text-[#9A9A80] font-bold tracking-wider uppercase block">
                  FUN CLASSROOM WARM ORGANIC SYSTEM
                </span>
                {liveKst && (
                  <span className="text-[9.5px] text-[#8C7B44] bg-[#FFF9DB] border border-[#F2E8A6] px-1.5 py-0.25 rounded-md font-mono font-bold flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5 text-[#E6C229]" />
                    <span>{liveKst}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* User Status Bar */}
          {user && (
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 bg-[#F5F5F0] px-4 py-2 rounded-2xl border border-[#E8E6D9]">
              
              {/* Bubble and Nickname */}
              <div className="flex items-center gap-2">
                <CharacterBubble 
                  characterId={user.character_id} 
                  size="sm" 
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
                <div className="text-left">
                  <div className="flex items-center gap-1">
                    <span className="font-bold text-[#5A5A40] text-sm leading-tight">
                      {user.nickname}
                    </span>
                    <span className={`text-[10px] font-extrabold px-1.5 py-0.25 rounded-md ${
                      user.role === 'admin' 
                        ? 'bg-[#FFDAC1] text-[#8C5A3C] border border-[#FFDAC1]' 
                        : 'bg-[#B5EAD7] text-[#2F5245] border border-[#9FDCC5]'
                    }`}>
                      {user.role === 'admin' ? '선생님' : '학생'}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#8C7B44] flex items-center gap-1 mt-0.5 font-bold">
                    <div className="bg-[#FFF9DB] border border-[#F2E8A6] px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <span>✨</span>
                      <span>{user.points} P</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5 border-l border-[#E8E6D9] pl-3">
                {/* Admin dashboard entrance */}
                {onToggleAdmin && (
                  <Button
                    variant="yellow"
                    size="sm"
                    onClick={onToggleAdmin}
                    className="text-[11px] py-1 flex items-center gap-1"
                    title="관리자 전용 콘솔 입장"
                  >
                    <ShieldAlert className="w-3 h-3" />
                    <span>관리자</span>
                  </Button>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={onLogout}
                  className="py-1 px-2.5 flex items-center gap-1 text-[11px] hover:text-rose-500 hover:border-red-200"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">로그아웃</span>
                </Button>
              </div>

            </div>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:py-8 flex flex-col">
        {title && (
          <div className="mb-6 border-b border-[#E8E6D9] pb-3 flex items-center justify-between">
            <h2 className="text-2xl font-bold font-display text-[#5A5A40] flex items-center gap-2">
              ✨ {title}
            </h2>
          </div>
        )}
        {children}
      </main>

      {/* Classroom Footer Decor */}
      <footer className="mt-auto py-6 px-10 border-t border-[#E8E6D9] flex flex-col md:flex-row items-center justify-between gap-4 bg-white">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <span className="text-[11px] font-bold text-[#BABAB0] uppercase tracking-widest">© 2026 DROPRET CLASSROOM 💧</span>
          
          <div className="flex items-center gap-2 bg-[#FAF9F5] border border-[#E8E6D9]/80 rounded-full px-3 py-1 text-xs">
            <Link2 className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
            <span className="text-[#8A8A70] font-bold text-[11px] whitespace-nowrap">접속 링크:</span>
            <a 
              href="https://ais-pre-rgpnh4yfy5mgcjn3jbxje3-864744178892.asia-east1.run.app" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-indigo-600 hover:text-indigo-800 hover:underline font-extrabold flex items-center gap-1 select-all"
            >
              <span className="normal-case text-[11px] tracking-normal">ais-pre-rgpnh4yfy5mgcjn3jbxje3-864744178892.asia-east1.run.app</span>
              <ExternalLink className="w-3 h-3 flex-shrink-0" />
            </a>
          </div>
        </div>

        <div className="flex gap-5 text-[10px] font-bold text-[#BABAB0] uppercase tracking-widest">
          <span>사용자 가이드</span>
          <span>문의하기</span>
          <span>개인정보처리방침</span>
        </div>
      </footer>
    </div>
  );
}
