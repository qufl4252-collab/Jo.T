import { useState, useEffect } from "react";
import Card from "../components/Card";
import Button from "../components/Button";
import CharacterBubble from "../components/CharacterBubble";
import { Student, PointLog, GameLog } from "../types/database";
import { 
  Dices, 
  Coins, 
  Store, 
  Sparkles, 
  Settings, 
  BookOpen, 
  MessageSquare,
  Bookmark,
  CalendarCheck2,
  Users,
  Gift
} from "lucide-react";

interface HomePageProps {
  id?: string;
  user: Student;
  onNavigate: (page: any) => void;
  dailyEarnedAlert: boolean;
  onClearDailyAlert: () => void;
}

export default function HomePage({ 
  id, 
  user, 
  onNavigate, 
  dailyEarnedAlert, 
  onClearDailyAlert 
}: HomePageProps) {
  const [modalFeature, setModalFeature] = useState<string | null>(null);
  const [historyPoints, setHistoryPoints] = useState<PointLog[]>([]);
  const [historyGames, setHistoryGames] = useState<GameLog[]>([]);
  const [activeRoomTitle, setActiveRoomTitle] = useState<string | null>(null);
  const [noticesList, setNoticesList] = useState<any[]>([]);

  // Parses special characters nested inside messages
  // - (#)text(#) => Highlighted yellow display
  // - ($)text($) => Neon cyan eye-catching display
  const parseNoticeText = (text: string) => {
    if (!text) return "";
    const parts = text.split(/(\(#\).*?\(#\))|(\(\$\).*?\(\$\))/g);
    return parts.map((part, i) => {
      if (!part) return null;
      if (part.startsWith("(#)") && part.endsWith("(#)")) {
        const content = part.substring(3, part.length - 3);
        return (
          <span 
            key={i} 
            className="text-yellow-300 font-extrabold text-[13px] mx-1 bg-[#1F2911] px-1.5 py-0.5 rounded border border-[#3E5122] inline-block shadow-3xs"
          >
            {content}
          </span>
        );
      } else if (part.startsWith("($)") && part.endsWith("($)")) {
        const content = part.substring(3, part.length - 3);
        return (
          <span 
            key={i} 
            className="text-cyan-300 font-black text-sm mx-1 bg-sky-950/70 border border-sky-800 px-1.5 py-0.5 rounded-sm inline-block animate-pulse shadow-3xs"
          >
            {content}
          </span>
        );
      }
      return <span key={i} className="whitespace-pre-wrap">{part}</span>;
    });
  };

  // Stateful interactive character setup
  const [characterMood, setCharacterMood] = useState<'idle' | 'happy' | 'excited' | 'waiting' | 'myTurn' | 'bingoReady' | 'win' | 'sad'>('idle');
  const [characterQuote, setCharacterQuote] = useState<string>("나를 눌러줘! 콩콩 통통 뛸 거야! 💧");

  const QUOTES = [
    "밀랑밀랑! 오늘 기분이 참 포근해요 🍀",
    "오늘도 신나게 물방울 교실에서 배워봐요! ✍️",
    "선생님, 언제 빙고 시작하나요? 기대돼요! ⏱️",
    "룰렛 대박 나면 나를 꼭 더 귀엽게 꾸며줘요! 👑",
    "친구들과 함께 배우니 매일매일이 무지개빛 축제! 🌈",
    "0포인트가 나와도 실망하지 마요, 또 도전하면 되죠! 🥰",
    "통통통! 귀엽게 튕기고 움직이는 물방울 생명체예요! 🫧",
    "물방울은 여럿이 어울릴 때 한층 더 매력적이죠! 💧💧"
  ];

  const handleCharacterClick = () => {
    const moods: ('happy' | 'excited' | 'win')[] = ['happy', 'excited', 'win'];
    const randomMood = moods[Math.floor(Math.random() * moods.length)];
    const randomQuote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    
    setCharacterMood(randomMood);
    setCharacterQuote(randomQuote);
    
    setTimeout(() => {
      setCharacterMood('idle');
    }, 1500);
  };

  useEffect(() => {
    if (dailyEarnedAlert) {
      setCharacterMood('excited');
      setCharacterQuote("우왕! 출석 보너스로 +10P를 획득했어요! 기분 날아갈 듯! 🎁");
    }
  }, [dailyEarnedAlert]);

  useEffect(() => {
    // 1. Fetch active game banner
    fetch("/api/rooms/active")
      .then(res => res.json())
      .then(data => {
        if (data.room) {
          setActiveRoomTitle(data.room.title);
        }
      })
      .catch(() => {});

    // 2. Fetch point/game histories
    fetch(`/api/logs?studentId=${user.id}`)
      .then(res => res.json())
      .then(data => {
        if (data.pointLogs) setHistoryPoints(data.pointLogs.slice(0, 5));
        if (data.gameLogs) setHistoryGames(data.gameLogs.slice(0, 5));
      })
      .catch(() => {});

    // 3. Fetch latest announcement list
    fetch("/api/notice/latest")
      .then(res => res.json())
      .then(data => {
        if (data.notices && data.notices.length > 0) {
          setNoticesList(data.notices);
        } else if (data.notice) {
          setNoticesList([data.notice]);
        } else {
          setNoticesList([]);
        }
      })
      .catch(() => {});
  }, [user.id, user.points]);

  const triggerPlaceholder = (featureName: string) => {
    setModalFeature(featureName);
  };

  return (
    <div id={id || "home_view_lobby"} className="space-y-6">
      
      {/* 1. Daily Attendance Point Welcome Overlay */}
      {dailyEarnedAlert && (
        <Card variant="green" className="border-emerald-300 relative overflow-hidden animate-bounce shadow-md">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-100 rounded-full filter blur-xl opacity-50 -mr-6 -mt-6" />
          <div className="flex items-center gap-3">
            <span className="text-3xl">🎁</span>
            <div className="flex-1 text-left">
              <h4 className="text-base font-bold text-emerald-800 font-display">오늘 첫 등교 보너스 지급!</h4>
              <p className="text-xs text-emerald-700 font-medium">새로운 하루가 시작되어 출근/등교 보너스 <strong>+10포인트</strong>를 보관함에 주입했습니다.</p>
            </div>
            <Button variant="outline" size="sm" onClick={onClearDailyAlert} className="bg-white hover:bg-emerald-100 text-emerald-800 border-emerald-200">
              확인
            </Button>
          </div>
        </Card>
      )}

      {/* 2. Top Banner: Row with Avatar and Quick statistics */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        
        {/* Profile Card */}
        <Card className="md:col-span-4 flex flex-col justify-center items-center text-center p-6 border-[#E8E6D9]" variant="white">
          {/* Interactive Speech Bubble */}
          <div className="mb-4 relative bg-[#FFF9DB]/80 border border-[#F2E8A6] px-4 py-2 rounded-2xl text-xs font-bold text-[#8C7B44] tracking-tight max-w-[190px] shadow-2xs">
            <div className="absolute bottom-[-6px] left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-6 border-l-transparent border-r-6 border-r-transparent border-t-6 border-t-[#F2E8A6]"></div>
            <span>{characterQuote}</span>
          </div>

          <div className="mb-3 relative cursor-pointer group transform hover:scale-102 transition-transform duration-200" onClick={handleCharacterClick}>
            <div className="absolute -top-1 -right-1 bg-[#B5EAD7] border border-[#83CCA1] py-0.5 px-2 rounded-full text-[9px] font-bold text-[#2F5245] z-10 shadow-2xs group-hover:scale-110 transition-transform">
              Lv.1 새싹방울
            </div>
            <CharacterBubble 
              characterId={user.character_id} 
              size="xl" 
              showLabel 
              mood={characterMood} 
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
          
          <h3 className="text-2xl font-bold font-display text-[#5A5A40] mt-2 flex items-center gap-1.5 justify-center">
            <span>{user.nickname}</span>
          </h3>
          <p className="text-xs text-[#9A9A80] font-medium mt-1">오늘의 출석 확인 완료! ⚡</p>
          
          {/* Admin console trigger */}
          {user.role === "admin" && (
            <Button
              variant="danger"
              onClick={() => onNavigate("admin")}
              className="mt-4 w-full py-2.5 bg-[#FFB7B2] hover:bg-[#FFA59E] font-bold border-[#E0948F] text-xs flex items-center justify-center gap-1.5 text-[#7A3631]"
            >
              <Settings className="w-4 h-4 text-[#7A3631]" />
              <span>선생님 관리자 메뉴 이동</span>
            </Button>
          )}
        </Card>

        {/* Classroom Blackboard Banner */}
        <Card className="md:col-span-8 p-6 blackboard flex flex-col justify-between relative min-h-[300px]" variant="white">
          <div className="absolute top-2 right-4 text-[#E2F0CB]/60 text-xs font-bold uppercase tracking-wider select-none">
            물방울 교실 칠판 📝
          </div>

          <div className="space-y-3 flex-grow flex flex-col justify-start">
            <div className="inline-block self-start bg-[#2F3D1B] border border-[#5A6D3A] px-2.5 py-0.5 rounded-md text-[11px] font-bold text-amber-200 tracking-wider">
              공지사항 게시판
            </div>

            {/* Scrollable multi-notice container with wheel support */}
            <div className="overflow-y-auto max-h-[190px] pr-2 space-y-4 text-left custom-scrollbar scroll-smooth">
              {(noticesList.length > 0 ? noticesList : [
                {
                  noticeId: "default",
                  title: "오늘의 물방울 대항전 안내!",
                  content: "선생님과 함께하는 5x5 빙고게임에 참여해서 포인트를 모아보세요.\n모은 포인트로 상점에서 물방울의 모자나 옷을 꾸미거나, 포인트 룰렛에서 최고 (#)2,000P 대박(#)의 주인공에 ($)도전($)할 수 있습니다."
                }
              ]).map((n, i) => (
                <div key={n.noticeId || i} className="border-b border-[#4B5E2C]/30 pb-3 last:border-0 last:pb-0">
                  <h4 className="text-lg font-bold font-display text-amber-100 tracking-wide flex items-center gap-2">
                    <span className="text-amber-300 text-xs text-shadow-sm">📌</span>
                    <span>{n.title}</span>
                  </h4>
                  <p className="text-sm font-sans text-[#EDF5DF] leading-relaxed max-w-xl whitespace-pre-wrap mt-1 pl-4">
                    {parseNoticeText(n.content)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {activeRoomTitle ? (
            <div className="mt-4 bg-[#233110] border border-[#4B5E2C] rounded-xl p-3 flex items-center justify-between text-sm flex-wrap gap-2 animate-pulse pr-24">
              <div className="flex items-center gap-2 text-[#FFFCDA]">
                <span>📢</span>
                <span>지금 선생님이 <strong>[{activeRoomTitle}]</strong> 게임을 개설하셨습니다!</span>
              </div>
              <Button variant="yellow" size="sm" onClick={() => onNavigate("bingo")} className="py-1 px-3 text-xs">
                즉시 입장하기 👉
              </Button>
            </div>
          ) : (
            <div className="mt-4 bg-[#233110]/40 border border-[#4B5E2C]/30 rounded-xl p-3 text-xs text-[#C6DAC1] text-left pr-24">
              💡 아직 열려있는 빙고방이 없습니다. 선생님이 빙고게임을 시작하면 알림 배너가 뜹니다!
            </div>
          )}

          {/* 건의하기 (Suggest Button) Floating in bottom-right absolute corner of blackboard */}
          <div className="absolute bottom-3 right-4 z-10">
            <Button
              id="student_btn_suggest"
              variant="yellow"
              size="sm"
              onClick={() => onNavigate("suggestion")}
              className="py-1.5 px-3 bg-[#FFF3B0] border-[#E0D07F] hover:bg-amber-100 text-[#554316] font-extrabold text-xs flex items-center gap-1 shadow-sm rounded-lg"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>건의하기 💬</span>
            </Button>
          </div>
        </Card>
      </div>

      {/* 3. Core Feature Menu Area */}
      <div>
        <h3 className="text-lg font-bold font-display text-[#5A5A40] flex items-center gap-1.5 mb-4">
          <BookOpen className="w-5 h-5 text-[#5A5A40]" />
          <span>활동 메뉴판</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          
          <button
            id="btn-navigate-play-games"
            onClick={() => onNavigate("games")}
            className="flex flex-col items-center justify-center p-6 py-8 rounded-[24px] bg-white border border-[#E8E6D9] shadow-xs hover:bg-[#FDFCF0] hover:scale-[1.02] transition-all group cursor-pointer text-center"
          >
            <div className="w-14 h-14 rounded-full bg-[#FFF9DB] border border-[#F2E8A6] flex items-center justify-center text-[#8C7B44] mb-3 group-hover:scale-110 transition-transform">
              <Dices className="w-7 h-7" />
            </div>
            <span className="font-bold text-[#4A4A4A] text-base font-display">게임하러가기</span>
            <span className="text-[10px] text-[#9A9A80] font-medium mt-1">빙고, 상식퀴즈, 가위바위보</span>
          </button>

          <button
            id="btn-navigate-plaza"
            onClick={() => onNavigate("plaza")}
            className="flex flex-col items-center justify-center p-6 py-8 rounded-[24px] bg-white border border-[#E8E6D9] shadow-xs hover:bg-[#FDFCF0] hover:scale-[1.02] transition-all group cursor-pointer text-center"
          >
            <div className="w-14 h-14 rounded-full bg-[#E0F2FE] border border-[#BAE6FD] flex items-center justify-center text-sky-700 mb-3 group-hover:scale-110 transition-transform">
              <Users className="w-7 h-7" />
            </div>
            <span className="font-bold text-[#4A4A4A] text-base font-display">광장으로</span>
            <span className="text-[10px] text-[#9A9A80] font-medium mt-1">실시간 대화 & 뽐내기</span>
          </button>

          <button
            id="btn-navigate-gacha"
            onClick={() => onNavigate("gacha")}
            className="flex flex-col items-center justify-center p-6 py-8 rounded-[24px] bg-white border border-[#E8E6D9] shadow-xs hover:bg-[#FDFCF0] hover:scale-[1.02] transition-all group cursor-pointer text-center"
          >
            <div className="w-14 h-14 rounded-full bg-indigo-50 border border-indigo-150 flex items-center justify-center text-indigo-700 mb-3 group-hover:scale-110 transition-transform">
              <Gift className="w-7 h-7" />
            </div>
            <span className="font-bold text-[#4A4A4A] text-base font-display">의상 랜덤뽑기</span>
            <span className="text-[10px] text-[#9A9A80] font-medium mt-1">1회 120P로 코스튬 획득</span>
          </button>

          <button
            onClick={() => onNavigate("roulette")}
            className="flex flex-col items-center justify-center p-6 py-8 rounded-[24px] bg-white border border-[#E8E6D9] shadow-xs hover:bg-[#FDFCF0] hover:scale-[1.02] transition-all group cursor-pointer text-center"
          >
            <div className="w-14 h-14 rounded-full bg-[#FFDAC1] border border-[#FFDAC1] flex items-center justify-center text-[#8C5A3C] mb-3 group-hover:scale-110 transition-transform">
              <Coins className="w-7 h-7" />
            </div>
            <span className="font-bold text-[#4A4A4A] text-base font-display">포인트 룰렛</span>
            <span className="text-[10px] text-[#9A9A80] font-medium mt-1">10P 지출 최고 2,000P 획득</span>
          </button>

          <button
            onClick={() => onNavigate("shop")}
            className="flex flex-col items-center justify-center p-6 py-8 rounded-[24px] bg-white border border-[#E8E6D9] shadow-xs hover:bg-[#FDFCF0] hover:scale-[1.02] transition-all group cursor-pointer text-center"
          >
            <div className="w-14 h-14 rounded-full bg-[#E2F0CB] border border-[#D4E8B0] flex items-center justify-center text-[#454D32] mb-3 group-hover:scale-110 transition-transform">
              <Store className="w-7 h-7" />
            </div>
            <span className="font-bold text-[#4A4A4A] text-base font-display">물방울 상점</span>
            <span className="text-[10px] text-[#9A9A80] font-medium mt-1">모자, 선글라스 소품 구매</span>
          </button>

          <button
            onClick={() => onNavigate("decorate")}
            className="flex flex-col items-center justify-center p-6 py-8 rounded-[24px] bg-white border border-[#E8E6D9] shadow-xs hover:bg-[#FDFCF0] hover:scale-[1.02] transition-all group cursor-pointer text-center"
          >
            <div className="w-14 h-14 rounded-full bg-[#F5F2F7] border border-[#E0D7E8] flex items-center justify-center text-[#513663] mb-3 group-hover:scale-110 transition-transform">
              <Sparkles className="w-7 h-7" />
            </div>
            <span className="font-bold text-[#4A4A4A] text-base font-display">방울 꾸미기</span>
            <span className="text-[10px] text-[#9A9A80] font-medium mt-1">획득 소품으로 옷 입히기</span>
          </button>

        </div>
      </div>

      {/* 4. History Logs Split Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Point change log */}
        <Card variant="white">
          <h4 className="text-base font-bold font-display text-[#5A5A40] flex items-center gap-1.5 mb-3 border-b border-[#E8E6D9] pb-2">
            <Coins className="w-4 h-4 text-[#8C7B44]" />
            <span>최근 내 물방울 통장 기록</span>
          </h4>
          <div className="space-y-2 max-h-[220px] overflow-y-auto">
            {historyPoints.length === 0 ? (
              <div className="py-8 text-center text-[#9A9A80] text-xs">
                💸 거래 기록이 아직 편제되지 않았습니다.
              </div>
            ) : (
              historyPoints.map(log => (
                <div key={log.id} className="flex justify-between items-center p-2.5 rounded-xl text-xs bg-[#F5F5F0] border border-[#E8E6D9]">
                  <div>
                    <span className={`font-bold px-1.5 py-0.5 rounded-md mr-2 text-[10px] ${
                      log.type === "JOIN" ? "bg-[#B5EAD7] text-[#2F5245] border border-[#83CCA1]" :
                      log.type === "DAILY" ? "bg-[#FFF9DB] text-[#8C7B44] border border-[#F2E8A6]" :
                      log.type === "ROULETTE" ? "bg-[#FFDAC1] text-[#8C5A3C] border border-[#FFDAC1]" : "bg-[#E2F0CB] text-[#454D32] border border-[#D4E8B0]"
                    }`}>
                      {log.type}
                    </span>
                    <span className="font-bold text-[#4A4A4A]">{log.memo}</span>
                  </div>
                  <div className="text-right">
                    <span className={`font-bold block text-sm ${log.amount >= 0 ? "text-[#2F5245]" : "text-[#7A3631]"}`}>
                      {log.amount >= 0 ? `+${log.amount}` : log.amount} P
                    </span>
                    <span className="text-[9px] text-[#9A9A80]">{log.created_at.slice(11, 16)} 수령</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Game results log */}
        <Card variant="white">
          <h4 className="text-base font-bold font-display text-[#5A5A40] flex items-center gap-1.5 mb-3 border-b border-[#E8E6D9] pb-2">
            <Bookmark className="w-4 h-4 text-[#513663]" />
            <span>나의 물방울 오락 기록</span>
          </h4>
          <div className="space-y-2 max-h-[220px] overflow-y-auto">
            {historyGames.length === 0 ? (
              <div className="py-8 text-center text-[#9A9A80] text-xs">
                🎮 즐긴 오락 경기 내역이 없습니다.
              </div>
            ) : (
              historyGames.map(g => (
                <div key={g.id} className="p-2.5 rounded-xl text-xs bg-[#F5F5F0] border border-[#E8E6D9] flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[#513663] bg-[#F5F2F7] px-1.5 py-0.5 border border-[#E0D7E8] rounded-md mr-2">{g.game_type}</span>
                    <span className="text-[#4A4A4A] font-bold">{g.result}</span>
                  </div>
                  <div className="text-right flex flex-col">
                    <span className={`font-bold ${g.point_change >= 0 ? "text-[#2F5245]" : "text-[#7A3631]"}`}>
                      {g.point_change >= 0 ? `+${g.point_change}` : g.point_change} P
                    </span>
                    <span className="text-[9px] text-[#9A9A80]">{g.created_at.slice(5, 10)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

      </div>

      {/* 5. Placeholder Dialog / Modal Alert */}
      {modalFeature && (
        <div className="fixed inset-0 bg-[#5A5A40]/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <Card className="max-w-sm w-full p-6 text-center animate-scaleUp" variant="white">
            <span className="text-5xl block mb-4 filter drop-shadow-xs">🔒</span>
            <h4 className="text-xl font-bold font-display text-[#5A5A40] mb-2">공사중 알림판</h4>
            <p className="text-sm text-[#4A4A4A] leading-relaxed mb-5">
              학생들 안녕! 아쉽게도 <span className="font-extrabold text-[#5A5A40]">[{modalFeature}]</span> 기능은 
              <strong> 다음 수업 시간(추가 단계)</strong>에 선생님이 제작해 줄 예정이에요. 조금만 기다려주세요!
            </p>
            <Button variant="primary" className="w-full" onClick={() => setModalFeature(null)}>
              알겠어요! 닫기
            </Button>
          </Card>
        </div>
      )}

    </div>
  );
}
