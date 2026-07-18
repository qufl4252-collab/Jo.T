import { useEffect, useState, useRef } from "react";
import Card from "../components/Card";
import Button from "../components/Button";
import BingoBoard from "../components/BingoBoard";
import BingoCallList from "../components/BingoCallList";
import CharacterBubble from "../components/CharacterBubble";
import { Student, BingoRoom, BingoPlayer, BingoCard, BingoCall, BingoWinner } from "../types/database";
import { ArrowLeft, Dices, RefreshCw, Trophy, UserCheck, Megaphone, Crown, HelpCircle } from "lucide-react";

interface BingoPageProps {
  id?: string;
  user: Student;
  onNavigate: (page: any) => void;
  onRefreshPoints: (newPoints: number) => void;
  gameType?: "bingo_5x5" | "bingo_4x4";
}

function calculateBingos(marked: boolean[]): number {
  if (!marked) return 0;
  if (marked.length === 16) {
    let lineCount = 0;
    // 1. Rows
    for (let r = 0; r < 4; r++) {
      let count = 0;
      if (marked[r * 4]) count++;
      if (marked[r * 4 + 1]) count++;
      if (marked[r * 4 + 2]) count++;
      if (marked[r * 4 + 3]) count++;
      if (count >= 3) {
        lineCount++;
      }
    }
    // 2. Columns
    for (let c = 0; c < 4; c++) {
      let count = 0;
      if (marked[c]) count++;
      if (marked[c + 4]) count++;
      if (marked[c + 8]) count++;
      if (marked[c + 12]) count++;
      if (count >= 3) {
        lineCount++;
      }
    }
    // 3. Diagonals
    {
      let count = 0;
      if (marked[0]) count++;
      if (marked[5]) count++;
      if (marked[10]) count++;
      if (marked[15]) count++;
      if (count >= 3) {
        lineCount++;
      }
    }
    {
      let count = 0;
      if (marked[3]) count++;
      if (marked[6]) count++;
      if (marked[9]) count++;
      if (marked[12]) count++;
      if (count >= 3) {
        lineCount++;
      }
    }
    return lineCount;
  } else {
    let lineCount = 0;
    // 1. Rows
    for (let r = 0; r < 5; r++) {
      if (marked[r * 5] && marked[r * 5 + 1] && marked[r * 5 + 2] && marked[r * 5 + 3] && marked[r * 5 + 4]) {
        lineCount++;
      }
    }
    // 2. Columns
    for (let c = 0; c < 5; c++) {
      if (marked[c] && marked[c + 5] && marked[c + 10] && marked[c + 15] && marked[c + 20]) {
        lineCount++;
      }
    }
    // 3. Diagonals
    if (marked[0] && marked[6] && marked[12] && marked[18] && marked[24]) {
      lineCount++;
    }
    if (marked[4] && marked[8] && marked[12] && marked[16] && marked[20]) {
      lineCount++;
    }
    return lineCount;
  }
}

