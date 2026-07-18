import React, { useState, useEffect, useRef } from "react";
import Card from "../components/Card";
import Button from "../components/Button";
import CharacterBubble from "../components/CharacterBubble";
import { Student } from "../types/database";
import { 
  Users, 
  Send, 
  ArrowLeft, 
  ChevronUp, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight, 
  MessageSquare,
  Smile,
  AlertCircle,
  HelpCircle,
  X
} from "lucide-react";

// Standard preset emotions
const EMOTE_PRESETS = [
  { id: "happy", emoji: "😊", label: "기뻐요" },
  { id: "excited", emoji: "😆", label: "신나요" },
  { id: "love", emoji: "😍", label: "좋아요" },
  { id: "sad", emoji: "😭", label: "슬퍼요" },
  { id: "angry", emoji: "😡", label: "화나요" },
  { id: "surprised", emoji: "😮", label: "놀랐어요" },
  { id: "sleepy", emoji: "😴", label: "졸려요" },
  { id: "clap", emoji: "👏", label: "박수" },
  { id: "fighting", emoji: "💪", label: "힘내" },
  { id: "thanks", emoji: "❤️", label: "고마워" },
  { id: "sparkle", emoji: "✨", label: "반짝" },
  { id: "congrats", emoji: "🎉", label: "축하해" }
];

interface PlazaPageProps {
  id?: string;
  user: Student;
  onNavigate: (page: any) => void;
}

interface PlazaPlayer {
  studentId: string;
  studentNickname: string;
  x: number;
  y: number;
  lastActiveAt: string;
  isOnline: boolean;
  equippedOutfit?: string;
  equippedHat?: string;
  equippedFace?: string;
  level?: number;
  levelTitle?: string;
  character_id?: number;
  droplet_color_gradient_from?: string;
  droplet_color_gradient_to?: string;
}

interface PlazaChat {
  chatId: string;
  studentId: string;
  studentNickname: string;
  message: string;
  createdAt: string;
}

interface PlazaEmotion {
  emotionId: string;
  studentId: string;
  studentNickname: string;
  emoji: string;
  label: string;
  createdAt: string;
  expiresAt: string;
}

