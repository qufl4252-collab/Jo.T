import { useState, useEffect, useRef } from "react";
import Card from "../components/Card";
import Button from "../components/Button";
import CharacterBubble from "../components/CharacterBubble";
import { Student, RpsRoom, OmokRoom, OmokRecord } from "../types/database";
import MysteryGame from "../components/MysteryGame";
import { 
  ArrowLeft, 
  Dices, 
  BookOpen, 
  HelpCircle, 
  Award, 
  Users, 
  Bot, 
  Trophy, 
  CheckCircle, 
  AlertCircle,
  RefreshCw,
  XCircle,
  Sparkles
} from "lucide-react";

interface GamesPageProps {
  id?: string;
  user: Student;
  onNavigate: (page: any) => void;
  onRefreshPoints: (newPoints: number) => void;
}

import { Question, TRIVIA_DICTIONARY } from "../data/trivia";

export default function GamesPage({
  id,
  user,
  onNavigate,
  onRefreshPoints
}: GamesPageProps) {
  // Gameplay Screen Control state
  // null -> Game List Selector
  // 'quiz-10' or 'quiz-20' -> Trivia quiz setup
  // 'rps' -> Rock-Paper-Scissors setup
  const [activeScreen, setActiveScreen] = useState<null | "quiz-10" | "quiz-20" | "rps" | "omok" | "word_tower" | "trivia_tower" | "mystery">(null);

  // 4. Tower Game States
  const [towerGameType, setTowerGameType] = useState<"word_tower" | "trivia_tower">("word_tower");
  const [towerLevel, setTowerLevel] = useState(1);
  const [towerQuestion, setTowerQuestion] = useState<any | null>(null);
  const [towerLoading, setTowerLoading] = useState(false);
  const [towerTimeRemaining, setTowerTimeRemaining] = useState(5);
  const [towerSelectedAnswer, setTowerSelectedAnswer] = useState<string | null>(null);
  const [towerTextAnswer, setTowerTextAnswer] = useState("");
  const [towerState, setTowerState] = useState<"intro" | "playing" | "correct_reveal" | "wrong_reveal" | "ended">("intro");
  const [towerRankings, setTowerRankings] = useState<any[]>([]);
  const [myTowerRank, setMyTowerRank] = useState(1);
  const [myTowerLevel, setMyTowerLevel] = useState(0);
  const [towerSubmitting, setTowerSubmitting] = useState(false);
  const [towerErrorMessage, setTowerErrorMessage] = useState<string | null>(null);
  const towerTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [towerSeenWords, setTowerSeenWords] = useState<string[]>([]);

  const fetchTowerStatus = async (gameType: "word_tower" | "trivia_tower") => {
    setTowerGameType(gameType);
    setTowerErrorMessage(null);
    setTowerLoading(true);
    setTowerSeenWords([]); // Reset seen words for a fresh lobby/run session
    try {
      const resp = await fetch(`/api/games/tower/status?gameType=${gameType}&studentId=${user.id}`);
      const data = await resp.json();
      if (data.success) {
        setTowerLevel(data.currentLevel || 1);
        setMyTowerLevel(data.myLevel || 0);
        setMyTowerRank(data.myRank || 1);
        setTowerRankings(data.top3 || []);
        setTowerState("intro");
      } else {
        setTowerErrorMessage("기록을 불러오지 못했습니다.");
      }
    } catch (e) {
      console.error(e);
      setTowerErrorMessage("네트워크 연동 실패");
    } finally {
      setTowerLoading(false);
    }
  };

  const startTowerGame = async (nextLvl?: any) => {
    setTowerErrorMessage(null);
    setTowerSelectedAnswer(null);
    setTowerTextAnswer("");
    setTowerLoading(true);
    const validNextLvl = typeof nextLvl === 'number' ? nextLvl : undefined;
    const targetLvl = validNextLvl !== undefined ? validNextLvl : towerLevel;
    if (validNextLvl !== undefined) {
      setTowerLevel(validNextLvl);
    }
    try {
      const resp = await fetch(`/api/games/tower/question?gameType=${towerGameType}&level=${targetLvl}&seen=${encodeURIComponent(JSON.stringify(towerSeenWords))}`);
      const data = await resp.json();
      if (data.success && data.question) {
        setTowerQuestion(data.question);
        
        // Track seen words and answers immediately to prevent repetitions in the current run
        setTowerSeenWords(prev => {
          const next = [...prev];
          if (data.question.word && !next.includes(data.question.word)) {
            next.push(data.question.word);
          }
          if (data.question.answer && !next.includes(data.question.answer)) {
            next.push(data.question.answer);
          }
          if (data.question.question && !next.includes(data.question.question)) {
            next.push(data.question.question);
          }
          return next;
        });

        setTowerState("playing");
        
        const limit = targetLvl <= 50 ? 5 : 8;
        setTowerTimeRemaining(limit);
        
        if (towerTimerRef.current) clearInterval(towerTimerRef.current);
        towerTimerRef.current = setInterval(() => {
          setTowerTimeRemaining(prev => {
            if (prev <= 1) {
              if (towerTimerRef.current) clearInterval(towerTimerRef.current);
              handleTowerSubmit(false);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        setTowerErrorMessage("문제를 가져오지 못했습니다.");
      }
    } catch (e) {
      console.error(e);
      setTowerErrorMessage("네트워크 에러");
    } finally {
      setTowerLoading(false);
    }
  };

  const handleTowerSubmit = async (isSuccessOverride?: boolean) => {
    if (towerTimerRef.current) {
      clearInterval(towerTimerRef.current);
      towerTimerRef.current = null;
    }

    if (towerSubmitting) return;
    setTowerSubmitting(true);

    let isCorrect = false;
    if (isSuccessOverride !== undefined) {
      isCorrect = isSuccessOverride;
    } else {
      if (towerQuestion) {
        if (towerQuestion.inputType === 'choice') {
          isCorrect = towerSelectedAnswer === towerQuestion.answer;
        } else {
          isCorrect = towerTextAnswer.trim().toLowerCase() === towerQuestion.answer.trim().toLowerCase();
        }
      }
    }

    setTowerState(isCorrect ? "correct_reveal" : "wrong_reveal");

    try {
      const resp = await fetch("/api/games/tower/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: user.id,
          gameType: towerGameType,
          level: towerLevel,
          success: isCorrect
        })
      });
      const data = await resp.json();
      if (data.success) {
        onRefreshPoints(data.points);
        if (isCorrect) {
          const nextLevel = towerLevel + 1;
          setTowerLevel(nextLevel);
          setMyTowerLevel(prev => Math.max(prev, towerLevel));
          
          // Automatically proceed to the next level/question after 1.5 seconds
          setTimeout(() => {
            startTowerGame(nextLevel);
          }, 1500);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setTowerSubmitting(false);
    }
  };

  const handleBackToTowerLobby = () => {
    if (towerTimerRef.current) {
      clearInterval(towerTimerRef.current);
      towerTimerRef.current = null;
    }
    fetchTowerStatus(towerGameType);
  };

  const [userGameOrder, setUserGameOrder] = useState<string[]>([
    "bingo_5x5", "bingo_4x4", "quiz-10", "quiz-20", "rps", "omok", "word_tower", "trivia_tower", "mystery"
  ]);

  const fetchUserGameOrder = async () => {
    try {
      const resp = await fetch("/api/games/order");
      const data = await resp.json();
      if (data.success && data.gameOrder) {
        const order = [...data.gameOrder];
        if (!order.includes("mystery")) {
          order.push("mystery");
        }
        setUserGameOrder(order);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchUserGameOrder();
  }, []);

  // 1. Trivia Quiz Engine States
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [quizCurrentIndex, setQuizCurrentIndex] = useState(0);
  const [quizSessionId, setQuizSessionId] = useState("");
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizState, setQuizState] = useState<"intro" | "playing" | "correct_reveal" | "wrong_reveal" | "quiz_cleared" | "quiz_failed">("intro");
  const [quizSubmitting, setQuizSubmitting] = useState(false);

  // 2. Rock-Paper-Scissors States
  const [rpsMessage, setRpsMessage] = useState<string | null>(null);
  const [rpsRooms, setRpsRooms] = useState<RpsRoom[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [currentRpsRoom, setCurrentRpsRoom] = useState<RpsRoom | null>(null);
  const [submittingRpsMove, setSubmittingRpsMove] = useState(false);
  const [refreshingRoom, setRefreshingRoom] = useState(false);

  const rpsPollInterval = useRef<NodeJS.Timeout | null>(null);

  // 3. Omok States
  const [omokRooms, setOmokRooms] = useState<OmokRoom[]>([]);
  const [loadingOmokRooms, setLoadingOmokRooms] = useState(false);
  const [currentOmokRoom, setCurrentOmokRoom] = useState<OmokRoom | null>(null);
  const [submittingOmokMove, setSubmittingOmokMove] = useState(false);
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number } | null>(null);
  const [omokMessage, setOmokMessage] = useState<string | null>(null);
  const [omokRecord, setOmokRecord] = useState<OmokRecord | null>(null);

  const omokPollInterval = useRef<NodeJS.Timeout | null>(null);

  // Clear RPS & Omok poll on unmount
  useEffect(() => {
    return () => {
      if (rpsPollInterval.current) clearInterval(rpsPollInterval.current);
      if (omokPollInterval.current) clearInterval(omokPollInterval.current);
    };
  }, []);

  // Fetch listed open Omok rooms and records on load or screen transition
  const fetchOmokRecord = async () => {
    try {
      const resp = await fetch(`/api/omok/records?studentId=${user.id}`);
      const data = await resp.json();
      if (data.success && data.record) {
        setOmokRecord(data.record);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchOmokRecord();
  }, []);

  // Fetch listed open RPS rooms
  const fetchRpsRooms = async () => {
    setLoadingRooms(true);
    setRpsMessage(null);
    try {
      const resp = await fetch("/api/rps/rooms");
      const data = await resp.json();
      if (data.success) {
        setRpsRooms(data.rooms || []);
      }
    } catch (e) {
      console.error(e);
      setRpsMessage("방 목록을 동기화하지 못해 네트워크 에러가 발생했습니다.");
    } finally {
      setLoadingRooms(false);
    }
  };

  // Poll current room state
  const startRpsRoomPolling = (roomId: string) => {
    if (rpsPollInterval.current) {
      clearInterval(rpsPollInterval.current);
    }
    rpsPollInterval.current = setInterval(async () => {
      try {
        const resp = await fetch(`/api/rps/room-status?roomId=${roomId}&studentId=${user.id}`);
        if (!resp.ok) return;
        const data = await resp.json();
        if (data.success && data.room) {
          setCurrentRpsRoom(data.room);
          if (data.room.status === "finished" || data.room.status === "cancelled") {
            // Re-sync client points since balance moved
            fetch(`/api/auth/me?studentId=${user.id}`)
              .then(res => res.json())
              .then(uData => {
                if (uData?.user?.points !== undefined) {
                  onRefreshPoints(uData.user.points);
                }
              })
              .catch(() => {});
            // Stop polling once finished
            if (rpsPollInterval.current) {
              clearInterval(rpsPollInterval.current);
              rpsPollInterval.current = null;
            }
          }
        }
      } catch (err) {
        console.error("Polling error: ", err);
      }
    }, 1500);
  };

  const handleSummonBot = async () => {
    if (!currentRpsRoom) return;
    setRefreshingRoom(true);
    try {
      const resp = await fetch(`/api/rps/room-status?roomId=${currentRpsRoom.roomId}&studentId=${user.id}&triggerBot=true`);
      const data = await resp.json();
      if (data.success && data.room) {
        setCurrentRpsRoom(data.room);
        startRpsRoomPolling(data.room.roomId);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRefreshingRoom(false);
    }
  };

  // Create RPS Room
  const handleCreateRpsRoom = async () => {
    if (user.points < 50) {
      alert("⚠️ 포인트가 부족해요! 50P 이상 필요합니다.");
      return;
    }
    setRpsMessage(null);
    try {
      const resp = await fetch("/api/rps/create-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ creatorId: user.id })
      });
      const data = await resp.json();
      if (!resp.ok) {
        alert(data.error || "가위바위보 슬롯 생성을 조율하지 못했습니다.");
        return;
      }
      setCurrentRpsRoom(data.room);
      onRefreshPoints(user.points - 50); // subtract immediately on match entry
      startRpsRoomPolling(data.room.roomId);
    } catch (e) {
      console.error(e);
      alert("서버 연결 실패로 방을 만들지 못했습니다.");
    }
  };

  // Join RPS Room
  const handleJoinRpsRoom = async () => {
    if (user.points < 50) {
      alert("⚠️ 포인트가 부족해요! 50P 이상 있어야 대결에 참가할 수 있습니다.");
      return;
    }
    setRpsMessage(null);
    try {
      const resp = await fetch("/api/rps/join-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id })
      });
      const data = await resp.json();
      if (!resp.ok) {
        alert(data.error || "현재 참가할 수 있는 대기 방이 없습니다. 직접 방을 만들어 다른 친구를 기다리거나 봇을 소환하세요!");
        return;
      }
      setCurrentRpsRoom(data.room);
      onRefreshPoints(user.points - 50); // deduct client buy-in
      startRpsRoomPolling(data.room.roomId);
    } catch (e) {
      console.error(e);
      alert("대결방 접속에 실패했습니다. 네트워크를 테스트해주세요.");
    }
  };

  // Submit RPS Choice
  const handleRpsSubmitMove = async (choice: "rock" | "paper" | "scissors") => {
    if (!currentRpsRoom || submittingRpsMove) return;
    setSubmittingRpsMove(true);
    try {
      const resp = await fetch("/api/rps/submit-choice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: currentRpsRoom.roomId,
          studentId: user.id,
          choice: choice
        })
      });
      const data = await resp.json();
      if (data.success && data.room) {
        setCurrentRpsRoom(data.room);
        startRpsRoomPolling(data.room.roomId);
      } else {
        alert(data.error || "가위바위보 패를 인정받지 못했습니다.");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmittingRpsMove(false);
    }
  };

  // Exit/Close the RPS Game Slot
  const handleExitRpsArena = () => {
    if (rpsPollInterval.current) {
      clearInterval(rpsPollInterval.current);
      rpsPollInterval.current = null;
    }
    setCurrentRpsRoom(null);
    fetchRpsRooms();
  };

  // ==========================================
  // 💡 OMOK GAMEWAY CORE ACTIONS
  // ==========================================
  const fetchOmokRooms = async () => {
    setLoadingOmokRooms(true);
    setOmokMessage(null);
    try {
      const resp = await fetch("/api/omok/rooms");
      const data = await resp.json();
      if (data.success) {
        setOmokRooms(data.rooms || []);
      }
    } catch (e) {
      console.error(e);
      setOmokMessage("오목 대결방 채널 목록을 수임해오지 못했습니다.");
    } finally {
      setLoadingOmokRooms(false);
    }
  };

  const startOmokRoomPolling = (roomId: string) => {
    if (omokPollInterval.current) {
      clearInterval(omokPollInterval.current);
    }
    omokPollInterval.current = setInterval(async () => {
      try {
        const resp = await fetch(`/api/omok/room-status?roomId=${roomId}`);
        if (!resp.ok) return;
        const data = await resp.json();
        if (data.success && data.room) {
          setCurrentOmokRoom(data.room);
          
          if (data.room.status === "finished" || data.room.status === "cancelled") {
            // Re-sync client balance
            fetch(`/api/auth/me?studentId=${user.id}`)
              .then(res => res.json())
              .then(uData => {
                if (uData?.user?.points !== undefined) {
                  onRefreshPoints(uData.user.points);
                }
              })
              .catch(() => {});
            // Re-sync stats record
            fetchOmokRecord();

            if (omokPollInterval.current) {
              clearInterval(omokPollInterval.current);
              omokPollInterval.current = null;
            }
          }
        }
      } catch (err) {
        console.error("Omok polling error: ", err);
      }
    }, 1500);
  };

  const handleCreateOmokRoom = async () => {
    if (user.points < 10) {
      alert("⚠️ 포인트가 부족해요! 오목을 개방하려면 10포인트 이상 필요해요.");
      return;
    }
    setOmokMessage(null);
    try {
      const resp = await fetch("/api/omok/create-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id })
      });
      const data = await resp.json();
      if (!resp.ok) {
        alert(data.error || "오목 전장 격방에 실패했습니다.");
        return;
      }
      setSelectedCell(null);
      setCurrentOmokRoom(data.room);
      onRefreshPoints(user.points - 10);
      startOmokRoomPolling(data.room.roomId);
    } catch (e) {
      console.error(e);
      alert("전투 전장 개설 전산 오류가 발생했습니다.");
    }
  };

  const handleJoinOmokRoom = async () => {
    if (user.points < 10) {
      alert("⚠️ 포인트가 부족해요! 오목에 참전하시려면 10포인트 이상 필요해요.");
      return;
    }
    setOmokMessage(null);
    try {
      const resp = await fetch("/api/omok/join-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id })
      });
      const data = await resp.json();
      if (!resp.ok) {
        alert(data.error || "참여할 수 있는 대기방이 없습니다. 신규 개척을 시도해보세요!");
        return;
      }
      setSelectedCell(null);
      setCurrentOmokRoom(data.room);
      onRefreshPoints(user.points - 10);
      startOmokRoomPolling(data.room.roomId);
    } catch (e) {
      console.error(e);
      alert("매칭 참전 승인 중 전산 장애가 발견되었습니다.");
    }
  };

  const handleOmokPlaceStone = async () => {
    if (!currentOmokRoom || submittingOmokMove) return;
    if (!selectedCell) {
      alert("바둑판 위에 놓을 오목알 위치를 지정해주세요!");
      return;
    }

    if (currentOmokRoom.currentTurnPlayerId !== user.id) {
      alert("아직 본인의 착수 차례가 아닙니다.");
      return;
    }

    const { r, c } = selectedCell;
    if (currentOmokRoom.board[r][c] !== null) {
      alert("이미 바둑알이 선점한 교차점입니다.");
      return;
    }

    setSubmittingOmokMove(true);
    try {
      const resp = await fetch("/api/omok/submit-move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: currentOmokRoom.roomId,
          studentId: user.id,
          row: r,
          col: c
        })
      });
      const data = await resp.json();
      if (data.success && data.room) {
        setCurrentOmokRoom(data.room);
        setSelectedCell(null);
        startOmokRoomPolling(data.room.roomId);
      } else {
        alert(data.error || "오목 착수 전송에 미달되었습니다.");
      }
    } catch (e) {
      console.error(e);
      alert("전산망 유실로 오목알을 두지 못했습니다.");
    } finally {
      setSubmittingOmokMove(false);
    }
  };

  const handleConcedeOmok = async () => {
    if (!currentOmokRoom) return;
    if (!window.confirm("정말 기권하시겠습니까? 진지가 소멸하고 상대방이 100포인트를 탈취합니다.")) {
      return;
    }

    try {
      const resp = await fetch("/api/omok/concede-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: currentOmokRoom.roomId,
          studentId: user.id
        })
      });
      const data = await resp.json();
      if (data.success && data.room) {
        setCurrentOmokRoom(data.room);
        startOmokRoomPolling(data.room.roomId);
      } else {
        alert(data.error || "기권 철회 장애 발생");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCancelOmokRoom = async () => {
    if (!currentOmokRoom) return;
    try {
      const resp = await fetch("/api/omok/cancel-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: currentOmokRoom.roomId,
          studentId: user.id
        })
      });
      const data = await resp.json();
      if (data.success) {
        alert(data.message || "대기방 폐지 완료 및 참가비 반환 완료!");
        onRefreshPoints(user.points + 10);
        handleExitOmokArena();
      } else {
        alert(data.error || "대기방 파기 승인 지체 중");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleExitOmokArena = () => {
    if (omokPollInterval.current) {
      clearInterval(omokPollInterval.current);
      omokPollInterval.current = null;
    }
    setCurrentOmokRoom(null);
    setSelectedCell(null);
    fetchOmokRooms();
  };

  // 3. Initialize Trivia Quiz Session
  const startQuizSession = async (steps: 10 | 20) => {
    setSelectedAnswer(null);
    setQuizCurrentIndex(0);
    setQuizState("playing");
    setQuizSubmitting(false);

    try {
      // Create session on server
      const resp = await fetch("/api/games/quiz-start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id, steps })
      });
      const data = await resp.json();
      if (data.success && data.quizSessionId) {
        setQuizSessionId(data.quizSessionId);
      } else {
        const errorMsg = data.error || "⚠️ 귀여운 퀴즈 세션을 초기화하지 못했습니다. 다시 시도해주세요.";
        alert(errorMsg);
        setActiveScreen(null);
        return;
      }

      // Get already seen questions for this user to avoid duplication across multiple attempts
      let seenSet = new Set<string>();
      try {
        const seenStored = localStorage.getItem(`quiz_seen_questions_${user.id}`);
        if (seenStored) {
          const parsed = JSON.parse(seenStored);
          if (Array.isArray(parsed)) {
            parsed.forEach(item => seenSet.add(item));
          }
        }
      } catch (e) {
        console.error("Failed to parse seen questions from localStorage", e);
      }

      // Assemble selected proportion ratio list on client!
      // Kindergarten 10%, Elementary 20%, Middle/High 70%
      const kList = TRIVIA_DICTIONARY.filter(q => q.level === "kindergarten");
      const eList = TRIVIA_DICTIONARY.filter(q => q.level === "elementary");
      const mhList = TRIVIA_DICTIONARY.filter(q => q.level === "middle_high");

      const kAmt = steps === 10 ? 1 : 2;
      const eAmt = steps === 10 ? 2 : 4;
      const mhAmt = steps === 10 ? 7 : 14;

      // Filter seen questions
      let kFiltered = kList.filter(q => !seenSet.has(q.question));
      let eFiltered = eList.filter(q => !seenSet.has(q.question));
      let mhFiltered = mhList.filter(q => !seenSet.has(q.question));

      // Reset safety valve if pool gets too low
      if (kFiltered.length < kAmt) {
        kList.forEach(q => seenSet.delete(q.question));
        kFiltered = kList;
      }
      if (eFiltered.length < eAmt) {
        eList.forEach(q => seenSet.delete(q.question));
        eFiltered = eList;
      }
      if (mhFiltered.length < mhAmt) {
        mhList.forEach(q => seenSet.delete(q.question));
        mhFiltered = mhList;
      }

      // Shuffle helper
      const shuffleArray = (arr: any[]) => [...arr].sort(() => Math.random() - 0.5);

      const kShuffled = shuffleArray(kFiltered);
      const eShuffled = shuffleArray(eFiltered);
      const mhShuffled = shuffleArray(mhFiltered);

      const gathered = [
        ...kShuffled.slice(0, kAmt),
        ...eShuffled.slice(0, eAmt),
        ...mhShuffled.slice(0, mhAmt)
      ];

      // Save newly picked questions to seenSet in localStorage
      gathered.forEach(q => seenSet.add(q.question));
      try {
        localStorage.setItem(`quiz_seen_questions_${user.id}`, JSON.stringify(Array.from(seenSet)));
      } catch (e) {
        console.error("Failed to save seen questions to localStorage", e);
      }

      // Shuffle final output so people don't know the rigid order
      const finalQuizset = shuffleArray(gathered);
      setQuizQuestions(finalQuizset);

    } catch (err) {
      console.error(err);
      alert("퀴즈 통신 제어 중 에러가 발생했습니다.");
      setActiveScreen(null);
    }
  };

  // Quiz Choice submission handler
  const handleSelectQuizAnswer = (optionIdx: number) => {
    if (quizState !== "playing" || selectedAnswer !== null) return;
    setSelectedAnswer(optionIdx);

    const currentQ = quizQuestions[quizCurrentIndex];
    if (optionIdx === currentQ.answerIndex) {
      setQuizState("correct_reveal");
    } else {
      setQuizState("wrong_reveal");
    }
  };

  // Advance to next quiz step or complete the quiz
  const handleAdvanceQuiz = async () => {
    const is10 = activeScreen === "quiz-10";
    const totalSteps = is10 ? 10 : 20;

    if (quizState === "correct_reveal") {
      const nextIdx = quizCurrentIndex + 1;
      if (nextIdx >= totalSteps) {
        // 완파 성공! Claim points from backend
        setQuizSubmitting(true);
        try {
          const resp = await fetch("/api/games/quiz-complete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              studentId: user.id,
              steps: totalSteps,
              quizSessionId: quizSessionId
            })
          });
          const data = await resp.json();
          if (resp.ok && data.success) {
            setQuizState("quiz_cleared");
            onRefreshPoints(data.points);
          } else {
            alert(data.error || "포인트 적립 공증에 실패했습니다.");
            setQuizState("quiz_failed");
          }
        } catch (e) {
          console.error(e);
          setQuizState("quiz_failed");
        } finally {
          setQuizSubmitting(false);
        }
      } else {
        // Next Question
        setQuizCurrentIndex(nextIdx);
        setSelectedAnswer(null);
        setQuizState("playing");
      }
    } else if (quizState === "wrong_reveal") {
      setQuizState("quiz_failed");
    }
  };

  return (
    <div id={id || "games_square_lobby"} className="space-y-6 text-left">
      
      {/* Back button Row */}
      <div className="flex items-center gap-3">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => {
            if (activeScreen) {
              setActiveScreen(null);
              if (rpsPollInterval.current) {
                clearInterval(rpsPollInterval.current);
                rpsPollInterval.current = null;
              }
              setCurrentRpsRoom(null);
            } else {
              onNavigate("home");
            }
          }}
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          <span>{activeScreen ? "게임 선택으로" : "로비 가기"}</span>
        </Button>
        <span className="text-slate-300">|</span>
        <h3 className="text-xl font-bold font-display text-slate-700 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-500" />
          <span>신나는 물방울 오락실 대축제</span>
        </h3>
      </div>

      {/* RENDER VIEW 1: GAME HUB SELECTOR */}
      {activeScreen === null && (
        <div className="space-y-6">
          <Card variant="yellow" className="bg-amber-50/50 border-amber-200">
            <h4 className="font-bold text-sm text-amber-900 flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500 animate-spin" />
              <span>선생님 성실 훈화: "성실히 출석하고, 게임을 참여해서 기프티콘을 얻어봐요."</span>
            </h4>
            <p className="text-xs text-amber-800 leading-relaxed mt-1">
              오락실에 있는 상시 퀴즈와 친구들과의 가위바위보 대전을 즐기며, 포인트를 획득하여 마음에 쏙 드는 명품 소품들을 주입 꾸며보세요! 💧
            </p>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {userGameOrder.map((gameId) => {
              if (gameId === "bingo_5x5") {
                return (
                  <div key={gameId} className="flex flex-col h-full">
                    <Card variant="white" className="p-6 border-[#E8E6D9] flex flex-col justify-between hover:scale-[1.01] transition-transform w-full h-full">
                      <div>
                        <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500 mb-4">
                          <Dices className="w-6 h-6" />
                        </div>
                        <h4 className="font-extrabold text-base text-[#5A5A40]">5x5 대형 빙고게임</h4>
                        <p className="text-xs text-slate-400 mt-1 pl-0.5 leading-relaxed">
                          선생님이 열어주시는 학급 단체 단어 퍼즐! 실시간으로 정인들이 맞춰가는 소박하고 즐거운 축제입니다.
                        </p>
                        <div className="mt-3.5 inline-block text-[10px] font-bold bg-rose-50 border border-rose-100 text-rose-700 px-2 py-0.5 rounded-full select-none">
                          🎁 1등 400P | 2등 150P | 3등 70P
                        </div>
                      </div>
                      <Button 
                        variant="pink" 
                        size="md" 
                        onClick={() => onNavigate("bingo")} 
                        className="w-full mt-6 py-2.5 font-bold"
                      >
                        교실 빙고실 가기 👉
                      </Button>
                    </Card>
                  </div>
                );
              }
              if (gameId === "bingo_4x4") {
                return (
                  <div key={gameId} className="flex flex-col h-full">
                    <Card variant="white" className="p-6 border-[#E8E6D9] flex flex-col justify-between hover:scale-[1.01] transition-transform w-full h-full">
                      <div>
                        <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-500 mb-4">
                          <Dices className="w-6 h-6 text-amber-600" />
                        </div>
                        <h4 className="font-extrabold text-base text-[#5A5A40]">4x4 스피드 빙고</h4>
                        <p className="text-xs text-slate-400 mt-1 pl-0.5 leading-relaxed">
                          선생님이 열어주시는 초고속 4x4 스피드전! 촘촘해진 칸에서 먼저 3빙고를 돌파하세요.
                        </p>
                        <div className="mt-3.5 inline-block text-[10px] font-bold bg-amber-50 border border-amber-100 text-amber-800 px-2 py-0.5 rounded-full select-none">
                          🎁 1등 200P | 2등 100P | 3등 30P
                        </div>
                      </div>
                      <Button 
                        variant="yellow" 
                        size="md" 
                        onClick={() => onNavigate("bingo_4x4")} 
                        className="w-full mt-6 py-2.5 font-bold"
                      >
                        교실 빙고실 가기 👉
                      </Button>
                    </Card>
                  </div>
                );
              }
              if (gameId === "quiz-10") {
                return (
                  <div key={gameId} className="flex flex-col h-full">
                    <Card variant="white" className="p-6 border-[#E8E6D9] flex flex-col justify-between hover:scale-[1.01] transition-transform w-full h-full">
                      <div>
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500 mb-4">
                          <BookOpen className="w-6 h-6" />
                        </div>
                        <h4 className="font-extrabold text-base text-[#5A5A40]">상식퀴즈 10단계</h4>
                        <p className="text-xs text-slate-400 mt-1 pl-0.5 leading-relaxed">
                          남녀노소 즐길수 있는 유치원형, 초등형, 중고등형 알곡 상식 10문제 연속 정복에 도전해 보세요!
                        </p>
                        <div className="mt-3.5 inline-block text-[10px] font-bold bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full select-none">
                          💰 보상 완료 시: +30P 지급
                        </div>
                      </div>
                      <Button 
                        variant="primary" 
                        size="md" 
                        onClick={() => {
                          setActiveScreen("quiz-10");
                          setQuizState("intro");
                        }} 
                        className="w-full mt-6 py-2.5 bg-indigo-500 hover:bg-indigo-600 border-indigo-700 text-white font-bold"
                      >
                        퀴즈 도전하기 ✏️
                      </Button>
                    </Card>
                  </div>
                );
              }
              if (gameId === "quiz-20") {
                return (
                  <div key={gameId} className="flex flex-col h-full">
                    <Card variant="white" className="p-6 border-[#E8E6D9] flex flex-col justify-between hover:scale-[1.01] transition-transform w-full h-full">
                      <div>
                        <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-500 mb-4">
                          <HelpCircle className="w-6 h-6" />
                        </div>
                        <h4 className="font-extrabold text-base text-[#5A5A40]">상식퀴즈 20단계</h4>
                        <p className="text-xs text-slate-400 mt-1 pl-0.5 leading-relaxed">
                          20문제 전파 정답 수색 작렬! 최고의 물방울 박학 천재들에 등극하기 위한 마스터 챌린지!
                        </p>
                        <div className="mt-3.5 inline-block text-[10px] font-bold bg-purple-50 border border-purple-100 text-purple-700 px-2 py-0.5 rounded-full select-none">
                          💰 보상 완료 시: +100P 대박
                        </div>
                      </div>
                      <Button 
                        variant="primary" 
                        size="md" 
                        onClick={() => {
                          setActiveScreen("quiz-20");
                          setQuizState("intro");
                        }} 
                        className="w-full mt-6 py-2.5 bg-purple-500 hover:bg-purple-600 border-purple-700 text-white font-bold"
                      >
                        마스터클래스 챌린지 👑
                      </Button>
                    </Card>
                  </div>
                );
              }
              if (gameId === "rps") {
                return (
                  <div key={gameId} className="flex flex-col h-full">
                    <Card variant="white" className="p-6 border-[#E8E6D9] flex flex-col justify-between hover:scale-[1.01] transition-transform w-full h-full">
                      <div>
                        <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-500 mb-4">
                          <Users className="w-6 h-6" />
                        </div>
                        <h4 className="font-extrabold text-base text-[#5A5A40]">포인트 가위바위보</h4>
                        <p className="text-xs text-slate-400 mt-1 pl-0.5 leading-relaxed">
                          실시간 친구와의 진검승부 또는 교실 정예 인공지능인 "조용식_봇"과 맞붙어 50P 포인트 매치를 펼쳐보세요!
                        </p>
                        <div className="mt-3.5 inline-block text-[10px] font-bold bg-amber-50 border border-amber-100 text-amber-700 px-2 py-0.5 rounded-full select-none">
                          ⚔️ 판돈: 50P (승리 시 100P 차지)
                        </div>
                      </div>
                      <Button 
                        variant="yellow" 
                        size="md" 
                        onClick={() => {
                          setActiveScreen("rps");
                          fetchRpsRooms();
                        }} 
                        className="w-full mt-6 py-2.5 font-bold"
                      >
                        가위바위보 극장 입장 👉
                      </Button>
                    </Card>
                  </div>
                );
              }
              if (gameId === "omok") {
                return (
                  <div key={gameId} className="flex flex-col h-full">
                    <Card variant="white" className="p-6 border-[#E8E6D9] flex flex-col justify-between hover:scale-[1.01] transition-transform w-full h-full">
                      <div>
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500 mb-4 font-black">
                          ⚫⚪
                        </div>
                        <h4 className="font-extrabold text-base text-[#5A5A40]">포인트 오목 (Gomoku)</h4>
                        <p className="text-xs text-slate-400 mt-1 pl-0.5 leading-relaxed">
                          친구와 실시간으로 즐기는 15x15 흑백 오목 대결입니다. 신중한 한 주로 오연성을 이어 승리를 쟁취해 보세요!
                        </p>
                        <div className="mt-3.5 inline-block text-[10px] font-bold bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full select-none">
                          ⚔️ 참가비: 10P (승리 시 100P 차지)
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        size="md" 
                        onClick={() => {
                          setActiveScreen("omok");
                          fetchOmokRooms();
                          fetchOmokRecord();
                        }} 
                        className="w-full mt-6 py-2.5 font-bold border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                      >
                        오목 극장 입장 👉
                      </Button>
                    </Card>
                  </div>
                );
              }
              if (gameId === "word_tower") {
                return (
                  <div key={gameId} className="flex flex-col h-full">
                    <Card variant="white" className="p-6 border-[#E8E6D9] flex flex-col justify-between hover:scale-[1.01] transition-transform w-full h-full">
                      <div>
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-500 mb-4 font-bold text-lg">
                          🏰
                        </div>
                        <h4 className="font-extrabold text-base text-[#5A5A40]">🏰 영어 단어의 탑</h4>
                        <p className="text-xs text-slate-400 mt-1 pl-0.5 leading-relaxed">
                          1층(쉬움)부터 100층(어려움)까지 점진적으로 정복하는 영어 단어 마라톤! 스펠링 직접 쓰기에 도전해 보세요.
                        </p>
                        <div className="mt-3.5 inline-block text-[10px] font-bold bg-blue-50 border border-blue-100 text-blue-700 px-2 py-0.5 rounded-full select-none">
                          ⚔️ 패널티: 오답 시 이전층까지의 기록 저장
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        size="md" 
                        onClick={() => {
                          setActiveScreen("word_tower");
                          fetchTowerStatus("word_tower");
                        }} 
                        className="w-full mt-6 py-2.5 font-bold border-blue-200 text-blue-700 hover:bg-blue-50"
                      >
                        단어의 탑 도전하기 👉
                      </Button>
                    </Card>
                  </div>
                );
              }
              if (gameId === "trivia_tower") {
                return (
                  <div key={gameId} className="flex flex-col h-full">
                    <Card variant="white" className="p-6 border-[#E8E6D9] flex flex-col justify-between hover:scale-[1.01] transition-transform w-full h-full">
                      <div>
                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-500 mb-4 font-bold text-lg">
                          🏰
                        </div>
                        <h4 className="font-extrabold text-base text-[#5A5A40]">🏰 교양 상식의 탑</h4>
                        <p className="text-xs text-slate-400 mt-1 pl-0.5 leading-relaxed">
                          교과 퀴즈, 일반 상식, 역사 및 과학 지식을 정복하는 100층 퀴즈의 탑! 당신의 지식의 깊이를 증명하세요.
                        </p>
                        <div className="mt-3.5 inline-block text-[10px] font-bold bg-emerald-50 border border-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full select-none">
                          ⚔️ 패널티: 오답 시 이전층까지의 기록 저장
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        size="md" 
                        onClick={() => {
                          setActiveScreen("trivia_tower");
                          fetchTowerStatus("trivia_tower");
                        }} 
                        className="w-full mt-6 py-2.5 font-bold border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                      >
                        상식의 탑 도전하기 👉
                      </Button>
                    </Card>
                  </div>
                );
              }
              if (gameId === "mystery") {
                return (
                  <div key={gameId} className="flex flex-col h-full animate-fade-in">
                    <Card variant="white" className="p-6 border-[#E8E6D9] flex flex-col justify-between hover:scale-[1.01] transition-transform w-full h-full">
                      <div>
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500 mb-4 font-bold text-lg">
                          🔍
                        </div>
                        <h4 className="font-extrabold text-base text-[#5A5A40]">추리게임</h4>
                        <p className="text-xs text-slate-400 mt-1 pl-0.5 leading-relaxed">
                          사건의 단서를 읽고 진실을 밝혀라
                        </p>
                        <div className="mt-3.5 inline-block text-[10px] font-bold bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full select-none">
                          🕵️ 5문제 추리 대결 | 최대 +150P
                        </div>
                      </div>
                      <Button 
                        variant="primary" 
                        size="md" 
                        onClick={() => {
                          setActiveScreen("mystery");
                        }} 
                        className="w-full mt-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 border-indigo-850 text-white font-bold"
                      >
                        추리 시작하기 🔎
                      </Button>
                    </Card>
                  </div>
                );
              }
              return null;
            })}
          </div>
        </div>
      )}

      {activeScreen === "mystery" && (
        <MysteryGame 
          user={user}
          onRefreshPoints={onRefreshPoints}
          onNavigateBack={() => setActiveScreen(null)}
        />
      )}

      {/* RENDER VIEW 2: TRIVIA QUIZ SCREEN (10 or 20) */}
      {(activeScreen === "quiz-10" || activeScreen === "quiz-20") && (
        <div className="max-w-xl mx-auto space-y-6">
          <Card variant="white" className="p-6 border-[#E8E6D9] text-center relative overflow-hidden">
            {/* Top Indicator background header */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-indigo-400 to-purple-400" />
            
            {/* INTRO */}
            {quizState === "intro" && (
              <div className="py-8 space-y-5">
                <HelpCircle className="w-16 h-16 text-indigo-500 mx-auto animate-bounce" />
                <div>
                  <h4 className="font-black text-xl text-slate-800">
                    🏆 상식퀴즈 {activeScreen === "quiz-10" ? "10" : "20"}단계 서바이벌
                  </h4>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    본인의 물방울 총포인트를 자양하여 출전합니다. <br />
                    모든 문제를 하나도 틀리지 않고 연속으로 올바르게 정복하면 즉시 보상을 수령합니다. <br />
                    도전에 성공하시면 가보로 여겨질 푸짐한 클래스 경험포인트가 수여됩니다! <br />
                    도중에 한 문제라도 미스가 나오면 쓰라린 불합격 처리가 되므로 신중히 고르세요!
                  </p>
                </div>

                <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-3.5 flex justify-between items-center text-xs text-indigo-950 font-bold">
                  <span>📅 오늘 나의 남은 도전 횟수</span>
                  <span className="bg-indigo-600 text-white px-3 py-1 rounded-full font-black text-xs shadow-xs">
                    {Math.max(0, 10 - (user.quizChallengesToday || 0))}회 남음 (최대 10회)
                  </span>
                </div>

                <div className="bg-[#FAF9F5] p-3.5 rounded-2xl border border-[#E8E6D9] text-xs font-semibold text-slate-600 text-left space-y-2">
                  <div>👶 유치원 레벨 문항 포함 (10% 비율)</div>
                  <div>👦 초등학교 기본 문항 포함 (20% 비율)</div>
                  <div>🏫 중고등학교 핵심 상식 문항 포함 (70% 비율)</div>
                </div>

                <Button
                  id="btn-quiz-start-challenge"
                  variant="primary"
                  size="lg"
                  onClick={() => startQuizSession(activeScreen === "quiz-10" ? 10 : 20)}
                  className="w-full bg-indigo-500 hover:bg-indigo-600 border-indigo-700 font-bold"
                >
                  🚀 상식퀴즈 스타트!
                </Button>
              </div>
            )}

            {/* PLAYING QUESION */}
            {(quizState === "playing" || quizState === "correct_reveal" || quizState === "wrong_reveal") && quizQuestions.length > 0 && (
              <div className="space-y-6 text-left">
                {/* Stats header */}
                <div className="flex items-center justify-between border-b pb-3 border-[#E8E6D9]">
                  <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                    기록: {quizCurrentIndex + 1} / {activeScreen === "quiz-10" ? 10 : 20} 문제
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 font-mono">
                    난이도: {quizQuestions[quizCurrentIndex].level === "kindergarten" ? "👶 유치원" : quizQuestions[quizCurrentIndex].level === "elementary" ? "👦 초등" : "🏫 중고등"}
                  </span>
                </div>

                {/* The Question Text */}
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-widest block">QUESTION {quizCurrentIndex + 1}</span>
                  <h4 className="text-base font-black text-slate-800 leading-snug">
                    {quizQuestions[quizCurrentIndex].question}
                  </h4>
                </div>

                {/* Multiple choice Options list */}
                <div className="space-y-3 pt-2">
                  {quizQuestions[quizCurrentIndex].options.map((opt, oIdx) => {
                    const isSelected = selectedAnswer === oIdx;
                    const isCorrectAnswer = quizQuestions[quizCurrentIndex].answerIndex === oIdx;

                    let btnClass = "border-slate-200 hover:bg-slate-50 text-slate-700 bg-white";
                    
                    if (selectedAnswer !== null) {
                      if (isCorrectAnswer) {
                        // highlight correct
                        btnClass = "border-green-400 bg-green-50 text-green-800 font-black";
                      } else if (isSelected) {
                        // show WRONG choice
                        btnClass = "border-rose-400 bg-rose-50 text-rose-800 font-black animate-shake";
                      } else {
                        // lock others
                        btnClass = "opacity-50 border-slate-100 text-slate-300 bg-slate-50";
                      }
                    }

                    return (
                      <button
                        id={`quiz-option-btn-${oIdx}`}
                        key={oIdx}
                        type="button"
                        onClick={() => handleSelectQuizAnswer(oIdx)}
                        disabled={selectedAnswer !== null}
                        className={`w-full p-4 text-xs font-bold text-left rounded-2xl border transition-all duration-150 flex items-center justify-between cursor-pointer ${btnClass}`}
                      >
                        <span>{oIdx + 1}. {opt}</span>
                        {selectedAnswer !== null && isCorrectAnswer && (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        )}
                        {selectedAnswer !== null && isSelected && !isCorrectAnswer && (
                          <XCircle className="w-4 h-4 text-rose-500" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Feedback section & Advance Button */}
                {selectedAnswer !== null && (
                  <div className="pt-4 border-t border-[#E8E6D9] space-y-4">
                    {quizState === "correct_reveal" ? (
                      <div className="p-3.5 bg-green-50 border border-green-100 text-green-800 text-xs font-bold rounded-xl flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>정답입니다! 훌륭해요. 다음 문제로 무브업해보세요!</span>
                      </div>
                    ) : (
                      <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-800 text-xs font-bold rounded-xl flex items-center gap-2">
                        <XCircle className="w-4 h-4 text-rose-500" />
                        <span>앗, 오답입니다! 정답은 [{quizQuestions[quizCurrentIndex].answerIndex + 1}번] 이었습니다.</span>
                      </div>
                    )}

                    <Button
                      id="btn-quiz-next-advance"
                      variant="primary"
                      size="md"
                      onClick={handleAdvanceQuiz}
                      disabled={quizSubmitting}
                      className="w-full flex items-center justify-center gap-1.5 font-bold"
                    >
                      {quizSubmitting ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin text-white" />
                          <span>정답 전송 도장 날인 받는 중...</span>
                        </>
                      ) : (
                        <>
                          <span>{quizState === "correct_reveal" ? "다음 문항 풀기 👉" : "퀴즈 과락 확인하기 👉"}</span>
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* QUIZ CLEARED */}
            {quizState === "quiz_cleared" && (
              <div className="py-8 space-y-5 text-center">
                <Trophy className="w-16 h-16 text-amber-500 mx-auto animate-bounce" />
                <div className="space-y-2">
                  <h4 className="font-extrabold text-2xl text-green-600">🏆 백점 만점에 천재 수장 등극!</h4>
                  <p className="text-sm font-semibold text-slate-700 pl-0.5">
                    상식퀴즈 {activeScreen === "quiz-10" ? "10" : "20"}단계의 모든 문제를 완벽한 단독 정답으로 클리어하셨습니다!
                  </p>
                  <p className="text-xs text-slate-400">
                    보상으로 약속된 <span className="text-indigo-600 font-extrabold text-sm">{activeScreen === "quiz-10" ? "30" : "100"} 포인트</span>가 안전하게 보관용 지갑에 주입되었습니다!
                  </p>
                </div>

                <div className="pt-2">
                  <Button
                    id="btn-quiz-cleared-return"
                    variant="outline"
                    size="md"
                    onClick={() => setActiveScreen(null)}
                    className="w-full font-bold"
                  >
                    목록으로 돌아가기
                  </Button>
                </div>
              </div>
            )}

            {/* QUIZ FAILED */}
            {quizState === "quiz_failed" && (
              <div className="py-8 space-y-5 text-center">
                <XCircle className="w-16 h-16 text-rose-500 mx-auto" />
                <div className="space-y-2">
                  <h4 className="font-extrabold text-xl text-slate-800">아쉬운 패배! 도전을 멈출 수 없죠!</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    상식 퀴즈는 연속 정답 클리어를 목적으로 설계되어 있습니다. <br />
                    비록 오답을 짚었지만, 훌륭한 배움의 디딤돌이 될 것입니다. 포인트를 더 모으거나 곧바로 재도전해 보세요!
                  </p>
                </div>

                <div className="pt-4 flex flex-col gap-2.5">
                  <Button
                    id="btn-quiz-failed-retry"
                    variant="pink"
                    size="md"
                    onClick={() => startQuizSession(activeScreen === "quiz-10" ? 10 : 20)}
                    className="w-full font-bold"
                  >
                    🔁 즉시 새 도전판 받기
                  </Button>
                  <Button
                    id="btn-quiz-failed-lobby"
                    variant="outline"
                    size="md"
                    onClick={() => setActiveScreen(null)}
                    className="w-full font-bold text-slate-600"
                  >
                    게임 오락실 목록으로 탈출
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* RENDER VIEW 3: ROCK-PAPER-SCISSORS (RPS) MATCH ARENA SCREEN */}
      {activeScreen === "rps" && (
        <div className="max-w-xl mx-auto space-y-6">
          
          {/* RPS Lobby View (Not in Room) */}
          {!currentRpsRoom ? (
            <div className="space-y-6">
              <Card variant="white" className="p-6 border-[#E8E6D9] space-y-4">
                <div className="flex items-center gap-3 border-b pb-3 border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-500">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-black text-[#5A5A40]">포인트 가위바위보 대기실</h4>
                    <p className="text-xs text-slate-400">참전비 50포인트를 내고 출전하여 단판 승리로 100포인트를 쟁취해 보세요!</p>
                  </div>
                </div>

                {rpsMessage && (
                  <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs font-semibold text-rose-600">
                    ⚠️ {rpsMessage}
                  </div>
                )}

                {/* Matchmaking controls */}
                <div className="grid grid-cols-2 gap-4">
                  <button
                    id="btn-rps-create-room"
                    type="button"
                    onClick={handleCreateRpsRoom}
                    className="p-5 border border-dashed border-amber-200 hover:border-amber-400 bg-amber-50/20 hover:bg-amber-50/50 rounded-2xl flex flex-col items-center justify-center text-center transition-all group cursor-pointer"
                  >
                    <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">➕</span>
                    <span className="font-bold text-xs text-amber-950">직접 대결 방 만들기</span>
                    <span className="text-[10px] text-amber-600 mt-1">대원 매칭 & 봇 소환 가능 (-50P)</span>
                  </button>

                  <button
                    id="btn-rps-join-match"
                    type="button"
                    onClick={handleJoinRpsRoom}
                    className="p-5 border border-dashed border-indigo-200 hover:border-indigo-400 bg-indigo-50/20 hover:bg-indigo-50/50 rounded-2xl flex flex-col items-center justify-center text-center transition-all group cursor-pointer"
                  >
                    <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">⚡</span>
                    <span className="font-bold text-xs text-indigo-950">대기 중인 방 무작위 참가</span>
                    <span className="text-[10px] text-indigo-600 mt-1">친구의 방이 있으면 즉시 합류 (-50P)</span>
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-1 text-xs text-slate-400">
                    <span>나의 물방울 보관잔액: </span>
                    <span className="font-black text-[#5A5A40] font-mono">{user.points}P</span>
                  </div>
                  <Button variant="outline" size="sm" onClick={fetchRpsRooms} className="text-xs px-2.5 py-1 text-slate-500">
                    <RefreshCw className={`w-3 h-3 mr-1 ${loadingRooms ? "animate-spin" : ""}`} />
                    <span>갱신</span>
                  </Button>
                </div>
              </Card>

              {/* Waiting Rooms display list */}
              <div className="space-y-3">
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest block pl-1">현재 개설된 대기 슬롯 ({rpsRooms.length})</span>
                
                {loadingRooms ? (
                  <div className="text-center py-10 bg-white border border-slate-100 rounded-2xl text-xs text-slate-400 animate-pulse font-semibold">
                    교실 수조에서 오픈된 가위바위보 대결 라인을 탐독하는 중입니다...
                  </div>
                ) : rpsRooms.length === 0 ? (
                  <div className="text-center py-10 bg-white border border-[#E8E6D9] rounded-2xl text-xs text-slate-400 font-semibold shadow-2xs">
                    열려있는 대결 라인이 전혀 없습니다. 방 만들기를 통해 직접 개척해 보세요!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5">
                    {rpsRooms.map((rm) => (
                      <div key={rm.roomId} className="p-4 bg-white border border-[#E8E6D9] rounded-xl flex items-center justify-between text-xs shadow-2xs">
                        <div className="flex items-center gap-2">
                          <span className="text-base">🥋</span>
                          <div>
                            <div className="font-bold text-slate-800">{rm.creatorNickname}님의 50P 가위바위보 슬롯</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">매칭 생성일자: {new Date(rm.createdAt).toLocaleTimeString()}</div>
                          </div>
                        </div>
                        {user.role === "admin" ? (
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setCurrentRpsRoom(rm);
                                startRpsRoomPolling(rm.roomId);
                              }}
                              className="px-3 py-1.5 text-xs font-bold"
                            >
                              들어가기 🔍
                            </Button>
                            <Button
                              variant="pink"
                              size="sm"
                              onClick={async () => {
                                if (window.confirm("선생님 권한으로 이 대결 라인을 강제 파기하시겠습니까? 학생의 판돈은 자동으로 전액 반환 처리됩니다.")) {
                                  try {
                                    const resp = await fetch("/api/admin/rps/delete-room", {
                                      method: "POST",
                                      headers: { "Content-Type": "application/json" },
                                      body: JSON.stringify({ adminId: user.id, roomId: rm.roomId })
                                    });
                                    const data = await resp.json();
                                    if (resp.ok && data.success) {
                                      alert(data.message);
                                      fetchRpsRooms();
                                    } else {
                                      alert(data.error || "삭제 처리 실패");
                                    }
                                  } catch (e) {
                                    console.error(e);
                                  }
                                }
                              }}
                              className="px-3 py-1.5 text-xs font-bold"
                            >
                              삭제 ❌
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="pink"
                            size="sm"
                            onClick={async () => {
                              if (user.points < 50) {
                                alert("포인트가 모자랍니다!");
                                return;
                              }
                              try {
                                const jResp = await fetch("/api/rps/join-room", {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ studentId: user.id })
                                });
                                const jData = await jResp.json();
                                if (jResp.ok && jData.success) {
                                  setCurrentRpsRoom(jData.room);
                                  onRefreshPoints(user.points - 50);
                                  startRpsRoomPolling(jData.room.roomId);
                                } else {
                                  alert(jData.error || "이 방은 이미 가득 찼거나 원인 불명으로 마감되었습니다.");
                                  fetchRpsRooms();
                                }
                              } catch (e) {
                                console.error(e);
                              }
                            }}
                            className="px-4 py-1.5 text-xs font-bold"
                          >
                            방 참가하기 👉
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Inside a registered RPS Room (Active Game Match) */
            <Card variant="white" className="p-6 border-[#E8E6D9] space-y-6 text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-400 to-rose-400" />
              
              {/* Room Header Info */}
              <div className="flex items-center justify-between border-b pb-3 border-slate-100 text-xs text-slate-400 font-bold">
                <span>결투장 일련번호: {currentRpsRoom.roomId}</span>
                <span className="text-rose-600 bg-rose-50 px-2 py-0.5 rounded">상금: 황금 100포인트</span>
              </div>

              {/* Administrative Quick Action Bar */}
              {user.role === "admin" && (
                <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-between text-xs text-indigo-950 font-bold">
                  <span>📊 선생님 감독 모니터 패널</span>
                  <Button
                    variant="pink"
                    size="sm"
                    onClick={async () => {
                      if (window.confirm("정말로 선생님의 권한을 사용하여 이 대전 방을 무효화 및 강제 삭제하시겠습니까? 참가한 학생들의 게임 참가비는 전부 복귀 처리됩니다.")) {
                        try {
                          const resp = await fetch("/api/admin/rps/delete-room", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ adminId: user.id, roomId: currentRpsRoom.roomId })
                          });
                          const data = await resp.json();
                          if (resp.ok && data.success) {
                            alert(data.message);
                            handleExitRpsArena();
                          } else {
                            alert(data.error || "삭제 처리 오류");
                          }
                        } catch (e) {
                          console.error(e);
                        }
                      }
                    }}
                    className="px-3 py-1 text-[11px] font-black"
                  >
                    ⚡ 이 판 강제 삭제 및 환불
                  </Button>
                </div>
              )}

              {/* Waiting Status (Opponent not entered yet) */}
              {currentRpsRoom.status === "waiting" && (
                <div className="py-10 space-y-6">
                  {/* Creator Droplet display */}
                  <div className="flex flex-col items-center space-y-2">
                    <div className="w-16 h-16 flex items-center justify-center">
                      <CharacterBubble 
                        characterId={currentRpsRoom.creatorCharacterId || 1} 
                        size="md" 
                        equippedItems={currentRpsRoom.creatorEquippedItems || {}}
                      />
                    </div>
                    <span className="text-sm font-black text-slate-800">{currentRpsRoom.creatorNickname} (방장)</span>
                    <span className="text-[10px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded font-black animate-pulse">대결 준비 완료</span>
                  </div>

                  <div className="p-4 bg-[#FAF9F5] border rounded-2xl text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                    🚀 <strong>다른 친구의 도전을 기다리는 중입니다!</strong> <br />
                    학급 전우들이 아직 없을 경우, 명품 인공지능이자 물방울 교탁을 보좌하는 AI <strong>“조용식_봇”</strong>을 강제 소환해 신속하게 대결을 바로 벌일 수 있습니다!
                  </div>

                  <div className="flex gap-2.5 justify-center">
                    <Button
                      id="btn-summon-bot-rps"
                      variant="yellow"
                      size="md"
                      disabled={refreshingRoom}
                      onClick={handleSummonBot}
                      className="font-bold flex items-center gap-1 px-6 py-2.5 shadow-sm"
                    >
                      <Bot className="w-4 h-4 mr-0.5" />
                      <span>🤖 조용식_봇 소환하여 싸우기</span>
                    </Button>
                    
                    <Button
                      id="btn-cancel-rps-match"
                      variant="outline"
                      size="md"
                      onClick={async () => {
                        try {
                          if (user.id === currentRpsRoom.creatorId) {
                            if (window.confirm("대기 방을 정식으로 파기하고 대결 예치금 50포인트를 전액 되돌려 받으시겠습니까?")) {
                              const cr = await fetch("/api/rps/cancel-room", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ roomId: currentRpsRoom.roomId, studentId: user.id })
                              });
                              const cData = await cr.json();
                              if (cr.ok && cData.success) {
                                alert(cData.message || "방이 정상 파기되고 내 포인트가 환급되었습니다!");
                                onRefreshPoints(user.points + 50);
                              } else {
                                alert(cData.error || "파송 처리 실패");
                              }
                            } else {
                              return;
                            }
                          }
                          handleExitRpsArena();
                        } catch(e) {
                          console.error(e);
                          handleExitRpsArena();
                        }
                      }}
                      className="font-bold text-slate-500"
                    >
                      <span>방 파기하고 50P 환불</span>
                    </Button>
                  </div>
                </div>
              )}

              {/* Playing Active match (both are ready) */}
              {currentRpsRoom.status === "playing" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4 items-center">
                    {/* Creator Droplet display */}
                    <div className="flex flex-col items-center p-3.5 bg-[#FAF9F5] rounded-2xl border border-slate-100">
                      <div className="w-14 h-14 flex items-center justify-center">
                        <CharacterBubble 
                          characterId={currentRpsRoom.creatorCharacterId || 1} 
                          size="md" 
                          equippedItems={currentRpsRoom.creatorEquippedItems || {}}
                        />
                      </div>
                      <span className="text-xs font-black text-slate-800 mt-2 block">{currentRpsRoom.creatorNickname}</span>
                      <span className="text-[9px] text-[#9A9A80] font-bold mt-1">
                        {currentRpsRoom.creatorChoice ? "✅ 패를 결정함" : "⏳ 생각하는 중..."}
                      </span>
                    </div>

                    {/* Opponent Droplet display */}
                    <div className="flex flex-col items-center p-3.5 bg-indigo-50/20 rounded-2xl border border-indigo-50">
                      <div className="w-14 h-14 flex items-center justify-center">
                        <CharacterBubble 
                          characterId={currentRpsRoom.opponentCharacterId || 1} 
                          size="md" 
                          equippedItems={currentRpsRoom.opponentEquippedItems || {}}
                        />
                      </div>
                      <span className="text-xs font-black text-slate-800 mt-2 block">{currentRpsRoom.opponentNickname}</span>
                      <span className="text-[9px] text-indigo-600 font-bold mt-1">
                        {currentRpsRoom.opponentChoice ? "✅ 패를 결정함" : "⏳ 생각하는 중..."}
                      </span>
                    </div>
                  </div>

                  {/* Make a Choice control if user has not chosen yet */}
                  {((user.id === currentRpsRoom.creatorId && !currentRpsRoom.creatorChoice) ||
                    (user.id === currentRpsRoom.opponentId && !currentRpsRoom.opponentChoice)) ? (
                    <div className="space-y-4 border-t pt-5 border-slate-100">
                      <span className="text-xs font-extrabold text-[#5A5A40] block">⚡ 결투의 시간! 당신의 가위바위보 선택은?</span>
                      
                      <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
                        <button
                          id="btn-rps-choice-rock"
                          type="button"
                          onClick={() => handleRpsSubmitMove("rock")}
                          disabled={submittingRpsMove}
                          className="py-4 bg-white hover:bg-amber-50 text-amber-900 border border-amber-200 hover:border-amber-400 rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer shadow-2xs"
                        >
                          <span className="text-2xl mb-1">👊</span>
                          <span className="text-xs font-black">주먹</span>
                        </button>

                        <button
                          id="btn-rps-choice-scissors"
                          type="button"
                          onClick={() => handleRpsSubmitMove("scissors")}
                          disabled={submittingRpsMove}
                          className="py-4 bg-white hover:bg-pink-50 text-pink-900 border border-pink-200 hover:border-pink-400 rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer shadow-2xs"
                        >
                          <span className="text-2xl mb-1">✌️</span>
                          <span className="text-xs font-black">가위</span>
                        </button>

                        <button
                          id="btn-rps-choice-paper"
                          type="button"
                          onClick={() => handleRpsSubmitMove("paper")}
                          disabled={submittingRpsMove}
                          className="py-4 bg-white hover:bg-[#E2F0CB]/60 text-emerald-950 border border-green-200 hover:border-green-400 rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer shadow-2xs"
                        >
                          <span className="text-2xl mb-1">✋</span>
                          <span className="text-xs font-black">보자기</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-slate-50 border rounded-2xl text-xs text-slate-500 animate-pulse font-extrabold leading-relaxed">
                      ⏳ 패를 정렬하여 제출을 마쳤습니다. <br /> 대결전우의 패가 전달될 때까지 서버 실시간 수신 대기 중입니다.
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 flex justify-end">
                    <Button variant="outline" size="sm" onClick={() => startRpsRoomPolling(currentRpsRoom.roomId)} className="text-xs py-1 text-slate-500">
                      🔄 강제 리플래시
                    </Button>
                  </div>
                </div>
              )}

              {/* Game Result Screen (Room status is Finished or Cancelled) */}
              {(currentRpsRoom.status === "finished" || currentRpsRoom.status === "cancelled") && (
                <div className="py-6 space-y-6">
                  <div className="flex justify-center">
                    <Trophy className="w-16 h-16 text-amber-500 animate-bounce" />
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-extrabold text-lg text-slate-800">⚔️ 결투 대결 정산서</h4>
                    <p className="text-xs font-bold text-indigo-800 px-4 py-3 bg-indigo-50/50 border border-indigo-100 rounded-2xl leading-relaxed max-w-md mx-auto">
                      {currentRpsRoom.resultMessage || "대결 방 기록 보정이 마쳤습니다."}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 items-center max-w-sm mx-auto pt-2">
                    <div className="p-3 bg-slate-50 rounded-xl border">
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">{currentRpsRoom.creatorNickname}</span>
                      <span className="text-2xl">
                        {currentRpsRoom.creatorChoice === "rock" ? "👊" : currentRpsRoom.creatorChoice === "scissors" ? "✌️" : "✋"}
                      </span>
                      <span className="text-[11px] font-black text-slate-600 block mt-1">
                        {currentRpsRoom.creatorChoice === "rock" ? "바위" : currentRpsRoom.creatorChoice === "scissors" ? "가위" : "보"}
                      </span>
                    </div>

                    <div className="p-3 bg-[#FAF9F5] rounded-xl border">
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">{currentRpsRoom.opponentNickname}</span>
                      <span className="text-2xl">
                        {currentRpsRoom.opponentChoice === "rock" ? "👊" : currentRpsRoom.opponentChoice === "scissors" ? "✌️" : "✋"}
                      </span>
                      <span className="text-[11px] font-black text-slate-600 block mt-1">
                        {currentRpsRoom.opponentChoice === "rock" ? "바위" : currentRpsRoom.opponentChoice === "scissors" ? "가위" : "보"}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
                    {/* If Tie, offer quick rematch recreate room */}
                    {currentRpsRoom.winnerId === "tie" && (
                      <Button
                        id="btn-rps-rematch-create"
                        variant="pink"
                        size="md"
                        onClick={async () => {
                          handleExitRpsArena();
                          handleCreateRpsRoom();
                        }}
                        className="w-full font-bold"
                      >
                        ⚔️ 비겨서 아쉽다! 다시 새 방 파서 한판 더!
                      </Button>
                    )}

                    <Button
                      id="btn-rps-room-return"
                      variant="outline"
                      size="md"
                      onClick={handleExitRpsArena}
                      className="w-full font-bold"
                    >
                      가위바위보 대기실 퇴장하기
                    </Button>
                  </div>
                </div>
              )}

            </Card>
          )}

        </div>
      )}

      {/* RENDER VIEW 4: OMOK ARENA & LOBBY SCREEN */}
      {activeScreen === "omok" && (() => {
        let showTimeWarning = false;
        if (currentOmokRoom && currentOmokRoom.status === "playing") {
          const lastMoveTimeRef = currentOmokRoom.lastMoveAt ? new Date(currentOmokRoom.lastMoveAt).getTime() : (currentOmokRoom.startedAt ? new Date(currentOmokRoom.startedAt).getTime() : new Date(currentOmokRoom.createdAt).getTime());
          const elapsedSeconds = (Date.now() - lastMoveTimeRef) / 1000;
          if (elapsedSeconds > 180) { // 3 minutes
            showTimeWarning = true;
          }
        }

        return (
          <div className="max-w-4xl mx-auto space-y-6">
            
            {/* 1. OMOK LOBBY VIEW (No Active Room) */}
            {currentOmokRoom === null && (
              <div className="space-y-6 animate-fade-in">
                
                {/* Lobby Header */}
                <Card variant="white" className="p-6 border-[#E8E6D9] relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-500" />
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveScreen(null)}
                      className="p-2 border-slate-200 text-slate-600 rounded-xl"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <div>
                      <h3 className="font-extrabold text-lg text-[#5A5A40]">💧 물방울 바둑원 (오목 대국)</h3>
                      <p className="text-xs text-slate-400 mt-1">친구와 실시간 10P를 걸고 즐기는 오연성 흑백 전초전!</p>
                    </div>
                  </div>

                  <div className="mt-4 p-4.5 bg-indigo-50/50 rounded-2xl border border-indigo-50 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-lg">
                        ⚫
                      </div>
                      <div>
                        <span className="text-[10px] text-indigo-500 font-extrabold block">나의 오목 전적</span>
                        <span className="text-xs font-black text-slate-700">
                          {omokRecord ? `${omokRecord.totalGames}전 ${omokRecord.wins}승 ${omokRecord.losses}패 ${omokRecord.draws}무 (승률 ${omokRecord.winRate}%)` : "전적 정보가 아직 없습니다."}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 font-bold block">현재 보유 포인트</span>
                        <span className="text-sm font-black text-amber-600">💰 {user.points} P</span>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          id="btn-create-omok-room"
                          variant="yellow"
                          size="sm"
                          onClick={handleCreateOmokRoom}
                          className="font-black px-4"
                        >
                          ➕ 대기방 개설 (10P)
                        </Button>
                        <Button
                          id="btn-join-omok-random"
                          variant="outline"
                          size="sm"
                          onClick={handleJoinOmokRoom}
                          className="font-black px-4 border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                        >
                          ⚡ 랜덤 매칭 참여 (10P)
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Waiting Room List */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Available Game Slots */}
                  <div className="md:col-span-2 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#5A5A40] flex items-center gap-2">
                        🥋 실시간 매칭 기다리는 교실 오목판 ({omokRooms.filter(r => r.status === "waiting").length})
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={fetchOmokRooms}
                        className="text-[10px] border-slate-200 text-slate-500 font-bold flex items-center gap-1.5 py-1 px-2.5 rounded-lg"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>목록 동기화</span>
                      </Button>
                    </div>

                    {loadingOmokRooms ? (
                      <div className="text-center py-12 bg-white rounded-2xl border border-slate-100 text-xs text-slate-400 animate-pulse font-bold">
                        교탁 바둑판에서 열려있는 대결 라인을 탐색 중입니다...
                      </div>
                    ) : omokRooms.filter(r => r.status === "waiting" || r.status === "playing").length === 0 ? (
                      <div className="text-center py-12 bg-white rounded-2xl border border-[#E8E6D9] text-xs text-slate-400 font-bold">
                        현재 개설된 오목방이 없습니다. 직접 방을 개설해보세요! ⚔️
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3">
                        {omokRooms.filter(r => r.status === "waiting" || r.status === "playing").map(rm => (
                          <div
                            key={rm.roomId}
                            className="p-4 bg-white border border-[#E8E6D9] rounded-2xl flex items-center justify-between shadow-2xs hover:border-indigo-200 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 flex items-center justify-center animate-wiggle">
                                <CharacterBubble
                                  characterId={rm.creatorCharacterId || 1}
                                  size="sm"
                                  equippedItems={rm.creatorEquippedItems || {}}
                                />
                              </div>
                              <div>
                                <div className="text-sm font-extrabold text-slate-800">
                                  {rm.creatorNickname}님의 10P 오목 대국실
                                </div>
                                <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-2">
                                  <span>방 개설: {new Date(rm.createdAt).toLocaleTimeString()}</span>
                                  <span className="h-2 w-px bg-slate-200" />
                                  {rm.status === "waiting" ? (
                                    <span className="text-emerald-600 font-extrabold">🟢 매칭 대기 중</span>
                                  ) : (
                                    <span className="text-indigo-600 font-extrabold">⚔️ 실시간 대국 중</span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <Button
                              variant="outline"
                              size="sm"
                              disabled={rm.creatorId === user.id || rm.status === "playing"}
                              onClick={handleJoinOmokRoom}
                              className="text-[11px] font-bold px-3 py-1.5 border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                            >
                              {rm.creatorId === user.id ? "본인 대기방" : rm.status === "playing" ? "관전 불가" : "랜덤 탑승 ⚔️"}
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Info Guide Card */}
                  <div className="space-y-4">
                    <span className="text-xs font-black text-[#5A5A40] block">
                      📢 오목 대국 규칙 및 수조 매너
                    </span>
                    <Card variant="white" className="p-5 border-[#E8E6D9] space-y-3 text-xs text-slate-500 leading-relaxed">
                      <p>
                        1. <strong>승리 조건</strong>: 가로, 세로, 대각선 중 한 방향으로 먼저 <strong>오연성 (돌 5개 연속)</strong>을 배치하는 측이 즉각 보장판돈 100포인트를 차지합니다.
                      </p>
                      <p>
                        2. <strong>착수 방식</strong>: 돌을 실수로 헛두는 상황을 막기 위해, 교차 노드를 먼저 터치하여 <strong>선택</strong>한 뒤 우측 하단의 <strong>오목알 두기 Buttons</strong>를 누르는 confirmation 방식으로 작동합니다.
                      </p>
                      <p>
                        3. <strong>방치 및 부전 퇴장</strong>: 한 학생이 3분 이상 진지 없이 장고를 거듭하면 경보 배너가 활성화되며, 총 5분 초과 시 비진행 몰수로 판돈은 양측에 그대로 철회 환급 처리됩니다.
                      </p>
                      <p>
                        4. <strong>기권 기능</strong>: 대국 실행 중 🏳️ 기권을 클릭하여 권리를 중도 폐쇄하면 상대방이 기권승하며, 내 10P는 환원되지 않고 우승 축하금으로 전환 지급됩니다.
                      </p>
                    </Card>
                  </div>
                </div>

              </div>
            )}

            {/* 2. ACTIVE OMOK ARENA (In Room) */}
            {currentOmokRoom !== null && (
              <Card variant="white" className="p-6 border-[#E8E6D9] relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-indigo-500 to-indigo-700" />
                
                {/* Match Header info */}
                <div className="flex items-center justify-between border-b pb-3 border-slate-100 text-xs text-slate-400 font-bold mb-4">
                  <span>오목 대국실: {currentOmokRoom.roomId}</span>
                  <span className="text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded font-black animate-pulse">대국금 보상: 100포인트</span>
                </div>

                {/* Administrative Force Release Option */}
                {user.role === "admin" && (
                  <div className="mb-4 p-3 bg-[#FCF8E3] border border-amber-200 rounded-xl flex items-center justify-between text-xs text-amber-950 font-bold">
                    <span>📊 선생님 감독 모니터 패널</span>
                    <Button
                      variant="pink"
                      size="sm"
                      onClick={async () => {
                        if (window.confirm("정말로 선생님의 권한으로 이 오목판을 강제 소멸 및 삭제하시겠습니까? 학생들의 경기 대국금은 전부 10P씩 반환 결제 처리됩니다.")) {
                          try {
                            const resp = await fetch("/api/admin/omok/delete-room", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ adminId: user.id, roomId: currentOmokRoom.roomId })
                            });
                            const data = await resp.json();
                            if (resp.ok && data.success) {
                              alert(data.message);
                              handleExitOmokArena();
                            } else {
                              alert(data.error || "삭제 처리 오류");
                            }
                          } catch (e) {
                            console.error(e);
                          }
                        }
                      }}
                      className="px-3 py-1 text-[11px] font-black"
                    >
                      ⚡ 이 오목 대결 강제 삭제 및 환불
                    </Button>
                  </div>
                )}

                {/* Status 1: Waiting for opponent inside the room */}
                {currentOmokRoom.status === "waiting" && (
                  <div className="py-12 text-center space-y-6">
                    <div className="flex flex-col items-center space-y-3">
                      <div className="w-20 h-20 flex items-center justify-center animate-bounce">
                        <CharacterBubble
                          characterId={currentOmokRoom.creatorCharacterId || 1}
                          size="md"
                          equippedItems={currentOmokRoom.creatorEquippedItems || {}}
                        />
                      </div>
                      <span className="text-sm font-black text-slate-800">{currentOmokRoom.creatorNickname}</span>
                      <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full font-black animate-pulse">
                        선공 흑돌 준비 완료 ⚫
                      </span>
                    </div>

                    <div className="p-4 bg-slate-50 border rounded-2xl text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                      🥋 <strong>다른 대결 친구가 탑승하기를 기다려 대국을 시작합니다.</strong> <br />
                      방이 오랫동안 방치될 우려를 줄이기 위해, 비활성 10분 초과 시 자동으로 대기방이 비워지고 내 권리금 10P는 그대로 반환 환급됩니다.
                    </div>

                    <div className="flex justify-center">
                      {user.id === currentOmokRoom.creatorId && (
                        <Button
                          id="btn-cancel-omok-self"
                          variant="outline"
                          size="md"
                          onClick={handleCancelOmokRoom}
                          className="font-bold text-slate-500"
                        >
                          대기실 파기하고 10P 환불 받기
                        </Button>
                      )}
                    </div>
                  </div>
                )}

                {/* Status 2 & 3: Match Active OR Match Settled/Finished */}
                {(currentOmokRoom.status === "playing" || currentOmokRoom.status === "finished" || currentOmokRoom.status === "cancelled") && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    
                    {/* Left Column: Board Block */}
                    <div className="lg:col-span-7 flex flex-col items-center space-y-4">
                      
                      {/* Time Alert Warn Banner */}
                      {showTimeWarning && (
                        <div className="w-full p-3 bg-red-50 border border-red-100 text-red-700 text-xs font-bold rounded-xl flex items-center gap-2 animate-pulse">
                          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                          <span>💡 시간이 얼마 남지 않았어요. (3분 이상 무진행 방치 중)</span>
                        </div>
                      )}

                      {/* The Wood board */}
                      <div className="relative aspect-square w-full max-w-[420px] bg-[#EAC98E] rounded-3xl p-3.5 border-4 border-[#C8A86C] shadow-md select-none">
                        {/* Grid dividers */}
                        <div className="absolute inset-3.5 grid grid-cols-14 grid-rows-14 pointer-events-none">
                          {Array.from({ length: 196 }).map((_, i) => (
                            <div key={i} className="border-r border-b border-[#A6864C]/50" />
                          ))}
                        </div>

                        {/* Clickable points */}
                        <div className="absolute inset-2 grid grid-cols-15 grid-rows-15">
                          {Array.from({ length: 15 }).map((_, rIdx) =>
                            Array.from({ length: 15 }).map((_, cIdx) => {
                              const stone = currentOmokRoom.board[rIdx][cIdx];
                              const isSelected = selectedCell?.r === rIdx && selectedCell?.c === cIdx;
                              return (
                                <button
                                  key={`${rIdx}-${cIdx}`}
                                  type="button"
                                  disabled={currentOmokRoom.status !== "playing" || currentOmokRoom.currentTurnPlayerId !== user.id}
                                  onClick={() => {
                                    if (stone !== null) return;
                                    setSelectedCell({ r: rIdx, c: cIdx });
                                  }}
                                  className="relative flex items-center justify-center bg-transparent transition-transform outline-hidden cursor-pointer"
                                  style={{ aspectRatio: "1" }}
                                >
                                  {isSelected && (
                                    <div className="absolute w-[80%] h-[80%] rounded-full border-2 border-indigo-600 bg-indigo-500/20 z-10 animate-pulse" />
                                  )}
                                  {stone === "black" && (
                                    <div className={`w-[85%] h-[85%] rounded-full bg-slate-900 border border-slate-950 shadow-sm z-20 ${currentOmokRoom.lastMove?.r === rIdx && currentOmokRoom.lastMove?.c === cIdx ? 'ring-2 ring-lime-400 ring-offset-1' : ''}`} />
                                  )}
                                  {stone === "white" && (
                                    <div className={`w-[85%] h-[85%] rounded-full bg-neutral-50 border border-neutral-300 shadow-sm z-20 ${currentOmokRoom.lastMove?.r === rIdx && currentOmokRoom.lastMove?.c === cIdx ? 'ring-2 ring-lime-400 ring-offset-1' : ''}`} />
                                  )}
                                  {stone === null && !isSelected && ((rIdx === 3 || rIdx === 7 || rIdx === 11) && (cIdx === 3 || cIdx === 7 || cIdx === 11)) && (
                                    <div className="w-1.5 h-1.5 rounded-full bg-[#A6864C] pointer-events-none" />
                                  )}
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>

                      {/* Submit Confirmation Buttons */}
                      {currentOmokRoom.status === "playing" && (
                        <div className="w-full flex items-center justify-between max-w-[420px] bg-slate-50 border p-3 rounded-2xl">
                          <div className="text-left">
                            <span className="text-[10px] text-slate-400 font-extrabold block">지정 좌표</span>
                            <span className="text-sm font-black text-slate-700">
                              {selectedCell ? `가로: ${selectedCell.c + 1}번째, 세로: ${selectedCell.r + 1}번째` : "오목판 위치 미지정"}
                            </span>
                          </div>

                          <Button
                            id="btn-omok-stroke"
                            variant={selectedCell ? "yellow" : "outline"}
                            size="sm"
                            disabled={!selectedCell || submittingOmokMove || currentOmokRoom.currentTurnPlayerId !== user.id}
                            onClick={handleOmokPlaceStone}
                            className="font-black px-6"
                          >
                            {submittingOmokMove ? "착수 중..." : "오목알 두기 🎯"}
                          </Button>
                        </div>
                      )}
                    </div>

                    {/* Right Column: Player Bubbles, Whole match records */}
                    <div className="lg:col-span-5 space-y-5">
                      
                      {/* Title indicator of Match */}
                      <div className="text-center p-3 bg-slate-50 rounded-2xl border">
                        <span className="text-[10px] text-slate-400 font-extrabold block">대형 경기 진척</span>
                        {currentOmokRoom.status === "playing" ? (
                          <span className="text-sm font-black text-slate-700 flex items-center justify-center gap-1.5 mt-0.5">
                            ⚔️{" "}
                            <strong>
                              {currentOmokRoom.currentTurnPlayerId === user.id ? (
                                <span className="text-indigo-600 animate-pulse">당신의 착수 차례입니다!</span>
                              ) : (
                                <span className="text-slate-500">대국상대의 착수를 대기 중...</span>
                              )}
                            </strong>
                          </span>
                        ) : (
                          <span className="text-sm font-black text-rose-600 mt-0.5">대국이 종결되었습니다.</span>
                        )}
                      </div>

                      {/* Both Players profile block */}
                      <div className="space-y-3">
                        
                        {/* Black User Profile Box */}
                        <div className="p-4 bg-[#FAF9F5] border rounded-2xl flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 flex items-center justify-center">
                              <CharacterBubble
                                characterId={currentOmokRoom.creatorCharacterId || 1}
                                size="sm"
                                equippedItems={currentOmokRoom.creatorEquippedItems || {}}
                              />
                            </div>
                            <div>
                              <span className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                                ⚫ {currentOmokRoom.creatorNickname}{" "}
                                <span className="text-[9px] bg-slate-800 text-white px-1.5 py-0.5 rounded-sm">흑돌</span>
                              </span>
                              <span className="text-[10px] text-slate-400 block mt-1">방장 / 선공 착수국</span>
                            </div>
                          </div>

                          {currentOmokRoom.currentTurnPlayerId === currentOmokRoom.blackPlayerId && currentOmokRoom.status === "playing" && (
                            <div className="h-2.5 w-2.5 bg-slate-800 rounded-full animate-bounce" />
                          )}
                        </div>

                        {/* White User Profile Box */}
                        <div className="p-4 bg-indigo-50/15 border border-indigo-100 rounded-2xl flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 flex items-center justify-center">
                              {currentOmokRoom.opponentId ? (
                                <CharacterBubble
                                  characterId={currentOmokRoom.opponentCharacterId || 1}
                                  size="sm"
                                  equippedItems={currentOmokRoom.opponentEquippedItems || {}}
                                />
                              ) : (
                                <span className="text-2xl animate-pulse">👤</span>
                              )}
                            </div>
                            <div>
                              <span className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                                ⚪ {currentOmokRoom.opponentNickname || "적수 미정"}{" "}
                                <span className="text-[9px] bg-slate-100 text-slate-600 border px-1.5 py-0.5 rounded-sm">백돌</span>
                              </span>
                              <span className="text-[10px] text-slate-400 block mt-1 font-bold">도전자 / 후공 착수국</span>
                            </div>
                          </div>

                          {currentOmokRoom.currentTurnPlayerId === currentOmokRoom.whitePlayerId && currentOmokRoom.status === "playing" && (
                            <div className="h-2.5 w-2.5 bg-indigo-500 rounded-full animate-bounce" />
                          )}
                        </div>

                      </div>

                      {/* Result Screen and messages */}
                      {(currentOmokRoom.status === "finished" || currentOmokRoom.status === "cancelled") && (
                        <div className="p-4 bg-[#FFFDF0] border border-amber-200 rounded-2xl text-center space-y-4 shadow-xs animate-fade-in">
                          <Trophy className="w-12 h-12 text-amber-500 mx-auto animate-bounce" />
                          <h4 className="font-extrabold text-sm text-[#5A5A40]">⚔️ 오목 승부 정산 완료</h4>
                          <p className="text-xs text-slate-600 font-medium leading-relaxed bg-white border border-slate-100 p-3 rounded-xl">
                            {currentOmokRoom.resultMessage || "대전이 무사히 정산되었습니다."}
                          </p>
                        </div>
                      )}

                      {/* Action Block */}
                      <div className="space-y-2 pt-2">
                        {currentOmokRoom.status === "playing" && (
                          <Button
                            id="btn-concede-omok"
                            variant="pink"
                            size="md"
                            onClick={handleConcedeOmok}
                            className="w-full font-bold shadow-xs text-xs py-2.5"
                          >
                            🏳️ 기권하고 대국 종료하기
                          </Button>
                        )}

                        <Button
                          id="btn-exit-omok-arena"
                          variant="outline"
                          size="md"
                          onClick={handleExitOmokArena}
                          className="w-full font-bold text-xs py-2.5 text-slate-500"
                        >
                          오목 바둑실 퇴장하기
                        </Button>
                      </div>

                    </div>

                  </div>
                )}

              </Card>
            )}

          </div>
        );
      })()}

      {/* RENDER VIEW 5: WORD TOWER & TRIVIA TOWER GAME */}
      {(activeScreen === "word_tower" || activeScreen === "trivia_tower") && (
        <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
          {/* Status/Intro lobby screen */}
          {towerState === "intro" && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Left Side: Game start & current floor */}
              <Card variant="white" className="p-6 border-[#E8E6D9] text-center md:col-span-7 space-y-6">
                <div className="space-y-2">
                  <div className="inline-block px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-indigo-700 text-xs font-black select-none">
                    {towerGameType === "word_tower" ? "📝 영어 단어의 탑" : "🧠 교양 상식의 탑"}
                  </div>
                  <h3 className="text-3xl font-black text-indigo-600 font-display">
                    {towerLevel}층 도전 대기 중
                  </h3>
                  <p className="text-xs text-slate-400">
                    각 탑은 1층부터 100층까지 난이도가 순차적으로 상승합니다.<br />
                    1~20층: 기초 난이도 | 20~50층: 중학 수준 | 50~100층: 고교/심화 난이도 (객관식 및 주관식)
                  </p>
                </div>

                <div className="bg-[#FAF9F5] border border-[#E8E6D9] p-5 rounded-2xl flex items-center justify-around">
                  <div className="text-center">
                    <span className="text-[10px] text-slate-400 font-bold block">내 최고 도달층</span>
                    <span className="text-lg font-black text-[#5A5A40]">{myTowerLevel}층</span>
                  </div>
                  <div className="w-[1px] h-10 bg-slate-200" />
                  <div className="text-center">
                    <span className="text-[10px] text-slate-400 font-bold block">내 학급 등수</span>
                    <span className="text-lg font-black text-indigo-600">{myTowerRank}등</span>
                  </div>
                </div>

                {towerErrorMessage && (
                  <div className="p-3 bg-red-50 text-red-700 text-xs font-bold rounded-xl border border-red-100">
                    ❌ {towerErrorMessage}
                  </div>
                )}

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setActiveScreen(null);
                    }}
                    className="flex-1 py-3 text-slate-500 font-bold"
                  >
                    오락실 로비로 🚪
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    disabled={towerLoading}
                    onClick={startTowerGame}
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black shadow-md cursor-pointer"
                  >
                    {towerLoading ? "문제를 소환하는 중..." : "정복 시작하기 🚀"}
                  </Button>
                </div>
              </Card>

              {/* Right Side: High rankings (Top 3 continuous + my score separated) */}
              <div className="md:col-span-5 space-y-4">
                <Card variant="white" className="p-5 border border-[#E8E6D9]">
                  <h4 className="text-xs font-black text-[#5A5A40] pb-2 border-b mb-3 flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-amber-500" />
                    <span>학급 최고 명예의 전당 (Top 3)</span>
                  </h4>

                  {towerRankings.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center font-bold">
                      아직 명예의 전당에 등록된 랭커가 없습니다. 첫 도전에 나서보세요!
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {towerRankings.map((r, i) => {
                        const rankColors = [
                          "bg-amber-100 text-amber-800 border-amber-200",
                          "bg-slate-100 text-slate-800 border-slate-200",
                          "bg-orange-100 text-orange-800 border-orange-200"
                        ];
                        return (
                          <div
                            key={i}
                            className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-100 rounded-xl"
                          >
                            <div className="flex items-center gap-2">
                              <span className={`w-5 h-5 flex items-center justify-center text-[10px] font-black rounded-full border ${rankColors[i] || "bg-slate-50 border-slate-200"}`}>
                                {i + 1}
                              </span>
                              <div className="w-8 h-8 flex items-center justify-center scale-90">
                                <CharacterBubble
                                  characterId={r.characterId || 1}
                                  size="sm"
                                  equippedItems={r.equippedItems || {}}
                                  dropletColor={r.droplet_color_key ? {
                                    key: r.droplet_color_key,
                                    name: r.droplet_color_name,
                                    color_value: r.droplet_color_value,
                                    gradient_from: r.droplet_color_gradient_from,
                                    gradient_to: r.droplet_color_gradient_to,
                                    rarity: r.droplet_color_rarity
                                  } : null}
                                />
                              </div>
                              <span className="text-xs font-black text-[#5A5A40]">{r.nickname}</span>
                            </div>
                            <span className="text-xs font-black text-indigo-600">{r.level}층</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* My rank separated below */}
                  <div className="mt-4 pt-4 border-t border-dashed border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded">
                        내 순위
                      </span>
                      <span className="text-xs font-black text-slate-600">{myTowerRank}등</span>
                    </div>
                    <span className="text-xs font-black text-slate-700">{myTowerLevel}층 정복</span>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {/* Core Gameplay Screen */}
          {(towerState === "playing" || towerState === "correct_reveal" || towerState === "wrong_reveal") && towerQuestion && (
            <Card variant="white" className="p-6 border-[#E8E6D9] space-y-6 max-w-xl mx-auto text-center">
              {/* Top status bar */}
              <div className="flex items-center justify-between border-b pb-3">
                <span className="text-xs font-black text-[#5A5A40]">
                  {towerGameType === "word_tower" ? "📝 영어 단어의 탑" : "🧠 교양 상식의 탑"} — {towerLevel}층
                </span>
                <span className={`text-xs font-black px-2.5 py-1 rounded-full border ${towerTimeRemaining <= 2 ? "bg-red-50 text-red-700 border-red-100 animate-pulse" : "bg-slate-50 text-slate-700 border-slate-200"}`}>
                  ⏰ {towerTimeRemaining}초 남음
                </span>
              </div>

              {/* Progress visual indicator */}
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-500 h-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (towerLevel / 100) * 100)}%` }}
                />
              </div>

              {/* Question statement */}
              <div className="space-y-2 py-4">
                <span className="text-[10px] font-black text-indigo-500 uppercase block tracking-wider">QUESTION</span>
                <h3 className="text-xl font-black text-slate-800 leading-relaxed whitespace-pre-wrap">
                  {towerQuestion.question}
                </h3>
              </div>

              {/* Choices / Input area */}
              <div className="space-y-3">
                {towerQuestion.inputType === 'choice' ? (
                  <div className="grid grid-cols-1 gap-2.5">
                    {towerQuestion.options && towerQuestion.options.map((opt: string, idx: number) => {
                      const isSelected = towerSelectedAnswer === opt;
                      const isCorrect = opt === towerQuestion.answer;
                      let btnClass = "border-slate-200 hover:bg-slate-50 text-slate-700";
                      
                      if (towerState === "correct_reveal" && isCorrect) {
                        btnClass = "border-green-400 bg-green-50 text-green-800 font-extrabold";
                      } else if (towerState === "wrong_reveal") {
                        if (isCorrect) {
                          btnClass = "border-green-400 bg-green-50 text-green-800 font-extrabold";
                        } else if (isSelected) {
                          btnClass = "border-red-400 bg-red-50 text-red-800 font-extrabold animate-shake";
                        } else {
                          btnClass = "opacity-50 border-slate-100 text-slate-300 bg-slate-50";
                        }
                      } else if (towerState === "playing" && isSelected) {
                        btnClass = "border-indigo-400 bg-indigo-50 text-indigo-800 font-extrabold";
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={towerState !== "playing" || towerSubmitting}
                          onClick={() => setTowerSelectedAnswer(opt)}
                          className={`w-full p-4 text-xs font-bold text-left rounded-2xl border transition-all duration-150 flex items-center justify-between cursor-pointer ${btnClass}`}
                        >
                          <span>{idx + 1}. {opt}</span>
                          {towerState !== "playing" && isCorrect && (
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          )}
                          {towerState === "wrong_reveal" && isSelected && !isCorrect && (
                            <XCircle className="w-4 h-4 text-red-500" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={towerTextAnswer}
                      onChange={(e) => setTowerTextAnswer(e.target.value)}
                      disabled={towerState !== "playing" || towerSubmitting}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && towerState === 'playing' && towerTextAnswer.trim() && !towerSubmitting) {
                          handleTowerSubmit();
                        }
                      }}
                      placeholder="정답 스펠링 또는 키워드를 직접 입력하세요..."
                      className="w-full px-4 py-3.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm font-black text-center text-slate-800"
                    />
                    {towerState !== "playing" && (
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs font-bold text-slate-600">
                        정답은 <span className="text-indigo-600 font-black">[{towerQuestion.answer}]</span> 이었습니다!
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action buttons / feedbacks */}
              <div className="pt-4 border-t border-slate-100 space-y-4">
                {towerState === "playing" ? (
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    disabled={towerSubmitting || (towerQuestion.inputType === 'choice' ? !towerSelectedAnswer : !towerTextAnswer.trim())}
                    onClick={() => handleTowerSubmit()}
                    className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black shadow-md cursor-pointer"
                  >
                    확인 및 층 정복 제출 🎯
                  </Button>
                ) : (
                  <div className="space-y-3">
                    {towerState === "correct_reveal" ? (
                      <div className="p-3 bg-green-50 text-green-700 border border-green-100 rounded-xl text-xs font-bold flex items-center gap-2 justify-center">
                        <CheckCircle className="w-4.5 h-4.5 text-green-500 shrink-0" />
                        <span>축하합니다! 완벽한 정답입니다. 다음 층 정복으로 향합니다.</span>
                      </div>
                    ) : (
                      <div className="p-3.5 bg-red-50 text-red-700 border border-red-100 rounded-xl text-xs font-bold space-y-1">
                        <div className="flex items-center gap-2 justify-center">
                          <XCircle className="w-4.5 h-4.5 text-red-500 shrink-0" />
                          <span>아쉽게도 오답이거나 시간 제한이 끝났습니다.</span>
                        </div>
                        <p className="text-[10px] text-red-500 font-normal">
                          정복 실패로 인해 도전이 즉시 종결되었으며, 획득한 최고층({towerLevel - 1}층)까지의 기록이 명예의 전당에 안전하게 기록되었습니다.
                        </p>
                      </div>
                    )}

                    <div className="flex gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleBackToTowerLobby}
                        className="flex-1 py-3 text-slate-500 font-bold"
                      >
                        대기실로 돌아가기 🚪
                      </Button>

                      {towerState === "correct_reveal" && (
                        <Button
                          type="button"
                          variant="primary"
                          onClick={startTowerGame}
                          className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black cursor-pointer"
                        >
                          {towerLevel}층 도전하기 🚀
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>
      )}

    </div>
  );
}