export default function BingoPage({
  id,
  user,
  onNavigate,
  onRefreshPoints,
  gameType = "bingo_5x5"
}: BingoPageProps) {
  const is4x4 = gameType === "bingo_4x4";
  const gridSize = is4x4 ? 4 : 5;
  const totalCells = is4x4 ? 16 : 25;

  // Game states loaded from Server API
  const [room, setRoom] = useState<BingoRoom | null>(null);
  const [players, setPlayers] = useState<BingoPlayer[]>([]);
  const [myCard, setMyCard] = useState<BingoCard | null>(null);
  const [calls, setCalls] = useState<BingoCall[]>([]);
  const [winners, setWinners] = useState<BingoWinner[]>([]);

  // Local creation stage variables
  const [words, setWords] = useState<string[]>(() => Array(is4x4 ? 16 : 25).fill(""));
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [cardError, setCardError] = useState<string | null>(null);

  // Playing phase entry word input
  const [typedWord, setTypedWord] = useState("");
  const [typedError, setTypedError] = useState<string | null>(null);
  const [submittingWord, setSubmittingWord] = useState(false);

  // States checking active loading status
  const [loadingActiveRoom, setLoadingActiveRoom] = useState(true);
  const [joiningRoom, setJoiningRoom] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Reference to current active room id
  const activeRoomIdRef = useRef<string | null>(null);

  // 1. Initial Load: Fetch active non-ended room
  useEffect(() => {
    let isMounted = true;

    async function loadActiveRoom() {
      try {
        const resp = await fetch(`/api/rooms/active?gameType=${gameType}`);
        const data = await resp.json();
        
        if (data.room && isMounted) {
          setRoom(data.room);
          activeRoomIdRef.current = data.room.id;
          // Join the room right away
          joinClassroomRoom(data.room.id);
        } else {
          if (isMounted) {
            setRoom(null);
            setLoadingActiveRoom(false);
          }
        }
      } catch (err) {
        console.error("Error fetching active room:", err);
        if (isMounted) setLoadingActiveRoom(false);
      }
    }

    loadActiveRoom();
    return () => { isMounted = false; };
  }, [gameType]);

  // 2. Joining room as a player
  const joinClassroomRoom = async (roomId: string) => {
    setJoiningRoom(true);
    try {
      const resp = await fetch("/api/rooms/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId, studentId: user.id })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "방 참가 실패");
      }
      console.log("[Bingo] Joined room successfully:", data.player);
    } catch (err) {
      console.error(err);
    } finally {
      setJoiningRoom(false);
      setLoadingActiveRoom(false);
    }
  };

  // 3. Adaptive dynamic polling scheduler based on Room Status
  // waiting/card: 3000ms | playing: 1000ms | ended: 4000ms
  useEffect(() => {
    let timerId: NodeJS.Timeout;

    async function tick() {
      const activeRoomId = activeRoomIdRef.current;
      if (!activeRoomId) return;

      try {
        const resp = await fetch(`/api/rooms/status?roomId=${activeRoomId}&studentId=${user.id}`);
        if (resp.ok) {
          const data = await resp.json();
          setRoom(data.room);
          setPlayers(data.players || []);
          setMyCard(data.card);
          setCalls(data.calls || []);
          setWinners(data.winners || []);

          // Sync points if winner list updated
          const winnerMe = (data.winners as BingoWinner[]).find(w => w.student_id === user.id);
          if (winnerMe) {
            // Refetch standard points
            const curDbUserResp = await fetch("/api/auth/login", {
              method: "POST",
              headers: { "Content-Type" : "application/json" },
              body: JSON.stringify({ nickname: user.nickname, pin: "dummy" }) // Or simple endpoint query, let's keep robust
            });
            // We can just trust our server returns the current session student list inside winners or we trigger points refresh if changed
          }
        }
      } catch (err) {
        console.error("Error polling room status:", err);
      }

      // Schedule next call depending on status
      const currentStatus = room?.status || "waiting";
      const interval = currentStatus === "playing" ? 1000 : 3000;
      timerId = setTimeout(tick, interval);
    }

    if (room) {
      timerId = setTimeout(tick, room.status === "playing" ? 1000 : 3000);
    }

    return () => clearTimeout(timerId);
  }, [room?.status, user.id]);

  // 4. Input changed in bingo card writing setup
  const handleWordChange = (index: number, val: string) => {
    const updated = [...words];
    updated[index] = val;
    setWords(updated);
  };

  // 5. Card submission handler
  const handleCardSubmit = async (e: any) => {
    e.preventDefault();
    if (!room) return;

    setCardError(null);

    // Filter validation
    const trimmed = words.map(w => w.trim());
    
    // Checks: All cards must be filled
    if (trimmed.some(w => w === "")) {
      setCardError(`빙고판을 완성해야 제출할 수 있어요! ${totalCells}칸을 모두 적어주세요.`);
      return;
    }

    // Checks: Word length check
    if (trimmed.some(w => w.length > 12)) {
      setCardError("제시어는 앞뒤 공백 빼고 최대 12글자까지만 가능해요.");
      return;
    }

    // Checks: Duplicate check
    const seen = new Set<string>();
    for (const w of trimmed) {
      const lower = w.toLowerCase();
      if (seen.has(lower)) {
        setCardError(`중복된 문자가 포함되어 있어요! 중복 단어: [${w}]`);
        return;
      }
      seen.add(lower);
    }

    try {
      const resp = await fetch("/api/rooms/submit-card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: room.id,
          studentId: user.id,
          words: trimmed
        })
      });

      const resData = await resp.json();
      if (!resp.ok) {
        throw new Error(resData.error || "제출 실패");
      }

      setSubmitSuccess(true);
      setActionMessage("🎨 빙고판이 선생님 교탁으로 성공적으로 제출되었습니다!");
      
      // Clear message
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err: any) {
      setCardError(err.message || "제출 오류!");
    }
  };

  // 6. Submit current active word cell (it's my turn!)
  const handleWordPublish = async (e: any) => {
    e.preventDefault();
    if (!room) return;

    setTypedError(null);
    const cleanWord = typedWord.trim();

    if (cleanWord === "") {
      setTypedError("제시어를 채워주세요.");
      return;
    }

    if (cleanWord.length > 12) {
      setTypedError("제시어는 공백 제외 최대 12자까지 가능합니다.");
      return;
    }

    // Client-side quick check
    const isAlreadyUsed = calls.some(c => c.word.toLowerCase() === cleanWord.toLowerCase());
    if (isAlreadyUsed) {
      setTypedError(`"${cleanWord}" 단어는 이미 사용되었습니다. 다른 단어를 골라주세요!`);
      return;
    }

    setSubmittingWord(true);

    try {
      const resp = await fetch("/api/rooms/submit-word", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: room.id,
          studentId: user.id,
          word: cleanWord
        })
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "제시어 전송 실패");
      }

      // Clear input
      setTypedWord("");
      setTypedError(null);
      setActionMessage(`🎉 제시어 [${cleanWord}]가 정상 제출되었습니다. 4초 응답 시간을 시작합니다!`);
      setTimeout(() => setActionMessage(null), 3500);

    } catch (err: any) {
      setTypedError(err.message || "제출 실패!");
    } finally {
      setSubmittingWord(false);
    }
  };

  // 7. Click "내꺼다!" First responder claim
  const handleClaimResponder = async (callId: string) => {
    if (!room) return;
    try {
      const resp = await fetch("/api/rooms/claim-responder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: room.id,
          studentId: user.id,
          callId
        })
      });

      const data = await resp.json();
      if (!resp.ok) {
        alert(data.error || "다른 친구가 한발 빨랐어요!");
        return;
      }

      setActionMessage("🙋 내꺼다! 성공! 가장 빨리 눌렀기 때문에 다음 제시어 차례를 획득합니다!");
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err: any) {
      console.error(err);
    }
  };

  // 8. Claim BINGO! Button click (requires >= 4 lines completed)
  const handleClaimBingo = async () => {
    if (!room) return;
    try {
      const resp = await fetch("/api/rooms/claim-bingo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: room.id,
          studentId: user.id
        })
      });

      const data = await resp.json();
      if (!resp.ok) {
        alert(data.error || "빙고 등록 실패!");
        return;
      }

      setActionMessage(`🏆 대박! ${data.rank}등으로 교실 빙고를 성취했습니다! 보상 포인트가 지급됩니다.`);
      setTimeout(() => setActionMessage(null), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  // 10. Check my active status
  const isMyTurn = room?.status === "playing" && room.current_turn_student_id === user.id;

  // Compute live local completed bingos
  const myLiveBingoCount = myCard ? calculateBingos(myCard.marked_json) : 0;
  
  // Rule: BINGO 버튼은 자신의 빙고판이 4빙고가 된 학생에게만 활성화 (아무나 노출되는것 방지)
  const showBingoClaimButton = myLiveBingoCount >= 4;
  const alreadyWonIndex = winners.findIndex(w => w.student_id === user.id);
  const alreadyWon = alreadyWonIndex !== -1;

  // Render view depending on status
  if (loadingActiveRoom) {
    return (
      <div id="loader_room" className="flex-1 flex flex-col items-center justify-center py-20">
        <RefreshCw className="w-12 h-12 text-[#5A5A40] animate-spin mb-4" />
        <p className="text-[#4A4A4A] font-bold">물방울 빙고 수업방의 수신 상태를 점검하고 있습니다...</p>
      </div>
    );
  }

  // 1. If NO room exists
  if (!room) {
    return (
      <div id="no_room_overlay" className="space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => onNavigate("home")}>
            <ArrowLeft className="w-4 h-4 mr-1" />
            <span>로비 가기</span>
          </Button>
          <span className="text-[#E8E6D9]">|</span>
          <span className="text-[#9A9A80] text-xs font-semibold">BINGO WAITING</span>
        </div>

        <Card className="max-w-2xl mx-auto py-16 text-center border-dashed border-2 border-[#E8E6D9]" variant="white">
          <span className="text-6xl block mb-4 filter drop-shadow-xs">📢</span>
          <h3 className="text-2xl font-bold font-display text-[#5A5A40] mb-2">아직 활동하고 있는 게임이 없어요</h3>
          <p className="text-sm text-[#4A4A4A] leading-relaxed max-w-md mx-auto">
            선생님이 게임을 열면 즉시 자동으로 참여할 수 있어요! 로비 칠판에서 개설 알림판 배너가 뜨는지 확인하세요.
          </p>
          <Button variant="primary" size="lg" className="mt-6" onClick={() => onNavigate("home")}>
            칠판 돌아가기
          </Button>
        </Card>
      </div>
    );
  }

  const mostRecentCall = calls[0];

  return (
    <div id={id || "bingo_layout_container"} className="space-y-6">
      
      {/* 2. Room is Active Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-[#E8E6D9] shadow-2xs">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => onNavigate("home")}>
            <ArrowLeft className="w-4 h-4 mr-1" />
            <span>로비 가기</span>
          </Button>
          <span className="text-[#E8E6D9]">|</span>
          <div>
            <h3 className="text-xl font-bold font-display text-[#5A5A40] leading-tight">
              🎮 {room.title}
            </h3>
            <span className="text-[10px] text-[#9A9A80] font-medium tracking-wider">
              BINGO ROOM SESSION: {room.id}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs bg-[#F5F5F0] border border-[#E8E6D9] px-2.5 py-1 rounded-full text-[#4A4A4A] font-bold flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5 text-[#5A5A40]" />
            <span>참가 학생: {players.length}명</span>
          </span>
          <span className={`text-xs px-3 py-1 rounded-full font-extrabold uppercase ${
            room.status === "waiting" ? "bg-[#FFF9DB] text-[#8C7B44] border border-[#F2E8A6]" :
            room.status === "card" ? "bg-[#FFDAC1] text-[#8C5A3C] border border-[#E0AF87]" :
            room.status === "playing" ? "bg-[#E2F0CB] text-[#454D32] border border-[#B1C88B] animate-pulse" : "bg-[#D1D1CB] text-[#4A4A4A] border border-[#BCBCB5]"
          }`}>
            상태: {room.status}
          </span>
        </div>
      </div>

      {actionMessage && (
        <div className="p-3 bg-[#E2F0CB]/65 text-[#454D32] border border-[#B1C88B] text-sm font-bold rounded-xl animate-bounce">
          🎯 {actionMessage}
        </div>
      )}

      {/* ====================
          A. WAITING STAGE (입장 대기중)
          ==================== */}
      {room.status === "waiting" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          
          <Card className="md:col-span-8 p-8 flex flex-col justify-center items-center text-center bg-white" variant="white">
            <span className="text-7xl block mb-3 animate-bounce">🎒</span>
            <h4 className="text-2xl font-bold font-display text-[#5A5A40]">선생님이 게임을 준비하고 있어요!</h4>
            <p className="text-sm text-[#4A4A4A] leading-relaxed max-w-md mt-2">
              우리는 교실 뒷자리 친구들과 인사하며 기다려 보아요.<br />
              선생님 화면에서 <strong>[빙고판 작성 단계]</strong> 신호를 내리면 바로 {gridSize}x{gridSize} 빙고판을 만들 수 있게 판이 열립니다!
            </p>

            <div className="mt-8 flex items-center gap-2 bg-[#F5F5F0] border border-[#E8E6D9] p-3.5 rounded-2xl w-full max-w-sm text-left text-xs text-[#9A9A80] font-bold">
              <span className="text-lg">📢</span>
              <span><strong>선생님도 직접 참가모드:</strong> {room.include_admin ? "켜짐 ✅" : "꺼짐 ❌"}</span>
            </div>
          </Card>

          <Card className="md:col-span-4 p-5" variant="secondary">
            <h5 className="font-bold text-sm text-[#454D32] flex items-center gap-1 mb-3">
              <UserCheck className="w-4 h-4 text-[#5A5A40]" />
              <span>교실 입장 순서 ({players.length}명)</span>
            </h5>
            <div className="space-y-2 max-h-[300px] overflow-y-auto divide-y divide-[#E8E6D9]">
              {players.map((p, i) => (
                <div key={p.student_id} className="pt-2 flex items-center justify-between text-xs text-[#4A4A4A] font-bold">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#5A5A40] font-bold">{i + 1}</span>
                    <span>{p.nickname}</span>
                    {p.student_id === user.id && <span className="text-[9px] bg-[#B5EAD7] text-[#2F5245] border border-[#83CCA1] px-1 py-0.2 rounded-sm">나</span>}
                  </div>
                  <span className="text-[10px] text-[#9A9A80]">{p.role === "admin" ? "교사" : "참가"}</span>
                </div>
              ))}
            </div>
          </Card>

        </div>
      )}

      {/* ====================
          B. CARD CREATION STAGE (빙고판 작성 단계)
          ==================== */}
      {room.status === "card" && (
        <div className="max-w-4xl mx-auto">
          {submitSuccess || myCard?.submitted ? (
            <Card className="py-16 text-center border-[#B1C88B]" variant="green">
              <span className="text-6xl block mb-4 filter drop-shadow-xs">🎨</span>
              <h4 className="text-2xl font-bold font-display text-[#454D32]">빙고판 제출 완료!</h4>
              <p className="text-sm text-[#454D32] mt-2 leading-relaxed">
                빙고판이 제출되었습니다. 게임 시작을 기다려주세요.<br />
                선생님이 모든 친구들의 제출 완료를 받으면 대망의 첫 제시어를 부르라고 게임을 시작해 주실 거예요!
              </p>
              
              <div className="mt-8 flex gap-2 items-center justify-center max-w-xs mx-auto bg-white/90 border border-[#B1C88B] p-2 text-xs rounded-xl text-[#454D32] font-semibold shadow-2xs">
                <span>내 물방울 상태 : </span>
                <span className="text-emerald-800">준비완료 대기중 💬</span>
              </div>
            </Card>
          ) : (
            <form onSubmit={handleCardSubmit} className="space-y-5">
              
              <Card variant="white" className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E8E6D9] pb-3 mb-4">
                  <div>
                    <h4 className="text-lg font-bold font-display text-[#5A5A40]">
                      ✏️ {gridSize}x{gridSize} 물방울 빙고판 만들기
                    </h4>
                    <p className="text-xs text-[#9A9A80] font-medium">
                      규칙: {totalCells}칸 모두 채워야 하며 단어는 중복 없이 적어주세요. (최대 12자)
                    </p>
                  </div>
                  <CharacterBubble 
                    characterId={user.character_id} 
                    size="sm" 
                    showLabel 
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

                {cardError && (
                  <div className="p-3 bg-[#FFDAC1] text-[#7A3631] border border-[#E0AF87] text-xs font-semibold rounded-xl mb-4">
                    ⚠️ {cardError}
                  </div>
                )}

                <BingoBoard
                  words={words}
                  onChangeWord={handleWordChange}
                  editable={true}
                  gridSize={gridSize}
                />

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full py-4 mt-6 text-base"
                >
                  📝 물방울 빙고판 제출하기
                </Button>
              </Card>

            </form>
          )}
        </div>
      )}

      {/* ====================
          C. PLAYING STAGE (실제 진행중)
          ==================== */}
      {room.status === "playing" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Left Block: 5x5 Board & Words Publisher (lg:col-span-7) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* My grid dashboard stats */}
            <Card variant="white" className="p-5 flex justify-between items-center bg-[#FDFCF0] border border-[#E8E6D9]">
              <div className="text-left">
                <span className="text-[11px] text-[#9A9A80] font-bold block uppercase">활동 상황판</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-base font-semibold text-[#4A4A4A]">모은 완성 빙고: </span>
                  <span className="text-xl font-extrabold text-[#454D32]">{myLiveBingoCount} 줄</span>
                </div>
              </div>

              {/* 4 BINGO CLAIM BUTTON
                  - Only visible to students that actually have >= 4 bingos
                  - Clicking triggers claim-bingo rank log */}
              {showBingoClaimButton ? (
                alreadyWon ? (
                  <div className="flex items-center gap-2 bg-[#B5EAD7]/35 border border-[#83CCA1]/45 p-1.5 px-3 rounded-2xl">
                    <CharacterBubble 
                      characterId={user.character_id} 
                      size="sm" 
                      mood="win" 
                      showSparkle 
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
                    <span className="text-xs bg-[#B5EAD7] text-[#2F5245] border border-[#83CCA1] font-bold px-4 py-2 rounded-xl">
                      🏆 {alreadyWonIndex + 1}등 통과 완료! 🎉
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 bg-[#FFF9DB]/45 border border-[#F2E8A6]/45 p-1.5 px-3 rounded-2xl animate-pulse">
                    <CharacterBubble 
                      characterId={user.character_id} 
                      size="sm" 
                      mood="bingoReady" 
                      showSparkle 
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
                    <button
                      onClick={handleClaimBingo}
                      type="button"
                      className="bg-[#FFF9DB] hover:bg-[#FFF3B8] text-[#8C7B44] font-bold shadow-md hover:shadow-lg border-b-4 border-[#D3C488] active:border-b-0 active:translate-y-[4px] px-6 py-3 rounded-2xl animate-bounce text-base tracking-wide flex items-center gap-1.5 cursor-pointer select-none focus:outline-none"
                    >
                      🏆 BINGO 신고하기!
                    </button>
                  </div>
                )
              ) : (
                <div className="flex items-center gap-2.5 text-right text-xs border border-[#E8E6D9] bg-[#FDFCF0]/50 rounded-xl p-2 px-3">
                  <CharacterBubble 
                    characterId={user.character_id} 
                    size="sm" 
                    mood="idle" 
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
                    <span className="text-[#9A9A80] block font-medium">BINGO 신고 기준</span>
                    <span className="font-extrabold text-[#8C7B44]">
                      {is4x4 ? "3빙고" : "4빙고"} 달성 시 활성화
                    </span>
                  </div>
                </div>
              )}
            </Card>

            {/* Render Grid board (non-editable in play stage) */}
            <Card variant="white">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-[#5A5A40] flex items-center gap-1">
                  🎯 내 {gridSize}x{gridSize} 물방울 판
                </span>
                {mostRecentCall && (
                  <span className="text-xs text-[#9A9A80] font-bold">
                    최근 부른 말: <strong className="text-[#8C7B44] bg-[#FFF9DB] border border-[#F2E8A6] px-1.5 py-0.5 ml-1 rounded-sm">{mostRecentCall.word}</strong>
                  </span>
                )}
              </div>

              {myCard ? (
                <BingoBoard
                  words={myCard.words_json}
                  marked={myCard.marked_json}
                  editable={false}
                  recentWord={mostRecentCall ? mostRecentCall.word : ""}
                  gridSize={gridSize}
                />
              ) : (
                <div className="p-10 text-center text-[#9A9A80] text-sm">
                  ⚠️ 빙고판을 제출하지 않아 관전 상태입니다. (대기 상태)
                </div>
              )}
            </Card>

            {/* Word publishers inputs - only active if isMyTurn */}
            <Card variant={isMyTurn ? "accent" : "white"} className={isMyTurn ? "border-[#FFDAC1] shadow-xs" : ""}>
              {isMyTurn ? (
                <form onSubmit={handleWordPublish} className="space-y-3">
                  <div className="flex items-center gap-3 text-orange-700 border-b border-[#FFDAC1] pb-2.5 mb-2">
                    <CharacterBubble 
                      characterId={user.character_id} 
                      size="sm" 
                      mood="myTurn" 
                      showSparkle 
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
                      <span className="text-[10px] font-bold text-orange-500 block uppercase tracking-wider">나의 차례! 통콩 발구르기!</span>
                      <h5 className="font-display font-bold text-base leading-none">내 차례입니다! 친구들이 가질만한 제시어를 불러보세요!</h5>
                    </div>
                  </div>

                  {typedError && (
                    <div className="text-xs font-bold text-[#7A3631] animate-shake">
                      ⚠️ {typedError}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={typedWord}
                      required
                      placeholder="단어 입력 (최대 12자, 공백불가, 중복불가)"
                      onChange={(e) => setTypedWord(e.target.value)}
                      disabled={submittingWord}
                      className="flex-1 px-4 py-3 bg-white border border-[#E8E6D9] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5A5A40] text-sm"
                    />
                    <Button
                      type="submit"
                      variant="amber"
                      disabled={submittingWord}
                      className="px-6 py-3 font-extrabold"
                    >
                      🗣️ 단어 외치기
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="py-4 text-center text-[#9A9A80] text-xs font-bold bg-[#FDFCF0] rounded-xl border border-[#E8E6D9]">
                  {room.current_turn_student_id ? (
                    <div className="flex items-center justify-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5 text-[#5A5A40] animate-spin" />
                      <span>
                        지금은 다른 친구{" "}
                        <strong className="text-[#5A5A40]">
                          [{players.find(p => p.student_id === room.current_turn_student_id)?.nickname || "친구"}]
                        </strong>{" "}
                        의 단어 제출 차례를 대기하는 중입니다...
                      </span>
                    </div>
                  ) : (
                    <span>⏱️ 단어 외침 후 4초 동안 다른 친구들의 [내꺼다!] 접수를 받고 있습니다... ⏱️</span>
                  )}
                </div>
              )}
            </Card>

          </div>

          {/* Right Block: Live Calls Feed List (lg:col-span-5) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Turn countdown extra countdown info */}
            {room.extra_calls_remaining !== null && (
              <Card variant="yellow" className="border-[#F2E8A6]">
                <span className="text-xs font-bold block text-[#8C7B44]">🏁 라스트 오버 스퍼트 타임</span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-lg">🏆</span>
                  <span className="text-sm font-semibold text-[#4A4A4A]">
                    첫 BINGO 합격자가 발생하여, 앞으로 제시어를 <strong className="text-[#8C5A3C] text-lg font-bold">{room.extra_calls_remaining}개 더</strong> 부른 뒤 자동 종료됩니다!
                  </span>
                </div>
              </Card>
            )}

            {/* List log of words calls */}
            <Card variant="white">
              <h4 className="text-sm font-bold text-[#5A5A40] flex items-center justify-between mb-4 pb-2 border-b border-[#E8E6D9]">
                <div className="flex items-center gap-1.5">
                  <Megaphone className="w-4 h-4 text-[#5A5A40]" />
                  <span>수업 시간에 불린 말 ({calls.length}개)</span>
                </div>
              </h4>

              <div className="max-h-[380px] overflow-y-auto space-y-3">
                <BingoCallList
                  calls={calls}
                  myCard={myCard}
                  myStudentId={user.id}
                  onClaimResponder={handleClaimResponder}
                />
              </div>
            </Card>

            {/* List of winners */}
            <Card variant="secondary" className="p-4 border-[#B1C88B]">
              <h4 className="text-xs font-bold text-[#454D32] flex items-center gap-1.5 mb-2.5">
                <Trophy className="w-4 h-4 text-[#5A5A40]" />
                <span>실시간 빙고 순위표 ({winners.length}명)</span>
              </h4>
              <div className="space-y-1 text-xs">
                {winners.slice(0, 5).map((w, idx) => (
                  <div key={w.id} className="p-1 px-2.5 bg-white/95 rounded-2xl border border-[#E8E6D9] flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-[#454D32]">{idx+1}등.</span>
                      <div className="w-8 h-8 relative flex items-center justify-center transform scale-90">
                        <CharacterBubble
                          characterId={w.character_id}
                          size="sm"
                          mood="idle"
                          equippedItems={w.equipped_items}
                          dropletColor={w.droplet_color_key ? {
                            key: w.droplet_color_key,
                            name: w.droplet_color_name || "",
                            color_value: w.droplet_color_value || "",
                            gradient_from: w.droplet_color_gradient_from || "",
                            gradient_to: w.droplet_color_gradient_to || "",
                            rarity: w.droplet_color_rarity || "common",
                          } : undefined}
                        />
                      </div>
                      <span className="font-extrabold text-[#454D32]">{w.nickname}</span>
                    </div>
                    <span className="text-[#9A9A80] font-bold">{w.bingo_count}빙고 통과</span>
                  </div>
                ))}
                {winners.length === 0 && (
                  <span className="text-[10px] text-[#454D32]/60 font-semibold block text-center py-2">
                    아직 완수자가 없습니다. 4빙고가 달성되면 BINGO!를 누르세요.
                  </span>
                )}
              </div>
            </Card>

          </div>

        </div>
      )}

      {/* ====================
          D. ENDED STAGE (게임 종료)
          ==================== */}
      {room.status === "ended" && (
        <div className="max-w-2xl mx-auto space-y-6">
          
          <Card className="py-12 text-center border-[#F2E8A6]" variant="yellow">
            <span className="text-7xl block mb-4 filter drop-shadow-sm animate-bounce">🏆</span>
            <h3 className="text-3xl font-bold font-display text-[#5A5A40]">물방울 빙고게임 종료!</h3>
            <p className="text-sm text-[#4A4A4A] mt-2 leading-relaxed">
              이번 시간 빙고 수업 활동이 모두 끝났습니다.<br />
              참여에 수고해 준 모든 물방울 학생 여러분들의 순위를 아래에서 확인하고, 축하해 줍시다!
            </p>
          </Card>

          <Card variant="white">
            <h4 className="text-lg font-bold font-display text-[#5A5A40] flex items-center gap-2 mb-4 border-b border-[#E8E6D9] pb-2">
              <Crown className="w-5 h-5 text-[#8C7B44]" />
              <span>최종 등교 왕중왕전 명예의 전당</span>
            </h4>

            <div className="space-y-2.5">
              {winners.length === 0 ? (
                <div className="py-10 text-center text-[#9A9A80] text-sm font-bold">
                  이번 게임에서는 4개 이상의 완성 빙고를 선언하고 신고에 골인한 친구가 없었습니다. 😭
                </div>
              ) : (
                winners.map((win, idx) => (
                  <div
                    key={win.id}
                    className={`p-3.5 rounded-2xl flex items-center justify-between text-base border transition-all ${
                      idx === 0 
                        ? "bg-[#FFF9DB] border-[#F2E8A6] text-[#8C7B44] font-extrabold shadow-sm" 
                        : idx === 1 
                          ? "bg-[#F5F5F0] border-[#E8E6D9] text-[#4A4A4A] font-bold" 
                          : "bg-white border-[#E8E6D9] text-[#4A4A4A]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center font-extrabold flex-none ${
                        idx === 0 ? "bg-[#5A5A40] text-[#FFF9DB]" : "bg-[#D1D1CB] text-[#4A4A4A]"
                      }`}>
                        {win.rank}
                      </span>
                      
                      {/* Interactive customized avatar bubble */}
                      <div className="w-12 h-12 flex-none relative flex items-center justify-center bg-slate-50 border border-slate-100/50 rounded-xl overflow-hidden shadow-xs">
                        <CharacterBubble
                          characterId={win.character_id}
                          size="sm"
                          mood={idx === 0 ? "win" : "idle"}
                          showSparkle={idx === 0}
                          equippedItems={win.equipped_items}
                          dropletColor={win.droplet_color_key ? {
                            key: win.droplet_color_key,
                            name: win.droplet_color_name || "",
                            color_value: win.droplet_color_value || "",
                            gradient_from: win.droplet_color_gradient_from || "",
                            gradient_to: win.droplet_color_gradient_to || "",
                            rarity: win.droplet_color_rarity || "common",
                          } : undefined}
                        />
                      </div>

                      <span className="font-black">{win.nickname}</span>
                      {idx === 0 && <span className="text-xs bg-[#5A5A40] text-[#FFF9DB] px-2 py-0.5 rounded-md font-bold border border-[#454D32]/30 animate-pulse">✨ 우승</span>}
                      {win.student_id === user.id && <span className="text-xs bg-[#B5EAD7] text-[#2F5245] border border-[#83CCA1] px-2 py-0.5 rounded-md font-bold">나</span>}
                    </div>

                    <div className="text-sm">
                      <span className="font-semibold">{win.bingo_count}개 빙고 완수</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <Button
              variant="primary"
              onClick={() => onNavigate("home")}
              className="w-full mt-6 py-3.5 text-base"
            >
              🚪 교실 로비로 퇴실하기
            </Button>
          </Card>

        </div>
      )}

    </div>
  );
}