export default function PlazaPage({ id, user, onNavigate }: PlazaPageProps) {
  // Coordinates & position refs
  const [coords, setCoords] = useState({ x: 400, y: 300 });
  const coordsRef = useRef({ x: 400, y: 300 });

  // Synced state
  const [players, setPlayers] = useState<PlazaPlayer[]>([]);
  const [chats, setChats] = useState<PlazaChat[]>([]);
  const [emotions, setEmotions] = useState<PlazaEmotion[]>([]);
  
  // UI Panels
  const [chatInput, setChatInput] = useState("");
  const [errorText, setErrorText] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(true);
  const [emoteOpen, setEmoteOpen] = useState(false);
  const [chatFolded, setChatFolded] = useState(false);

  // Cooldowns
  const [chatCooldownActive, setChatCooldownActive] = useState(false);
  const [chatCooldownMsg, setChatCooldownMsg] = useState("");
  const [emoteCooldownActive, setEmoteCooldownActive] = useState(false);

  // Timeouts & system references
  const lastActiveTime = useRef<number>(Date.now());
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  
  // Dynamic settings
  const [plazaBgUrl, setPlazaBgUrl] = useState("https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=1200");

  // Map limits
  const MAP_WIDTH = 800;
  const MAP_HEIGHT = 600;

  // Track keystrokes direction
  const activeKeys = useRef<Record<string, boolean>>({});

  // Welcome user and join plaza
  useEffect(() => {
    let active = true;

    const fetchSettings = async () => {
      try {
        const r = await fetch("/api/classroom-settings");
        if (r.ok) {
          const d = await r.json();
          if (d.success && d.plazaBgUrl) {
            setPlazaBgUrl(d.plazaBgUrl);
          }
        }
      } catch (e) {
        console.error("PlazaSettings fetch error:", e);
      }
    };

    const joinPlaza = async () => {
      try {
        const resp = await fetch("/api/plaza/join", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ studentId: user.id })
        });
        if (resp.ok && active) {
          const data = await resp.json();
          if (data.player) {
            setCoords({ x: data.player.x, y: data.player.y });
            coordsRef.current = { x: data.player.x, y: data.player.y };
          }
          fetchStatus();
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchSettings();
    joinPlaza();

    // Start 1.0 second polling
    pollIntervalRef.current = setInterval(() => {
      fetchStatus();
      checkInactivity();
    }, 1000);

    return () => {
      active = false;
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      // Fire leave event
      fetch("/api/plaza/leave", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id })
      }).catch(err => console.error(err));
    };
  }, []);

  // Update backend coordinates whenever user finishes moving
  const sendCoordinatesToBackend = async (x: number, y: number) => {
    try {
      await fetch("/api/plaza/move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id, x, y })
      });
    } catch (err) {
      console.error("[Plaza Move Update Failed]:", err);
    }
  };

  // Keyboard Movement Handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape closes emoji tray
      if (e.key === "Escape") {
        setEmoteOpen(false);
        return;
      }

      // Ignore arrows or WASD movement when focused on chat input field
      if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") {
        return;
      }

      const key = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(key)) {
        e.preventDefault();
        activeKeys.current[key] = true;
        updatePosition();
        resetActivity();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (activeKeys.current[key]) {
        activeKeys.current[key] = false;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Scroll chat to final row automatically inside the inner container only to prevent outer window page scrolling
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chats]);

  const updatePosition = () => {
    let dx = 0;
    let dy = 0;
    const speed = 18; // speed pixels per step

    if (activeKeys.current["arrowup"] || activeKeys.current["w"]) dy -= speed;
    if (activeKeys.current["arrowdown"] || activeKeys.current["s"]) dy += speed;
    if (activeKeys.current["arrowleft"] || activeKeys.current["a"]) dx -= speed;
    if (activeKeys.current["arrowright"] || activeKeys.current["d"]) dx += speed;

    if (dx !== 0 || dy !== 0) {
      const newX = Math.max(25, Math.min(MAP_WIDTH - 25, coordsRef.current.x + dx));
      const newY = Math.max(25, Math.min(MAP_HEIGHT - 35, coordsRef.current.y + dy));

      setCoords({ x: newX, y: newY });
      coordsRef.current = { x: newX, y: newY };
      sendCoordinatesToBackend(newX, newY);
    }
  };

  // Custom step click for Mobile buttons
  const executeMobileStep = (direction: "up" | "down" | "left" | "right") => {
    let dx = 0;
    let dy = 0;
    const speed = 35; // slightly larger jumps for easier clicks

    if (direction === "up") dy -= speed;
    if (direction === "down") dy += speed;
    if (direction === "left") dx -= speed;
    if (direction === "right") dx += speed;

    const newX = Math.max(25, Math.min(MAP_WIDTH - 25, coordsRef.current.x + dx));
    const newY = Math.max(25, Math.min(MAP_HEIGHT - 35, coordsRef.current.y + dy));

    setCoords({ x: newX, y: newY });
    coordsRef.current = { x: newX, y: newY };
    sendCoordinatesToBackend(newX, newY);
    resetActivity();
  };

  const fetchStatus = async () => {
    try {
      const resp = await fetch(`/api/plaza/status?studentId=${user.id}`);
      if (resp.ok) {
        const data = await resp.json();
        
        // Handle teacher kick command execution
        if (data.kicked) {
          alert("🚨 선생님에 의해 광장에서 퇴장 조치되었습니다.");
          onNavigate("home");
          return;
        }

        setPlayers(data.players || []);
        setChats(data.chats || []);
        setEmotions(data.emotions || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Check 5 minutes silence
  const checkInactivity = () => {
    const elapsed = Date.now() - lastActiveTime.current;
    if (elapsed > 5 * 60 * 1000) {
      alert("⏱️ 5분 동안 활동이 없어 자동으로 메인 화면으로 이동합니다.");
      handleLeaveAndQuit();
    }
  };

  const resetActivity = () => {
    lastActiveTime.current = Date.now();
  };

  // Safe logout / Leave plaza
  const handleLeaveAndQuit = async () => {
    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    try {
      await fetch("/api/plaza/leave", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id })
      });
    } catch (err) {
      console.error(err);
    }
    onNavigate("home");
  };

  // Submit Chat Message
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);

    const text = chatInput.trim();
    if (!text) {
      setErrorText("메시지를 입력해주세요.");
      return;
    }

    if (text.length > 50) {
      setErrorText("채팅 메시지는 50글자 이내로 써주세요!");
      return;
    }

    if (chatCooldownActive) {
      setErrorText("채팅은 2초에 한 번만 보낼 수 있어요!");
      return;
    }

    try {
      const resp = await fetch("/api/plaza/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id, message: text })
      });

      const data = await resp.json();

      if (!resp.ok) {
        setErrorText(data.error || "메시지 전송 실패");
        return;
      }

      setChatInput("");
      fetchStatus();
      resetActivity();

      // Start 2 second cooldown
      setChatCooldownActive(true);
      setTimeout(() => setChatCooldownActive(false), 2000);

    } catch (err) {
      console.error(err);
      setErrorText("네트워크 문제로 전송하지 못했습니다.");
    }
  };

  // Post Emote bubble above classmate's head
  const handleSelectEmote = async (emoji: string, label: string) => {
    if (emoteCooldownActive) {
      setErrorText("감정표현은 3초에 한 번만 쓸 수 있어요!");
      return;
    }

    setErrorText(null);
    setEmoteOpen(false);

    try {
      const resp = await fetch("/api/plaza/emotion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id, emoji, label })
      });

      const data = await resp.json();
      if (!resp.ok) {
        setErrorText(data.error || "감정표현 적용 중 오류!");
        return;
      }

      fetchStatus();
      resetActivity();

      // Start 3 second cooldown
      setEmoteCooldownActive(true);
      setTimeout(() => setEmoteCooldownActive(false), 3000);

    } catch (err) {
      console.error(err);
    }
  };

  // Convert custom coordinates slightly offset so they are nicely centered in map coordinates
  const getAvatarLeftPercent = (x: number) => {
    return `${(x / MAP_WIDTH) * 100}%`;
  };

  const getAvatarTopPercent = (y: number) => {
    return `${(y / MAP_HEIGHT) * 100}%`;
  };

  return (
    <div id={id || "plaza_screen"} className="max-w-7xl mx-auto py-1 px-1 lg:py-4 space-y-4">
      
      {/* 1. Header with description and online indicator */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 bg-[#EAF2FF] border border-[#BFDBFE] p-4 px-6 rounded-3xl shadow-2xs">
        <div className="text-left">
          <h2 className="text-xl font-black font-display text-sky-800 flex items-center gap-2">
            <Users className="w-6 h-6 text-sky-500 animate-pulse" />
            <span>하늘방울 광장</span>
          </h2>
          <p className="text-xs text-sky-600 font-bold mt-1">
            친구들과 하하호호 모여서 대화하고, 귀엽게 꾸민 캐릭터를 뽐내는 소통 광장입니다 🎈
          </p>
        </div>

        <div className="flex items-center gap-2 self-stretch md:self-auto justify-between">
          <div className="flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-full border border-sky-200 text-xs font-black text-sky-700">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
            <span>현재 광장: {players.length}명 접속 중</span>
          </div>
          <Button 
            id="btn-help-plaza-guide" 
            variant="outline" 
            size="sm" 
            onClick={() => setShowGuide(!showGuide)} 
            className="py-1 px-2.5 bg-white text-sky-700 border-sky-300"
          >
            <HelpCircle className="w-4 h-4 mr-1 text-sky-500" />
            <span>도움말</span>
          </Button>
        </div>
      </div>

      {/* 2. Welcome Guide Popup Card */}
      {showGuide && (
        <div className="bg-[#FFFCEB] border border-[#FEEBB4] p-5 rounded-3xl text-left shadow-xs flex items-start gap-3 relative animate-fade-in">
          <AlertCircle className="w-6 h-6 text-[#D97706] shrink-0 mt-0.5" />
          <div className="space-y-1.5 text-[#78350F]">
            <h4 className="font-extrabold text-sm font-display">🌟 하늘방울 광장 이용 안내</h4>
            <ul className="text-xs list-disc pl-4 space-y-1 font-bold">
              <li>내 물방울을 움직이려면 화면 왼쪽 아래 <span className="text-rose-500">십자키</span>를 누르거나, PC의 <span className="text-rose-500">방향키(또는 WASD키)</span>를 눌러주세요.</li>
              <li>상점과 드레스룸에서 정성껏 입힌 모자, 얼굴, 옷 아이템이 광장 캐릭터에 그대로 장착되어 표시됩니다!</li>
              <li>친구들이 모두 함께 모이는 예쁜 교실 광장입니다. 바른말 고운말을 사용해 속닥속닥 대화를 나눠요 😊</li>
              <li>5분 동안 마우스 클릭이나 키보드 움직임이 없으면 자리비움으로 간주되어 자동 로그아웃됩니다.</li>
            </ul>
          </div>
          <button 
            onClick={() => setShowGuide(false)} 
            className="absolute top-4 right-4 text-amber-900 hover:text-amber-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 3. Main Workspace Area: Layout Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Side: Dynamic Park Coordinates Board Area (8 col) */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          <Card variant="white" className="p-1 lg:p-3 border border-slate-200 shadow-sm relative overflow-hidden flex flex-col justify-center items-center bg-slate-50 rounded-3xl min-h-[480px]">
            
            {/* The Stage Window Area */}
            <div 
              className="relative w-full aspect-video md:w-[800px] md:h-[600px] max-w-full rounded-2xl overflow-hidden shadow-inner border-2 border-sky-200 select-none bg-cover bg-center"
              style={{ backgroundImage: `url('${plazaBgUrl}')` }}
            >
              
              {/* Graphic Cloud Assets for Atmosphere */}
              <div className="absolute top-[8%] left-[10%] opacity-40 text-4xl animate-pulse">☁️</div>
              <div className="absolute top-[20%] left-[70%] opacity-30 text-5xl animate-pulse" style={{ animationDelay: "2s" }}>☁️</div>
              <div className="absolute top-[5%] left-[45%] opacity-20 text-3xl">☁️</div>
              
              {/* Cute flower details scattered in grass area at the bottom */}
              <div className="absolute bottom-[20px] left-[50px] opacity-70 text-base">🌸</div>
              <div className="absolute bottom-[40px] left-[250px] opacity-60 text-base">🌼</div>
              <div className="absolute bottom-[25px] left-[450px] opacity-70 text-base">🌸</div>
              <div className="absolute bottom-[55px] left-[650px] opacity-50 text-base">🌼</div>
              <div className="absolute bottom-[45px] left-[750px] opacity-80 text-base">🌺</div>

              {/* Classroom Fence Asset Line */}
              <div className="absolute bottom-[100px] left-0 right-0 h-2 border-b-4 border-dashed border-sky-200/40"></div>

              {/* Inner Coordinate Map Objects Rendering */}
              {players.map((p) => {
                // Find potential custom colors or items
                const isMe = p.studentId === user.id;
                // Grab matching emotion balloon
                const emo = emotions.find(e => e.studentId === p.studentId);

                // Build custom color object
                const hasCustomColor = p.droplet_color_gradient_from && p.droplet_color_gradient_to;
                const dropletColorProp = hasCustomColor ? {
                  key: "custom",
                  name: "커스텀",
                  color_value: p.droplet_color_gradient_from!,
                  gradient_from: p.droplet_color_gradient_from!,
                  gradient_to: p.droplet_color_gradient_to!,
                  rarity: "special"
                } : null;

                // Build equippedItems matching map
                const eq: Record<string, string> = {};
                if (p.equippedOutfit) eq["body"] = p.equippedOutfit;
                if (p.equippedHat) eq["hat"] = p.equippedHat;
                if (p.equippedFace) eq["face"] = p.equippedFace;

                // Grab character_id fallback
                const charId = p.character_id || 1;

                // Use coordinate values
                const posX = isMe ? coords.x : p.x;
                const posY = isMe ? coords.y : p.y;

                return (
                  <div
                    key={p.studentId}
                    className="absolute transition-all duration-300 ease-out"
                    style={{
                      left: getAvatarLeftPercent(posX),
                      top: getAvatarTopPercent(posY),
                      transform: "translate(-50%, -50%)",
                      zIndex: Math.round(posY) // deeper players on ground overlay players in foreground
                    }}
                  >
                    {/* Popping Emotion Balloon Bubble above droplet */}
                    {emo && (
                      <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 bg-white/95 border-2 border-pink-200 px-3 py-1.5 rounded-2xl shadow-md text-xs font-black text-pink-700 flex items-center gap-1.5 animate-bounce z-50 whitespace-nowrap">
                        <span>{emo.emoji} {emo.label}</span>
                        <div className="absolute bottom-[-6px] left-1/2 transform -translate-x-1/2 w-2,5 h-2.5 bg-white border-r-2 border-b-2 border-pink-200 rotate-45"></div>
                      </div>
                    )}

                    {/* Character Visual Avatar */}
                    <div className={`transform ${isMe ? "scale-105" : "scale-95"} hover:scale-110 transition-transform`}>
                      <CharacterBubble
                        characterId={charId}
                        size="md"
                        showLabel={false}
                        equippedItems={eq}
                        dropletColor={dropletColorProp}
                        mood={isMe ? "happy" : "idle"}
                      />
                    </div>

                    {/* Student Name & Level Tag */}
                    <div className={`mt-2 px-2.5 py-0.5 rounded-full border text-[10px] font-black shadow-3xs flex items-center justify-center gap-1 whitespace-nowrap min-w-[64px] ${
                      isMe 
                        ? "bg-amber-100 border-amber-300 text-amber-800" 
                        : "bg-white/90 border-slate-200 text-slate-700"
                    }`}>
                      <span className="text-[9px] opacity-75">Lv.{p.level || 1}</span>
                      <span>{p.studentNickname}</span>
                    </div>
                  </div>
                );
              })}

            </div>

            {/* Touch 십자키 Controls Placement (Bottom Left Grid) */}
            <div className="absolute bottom-4 left-4 z-40 bg-white/90 backdrop-blur-xs border border-sky-200 p-2.5 rounded-3xl shadow-md flex flex-col items-center justify-center w-36 h-36">
              <div className="grid grid-cols-3 gap-1 w-full h-full justify-items-center items-center">
                <div></div>
                <button
                  onClick={() => executeMobileStep("up")}
                  className="w-10 h-10 rounded-full bg-sky-200 hover:bg-sky-300 border border-sky-300 flex items-center justify-center text-sky-800 active:scale-90 cursor-pointer shadow-2xs"
                >
                  <ChevronUp className="w-6 h-6" />
                </button>
                <div></div>

                <button
                  onClick={() => executeMobileStep("left")}
                  className="w-10 h-10 rounded-full bg-sky-200 hover:bg-sky-300 border border-sky-300 flex items-center justify-center text-sky-800 active:scale-90 cursor-pointer shadow-2xs"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <div className="w-6 h-6 rounded-full bg-sky-400/40 border border-sky-200"></div>
                <button
                  onClick={() => executeMobileStep("right")}
                  className="w-10 h-10 rounded-full bg-sky-200 hover:bg-sky-300 border border-sky-300 flex items-center justify-center text-sky-800 active:scale-90 cursor-pointer shadow-2xs"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>

                <div></div>
                <button
                  onClick={() => executeMobileStep("down")}
                  className="w-10 h-10 rounded-full bg-sky-200 hover:bg-sky-300 border border-sky-300 flex items-center justify-center text-sky-800 active:scale-90 cursor-pointer shadow-2xs"
                >
                  <ChevronDown className="w-6 h-6" />
                </button>
                <div></div>
              </div>
            </div>

            {/* PC Desktop control helper tag */}
            <div className="absolute bottom-4 right-4 z-40 hidden md:block bg-slate-900/40 text-white/90 text-[10px] font-black py-1 px-2.5 rounded-full backdrop-blur-3xs">
              🕹️ 키보드 방향키 또는 WASD 키로 이동 가능합니다.
            </div>

          </Card>
        </div>

        {/* Right Side: Friends list, Chat feed, Emotion selector (4 col) */}
        <div className="lg:col-span-4 flex flex-col space-y-4">
          
          {/* Active online Friends Box */}
          <Card variant="white" className="p-4 border border-slate-200 shadow-xs text-left">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-1.5 mb-2">
              <Users className="w-4 h-4 text-sky-500" />
              <span>현재 광장에 있는 친구들 ({players.length})</span>
            </h3>
            
            <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto pr-1">
              {players.length === 0 ? (
                <span className="text-[11px] text-slate-400 font-bold py-1">아무도 없습니다.</span>
              ) : (
                players.map((p) => (
                  <span 
                    key={p.studentId}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                      p.studentId === user.id 
                        ? "bg-amber-50 border-amber-200 text-amber-700" 
                        : "bg-slate-50 border-slate-100 text-slate-600"
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                    <span>{p.studentNickname}</span>
                  </span>
                ))
              )}
            </div>
          </Card>

          {/* Collapsible / Foldable Chat Box Area */}
          <Card variant="white" className="p-4 border border-slate-200 shadow-xs flex-1 flex flex-col text-left justify-between min-h-[340px]">
            
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
              <h3 className="text-xs font-black text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-sky-500" />
                <span>실시간 광장 톡톡</span>
              </h3>
              <button 
                onClick={() => setChatFolded(!chatFolded)}
                className="text-[10px] font-bold text-sky-600 px-2 py-0.5 roundedbg-sky-50 bg-sky-50 hover:bg-sky-100 cursor-pointer"
              >
                {chatFolded ? "채팅창 확장 🔼" : "채팅창 숨김 🔽"}
              </button>
            </div>

            {/* Chat Messages Log */}
            {!chatFolded ? (
              <div ref={chatContainerRef} id="plaza-chat-container" className="flex-1 overflow-y-auto mb-3 space-y-2.5 max-h-[240px] pr-1.5 text-xs">
                {chats.length === 0 ? (
                  <div className="text-center py-10 text-[11px] text-slate-400 font-semibold italic">
                    광장에 흘러나오는 이야기가 없습니다.<br />첫 대화의 주인공이 되어보세요! 💬
                  </div>
                ) : (
                  chats.map((c) => {
                    const isMyMsg = c.studentId === user.id;
                    const dateInfo = new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                    return (
                      <div key={c.chatId} className={`flex flex-col ${isMyMsg ? "items-end" : "items-start"}`}>
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className={`text-[9px] font-black ${isMyMsg ? "text-amber-700" : "text-slate-500"}`}>
                            {c.studentNickname}
                          </span>
                          <span className="text-[8px] text-slate-300 font-medium">
                            {dateInfo}
                          </span>
                        </div>
                        <div className={`px-3 py-2 rounded-2xl max-w-[85%] font-medium break-all leading-relaxed shadow-3xs text-xs ${
                          isMyMsg 
                            ? "bg-amber-100/90 text-amber-900 rounded-tr-none" 
                            : "bg-slate-100 text-slate-800 rounded-tl-none"
                        }`}>
                          {c.message}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={chatEndRef} />
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-[11px] text-slate-400 font-bold py-6">
                현재 광장 톡톡이 최소화되어 있습니다.
              </div>
            )}

            {/* Chat Controller & Emotes Trays */}
            <div className="space-y-2 mt-auto">
              {/* Cooldown & Errors indicator row */}
              {errorText && (
                <div className="text-[10px] text-rose-500 font-bold bg-rose-50 p-1 px-2.5 rounded-lg border border-rose-100 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{errorText}</span>
                </div>
              )}

              {/* Delighted Emoji Emote Tray select */}
              {emoteOpen && (
                <div className="bg-white border border-slate-200 p-2.5 rounded-2xl shadow-md grid grid-cols-4 gap-1.5 animate-zoom-in">
                  {EMOTE_PRESETS.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleSelectEmote(item.emoji, item.label)}
                      className="flex flex-col items-center justify-center p-1.5 hover:bg-pink-50 hover:scale-105 active:scale-95 transition-all rounded-xl cursor-pointer"
                    >
                      <span className="text-xl">{item.emoji}</span>
                      <span className="text-[8px] font-black text-slate-500 mt-0.5">{item.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Interaction Buttons row */}
              <div className="flex items-center gap-1.5">
                <Button
                  id="btn-trigger-emotes"
                  variant="outline"
                  onClick={() => setEmoteOpen(!emoteOpen)}
                  className={`py-2 px-3 bg-white hover:bg-sky-50 font-bold shrink-0 shadow-3xs flex items-center gap-1 ${
                    emoteCooldownActive ? "text-slate-300 border-slate-200" : "text-sky-700 border-sky-200"
                  }`}
                  disabled={emoteCooldownActive}
                >
                  <Smile className="w-4 h-4 fill-amber-300 text-amber-500" />
                  <span className="text-xs">감정 🎭</span>
                </Button>

                <form onSubmit={handleSendChat} className="flex-1 flex items-center gap-1.5">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => {
                      setChatInput(e.target.value);
                      if (errorText) setErrorText(null);
                    }}
                    placeholder={chatCooldownActive ? "2초 대기 중..." : "광장 글쓰기 (최대 50자)"}
                    maxLength={50}
                    disabled={chatCooldownActive}
                    className="flex-grow bg-slate-50 border border-slate-200 p-2 text-xs font-semibold text-slate-700 rounded-xl focus:outline-none focus:ring-1 focus:ring-sky-400 placeholder-slate-400"
                  />
                  
                  <button
                    type="submit"
                    disabled={chatCooldownActive}
                    className="p-2 px-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 font-bold text-white shadow-2xs cursor-pointer active:scale-95 transition-all text-xs flex items-center justify-center"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>

              {/* Length Counter Indicator */}
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold px-1.5">
                <span>바른말 고운말을 사용해주세요 💛</span>
                <span>{chatInput.length}/50자</span>
              </div>
            </div>

          </Card>

          {/* Leave/Exit Square Button */}
          <Button
            id="btn-exit-canvas"
            variant="pink"
            size="lg"
            onClick={handleLeaveAndQuit}
            className="w-full py-3 shadow-xs rounded-2xl flex items-center justify-center gap-2 text-sm font-extrabold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>광장 나가기 (교실로 돌아가기)</span>
          </Button>

        </div>

      </div>

    </div>
  );
}
