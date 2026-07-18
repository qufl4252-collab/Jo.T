import React, { useState, useEffect, useRef, ChangeEvent } from "react";
import Card from "../components/Card";
import Button from "../components/Button";
import AdminBingoPanel from "../components/AdminBingoPanel";
import CharacterBubble from "../components/CharacterBubble";
import MysteryEditor from "../components/MysteryEditor";
import { EPISODE_LIST } from "../data/mysteryEpisodes";
import { Student, BingoRoom, BingoPlayer, BingoCall, BingoWinner } from "../types/database";
import { ArrowLeft, RefreshCw, Settings, ShieldAlert, PlusCircle, Star, Users, Save, Gift, Download, Upload, Sparkles, Eye, EyeOff } from "lucide-react";

interface AdminPageProps {
  id?: string;
  user: Student;
  onNavigate: (page: "home" | "bingo" | "games" | "roulette" | "admin" | "shop" | "decorate") => void;
}

export default function AdminPage({
  id,
  user,
  onNavigate
}: AdminPageProps) {
  // Check permission
  const isAdmin = user.role === "admin";

  const [activeTab, setActiveTab] = useState<"game" | "member" | "shop" | "blueprint" | "suggestion" | "plaza">("game");
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeContent, setNoticeContent] = useState("");
  const [noticeStatusMsg, setNoticeStatusMsg] = useState("");
  const [savingNotice, setSavingNotice] = useState(false);
  const [adminNotices, setAdminNotices] = useState<any[]>([]);
  const [editingNicknameId, setEditingNicknameId] = useState<string | null>(null);
  const [editingNicknameVal, setEditingNicknameVal] = useState("");

  const fetchAdminNotices = async () => {
    try {
      const resp = await fetch("/api/notice/latest");
      const data = await resp.json();
      if (data.notices) {
        setAdminNotices(data.notices);
      } else if (data.notice) {
        setAdminNotices([data.notice]);
      } else {
        setAdminNotices([]);
      }
    } catch (e) {
      console.error("[Notice Load Error]:", e);
    }
  };

  useEffect(() => {
    fetchAdminNotices();
  }, [activeTab]);
  const [selectedGameToManage, setSelectedGameToManage] = useState<"bingo_5x5" | "bingo_4x4" | "omok" | "towers" | "game_order" | "mystery" | "mystery_editor">("bingo_5x5");
  const selectedGameRef = useRef(selectedGameToManage);

  const [adminGameOrder, setAdminGameOrder] = useState<string[]>([
    "bingo_5x5", "bingo_4x4", "quiz-10", "quiz-20", "rps", "omok", "word_tower", "trivia_tower", "mystery"
  ]);
  const [adminTowerRankings, setAdminTowerRankings] = useState<any[]>([]);
  const [loadingTowerRankings, setLoadingTowerRankings] = useState(false);

  const [adminMysteryEpisodeId, setAdminMysteryEpisodeId] = useState<string>("episode1_51road");
  const [mysterySummary, setMysterySummary] = useState<any[]>([]);
  const [loadingMystery, setLoadingMystery] = useState(false);

  const fetchAdminMysterySummary = async (episodeId: string = adminMysteryEpisodeId) => {
    setLoadingMystery(true);
    try {
      const resp = await fetch(`/api/games/mystery/admin-summary?adminId=${user.id}&episodeId=${episodeId}`);
      const data = await resp.json();
      if (data.success && data.students) {
        setMysterySummary(data.students);
      } else {
        setMysterySummary([]);
      }
    } catch (e) {
      console.error(e);
      setMysterySummary([]);
    } finally {
      setLoadingMystery(false);
    }
  };

  const handleResetMysteryProgress = async (studentId: string, nickname: string, episodeId: string = adminMysteryEpisodeId) => {
    const foundEp = EPISODE_LIST.find(ep => ep.id === episodeId);
    const episodeTitle = foundEp ? foundEp.title : "추리게임";
    if (!confirm(`정말로 [${nickname}] 학생의 추리게임(${episodeTitle}) 조사 데이터를 완전히 초기화하시겠습니까? \n작성한 메모, 수집 카드, 정답 제출 여부 및 보상 상태가 모두 삭제되어 처음부터 다시 풀 수 있게 됩니다.`)) {
      return;
    }
    try {
      const resp = await fetch("/api/games/mystery/admin-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId: user.id, studentId, episodeId })
      });
      const data = await resp.json();
      if (data.success) {
        alert(data.message);
        fetchAdminMysterySummary(episodeId);
      } else {
        alert(data.error || "오류가 발생했습니다.");
      }
    } catch (e) {
      console.error(e);
      alert("네트워크 통신 오류가 발생했습니다.");
    }
  };

  const fetchAdminGameOrder = async () => {
    try {
      const resp = await fetch("/api/games/order");
      const data = await resp.json();
      if (data.success && data.gameOrder) {
        setAdminGameOrder(data.gameOrder);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const saveAdminGameOrder = async (newOrder: string[]) => {
    try {
      const resp = await fetch("/api/admin/save-game-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId: user.id, gameOrder: newOrder })
      });
      const data = await resp.json();
      if (data.success) {
        alert(data.message);
        setAdminGameOrder(newOrder);
      } else {
        alert(data.error || "오류가 발생했습니다.");
      }
    } catch (e) {
      console.error(e);
      alert("네트워크 통신 오류가 발생했습니다.");
    }
  };

  const resetTowerRankings = async (gameType?: string) => {
    if (!confirm(`정말로 ${gameType === "word_tower" ? "단어의 탑" : gameType === "trivia_tower" ? "상식의 탑" : "전체 탑게임"}의 학급 최고 랭킹 기록을 완전히 초기화하시겠습니까? \n이 작업은 되돌릴 수 없습니다.`)) {
      return;
    }
    try {
      const resp = await fetch("/api/admin/tower/reset-rankings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId: user.id, gameType })
      });
      const data = await resp.json();
      if (data.success) {
        alert(data.message);
        fetchAdminTowerRankings();
      } else {
        alert(data.error || "오류가 발생했습니다.");
      }
    } catch (e) {
      console.error(e);
      alert("네트워크 통신 오류가 발생했습니다.");
    }
  };

  const fetchAdminTowerRankings = async () => {
    setLoadingTowerRankings(true);
    try {
      const resp = await fetch(`/api/admin/tower/rankings?adminId=${user.id}`);
      const data = await resp.json();
      if (data.success && data.rankings) {
        setAdminTowerRankings(data.rankings);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingTowerRankings(false);
    }
  };

  const [adminOmokRooms, setAdminOmokRooms] = useState<any[]>([]);
  const [loadingOmok, setLoadingOmok] = useState(false);

  const fetchAdminOmokRooms = async () => {
    try {
      setLoadingOmok(true);
      const resp = await fetch("/api/admin/omok/rooms");
      if (resp.ok) {
        const data = await resp.json();
        if (data.success) {
          setAdminOmokRooms(data.rooms || []);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingOmok(false);
    }
  };

  const handleDeleteOmokRoom = async (roomId: string) => {
    if (!window.confirm("정말로 이 오목 대국 방을 강제 폐쇄/폭파하시겠습니까? 참가한 학생들의 예치 대국금 10포인트는 즉시 전액 안전 환불됩니다.")) {
      return;
    }
    try {
      const resp = await fetch("/api/admin/omok/delete-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId: user.id, roomId })
      });
      const data = await resp.json();
      if (resp.ok && data.success) {
        alert(data.message || "오목방이 성공적으로 강제 해체 처리되었습니다!");
        fetchAdminOmokRooms();
      } else {
        alert(data.error || "삭제 중 에러");
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    selectedGameRef.current = selectedGameToManage;
    if (selectedGameToManage === "omok") {
      fetchAdminOmokRooms();
    } else if (selectedGameToManage === "towers") {
      fetchAdminTowerRankings();
    } else if (selectedGameToManage === "game_order") {
      fetchAdminGameOrder();
    } else if (selectedGameToManage === "mystery") {
      fetchAdminMysterySummary(adminMysteryEpisodeId);
    } else {
      setRoomGameType(selectedGameToManage as any);
      syncAdminState();
    }
  }, [selectedGameToManage, adminMysteryEpisodeId]);

  const [activeRoom, setActiveRoom] = useState<BingoRoom | null>(null);
  const [roomPlayers, setRoomPlayers] = useState<BingoPlayer[]>([]);
  const [roomCalls, setRoomCalls] = useState<BingoCall[]>([]);
  const [roomWinners, setRoomWinners] = useState<BingoWinner[]>([]);
  const [roomCards, setRoomCards] = useState<any[]>([]);

  // Room Creation Inputs
  const [roomTitle, setRoomTitle] = useState("");
  const [includeAdmin, setIncludeAdmin] = useState(false);
  const [roomGameType, setRoomGameType] = useState<"bingo_5x5" | "bingo_4x4">("bingo_5x5");

  // Suggestion & Design States
  const [messages, setMessages] = useState<any[]>([]);
  const [studentDesigns, setStudentDesigns] = useState<any[]>([]);
  const [blueprintDrafts, setBlueprintDrafts] = useState<any[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [suggestionSubTab, setSuggestionSubTab] = useState<"message" | "design" | "blueprint">("message");
  const [showUncheckedOnly, setShowUncheckedOnly] = useState(false);
  
  // Blueprint Upload Inputs
  const [newBlueprintFile, setNewBlueprintFile] = useState<File | null>(null);
  const [newBlueprintBase64, setNewBlueprintBase64] = useState<string | null>(null);
  const [newBlueprintName, setNewBlueprintName] = useState("");
  const [blueprintsStatusMsg, setBlueprintsStatusMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [uploadingBlueprint, setUploadingBlueprint] = useState(false);

  // Status variables
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorHeader, setErrorHeader] = useState<string | null>(null);

  // Class member points & role management states
  const [students, setStudents] = useState<Student[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [editingPoints, setEditingPoints] = useState<Record<string, number>>({});
  const [editingRoles, setEditingRoles] = useState<Record<string, "student" | "admin">>({});
  const [editingGroups, setEditingGroups] = useState<Record<string, string>>({});
  
  // Custom group names and classroom settings states
  const [groupNames, setGroupNames] = useState<string[]>(["1반", "2반", "3반", "미분류"]);
  const [plazaBgUrl, setPlazaBgUrl] = useState("https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=1200");
  const [editingGroupNamesList, setEditingGroupNamesList] = useState<string[]>(["1반", "2반", "3반", "미분류"]);
  const [editingPlazaBgUrl, setEditingPlazaBgUrl] = useState("");
  const [isUpdatingSettings, setIsUpdatingSettings] = useState(false);
  const [settingsActionMessage, setSettingsActionMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Dedicated deployment state preservation
  const [isSavingPreset, setIsSavingPreset] = useState(false);
  const [isApplyingPreset, setIsApplyingPreset] = useState(false);
  const [presetSaveMessage, setPresetSaveMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [presetApplyMessage, setPresetApplyMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const [appEnv, setAppEnv] = useState<"preview" | "production" | null>(null);
  const [lastAppliedToProdAt, setLastAppliedToProdAt] = useState<string>("");
  const [replicationOptions, setReplicationOptions] = useState({
    mysteryEpisodes: true,
    mysteryPlaces: true,
    shopItems: true,
    gameSettings: true,
    notices: true,
    students: false,
    points: false,
    mysteryProgress: false
  });

  const fetchAppEnv = async () => {
    try {
      const resp = await fetch("/api/admin/app-env");
      if (resp.ok) {
        const data = await resp.json();
        if (data.success) {
          setAppEnv(data.env);
          setLastAppliedToProdAt(data.lastAppliedToProdAt || "");
        }
      }
    } catch (e) {
      console.error("[Fetch Env Error]:", e);
    }
  };

  useEffect(() => {
    fetchAppEnv();
  }, []);

  // Save current database memory and settings into preset JSON (datastore.json)
  const handleSaveCurrentStateToPreset = async () => {
    setIsSavingPreset(true);
    setPresetSaveMessage(null);
    try {
      const resp = await fetch("/api/admin/save-state-to-preset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId: user.id })
      });
      const data = await resp.json();
      if (resp.ok && data.success) {
        setPresetSaveMessage({
          text: "현재 학급 서버 데이터 상태가 로컬 프리뷰 원본 데이터 파일(datastore.json)로 완전히 통합 및 저장되었습니다! 💾🚀",
          type: "success"
        });
      } else {
        setPresetSaveMessage({
          text: data.error || "프리뷰 데이터 동기화 동작 중 오류가 발생했습니다.",
          type: "error"
        });
      }
    } catch (err: any) {
      setPresetSaveMessage({
        text: err.message || "서버 통신 실패 등의 이유로 로컬 파일 저장을 완성하지 못헸습니다.",
        type: "error"
      });
    } finally {
      setIsSavingPreset(false);
    }
  };

  // Apply preset JSON (datastore.json) back to Live Server (overwrites Firestore)
  const handleApplyPresetToServer = async () => {
    const isConfirmed = window.confirm(
      "⚠️ [공유용 실시간 서버 반영 주의]\n\n체크한 프리뷰 서버 데이터 항목들을 공유용 실시간 운영 서버에 즉시 적용하시겠습니까?\n\n이 작업은 복구하기 어려운 데이터 덮어쓰기를 유발하므로 다시 한 번 꼭 확인해 주세요!"
    );
    if (!isConfirmed) return;

    setIsApplyingPreset(true);
    setPresetApplyMessage(null);
    try {
      const resp = await fetch("/api/admin/apply-to-production", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          adminId: user.id,
          options: replicationOptions
        })
      });
      const data = await resp.json();
      if (resp.ok && data.success) {
        setPresetApplyMessage({
          text: data.message || "선택한 프리뷰 데이터 항목들이 공유용 실시간 운영 서버에 완벽하게 덮어쓰기 적용되었습니다! 🚀",
          type: "success"
        });
        if (data.lastAppliedToProdAt) {
          setLastAppliedToProdAt(data.lastAppliedToProdAt);
        }
        // Immediate hydration of latest changes
        if (typeof fetchStudents === 'function') await fetchStudents();
        if (typeof fetchClassroomSettings === 'function') await fetchClassroomSettings();
      } else {
        setPresetApplyMessage({
          text: data.error || "데이터 공유용 서버 적용 중 오류가 발생했습니다.",
          type: "error"
        });
      }
    } catch (err: any) {
      setPresetApplyMessage({
        text: err.message || "서버 통신 실패 등으로 인해 데이터 덮어쓰기 적용을 완성하지 못했습니다.",
        type: "error"
      });
    } finally {
      setIsApplyingPreset(false);
    }
  };

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    "1반": true,
    "2반": false,
    "3반": false,
    "미분류": false
  });
  const [savingStudentId, setSavingStudentId] = useState<string | null>(null);
  const [adminActionMessage, setAdminActionMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [managingStudentId, setManagingStudentId] = useState<string | null>(null);

  // Fetch Classroom Settings Configuration
  const fetchClassroomSettings = async () => {
    try {
      const resp = await fetch(`/api/admin/classroom-settings?adminId=${user.id}`);
      if (resp.ok) {
        const data = await resp.json();
        if (data.success) {
          if (Array.isArray(data.groupNames)) {
            setGroupNames(data.groupNames);
            setEditingGroupNamesList(data.groupNames);
            setExpandedGroups(prev => {
              const next = { ...prev };
              data.groupNames.forEach((g: string) => {
                if (typeof next[g] === "undefined") {
                  next[g] = false;
                }
              });
              return next;
            });
          }
          if (data.plazaBgUrl) {
            setPlazaBgUrl(data.plazaBgUrl);
            setEditingPlazaBgUrl(data.plazaBgUrl);
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch settings:", err);
    }
  };

  // Save Classroom Settings Configuration
  const handleSaveClassroomSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsUpdatingSettings(true);
    setSettingsActionMessage(null);
    try {
      const resp = await fetch("/api/admin/update-classroom-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminId: user.id,
          plazaBgUrl: editingPlazaBgUrl,
          groupNames: editingGroupNamesList
        })
      });
      const data = await resp.json();
      if (resp.ok && data.success) {
        setGroupNames(data.groupNames);
        setPlazaBgUrl(data.plazaBgUrl);
        setSettingsActionMessage({ text: "학급 소속 그룹(반) 이름 및 광장 배경이 완전히 업데이트되었습니다! 🌿", type: "success" });
        fetchStudents(true);
      } else {
        setSettingsActionMessage({ text: data.error || "설정 변경 중 에러가 발생했습니다.", type: "error" });
      }
    } catch (err: any) {
      setSettingsActionMessage({ text: err.message || "설정 저장 중 오류가 발생했습니다.", type: "error" });
    } finally {
      setIsUpdatingSettings(false);
    }
  };

  // CSV/TXT Batch Upload States
  const [pendingStudents, setPendingStudents] = useState<Student[] | null>(null);

  // Plaza Management States & Logic
  const [plazaOnlinePlayers, setPlazaOnlinePlayers] = useState<any[]>([]);
  const [adminPlazaChats, setAdminPlazaChats] = useState<any[]>([]);
  const [loadingPlaza, setLoadingPlaza] = useState(false);

  const fetchPlazaAdminData = async () => {
    try {
      setLoadingPlaza(true);
      const respStatus = await fetch(`/api/plaza/status?studentId=${user.id}`);
      if (respStatus.ok) {
        const data = await respStatus.json();
        setPlazaOnlinePlayers(data.players || []);
      }
      
      const respChats = await fetch(`/api/admin/plaza/chats?adminId=${user.id}`);
      if (respChats.ok) {
        const data = await respChats.json();
        setAdminPlazaChats(data.chats || []);
      }
    } catch (e) {
      console.error("[Plaza Admin Load Failed]:", e);
    } finally {
      setLoadingPlaza(false);
    }
  };

  const handleSaveNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeContent.trim()) {
      setNoticeStatusMsg("🚨 공지 제목과 상세 내용을 모두 입력해주세요.");
      return;
    }
    try {
      setSavingNotice(true);
      setNoticeStatusMsg("");
      const resp = await fetch("/api/admin/save-notice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId: user.id, title: noticeTitle, content: noticeContent })
      });
      const data = await resp.json();
      if (resp.ok && data.success) {
        setNoticeStatusMsg("✅ 칠판 공지사항이 성공적으로 게시되었습니다!");
        setNoticeTitle("");
        setNoticeContent("");
        fetchAdminNotices();
        setTimeout(() => setNoticeStatusMsg(""), 4000);
      } else {
        setNoticeStatusMsg(`❌ 실패: ${data.error || "알 수 없는 오류"}`);
      }
    } catch (err: any) {
      setNoticeStatusMsg(`❌ 오류: ${err.message}`);
    } finally {
      setSavingNotice(false);
    }
  };

  const handleDeleteNotice = async (noticeId: string) => {
    if (!window.confirm("이 공지사항을 정말로 삭제하겠습니까? 다른 학생들 화면에도 즉시 실시간 반영됩니다.")) {
      return;
    }
    try {
      const resp = await fetch("/api/admin/delete-notice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId: user.id, noticeId })
      });
      const data = await resp.json();
      if (resp.ok && data.success) {
        alert("선택한 공지사항이 완전히 삭제되었습니다.");
        fetchAdminNotices();
      } else {
        alert(data.error || "삭제 실패");
      }
    } catch (err: any) {
      alert(`오류: ${err.message}`);
    }
  };

  const handleSaveNicknameSubmit = async (studentId: string) => {
    const val = editingNicknameVal.trim();
    if (!val) {
      alert("닉네임을 입력해주세요.");
      return;
    }
    if (val.length > 12) {
      alert("닉네임은 12자 이하로 입력해주세요.");
      return;
    }
    try {
      const resp = await fetch("/api/admin/edit-nickname", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId: user.id, studentId, newNickname: val })
      });
      const data = await resp.json();
      if (resp.ok && data.success) {
        alert("닉네임이 수정되었어요.");
        setEditingNicknameId(null);
        fetchStudents(); // Refresh complete student data
      } else {
        alert(data.error || "수정 실패");
      }
    } catch (err: any) {
      alert(`오류: ${err.message}`);
    }
  };

  const handleKickPlazaPlayer = async (studentId: string, nickname: string) => {
    if (!window.confirm(`정말로 [${nickname}] 학생을 방울 광장에서 즉시 강제 퇴장(추방)시키겠습니까?`)) {
      return;
    }
    try {
      const resp = await fetch("/api/admin/plaza/kick", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId: user.id, studentId })
      });
      const data = await resp.json();
      if (resp.ok && data.success) {
        alert(`${nickname} 학생을 강제 추방하였습니다.`);
        fetchPlazaAdminData();
      } else {
        alert(data.error || "추방 실패");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeletePlazaChat = async (chatId: string) => {
    if (!window.confirm("정말로 이 부적절하거나 거친 채팅 내용을 광장에서 영구 숨김/삭제하시겠습니까?")) {
      return;
    }
    try {
      const resp = await fetch("/api/admin/plaza/delete-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId: user.id, chatId })
      });
      const data = await resp.json();
      if (resp.ok && data.success) {
        alert("성공적으로 채팅을 영구 삭제(숨김) 처리하였습니다!");
        fetchPlazaAdminData();
      } else {
        alert(data.error || "삭제 실패");
      }
    } catch (e) {
      console.error(e);
    }
  };
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [applyingUpload, setApplyingUpload] = useState(false);

  // Automated History Backups management states
  const [backups, setBackups] = useState<any[]>([]);
  const [loadingBackups, setLoadingBackups] = useState(false);
  const [showBackupsPanel, setShowBackupsPanel] = useState(false);

  const backupFileInputRef = useRef<HTMLInputElement>(null);

  // Server State Backup & Restore States
  const [isExportingBackup, setIsExportingBackup] = useState(false);
  const [isRestoringBackup, setIsRestoringBackup] = useState(false);
  const [backupErrorMessage, setBackupErrorMessage] = useState<string | null>(null);
  const [uploadedBackupPayload, setUploadedBackupPayload] = useState<any | null>(null);
  const [backupRestoreResult, setBackupRestoreResult] = useState<any | null>(null);
  const [restoreConfirmOpen, setRestoreConfirmOpen] = useState(false);
  const [selectedScopes, setSelectedScopes] = useState<Record<string, boolean>>({
    members: true,
    notices: true,
    plazaSettings: true,
    shopItems: true,
    specialSalePackages: true,
    gifticons: true,
    gameSettings: true
  });

  // Google Sheet Backup & Restore States
  const [googleSheetUrl, setGoogleSheetUrl] = useState(() => localStorage.getItem("droplet_class_gs_url") || "");
  const [googleSheetSecretKey, setGoogleSheetSecretKey] = useState(() => localStorage.getItem("droplet_class_gs_secret") || "");
  const [isGoogleSheetSaving, setIsGoogleSheetSaving] = useState(false);
  const [isGoogleSheetLoading, setIsGoogleSheetLoading] = useState(false);
  const [isGoogleSheetApplying, setIsGoogleSheetApplying] = useState(false);
  const [googleSheetErrorMessage, setGoogleSheetErrorMessage] = useState<string | null>(null);
  const [googleSheetSuccessMessage, setGoogleSheetSuccessMessage] = useState<string | null>(null);
  const [loadedGoogleSheetBackup, setLoadedGoogleSheetBackup] = useState<any | null>(null);
  const [googleSheetLoadedTime, setGoogleSheetLoadedTime] = useState<string | null>(null);
  const [showSecretKey, setShowSecretKey] = useState(false);
  const [gsRestoreConfirmOpen, setGsRestoreConfirmOpen] = useState(false);
  const [gsRestoreResult, setGsRestoreResult] = useState<any | null>(null);

  // Auto-sync Google Sheet URL & Key to localStorage
  useEffect(() => {
    localStorage.setItem("droplet_class_gs_url", googleSheetUrl);
  }, [googleSheetUrl]);

  useEffect(() => {
    localStorage.setItem("droplet_class_gs_secret", googleSheetSecretKey);
  }, [googleSheetSecretKey]);

  const handleSaveToGoogleSheet = async () => {
    if (!googleSheetUrl.trim()) {
      setGoogleSheetErrorMessage("구글시트 Web App URL을 입력해주세요.");
      return;
    }
    if (!googleSheetSecretKey.trim()) {
      setGoogleSheetErrorMessage("Secret Key를 입력해주세요.");
      return;
    }

    setIsGoogleSheetSaving(true);
    setGoogleSheetErrorMessage(null);
    setGoogleSheetSuccessMessage(null);
    setGsRestoreResult(null);

    try {
      const resp = await fetch("/api/admin/google-sheet/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminId: user.id,
          webAppUrl: googleSheetUrl.trim(),
          secretKey: googleSheetSecretKey.trim()
        })
      });

      const data = await resp.json();
      if (!resp.ok || !data.success) {
        throw new Error(data.error || "구글시트 백업 중 문제가 발생했어요.");
      }

      setGoogleSheetSuccessMessage("구글시트 백업이 완료되었어요.");
    } catch (err: any) {
      setGoogleSheetErrorMessage(err.message || "구글시트 백업 중 문제가 발생했어요.");
    } finally {
      setIsGoogleSheetSaving(false);
    }
  };

  const handleLoadFromGoogleSheet = async () => {
    if (!googleSheetUrl.trim() || !googleSheetSecretKey.trim()) {
      alert("Google Apps Script URL과 Secret Key를 입력해주세요.");
      return;
    }

    setIsGoogleSheetLoading(true);
    setGoogleSheetErrorMessage(null);
    setGoogleSheetSuccessMessage(null);
    setLoadedGoogleSheetBackup(null);
    setGoogleSheetLoadedTime(null);
    setGsRestoreResult(null);

    try {
      const resp = await fetch("/api/admin/google-sheet/load", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminId: user.id,
          webAppUrl: googleSheetUrl.trim(),
          secretKey: googleSheetSecretKey.trim()
        })
      });

      const data = await resp.json();
      if (!resp.ok || !data.success) {
        throw new Error(data.error || "구글시트 백업 불러오기 중 문제가 발생했어요.");
      }

      if (!data.backupPayload || !data.backupPayload.data) {
        throw new Error("올바른 백업 파일 형식이 아니거나 데이터가 존재하지 않습니다.");
      }

      setLoadedGoogleSheetBackup(data.backupPayload);
      setGoogleSheetLoadedTime(data.backupPayload.backupCreatedAtKST || data.backupPayload.backupCreatedAt || getKSTDisplayString());
      setGoogleSheetSuccessMessage("구글시트 백업 데이터를 불러왔어요. 미리보기를 확인해주세요.");
      alert("구글시트 백업 데이터를 성공적으로 불러왔습니다. 하단의 미리보기를 확인하고 '최종 데이터 적용하기'를 눌러주세요.");
    } catch (err: any) {
      console.error("Google Sheet Load Error:", err);
      let errorMsg = err.message || "구글시트 백업 불러오기 중 문제가 발생했어요.";
      if (errorMsg.includes("Secret Key") || errorMsg.includes("비밀키") || errorMsg.includes("보안") || errorMsg.includes("인증") || errorMsg.includes("일치하지") || errorMsg.includes("Secret") || errorMsg.includes("secret")) {
        errorMsg = "보안 인증키가 일치하지 않습니다.";
      } else if (errorMsg.includes("no backup") || errorMsg.includes("백업 없음") || errorMsg.includes("데이터가 없습니다")) {
        errorMsg = "구글 시트에 백업된 데이터가 없습니다.";
      }
      setGoogleSheetErrorMessage(errorMsg);
      alert(errorMsg);
    } finally {
      setIsGoogleSheetLoading(false);
    }
  };

  const handleApplyGoogleSheetBackup = async () => {
    if (!loadedGoogleSheetBackup) return;
    setIsGoogleSheetApplying(true);
    setGsRestoreConfirmOpen(false);
    setGoogleSheetErrorMessage(null);
    setGoogleSheetSuccessMessage(null);

    try {
      const resp = await fetch("/api/admin/server-state/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminId: user.id,
          backupPayload: loadedGoogleSheetBackup,
          selectedScope: selectedScopes
        })
      });

      const data = await resp.json();
      if (!resp.ok || !data.success) {
        throw new Error(data.error || "구글시트 백업 데이터 적용 중 문제가 발생했어요. 파일 내용을 확인해주세요.");
      }

      setGsRestoreResult(data.stats);
      setLoadedGoogleSheetBackup(null);

      // Successfully applied! Reload states
      fetchStudents(true);
      fetchAdminNotices();
      fetchClassroomSettings();
    } catch (err: any) {
      setGoogleSheetErrorMessage(err.message || "구글시트 백업 적용 중 오류가 발생했습니다.");
    } finally {
      setIsGoogleSheetApplying(false);
    }
  };

  const getKSTFilename = () => {
    const now = new Date();
    const kstOffset = 9 * 60; // UTC +9
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const kstTime = new Date(utc + kstOffset * 60000);
    
    const yyyy = kstTime.getFullYear();
    const mm = String(kstTime.getMonth() + 1).padStart(2, '0');
    const dd = String(kstTime.getDate()).padStart(2, '0');
    const hh = String(kstTime.getHours()).padStart(2, '0');
    const min = String(kstTime.getMinutes()).padStart(2, '0');
    
    return `classroom_backup_${yyyy}-${mm}-${dd}_${hh}-${min}.json`;
  };

  const getKSTDisplayString = () => {
    const now = new Date();
    const kstOffset = 9 * 60; // UTC +9
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const kstTime = new Date(utc + kstOffset * 60000);
    
    const yyyy = kstTime.getFullYear();
    const mm = String(kstTime.getMonth() + 1).padStart(2, '0');
    const dd = String(kstTime.getDate()).padStart(2, '0');
    const hh = String(kstTime.getHours()).padStart(2, '0');
    const min = String(kstTime.getMinutes()).padStart(2, '0');
    const ss = String(kstTime.getSeconds()).padStart(2, '0');
    
    return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
  };

  const handleExportBackup = async () => {
    setIsExportingBackup(true);
    setBackupErrorMessage(null);
    try {
      const resp = await fetch(`/api/admin/server-state/backup?adminId=${user.id}`);
      if (!resp.ok) {
        throw new Error("서버 상태 백업 파일을 가져오지 못했습니다.");
      }
      const data = await resp.json();
      
      const kstName = getKSTFilename();
      const jsonString = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonString], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = kstName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setBackupErrorMessage(err.message || "백업 생성 도중 오류가 발생했습니다.");
    } finally {
      setIsExportingBackup(false);
    }
  };

  const handleBackupFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    setBackupErrorMessage(null);
    setBackupRestoreResult(null);
    setUploadedBackupPayload(null);
    
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset the input value so the same file can be uploaded again if needed
    e.target.value = "";

    // 1. Check file extension
    if (!file.name.toLowerCase().endsWith(".json")) {
      setBackupErrorMessage("JSON 백업 파일만 업로드할 수 있어요.");
      return;
    }

    try {
      // Read text content using file.text() directly (no fetch, no URL requests)
      const text = await file.text();
      const trimmed = text.trim();

      // Developer logs for tracking
      console.log("[백업 업로드] 파일명:", file.name);
      console.log("[백업 업로드] 파일 타입:", file.type);
      console.log("[백업 업로드] 파일 크기:", file.size);
      console.log("[백업 업로드] 텍스트 시작:", trimmed.slice(0, 50));

      // 2. Empty check
      if (!trimmed) {
        setBackupErrorMessage("백업 파일이 비어 있어요.");
        return;
      }

      // 3. HTML detection check
      if (
        trimmed.startsWith("<") ||
        trimmed.startsWith("<!DOCTYPE") ||
        trimmed.toLowerCase().includes("<html")
      ) {
        setBackupErrorMessage("JSON 백업 파일이 아니라 HTML 파일이 업로드되었어요. 올바른 .json 백업 파일을 선택해주세요.");
        return;
      }

      // 4. JSON parsing verification
      let parsed: any;
      try {
        parsed = JSON.parse(trimmed);
      } catch (err) {
        setBackupErrorMessage("JSON 형식이 올바르지 않아요. 백업 파일 내용을 확인해주세요.");
        return;
      }

      // 5. Structure & version verification
      if (!parsed.backupVersion) {
        setBackupErrorMessage("백업 버전 정보가 없는 파일이에요. 적용할 수 없습니다.");
        return;
      }

      if (!parsed.data) {
        setBackupErrorMessage("올바른 백업 파일 형식이 아니에요.");
        return;
      }

      // If all checks pass, show the preview
      setUploadedBackupPayload(parsed);
    } catch (err: any) {
      setBackupErrorMessage("파일을 읽어들이는 도중 오류가 발생했습니다.");
    }
  };

  const handleApplyBackup = async () => {
    if (!uploadedBackupPayload) return;
    setIsRestoringBackup(true);
    setRestoreConfirmOpen(false);
    setBackupErrorMessage(null);
    try {
      const resp = await fetch("/api/admin/server-state/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminId: user.id,
          backupPayload: uploadedBackupPayload,
          selectedScope: selectedScopes
        })
      });
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        throw new Error(data.error || "백업 데이터 적용 중 문제가 발생했어요. 파일 내용을 확인해주세요.");
      }
      
      setBackupRestoreResult(data.stats);
      setUploadedBackupPayload(null);
      
      // Successfully applied! Reload states
      fetchStudents(true);
      fetchAdminNotices();
      fetchClassroomSettings();
    } catch (err: any) {
      setBackupErrorMessage(err.message || "백업 복원 도중 오류가 발생했습니다.");
    } finally {
      setIsRestoringBackup(false);
    }
  };

  // Monthly customizable Gifticons variables
  const [adminGifticons, setAdminGifticons] = useState<any[]>([]);
  const [updatingGifts, setUpdatingGifts] = useState(false);
  const [giftActionMessage, setGiftActionMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Special packages state
  const [packagesState, setPackagesState] = useState<Record<string, boolean>>({
    sanrio_pastel: false,
    summer: false
  });
  const [updatingPackages, setUpdatingPackages] = useState(false);

  // Interactive Blueprint tab states
  const [bpColor, setBpColor] = useState<"blue" | "pink" | "yellow" | "green" | "purple" | "rainbow">("blue");
  const [bpOpacity, setBpOpacity] = useState<number>(0.3);
  const [bpGridColor, setBpGridColor] = useState<"slate" | "red" | "sky" | "indigo">("slate");
  const [bpShowMinorGrid, setBpShowMinorGrid] = useState<boolean>(true);
  const [bpHoverCoords, setBpHoverCoords] = useState<{ x: number; y: number } | null>(null);

  const fetchPackages = async () => {
    try {
      const resp = await fetch("/api/shop/packages");
      if (resp.ok) {
        const data = await resp.json();
        setPackagesState(data.packages || { sanrio_pastel: false, summer: false });
      }
    } catch (e) {
      console.error("Failed to load packages state", e);
    }
  };

  const handleTogglePackage = async (packageId: string, currentStatus: boolean) => {
    setUpdatingPackages(true);
    setGiftActionMessage(null);
    try {
      const resp = await fetch("/api/admin/toggle-package", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId, isActive: !currentStatus })
      });
      const data = await resp.json();
      if (resp.ok && data.success) {
        setPackagesState(data.packages);
        setGiftActionMessage({
          text: `🎉 ${packageId === "sanrio_pastel" ? "산리오풍 파스텔 패키지" : "시원한 여름 패키지"} 판매 상태를 ${!currentStatus ? "ON (판매 진행중)" : "OFF (판매 종료)"}으로 업데이트했습니다!`,
          type: "success"
        });
        setTimeout(() => setGiftActionMessage(null), 5000);
      } else {
        throw new Error(data.error || "패키지 가동 상태 업데이트 실패");
      }
    } catch (err: any) {
      setGiftActionMessage({ text: err.message || "오류가 발생했습니다.", type: "error" });
    } finally {
      setUpdatingPackages(false);
    }
  };

  const fetchAdminGifticons = async () => {
    try {
      const resp = await fetch("/api/gifticons");
      if (resp.ok) {
        const data = await resp.json();
        setAdminGifticons(data.gifticons || []);
      }
    } catch (e) {
      console.error("Failed to load admin gifticons config", e);
    }
  };

  const handleSaveGifticonsConfig = async () => {
    setUpdatingGifts(true);
    setGiftActionMessage(null);
    try {
      const resp = await fetch("/api/admin/update-gifticons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId: user.id, gifticons: adminGifticons })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "변경사항을 반영하지 못했습니다.");
      }
      setGiftActionMessage({ text: data.message || "기프티콘 보급 설정이 완료되었습니다.", type: "success" });
      setAdminGifticons(data.gifticons || []);
    } catch (err: any) {
      setGiftActionMessage({ text: err.message || "셋팅 변경 중 오류가 발생했습니다.", type: "error" });
    } finally {
      setUpdatingGifts(false);
    }
  };

  // 1. Initial State Sync
  const syncAdminState = async (overrideGameType?: "bingo_5x5" | "bingo_4x4" | "omok") => {
    try {
      const gType = overrideGameType || selectedGameRef.current;
      if (gType === "omok") {
        fetchAdminOmokRooms();
        return;
      }
      const resp = await fetch(`/api/rooms/active?gameType=${gType}`);
      const data = await resp.json();
      
      if (data.room) {
        setActiveRoom(data.room);
        
        // Fetch detailed room metrics
        const statusResp = await fetch(`/api/rooms/status?roomId=${data.room.id}&studentId=${user.id}`);
        if (statusResp.ok) {
          const sData = await statusResp.json();
          setRoomPlayers(sData.players || []);
          setRoomCalls(sData.calls || []);
          setRoomWinners(sData.winners || []);
          setRoomCards(sData.cards || []);
        }
      } else {
        setActiveRoom(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Sync / fetch all students for administrative control
  const fetchStudents = async (isBackgroundLoad = false) => {
    if (!isBackgroundLoad) {
      setLoadingStudents(true);
    }
    try {
      const resp = await fetch(`/api/admin/list-students?adminId=${user.id}`);
      if (resp.ok) {
        const data = await resp.json();
        if (data.success && data.students) {
          setStudents(data.students);
          
          setEditingPoints(prev => {
            const next = { ...prev };
            data.students.forEach((s: Student) => {
              const inputEl = document.getElementById(`student-points-input-${s.id}`);
              const isFocused = document.activeElement === inputEl;
              if (!isFocused && (!isBackgroundLoad || typeof next[s.id] === "undefined")) {
                next[s.id] = s.points;
              }
            });
            return next;
          });

          setEditingRoles(prev => {
            const next = { ...prev };
            data.students.forEach((s: Student) => {
              const selectEl = document.getElementById(`student-role-select-${s.id}`);
              const isFocused = document.activeElement === selectEl;
              if (!isFocused && (!isBackgroundLoad || typeof next[s.id] === "undefined")) {
                next[s.id] = s.role;
              }
            });
            return next;
          });

          setEditingGroups(prev => {
            const next = { ...prev };
            data.students.forEach((s: Student) => {
              const selectEl = document.getElementById(`student-group-select-${s.id}`);
              const isFocused = document.activeElement === selectEl;
              if (!isFocused && (!isBackgroundLoad || typeof next[s.id] === "undefined")) {
                next[s.id] = s.group_name || "미분류";
              }
            });
            return next;
          });
        }
      }
    } catch (e) {
      console.error("Failed to fetch students in admin panel", e);
    } finally {
        if (!isBackgroundLoad) {
          setLoadingStudents(false);
        }
      }
    };

    // Fetch list of hourly/periodic backups
    const fetchBackups = async () => {
      setLoadingBackups(true);
      try {
        const resp = await fetch(`/api/admin/backups/list?adminId=${user.id}`);
        if (!resp.ok) throw new Error("백업 목록을 가져오지 못했습니다.");
        const data = await resp.json();
        if (data.success) {
          setBackups(data.backups || []);
        }
      } catch (err: any) {
        console.error(err);
      } finally {
        setLoadingBackups(false);
      }
    };

    // Trigger manual backup
    const handleCreateManualBackup = async () => {
      try {
        const resp = await fetch("/api/admin/backups/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ adminId: user.id })
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error);
        
        setAdminActionMessage({
          text: "현재 수강생 세부 정보를 안전하게 단독 백업 파일로 작성하였습니다!",
          type: "success"
        });
        fetchBackups();
      } catch (err: any) {
        alert("백업 중 오류가 발생했습니다: " + err.message);
      }
    };

    // Restore database state from backup
    const handleRestoreBackup = async (backupId: string, timestamp: string) => {
      const displayTime = new Date(timestamp).toLocaleString("ko-KR");
      if (!confirm(`⚠️ 정말로 [${displayTime}] 백업본으로 전체 수강생 데이터를 교체하시겠습니까?\n현재 활성화된 모든 학생 정보가 교체됩니다.\n(선생님의 로그인 권한은 안전하게 보장됩니다.)`)) {
        return;
      }
      
      try {
        const resp = await fetch("/api/admin/backups/restore", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ adminId: user.id, backupId })
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || "복원에 실패했습니다.");
        
        setAdminActionMessage({
          text: `성공적으로 지정된 백업 시점(${displayTime})의 데이터 복설이 완료되었습니다! (복구 완료: ${data.studentCount}명)`,
          type: "success"
        });
        
        // Sync student data state in React immediately
        fetchStudents();
      } catch (err: any) {
        alert("복원 중 오류가 발생했습니다: " + err.message);
      }
    };

    // Delete backup manually
    const handleDeleteBackup = async (backupId: string) => {
      if (!confirm("이 학급 데이터 백업본을 영구 삭제하시겠습니까? 복원할 수 없게 됩니다.")) {
        return;
      }
      try {
        const resp = await fetch("/api/admin/backups/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ adminId: user.id, backupId })
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || "삭제에 실패했습니다.");
        
        setAdminActionMessage({
          text: "지정된 백업 버전을 클라우드 상에서 원천 삭제 조치하였습니다.",
          type: "success"
        });
        fetchBackups();
      } catch (err: any) {
        alert("백업 이력 삭제 실패: " + err.message);
      }
    };

  // CSV/TXT Batch Download action (Excel compatible with UTF-8 BOM)
  const downloadData = () => {
    if (students.length === 0) return;
    
    // Define columns
    const headers = [
      "id", "login_id", "nickname", "points", "role", "pin_hash", "character_id", "group_name",
      "droplet_color_key", "droplet_color_name", "droplet_color_value",
      "droplet_color_gradient_from", "droplet_color_gradient_to", "droplet_color_rarity",
      "equipped_hat", "equipped_glass", "equipped_body", "equipped_face", "equipped_custom"
    ];
    
    const csvRows = [headers.join(",")];
    
    students.forEach(std => {
      const row = [
        std.id || "",
        std.login_id || std.nickname || "",
        std.nickname || "",
        std.points ?? 200,
        std.role || "student",
        std.pin_hash || "",
        std.character_id ?? 1,
        std.group_name || "미분류",
        std.droplet_color_key || "",
        std.droplet_color_name || "",
        std.droplet_color_value || "",
        std.droplet_color_gradient_from || "",
        std.droplet_color_gradient_to || "",
        std.droplet_color_rarity || "",
        std.equipped_items?.hat || "",
        std.equipped_items?.glass || "",
        std.equipped_items?.body || "",
        std.equipped_items?.face || "",
        std.equipped_items?.custom || ""
      ];
      
      const escapedRow = row.map(v => {
        const s = String(v).replace(/"/g, '""');
        return s.includes(",") || s.includes("\n") || s.includes('"') ? `"${s}"` : s;
      });
      csvRows.push(escapedRow.join(","));
    });
    
    const csvString = "\uFEFF" + csvRows.join("\r\n"); // UTF-8 BOM
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `droplet_class_members_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // CSV/TXT Parsing
  const handleCsvUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split(/\r?\n/).filter(line => line.trim() !== "");
        if (lines.length < 2) {
          throw new Error("데이터 형식이 어긋납니다. 데이터가 충분하지 않습니다.");
        }

        const headers = lines[0].split(",").map(h => h.trim().replace(/^"|"$/g, ""));
        const parsedStudents: Student[] = [];

        for (let i = 1; i < lines.length; i++) {
          const line = lines[i];
          let values: string[] = [];
          let insideQuote = false;
          let currentVal = "";
          
          for (let j = 0; j < line.length; j++) {
            const char = line[j];
            if (char === '"') {
              insideQuote = !insideQuote;
            } else if (char === ',' && !insideQuote) {
              values.push(currentVal.trim().replace(/^"|"$/g, ""));
              currentVal = "";
            } else {
              currentVal += char;
            }
          }
          values.push(currentVal.trim().replace(/^"|"$/g, ""));

          const getVal = (headerName: string): string => {
            const index = headers.indexOf(headerName);
            return index !== -1 && values[index] !== undefined ? values[index] : "";
          };

          const id = getVal("id");
          const nickname = getVal("nickname");
          if (!nickname) continue;

          const login_id = getVal("login_id") || getVal("nickname") || nickname;
          const points = Number(getVal("points") || "200");
          const role = (getVal("role") === "admin" ? "admin" : "student") as any;
          const pin_hash = getVal("pin_hash");
          const character_id = Number(getVal("character_id") || "1");
          const group_name = getVal("group_name") || "미분류";

          const droplet_color_key = getVal("droplet_color_key") || "sky_blue";
          const droplet_color_name = getVal("droplet_color_name") || "하늘방울";
          const droplet_color_value = getVal("droplet_color_value") || "#7DD3FC";
          const droplet_color_gradient_from = getVal("droplet_color_gradient_from") || "#BAE6FD";
          const droplet_color_gradient_to = getVal("droplet_color_gradient_to") || "#38BDF8";
          const droplet_color_rarity = getVal("droplet_color_rarity") || "common";

          const hat = getVal("equipped_hat");
          const glass = getVal("equipped_glass");
          const body = getVal("equipped_body");
          const face = getVal("equipped_face");
          const custom = getVal("equipped_custom");

          const equipped_items: Record<string, string> = {};
          if (hat) equipped_items.hat = hat;
          if (glass) equipped_items.glass = glass;
          if (body) equipped_items.body = body;
          if (face) equipped_items.face = face;
          if (custom) equipped_items.custom = custom;

          parsedStudents.push({
            id,
            login_id,
            nickname,
            points,
            role,
            pin_hash,
            character_id,
            status: "active",
            created_at: new Date().toISOString(),
            last_login_date: new Date().toISOString().slice(0, 10),
            equipped_items,
            group_name,
            droplet_color_key,
            droplet_color_name,
            droplet_color_value,
            droplet_color_gradient_from,
            droplet_color_gradient_to,
            droplet_color_rarity
          });
        }

        setPendingStudents(parsedStudents);
        setUploadError(null);
      } catch (err: any) {
        setUploadError(err.message || "파일 해석 중 오류가 발생했습니다.");
        setPendingStudents(null);
      }
    };
    reader.readAsText(file);
  };

  // Bulk Apply
  const applyUploadedStudents = async () => {
    if (!pendingStudents || pendingStudents.length === 0) return;

    setApplyingUpload(true);
    setUploadError(null);
    try {
      const resp = await fetch("/api/admin/bulk-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminId: user.id,
          studentsData: pendingStudents
        })
      });
      
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "일괄 적용에 실패했습니다.");
      }

      setStudents(data.students);
      setPendingStudents(null);
      
      const pMap: Record<string, number> = {};
      const rMap: Record<string, "student" | "admin"> = {};
      const gMap: Record<string, string> = {};
      data.students.forEach((s: Student) => {
        pMap[s.id] = s.points;
        rMap[s.id] = s.role;
        gMap[s.id] = s.group_name || "미분류";
      });
      setEditingPoints(pMap);
      setEditingRoles(rMap);
      setEditingGroups(gMap);

      setAdminActionMessage({
        text: `학급 구성원 ${data.students.length}명의 데이터가 성공적으로 갱신 적용되었습니다!`,
        type: "success"
      });
      
      const fileInput = document.getElementById("csv-file-upload-input") as HTMLInputElement;
      if (fileInput) fileInput.value = "";
      
    } catch (err: any) {
      setUploadError(err.message || "데이터 일괄 대입 중 오류가 발생했습니다.");
    } finally {
      setApplyingUpload(false);
    }
  };

  // Submit student updates (points and role)
  const handleUpdateStudent = async (targetStudentId: string) => {
    const pointsVal = editingPoints[targetStudentId];
    const roleVal = editingRoles[targetStudentId];
    
    const stdObj = students.find(s => s.id === targetStudentId);
    const groupVal = editingGroups[targetStudentId] || (stdObj ? stdObj.group_name : "미분류") || "미분류";
    
    if (typeof pointsVal === "undefined" || !roleVal) return;

    setSavingStudentId(targetStudentId);
    setAdminActionMessage(null);
    try {
      const resp = await fetch("/api/admin/update-student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminId: user.id,
          targetStudentId,
          points: Number(pointsVal),
          role: roleVal,
          group_name: groupVal
        })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "수정에 실패했습니다.");
      }

      setStudents(data.students);
      // Update our mapping state in case they were recalculated
      const pMap: Record<string, number> = {};
      const rMap: Record<string, "student" | "admin"> = {};
      const gMap: Record<string, string> = {};
      data.students.forEach((s: Student) => {
        pMap[s.id] = s.points;
        rMap[s.id] = s.role;
        gMap[s.id] = s.group_name || "미분류";
      });
      setEditingPoints(pMap);
      setEditingRoles(rMap);
      setEditingGroups(gMap);

      setAdminActionMessage({
        text: `회원 정보가 성공적으로 변경되었습니다.`,
        type: "success"
      });
      setTimeout(() => setAdminActionMessage(null), 4000);
    } catch (err: any) {
      setAdminActionMessage({
        text: err.message || "오류가 발생했습니다.",
        type: "error"
      });
    } finally {
      setSavingStudentId(null);
    }
  };

  const handleDeleteStudent = async (targetStudentId: string, nickname: string) => {
    if (!confirm(`💣 정말로 [${nickname}] 회원을 영구 삭제하시겠습니까?\n삭제할 경우 해당 계정은 완전히 제거되며, 다시 새로 가입해야 합니다.\n이 작업은 복구가 불가능합니다!`)) {
      return;
    }

    setSavingStudentId(targetStudentId);
    setAdminActionMessage(null);
    try {
      const resp = await fetch("/api/admin/delete-student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminId: user.id,
          targetStudentId
        })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "삭제에 실패했습니다.");
      }

      setStudents(data.students);
      // Clean target point/role maps
      setEditingPoints(prev => {
        const next = { ...prev };
        delete next[targetStudentId];
        return next;
      });
      setEditingRoles(prev => {
        const next = { ...prev };
        delete next[targetStudentId];
        return next;
      });
      setManagingStudentId(null);

      setAdminActionMessage({
        text: `[${nickname}] 회원이 완전히 제거되었습니다.`,
        type: "success"
      });
      setTimeout(() => setAdminActionMessage(null), 4000);
    } catch (err: any) {
      setAdminActionMessage({
        text: err.message || "오류가 발생했습니다.",
        type: "error"
      });
    } finally {
      setSavingStudentId(null);
    }
  };

  const handleResetStudent = async (targetStudentId: string, nickname: string) => {
    if (!confirm(`🔄 정말로 [${nickname}] 학생의 보유 포인트와 구매한 아이템 목록을 모두 초기화(리셋)하시겠습니까?\n닉네임과 로그인 PIN번호 등의 계정 정보는 안전하게 유지됩니다.`)) {
      return;
    }

    setSavingStudentId(targetStudentId);
    setAdminActionMessage(null);
    try {
      const resp = await fetch("/api/admin/reset-student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminId: user.id,
          targetStudentId
        })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "초기화에 실패했습니다.");
      }

      setStudents(data.students);
      if (data.student) {
        // Reset the point state map
        setEditingPoints(prev => ({ ...prev, [targetStudentId]: data.student.points }));
        setEditingRoles(prev => ({ ...prev, [targetStudentId]: data.student.role }));
      }
      setManagingStudentId(null);

      setAdminActionMessage({
        text: `[${nickname}] 학생의 포인트(200P) 및 보유 아이템 목록이 초기화되었습니다.`,
        type: "success"
      });
      setTimeout(() => setAdminActionMessage(null), 4000);
    } catch (err: any) {
      setAdminActionMessage({
        text: err.message || "오류가 발생했습니다.",
        type: "error"
      });
    } finally {
      setSavingStudentId(null);
    }
  };

  const fetchSuggestions = async () => {
    setLoadingSuggestions(true);
    try {
      const r1 = await fetch("/api/suggestions/list");
      const d1 = await r1.json();
      if (d1.success) setMessages(d1.list || []);

      const r2 = await fetch("/api/suggestions/outfit-designs");
      const d2 = await r2.json();
      if (d2.success) setStudentDesigns(d2.list || []);

      const r3 = await fetch("/api/admin/blueprint-templates");
      const d3 = await r3.json();
      if (d3.success) setBlueprintDrafts(d3.list || []);
    } catch (err) {
      console.error("Error fetching suggestions:", err);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const handleCheckMessage = async (suggestionId: string) => {
    try {
      const res = await fetch("/api/suggestions/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ suggestionId, adminId: user.id })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessages(prev => prev.map(m => m.suggestionId === suggestionId ? { ...m, isChecked: true } : m));
      } else {
        alert(data.error || "오류가 발생했습니다.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCheckCostume = async (designId: string) => {
    try {
      const res = await fetch("/api/suggestions/outfit-designs/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ designId, adminId: user.id })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStudentDesigns(prev => prev.map(d => d.designId === designId ? { ...d, isChecked: true } : d));
      } else {
        alert(data.error || "오류가 발생했습니다.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBlueprintFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "image/png") {
      setBlueprintsStatusMsg({ text: "기초 규격 도안은 PNG 파일만 업로드할 수 있습니다.", type: "error" });
      return;
    }
    setNewBlueprintFile(file);
    if (!newBlueprintName) {
      setNewBlueprintName(file.name);
    }
    const reader = new FileReader();
    reader.onload = () => {
      setNewBlueprintBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleBlueprintSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlueprintBase64) {
      setBlueprintsStatusMsg({ text: "업로드할 이미지를 선택해주세요.", type: "error" });
      return;
    }
    setUploadingBlueprint(true);
    setBlueprintsStatusMsg(null);
    try {
      const res = await fetch("/api/admin/blueprint-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminId: user.id,
          fileName: newBlueprintName || "blueprint.png",
          fileUrl: newBlueprintBase64
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setBlueprintsStatusMsg({ text: "기초 도안(.png)이 성공적으로 업로드되었습니다!", type: "success" });
        setNewBlueprintFile(null);
        setNewBlueprintBase64(null);
        setNewBlueprintName("");
        fetchSuggestions();
      } else {
        setBlueprintsStatusMsg({ text: data.error || "업로드 실패", type: "error" });
      }
    } catch (err) {
      setBlueprintsStatusMsg({ text: "통신 중 오류가 발생했습니다.", type: "error" });
    } finally {
      setUploadingBlueprint(false);
    }
  };

  const handleDeleteBlueprint = async (templateId: string) => {
    if (!confirm("정말로 이 기초 의상 도안을 삭제하시겠습니까?")) return;
    try {
      const res = await fetch(`/api/admin/blueprint-templates/${templateId}?adminId=${user.id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setBlueprintsStatusMsg({ text: "성공적으로 삭제되었습니다.", type: "success" });
        fetchSuggestions();
      } else {
        setBlueprintsStatusMsg({ text: data.error || "삭제에 실패했습니다.", type: "error" });
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    syncAdminState();
    fetchStudents();
    fetchAdminGifticons();
    fetchPackages();
    fetchBackups();
    fetchClassroomSettings();
    
    // Poll admin panel details and student point directories every 2 seconds for teachers
    // (Rule: "폴링을 써야 한다면 권장 주기: 관리자 화면: 2초")
    const timerId = setInterval(() => {
      syncAdminState();
      fetchStudents(true);
    }, 2000);
    return () => clearInterval(timerId);
  }, []);

  useEffect(() => {
    if (activeTab === "suggestion") {
      fetchSuggestions();
    }
    if (activeTab === "plaza") {
      fetchPlazaAdminData();
    }
  }, [activeTab]);

  // 2. Room creation click handler
  const handleCreateRoom = async (e: any) => {
    e.preventDefault();
    if (roomTitle.trim() === "") {
      setErrorHeader("수업 주제 일람을 알맞게 입력해주세요.");
      return;
    }

    setSubmitting(true);
    setErrorHeader(null);

    try {
      const resp = await fetch("/api/rooms/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: roomTitle,
          include_admin: includeAdmin,
          studentId: user.id,
          gameType: roomGameType
        })
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "수업방 개설 실패");
      }

      setRoomTitle("");
      setIncludeAdmin(false);
      setSelectedGameToManage(roomGameType);
      setActiveRoom(data.room);
      syncAdminState(roomGameType);
    } catch (err: any) {
      setErrorHeader(err.message || "방 만들기 실패!");
    } finally {
      setSubmitting(false);
    }
  };

  // 3. Status changes (card board stage)
  const handleSetStatus = async (status: 'card' | 'ended') => {
    if (!activeRoom) return;
    try {
      const resp = await fetch("/api/rooms/change-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: activeRoom.id,
          studentId: user.id,
          status
        })
      });
      if (resp.ok) {
        syncAdminState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 4. Start play phase
  const handleStartGame = async () => {
    if (!activeRoom) return;
    try {
      const resp = await fetch("/api/rooms/start-game", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: activeRoom.id,
          studentId: user.id
        })
      });

      const data = await resp.json();
      if (!resp.ok) {
        alert(data.error || "게임 시작 불가");
        return;
      }
      
      syncAdminState();
    } catch (err) {
      console.error(err);
    }
  };

  // 5. Force randomize turn
  const handleRandomTurn = async () => {
    if (!activeRoom) return;
    try {
      const resp = await fetch("/api/rooms/random-turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: activeRoom.id,
          studentId: user.id
        })
      });
      const data = await resp.json();
      if (!resp.ok) {
        alert(data.error || "에러!");
        return;
      }
      syncAdminState();
    } catch (err) {
      console.error(err);
    }
  };

  // 6. Force close ended
  const handleForceEnd = async () => {
    if (!activeRoom) return;
    if (!confirm("정말로 현재 게임을 강제 중단 및 종료하시겠습니까? 기록이 저장됩니다.")) {
      return;
    }

    try {
      const resp = await fetch("/api/rooms/force-end", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: activeRoom.id,
          studentId: user.id
        })
      });
      if (resp.ok) {
        syncAdminState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Redirect if non-admin
  if (!isAdmin) {
    return (
      <div id={id || "error_admin_panel"} className="max-w-md mx-auto py-12 text-center space-y-4">
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl flex flex-col items-center">
          <ShieldAlert className="w-14 h-14 text-rose-500 mb-2" />
          <h4 className="font-bold text-lg font-display">접근 권한이 없습니다!</h4>
          <p className="text-xs text-rose-600 mt-1">
            이 메뉴는 선생님(role = 'admin') 계정 전용 관리창입니다.
            일반 학생 계정은 여기에 오시면 안 됩니다.
          </p>
        </div>
        <Button variant="primary" onClick={() => onNavigate("home")} className="w-full">
          로비 화면으로 복귀
        </Button>
      </div>
    );
  }

  if (loading) {
    return (
      <div id="loader_admin" className="flex-1 flex flex-col items-center justify-center py-20">
        <RefreshCw className="w-10 h-10 text-rose-500 animate-spin mb-4" />
        <p className="text-slate-500 font-bold">선생님 교탁 상태판을 튜닝하는 중입니다...</p>
      </div>
    );
  }

  return (
    <div id={id || "admin_hub_view"} className="space-y-6">
      
      {/* 1. Header Navigation bar */}
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => onNavigate("home")}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          <span>로비 가기</span>
        </Button>
        <span className="text-slate-300">|</span>
        <h3 className="text-xl font-bold font-display text-slate-700 flex items-center gap-2">
          <Settings className="w-5 h-5 text-rose-500" />
          <span>선생님의 모임 통제 교탁</span>
        </h3>
      </div>

      {errorHeader && (
        <div className="p-3 bg-rose-50 text-rose-600 border border-rose-100 text-xs font-semibold rounded-xl">
          ⚠️ {errorHeader}
        </div>
      )}

      {/* Admin Tab Menu Custom Bar */}
      <div className="flex border border-slate-200 bg-white p-1 rounded-2xl shadow-sm gap-1">
        <button
          id="btn-tab-game"
          type="button"
          onClick={() => setActiveTab("game")}
          className={`flex-1 py-3 text-center rounded-xl text-sm font-bold transition-all cursor-pointer ${
            activeTab === "game"
              ? "bg-[#FFEAE9] text-rose-600 shadow-sm font-extrabold"
              : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          🎮 게임설정
        </button>
        <button
          id="btn-tab-member"
          type="button"
          onClick={() => setActiveTab("member")}
          className={`flex-1 py-3 text-center rounded-xl text-sm font-bold transition-all cursor-pointer ${
            activeTab === "member"
              ? "bg-indigo-50 text-indigo-600 shadow-sm font-extrabold"
              : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          👥 회원관리
        </button>
        <button
          id="btn-tab-shop"
          type="button"
          onClick={() => setActiveTab("shop")}
          className={`flex-1 py-3 text-center rounded-xl text-sm font-bold transition-all cursor-pointer ${
            activeTab === "shop"
              ? "bg-amber-50 text-amber-700 shadow-sm font-extrabold"
              : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          🎫 상점관리
        </button>
         <button
          id="btn-tab-blueprint"
          type="button"
          onClick={() => setActiveTab("blueprint")}
          className={`flex-1 py-3 text-center rounded-xl text-sm font-bold transition-all cursor-pointer ${
            activeTab === "blueprint"
              ? "bg-emerald-50 text-emerald-700 shadow-sm font-extrabold"
              : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          📐 블루프린트
        </button>
        <button
          id="btn-tab-suggestion"
          type="button"
          onClick={() => setActiveTab("suggestion")}
          className={`flex-1 py-3 text-center rounded-xl text-sm font-bold transition-all cursor-pointer ${
            activeTab === "suggestion"
              ? "bg-purple-100/70 text-purple-700 shadow-sm font-extrabold"
              : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          💌 학생소통
        </button>
        <button
          id="btn-tab-plaza"
          type="button"
          onClick={() => setActiveTab("plaza")}
          className={`flex-1 py-3 text-center rounded-xl text-sm font-bold transition-all cursor-pointer ${
            activeTab === "plaza"
              ? "bg-sky-50 text-sky-700 shadow-sm font-extrabold"
              : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          🎪 광장관리
        </button>
      </div>

      {activeTab === "game" && (
        <div className="space-y-4">
          <Card variant="white" className="p-4 border border-[#E8E6D9] text-left">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[#5A5A40]">🎮 관리할 게임 선택:</span>
              <select
                id="select-game-to-manage"
                value={selectedGameToManage}
                onChange={(e) => setSelectedGameToManage(e.target.value as any)}
                className="bg-white border border-[#E8E6D9] p-1.5 rounded-lg text-xs font-bold text-[#5A5A40] focus:outline-none focus:ring-1 focus:ring-rose-400 cursor-pointer"
              >
                <option value="bingo_5x5">5x5 물방울 빙고게임 관리</option>
                <option value="bingo_4x4">4x4 초고속 스피드 빙고 관리</option>
                <option value="omok">실시간 물방울 오목 (15x15) 관리</option>
                <option value="towers">🏰 단어/상식의 탑 랭킹 관리</option>
                <option value="game_order">🎯 오락실 게임 노출 순서 설정</option>
                <option value="mystery">🔍 추리게임 관리 및 리셋</option>
                <option value="mystery_editor">🕵️ 추리게임 장소 편집기</option>
              </select>
            </div>
          </Card>

          {/* 2. Determine if active room exists */}
          {selectedGameToManage === "omok" ? (
            <div className="space-y-4 animate-fade-in">
              <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl flex items-center justify-between">
                <span className="text-xs text-indigo-800 font-bold flex items-center gap-1.5 leading-none">
                  <Star className="w-4 h-4 text-indigo-500 fill-indigo-500 animate-pulse" />
                  <span>실시간 물방울 오목 대국방 관리 패널에 진입하였습니다.</span>
                </span>
                <Button variant="outline" size="sm" onClick={fetchAdminOmokRooms} className="py-1 px-2 text-xs bg-white text-slate-500">
                  대국목록 갱신 🔄
                </Button>
              </div>

              <Card variant="white" className="p-5 border border-[#E8E6D9] text-left">
                <div className="flex items-center justify-between pb-3 border-b mb-4">
                  <h4 className="text-sm font-black text-[#5A5A40]">🥋 교실 내 실시간 오목방 일람 ({adminOmokRooms.length}개)</h4>
                  <span className="text-[10px] text-slate-400 font-bold">비활성 5분 이상 무진행 방은 자동 관리 처리됩니다.</span>
                </div>

                {loadingOmok ? (
                  <div className="text-center py-8 text-xs text-slate-400 animate-pulse font-bold">
                    실시간 대극실 전선망 수동 동기화 중...
                  </div>
                ) : adminOmokRooms.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400 font-bold col-span-full">
                    현재 개설되어 있거나 진행 중인 교실 오목 대전이 없습니다.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="border-b text-slate-400 font-semibold bg-slate-50/50">
                          <th className="p-2.5">일련번호</th>
                          <th className="p-2.5">흑돌 (방장)</th>
                          <th className="p-2.5">백돌 (도전자)</th>
                          <th className="p-2.5">상태</th>
                          <th className="p-2.5">생성시각</th>
                          <th className="p-2.5 text-right">관리제어</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminOmokRooms.map((rm) => (
                          <tr key={rm.roomId} className="border-b hover:bg-slate-50/50">
                            <td className="p-2.5 font-mono text-[11px] text-slate-500 select-all">{rm.roomId}</td>
                            <td className="p-2.5 font-bold text-slate-700">{rm.creatorNickname}</td>
                            <td className="p-2.5 text-slate-600">{rm.opponentNickname || <span className="text-slate-400 italic">대기 중</span>}</td>
                            <td className="p-2.5">
                              {rm.status === "waiting" && <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-bold">매칭대기</span>}
                              {rm.status === "playing" && <span className="bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded text-[10px] font-bold">⚔️ 대국 중</span>}
                              {rm.status === "finished" && <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold">정산완료</span>}
                              {rm.status === "cancelled" && <span className="bg-red-50 text-red-600 px-2 py-0.5 rounded text-[10px] font-bold">폭파취소</span>}
                            </td>
                            <td className="p-2.5 text-slate-400">{new Date(rm.createdAt).toLocaleTimeString()}</td>
                            <td className="p-2.5 text-right">
                              {rm.status !== "finished" && rm.status !== "cancelled" ? (
                                <Button
                                  variant="pink"
                                  size="sm"
                                  onClick={() => handleDeleteOmokRoom(rm.roomId)}
                                  className="text-[10px] py-1 px-2 shadow-2xs"
                                >
                                  💥 폭파 & 환불
                                </Button>
                              ) : (
                                <span className="text-[10px] text-slate-400 italic">정산 마감됨</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          ) : selectedGameToManage === "towers" ? (
            <div className="space-y-4 animate-fade-in">
              <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex items-center justify-between">
                <span className="text-xs text-amber-800 font-bold flex items-center gap-1.5 leading-none">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500 animate-pulse" />
                  <span>단어의 탑 & 상식의 탑 학급 전적 및 최고기록 관리 패널입니다.</span>
                </span>
                <Button variant="outline" size="sm" onClick={fetchAdminTowerRankings} className="py-1 px-2 text-xs bg-white text-slate-500">
                  기록목록 갱신 🔄
                </Button>
              </div>

              <Card variant="white" className="p-5 border border-[#E8E6D9] text-left">
                <div className="flex items-center justify-between pb-3 border-b mb-4">
                  <h4 className="text-sm font-black text-[#5A5A40]">🏆 타워 게임 최고층 랭킹 리셋 제어</h4>
                  <span className="text-[10px] text-slate-400 font-bold">교사가 매주 금요일마다 랭킹 데이터를 수동으로 지울 수 있습니다.</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                  <Button
                    type="button"
                    onClick={() => resetTowerRankings("word_tower")}
                    className="bg-blue-50 text-blue-700 border border-blue-100 hover:bg-blue-100 text-xs font-bold py-2.5 rounded-xl cursor-pointer"
                  >
                    📝 영어 단어의 탑 랭킹 초기화
                  </Button>
                  <Button
                    type="button"
                    onClick={() => resetTowerRankings("trivia_tower")}
                    className="bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100 text-xs font-bold py-2.5 rounded-xl cursor-pointer"
                  >
                    🧠 교양 상식의 탑 랭킹 초기화
                  </Button>
                  <Button
                    type="button"
                    onClick={() => resetTowerRankings(undefined)}
                    className="bg-rose-50 text-rose-700 border border-rose-100 hover:bg-rose-100 text-xs font-bold py-2.5 rounded-xl cursor-pointer"
                  >
                    💥 두 게임 전체 랭킹 일괄 리셋
                  </Button>
                </div>

                <div className="flex items-center justify-between pb-3 border-b mb-4">
                  <h4 className="text-sm font-black text-[#5A5A40]">📊 학급 전체 학생 타워 정복 기록 일람</h4>
                </div>

                {loadingTowerRankings ? (
                  <div className="text-center py-8 text-xs text-slate-400 animate-pulse font-bold">
                    데이터 센터에서 학생 타워 기록 목록을 동기화하는 중...
                  </div>
                ) : adminTowerRankings.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400 font-bold col-span-full">
                    아직 탑게임에 도전하여 최고기록이 기록된 학생이 없습니다.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="border-b text-slate-400 font-semibold bg-slate-50/50">
                          <th className="p-2.5">학생 이름</th>
                          <th className="p-2.5">게임 종류</th>
                          <th className="p-2.5 text-center">정복 최고층</th>
                          <th className="p-2.5 text-right">달성 시각</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminTowerRankings.map((r, idx) => (
                          <tr key={idx} className="border-b hover:bg-slate-50/50">
                            <td className="p-2.5 font-bold text-slate-700">{r.nickname}</td>
                            <td className="p-2.5">
                              {r.gameType === "word_tower" ? (
                                <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold">📝 단어의 탑</span>
                              ) : (
                                <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-bold">🧠 상식의 탑</span>
                              )}
                            </td>
                            <td className="p-2.5 text-center font-extrabold text-indigo-600">{r.level}층</td>
                            <td className="p-2.5 text-right text-slate-400 text-[10px]">
                              {new Date(r.updatedAt).toLocaleString("ko-KR")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          ) : selectedGameToManage === "game_order" ? (
            <div className="space-y-4 animate-fade-in">
              <div className="bg-purple-50 border border-purple-100 p-4 rounded-2xl flex items-center justify-between">
                <span className="text-xs text-purple-800 font-bold flex items-center gap-1.5 leading-none">
                  <Star className="w-4 h-4 text-purple-500 fill-purple-500 animate-pulse" />
                  <span>오락실 메뉴의 게임 노출 순서를 원하는 대로 변경하는 탭입니다.</span>
                </span>
                <Button variant="outline" size="sm" onClick={fetchAdminGameOrder} className="py-1 px-2 text-xs bg-white text-slate-500">
                  순서 다시 불러오기 🔄
                </Button>
              </div>

              <Card variant="white" className="p-5 border border-[#E8E6D9] text-left">
                <div className="flex items-center justify-between pb-3 border-b mb-4">
                  <h4 className="text-sm font-black text-[#5A5A40]">🎨 오락실 정렬 변경 리스트</h4>
                  <span className="text-[10px] text-slate-400 font-bold">위/아래 화살표를 눌러 배치 순서를 이동시키세요.</span>
                </div>

                <div className="space-y-2 mb-6">
                  {adminGameOrder.map((gameId, index) => {
                    let displayName = "";
                    let description = "";
                    switch (gameId) {
                      case "bingo_5x5":
                        displayName = "5x5 대형 대강당 빙고";
                        description = "학급 전체가 대형 칠판이나 개별 패드로 맞추는 클래식한 5x5 빙고";
                        break;
                      case "bingo_4x4":
                        displayName = "4x4 초고속 스피드 빙고";
                        description = "한 판당 3분 내외로 끝나는 캐주얼하고 속도감 넘치는 4x4 빙고";
                        break;
                      case "quiz-10":
                        displayName = "상식퀴즈 10단계 챌린지";
                        description = "기초 상식 문제 10개를 연속으로 돌파하는 학습용 퀴즈";
                        break;
                      case "quiz-20":
                        displayName = "상식퀴즈 20단계 마스터";
                        description = "20개의 고난도 상식 퀴즈를 모두 맞혀서 고득점을 얻는 퀴즈";
                        break;
                      case "rps":
                        displayName = "포인트 가위바위보 (RPS)";
                        description = "AI 대결 또는 친구 매칭 대결을 즐기는 간편한 가위바위보";
                        break;
                      case "omok":
                        displayName = "실시간 물방울 오목 (Gomoku)";
                        description = "바둑판 모양의 보드에서 친구와 겨루는 지혜의 오목 대전";
                        break;
                      case "word_tower":
                        displayName = "🏰 영어 단어의 탑";
                        description = "1층부터 100층까지 단어 뜻 맞추기와 고급 스펠링 쓰기에 도전하는 끝없는 도전";
                        break;
                      case "trivia_tower":
                        displayName = "🏰 교양 상식의 탑";
                        description = "다양한 교과 상식 문제를 푸는 학술적 챌린지 타워";
                        break;
                      case "mystery":
                        displayName = "🔍 추리게임";
                        description = "사건의 단서를 읽고 진실을 밝혀라";
                        break;
                      default:
                        displayName = gameId;
                        description = "알 수 없는 오락실 게임";
                    }

                    return (
                      <div key={gameId} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-xl hover:bg-slate-100/50 transition-colors">
                        <div>
                          <p className="text-xs font-extrabold text-[#5A5A40]">{index + 1}. {displayName}</p>
                          <p className="text-[10px] text-slate-400">{description}</p>
                        </div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => {
                              const newOrder = [...adminGameOrder];
                              const temp = newOrder[index];
                              newOrder[index] = newOrder[index - 1];
                              newOrder[index - 1] = temp;
                              setAdminGameOrder(newOrder);
                            }}
                            className="p-1 px-2 text-[10px] font-black bg-white border rounded hover:bg-slate-50 disabled:opacity-30 disabled:hover:bg-white text-[#5A5A40] cursor-pointer"
                          >
                            ▲ 위로
                          </button>
                          <button
                            type="button"
                            disabled={index === adminGameOrder.length - 1}
                            onClick={() => {
                              const newOrder = [...adminGameOrder];
                              const temp = newOrder[index];
                              newOrder[index] = newOrder[index + 1];
                              newOrder[index + 1] = temp;
                              setAdminGameOrder(newOrder);
                            }}
                            className="p-1 px-2 text-[10px] font-black bg-white border rounded hover:bg-slate-50 disabled:opacity-30 disabled:hover:bg-white text-[#5A5A40] cursor-pointer"
                          >
                            ▼ 아래로
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <Button
                  type="button"
                  onClick={() => saveAdminGameOrder(adminGameOrder)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs py-3 rounded-xl shadow-md cursor-pointer"
                >
                  🎯 현재 게임 배치 순서 전체 저장 및 적용하기
                </Button>
              </Card>
            </div>
          ) : selectedGameToManage === "mystery_editor" ? (
            <MysteryEditor adminId={user.id} />
          ) : selectedGameToManage === "mystery" ? (
            <div className="space-y-4 animate-fade-in text-left">
              <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-slate-100">
                <div className="flex items-center gap-1.5 text-xs text-slate-300 font-bold leading-none">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 animate-pulse shrink-0" />
                  <span>🕵️ 추리교실 에피소드 수사관 기록 통계 및 리셋 패널입니다.</span>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <select
                    value={adminMysteryEpisodeId}
                    onChange={(e) => setAdminMysteryEpisodeId(e.target.value)}
                    className="bg-slate-900 border border-slate-800 text-xs text-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:border-amber-500 font-bold cursor-pointer"
                  >
                    {EPISODE_LIST.map((ep, idx) => (
                      <option key={ep.id} value={ep.id}>
                        에피소드 {idx + 1}: {ep.title}
                      </option>
                    ))}
                  </select>
                  <Button variant="outline" size="sm" onClick={() => fetchAdminMysterySummary(adminMysteryEpisodeId)} className="py-1 px-2 text-xs bg-slate-900 border-slate-800 text-slate-300 hover:text-white shrink-0">
                    새로고침 🔄
                  </Button>
                </div>
              </div>

              <Card variant="white" className="p-6 border border-[#E8E6D9] text-left">
                <div className="flex items-center justify-between pb-3 border-b mb-4">
                  <div>
                    <h4 className="text-sm font-black text-[#5A5A40]">📊 수사관 학생 제출 현황</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {(() => {
                        const idx = EPISODE_LIST.findIndex(e => e.id === adminMysteryEpisodeId);
                        const ep = EPISODE_LIST[idx];
                        return ep ? `에피소드 ${idx + 1} (“${ep.title}”)` : "추리게임";
                      })()}을 완료하거나 진행 중인 학생 목록입니다.
                    </p>
                  </div>
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-full">
                    완료 학생: {mysterySummary ? mysterySummary.filter((s: any) => s.completedAt).length : 0}명
                  </span>
                </div>

                {loadingMystery ? (
                  <div className="py-10 text-center text-slate-400 text-xs font-bold">
                    수사 데이터를 조회하는 중...
                  </div>
                ) : !mysterySummary || mysterySummary.length === 0 ? (
                  <div className="py-10 text-center text-slate-400 text-xs font-bold border-2 border-dashed border-slate-100 rounded-2xl">
                    현재 에피소드에 접속했거나 수사를 진행한 학생 기록이 존재하지 않습니다.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-100">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100 text-[#5A5A40] font-black">
                          <th className="p-3 text-left">학생이름(닉네임) / ID</th>
                          <th className="p-3 text-center">진척도 (증거/단서)</th>
                          <th className="p-3 text-center">최종 심사 점수</th>
                          <th className="p-3 text-center">보상 여부</th>
                          <th className="p-3 text-center">최종 완료 시각</th>
                          <th className="p-3 text-right">관리 기능</th>
                        </tr>
                      </thead>
                      <tbody>
                        {mysterySummary.map((progress: any) => (
                          <tr key={progress.studentId} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                            <td className="p-3">
                              <span className="font-bold text-slate-700">{progress.nickname || progress.studentId}</span>
                              <span className="text-[9px] text-slate-400 ml-1.5 font-mono">({progress.login_id || "N/A"})</span>
                            </td>
                            <td className="p-3 text-center">
                              <span className="text-xs font-semibold text-blue-600">증거 {progress.readEvidenceCount || 0}개</span>
                              <span className="mx-1.5 text-slate-300">|</span>
                              <span className="text-xs font-semibold text-emerald-600">단서 {progress.readClueCount || 0}개</span>
                            </td>
                            <td className="p-3 text-center">
                              {progress.completedAt ? (
                                <span className="font-extrabold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                  {progress.score}점 / 100점 만점
                                </span>
                              ) : (
                                <span className="text-slate-400">조사 진행 중</span>
                              )}
                            </td>
                            <td className="p-3 text-center">
                              {progress.rewardClaimed ? (
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">지급 완료</span>
                              ) : (
                                <span className="text-[10px] text-slate-400">미수령 / 진행 중</span>
                              )}
                            </td>
                            <td className="p-3 text-center text-slate-400 text-[10px]">
                              {progress.completedAt ? new Date(progress.completedAt).toLocaleString("ko-KR") : "-"}
                            </td>
                            <td className="p-3 text-right">
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handleResetMysteryProgress(progress.studentId, progress.nickname || progress.studentId, adminMysteryEpisodeId)}
                                className="py-1 px-2.5 text-[10px] font-bold"
                              >
                                수사 리셋
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          ) : activeRoom ? (
        <div className="space-y-4">
          <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-center justify-between">
            <span className="text-xs text-rose-800 font-bold flex items-center gap-1.5 leading-none">
              <Star className="w-4 h-4 text-rose-500 fill-rose-500" />
              <span>현재 한 개의 빙고방이 교실에 열려 있습니다. 실시간 스트림 통제가 시작됩니다.</span>
            </span>
            <Button variant="outline" size="sm" onClick={syncAdminState} className="py-1 px-2 text-xs bg-white text-slate-500">
              새로고침 🔄
            </Button>
          </div>

          <AdminBingoPanel
            room={activeRoom}
            players={roomPlayers}
            calls={roomCalls}
            winners={roomWinners}
            cards={roomCards}
            adminId={user.id}
            onSetStatus={handleSetStatus}
            onStartGame={handleStartGame}
            onRandomTurn={handleRandomTurn}
            onForceEnd={handleForceEnd}
            onRefreshAdmin={syncAdminState}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          
          {/* New Room Setup configuration */}
          <form onSubmit={handleCreateRoom} className="md:col-span-7 space-y-4">
            <Card variant="white" className="p-6">
              <h4 className="text-xl font-bold font-display text-slate-800 mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-rose-500" />
                <span>새 물방울 빙고게임 방 만들기</span>
              </h4>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5 uppercase pl-0.5">
                    📖 빙고 주제
                  </label>
                  <input
                    type="text"
                    value={roomTitle}
                    onChange={(e) => setRoomTitle(e.target.value)}
                    required
                    maxLength={40}
                    placeholder="예: 즐거운 우리 교실 단어, 신나는 여름 방학"
                    disabled={submitting}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-400 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5 uppercase pl-0.5">
                    🎲 게임 모드 및 격자 크기
                  </label>
                  <select
                    id="select-room-game-type"
                    value={roomGameType}
                    onChange={(e) => setRoomGameType(e.target.value as any)}
                    disabled={submitting}
                    className="w-full px-4 py-3 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-400 text-sm font-bold text-slate-700 cursor-pointer"
                  >
                    <option value="bingo_5x5">5x5 대형 대강당 빙고 (1등 400P | 2등 150P | 3등 70P)</option>
                    <option value="bingo_4x4">4x4 초고속 스피드 빙고 (1등 200P | 2등 100P | 3등 30P)</option>
                  </select>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block select-none">
                      🙋 선생님도 빙고판 제출 및 참여 여부
                    </label>
                    <span className="text-[10px] text-slate-400">
                      활성화하면 선생님 아이디로도 25단어판을 작성해 함께 게임에 출전합니다.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeAdmin}
                    disabled={submitting}
                    onChange={(e) => setIncludeAdmin(e.target.checked)}
                    className="w-5 h-5 text-rose-600 focus:ring-rose-500 border-slate-300 rounded cursor-pointer"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={submitting}
                  className="w-full bg-rose-500 hover:bg-rose-600 border-rose-700 py-3.5 flex items-center justify-center gap-1 text-base mt-2"
                >
                  <span>🚀 빙고게임 방 생성 및 입장 대기</span>
                </Button>
              </div>
            </Card>
          </form>

          {/* Side guides with placeholder information */}
          <div className="md:col-span-5 space-y-4">
            
            <Card variant="secondary">
              <h5 className="font-bold text-sm text-purple-900 mb-2">💡 퍼즐 게임 만들기 (준비중)</h5>
              <p className="text-xs text-purple-700 leading-relaxed">
                "이 기능은 다음 수업 단계에서 정식으로 추가 예정입니다." 물방울 수학 퍼즐 및 그림맞추기 기능이 탑재될 예정이니 기대에 부풀어 주세요!
              </p>
            </Card>

            <Card variant="yellow" className="border-amber-200">
              <h5 className="font-bold text-sm text-amber-950 mb-2">룰렛 포인트 풀셋 관리 (준비중)</h5>
              <p className="text-xs text-amber-800 leading-relaxed">
                학생들이 참맛을 만끽할 수 있도록 룰렛 배당 비율을 선생님 임의로 조정하는 정책 기능은 다음 단계에서 추가될 예정입니다.
              </p>
            </Card>

            <Card variant="white">
              <h5 className="font-bold text-xs text-slate-400 mb-1">💡 관리부 훈화 말씀</h5>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                동시에 열려있는 빙고방은 오직 1개로 제한됩니다. 새 방을 개설할 경우 이전 진행 상태의 게임방들은 편안하고 안전하게 자동으로 '진행종료' 상태로 일괄 아카이빙 처리됩니다.
              </p>
            </Card>

          </div>

        </div>
      )}
        </div>
      )}

      {/* Class Member Points & Roles Management Panel */}
      {activeTab === "member" && (
        <Card variant="white" className="p-6 border-[#E8E6D9] text-left">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E8E6D9] pb-4 mb-4 gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-500" />
            <div>
              <h4 className="font-bold text-[#5A5A40] text-lg">👥 학급 회원 통합 관리 시스템 (포인터 & 역할 설정)</h4>
              <p className="text-xs text-[#9A9A80]">학생들의 보유 포인트를 직접 지급/회수하고, 역할을 선생님 또는 학생으로 지정할 수 있습니다.</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={fetchStudents} className="self-end sm:self-auto py-1.5 text-xs">
            <RefreshCw className={`w-3.5 h-3.5 mr-1 ${loadingStudents ? "animate-spin" : ""}`} />
            <span>회원목록 동기화</span>
          </Button>
        </div>

        {adminActionMessage && (
          <div id="admin-result-alert" className={`p-3.5 mb-4 border rounded-xl text-xs font-bold ${
            adminActionMessage.type === "success" 
              ? "bg-[#B5EAD7]/40 border-[#83CCA1] text-[#2F5245]" 
              : "bg-red-50/50 border-[#FFDAC1] text-[#7A3631]"
          }`}>
            {adminActionMessage.type === "success" ? "🎉 " : "⚠️ "}
            {adminActionMessage.text}
          </div>
        )}

        {/* CSV/TXT Bulk Data Management Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 bg-[#FAF9F5] p-4 rounded-2xl border border-[#E8E6D9]">
          <div className="space-y-2 text-left">
            <h5 className="font-bold text-[#5A5A40] text-sm flex items-center gap-1.5">
              <Download className="w-4 h-4 text-emerald-600" />
              <span>학급 데이터 한꺼번에 다운로드 (Excel-CSV)</span>
            </h5>
            <p className="text-[11px] text-[#8A8A70] leading-relaxed">
              현재 가입된 전체 학생의 닉네임, 아이디(이름), 포인트, 장착 의상 및 물방울 색상 정보를 엑셀로 간편하게 일괄 다운로드합니다.
            </p>
            <Button variant="outline" size="sm" onClick={downloadData} className="py-2 px-4 text-xs font-bold font-display cursor-pointer border-[#83CCA1] text-emerald-700 hover:bg-emerald-50 bg-white shadow-xs">
              📥 전체 학생 데이터 다운로드 (.csv)
            </Button>
          </div>

          <div className="space-y-2 text-left border-t md:border-t-0 md:border-l border-[#E8E6D9]/80 pt-4 md:pt-0 md:pl-4">
            <h5 className="font-bold text-[#5A5A40] text-sm flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-indigo-600" />
              <span>학급 데이터 일괄 업로드 & 덮어쓰기</span>
            </h5>
            <p className="text-[11px] text-[#8A8A70] leading-relaxed">
              수정한 엑셀(CSV) 파일을 올리면 기존 학생들의 의상, 포인트 등의 정보가 덮어씌워집니다. 아래 파일 올리기 후 <strong>[적용하기]</strong> 버튼을 꼭 눌러주세요.
            </p>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
              <label className="relative inline-flex items-center justify-center px-4 py-2 border border-indigo-300 text-indigo-700 text-xs font-bold rounded-xl cursor-pointer bg-white hover:bg-indigo-50 transition-colors select-none">
                📁 파일 선택 (CSV/TXT)
                <input
                  type="file"
                  id="csv-file-upload-input"
                  accept=".csv, .txt"
                  className="hidden"
                  onChange={handleCsvUpload}
                />
              </label>
              
              {pendingStudents && (
                <div className="text-xs font-bold text-emerald-600">
                  ✓ {pendingStudents.length}명의 데이터 대기 중
                </div>
              )}
            </div>

            {uploadError && (
              <div className="p-2 text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-100 rounded-lg">
                ⚠️ {uploadError}
              </div>
            )}

            {pendingStudents && (
              <div className="flex items-center gap-2 pt-1">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={applyUploadedStudents}
                  disabled={applyingUpload}
                  className="py-1.5 px-4 text-xs font-bold font-semibold bg-indigo-600 border-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                >
                  {applyingUpload ? "⏳ 실시간 동기화 적용 중..." : "⚡️ 최종 데이터 적용하기 (적용하기)"}
                </Button>
                <button
                  onClick={() => setPendingStudents(null)}
                  className="text-xs text-[#9A9A80] hover:text-[#5A5A40] font-semibold underline cursor-pointer"
                >
                  취소
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Save Server State to Local Preset File */}
        <div className="mb-6 bg-amber-50/45 border border-amber-200/70 p-5 rounded-2xl text-left">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h5 className="font-bold text-[#5A5A40] text-sm flex items-center gap-1.5">
                <span>💾 게시용 서버 상태 저장 및 프리뷰 데이터 덮어쓰기</span>
              </h5>
              <p className="text-[11px] text-[#8A8A70] leading-relaxed">
                현재 데이터베이스에 존재하는 모든 학생 정보, 상점 상품, 로그, 설정 등을 로컬 프리뷰 데이터 원본 파일(<code className="font-mono bg-amber-100/50 px-1 py-0.5 rounded text-[#5A5A40]">datastore.json</code>)에 완전히 덮어씌워 보존합니다. 이후 공유 및 게시용 전역 배포 시 기동 기본값 역할을 완벽히 수행하게 됩니다. 🚀
              </p>
              <div className="mt-2.5 space-y-1 text-[11px] text-slate-600 font-medium">
                <div className="flex items-center gap-1 text-[#4F46E5]">
                  <span>🧩</span>
                  <span><strong>추리 게임 장소 편집기 데이터 포함:</strong> 에피소드 및 단서/장소 배치 설정 데이터도 유실 없이 완벽하게 포함되어 프리뷰 데이터로 보존됩니다!</span>
                </div>
                <div className="flex items-center gap-1 text-[#059669]">
                  <span>⏰</span>
                  <span><strong>매일 밤 10시(22:00 KST) 자동 반영:</strong> 매일 밤 10시마다 공개용 서버의 실시간 데이터 상태가 자동으로 로컬 프리뷰 데이터 원본에 덮어쓰기 업데이트됩니다.</span>
                </div>
              </div>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={handleSaveCurrentStateToPreset}
              disabled={isSavingPreset}
              className="py-2 px-5 text-xs font-bold bg-[#A3A375] border-[#A3A375] hover:bg-[#8F8F60] text-white cursor-pointer select-none self-start sm:self-center whitespace-nowrap shrink-0 transition-colors"
            >
              {isSavingPreset ? "⏳ 프리뷰 데이터 덮어쓰는 중..." : "🚀 게시용 서버 상태 복사하기"}
            </Button>
          </div>

          {presetSaveMessage && (
            <div className={`p-3 mt-3 border rounded-xl text-xs font-bold leading-relaxed ${
              presetSaveMessage.type === "success" 
                ? "bg-[#B5EAD7]/40 border-[#83CCA1] text-[#2F5245]" 
                : "bg-red-50/50 border-[#FFDAC1] text-[#7A3631]"
            }`}>
              {presetSaveMessage.text}
            </div>
          )}
        </div>

        {/* Environment-Specific Multi-server Sync Integration */}
        {appEnv === "preview" ? (
          <div className="mb-6 bg-indigo-50/45 border border-indigo-200/70 p-5 rounded-2xl text-left bg-gradient-to-br from-[#EEF2FF]/50 to-white shadow-sm">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-indigo-100 pb-3">
                <div className="space-y-1">
                  <h5 className="font-bold text-[#3730A3] text-sm flex items-center gap-1.5">
                    <span>🔌 프리뷰 데이터를 공유용 운영 서버에 최종 적용</span>
                    <span className="bg-[#4F46E5] text-white text-[9px] px-1.5 py-0.5 rounded-full font-medium">프리뷰 환경</span>
                  </h5>
                  <p className="text-[11px] text-[#4F46E5] leading-relaxed">
                    프리뷰 서버에서 테스트한 최신 설정을 실제 학생들이 접속하는 <strong>공유용 실시간 운영 서버(Firestore)</strong>에 선택적으로 적용합니다.
                  </p>
                </div>
                {lastAppliedToProdAt && (
                  <div className="text-[11px] text-indigo-700 bg-indigo-100/60 px-3 py-1.5 rounded-lg border border-indigo-200/50 font-medium">
                    ⏱️ 마지막 적용: {lastAppliedToProdAt}
                  </div>
                )}
              </div>

              {/* Checklist options */}
              <div className="bg-white/80 p-4 rounded-xl border border-indigo-100/60 shadow-inner grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="md:col-span-2 text-[11px] font-bold text-indigo-900 border-b border-indigo-50 pb-1.5 flex items-center justify-between">
                  <span>🛠️ 공유 서버에 복사/반영할 항목 선택</span>
                  <span className="text-[10px] text-indigo-500 font-normal">필요한 항목만 안전하게 선택하여 복제 가능합니다.</span>
                </div>

                <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs hover:text-indigo-800 transition-colors">
                  <input
                    type="checkbox"
                    checked={replicationOptions.mysteryEpisodes}
                    onChange={(e) => setReplicationOptions({ ...replicationOptions, mysteryEpisodes: e.target.checked })}
                    className="mt-0.5 accent-indigo-600 rounded"
                  />
                  <div>
                    <span className="font-bold text-indigo-950">🔍 추리 게임 - 에피소드 구성</span>
                    <p className="text-[10px] text-gray-500 leading-tight">에피소드 개설 및 활성화 설정 복사</p>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs hover:text-indigo-800 transition-colors">
                  <input
                    type="checkbox"
                    checked={replicationOptions.mysteryPlaces}
                    onChange={(e) => setReplicationOptions({ ...replicationOptions, mysteryPlaces: e.target.checked })}
                    className="mt-0.5 accent-indigo-600 rounded"
                  />
                  <div>
                    <span className="font-bold text-indigo-950">📍 추리 게임 - 장소/단서 편집</span>
                    <p className="text-[10px] text-gray-500 leading-tight">장소 구조, 단서 정보, 자물쇠 세부 배치 복사</p>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs hover:text-indigo-800 transition-colors">
                  <input
                    type="checkbox"
                    checked={replicationOptions.shopItems}
                    onChange={(e) => setReplicationOptions({ ...replicationOptions, shopItems: e.target.checked })}
                    className="mt-0.5 accent-indigo-600 rounded"
                  />
                  <div>
                    <span className="font-bold text-indigo-950">🛒 학급 상점 - 판매 상품 일람</span>
                    <p className="text-[10px] text-gray-500 leading-tight">상점 아이템 목록, 기프티콘 구성 복사</p>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs hover:text-indigo-800 transition-colors">
                  <input
                    type="checkbox"
                    checked={replicationOptions.gameSettings}
                    onChange={(e) => setReplicationOptions({ ...replicationOptions, gameSettings: e.target.checked })}
                    className="mt-0.5 accent-indigo-600 rounded"
                  />
                  <div>
                    <span className="font-bold text-indigo-950">⚙️ 게임 순서 및 학급 운영 설정</span>
                    <p className="text-[10px] text-gray-500 leading-tight">패키지 활성, 광장 배경, 그룹 분류명, 게임 순서 등</p>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs hover:text-indigo-800 transition-colors">
                  <input
                    type="checkbox"
                    checked={replicationOptions.notices}
                    onChange={(e) => setReplicationOptions({ ...replicationOptions, notices: e.target.checked })}
                    className="mt-0.5 accent-indigo-600 rounded"
                  />
                  <div>
                    <span className="font-bold text-indigo-950">📢 공지사항 게시판</span>
                    <p className="text-[10px] text-gray-500 leading-tight">작성해둔 알림판 공지사항 일체 복사</p>
                  </div>
                </label>

                <div className="md:col-span-2 border-t border-dashed border-indigo-100 my-1"></div>

                <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs text-rose-800 hover:text-rose-950 transition-colors">
                  <input
                    type="checkbox"
                    checked={replicationOptions.students}
                    onChange={(e) => setReplicationOptions({ ...replicationOptions, students: e.target.checked })}
                    className="mt-0.5 accent-rose-600 rounded"
                  />
                  <div>
                    <span className="font-bold">👥 학생 캐릭터 목록 전체 (⚠️ 주의)</span>
                    <p className="text-[10px] text-rose-600/80 leading-tight">공유 서버 학생 목록 완전 덮어쓰기 (기본 OFF)</p>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs text-rose-800 hover:text-rose-950 transition-colors">
                  <input
                    type="checkbox"
                    checked={replicationOptions.points}
                    onChange={(e) => setReplicationOptions({ ...replicationOptions, points: e.target.checked })}
                    className="mt-0.5 accent-rose-600 rounded"
                  />
                  <div>
                    <span className="font-bold">💰 학생 포인트 잔액 전체 (⚠️ 주의)</span>
                    <p className="text-[10px] text-rose-600/80 leading-tight">공유 서버 포인트 잔액 강제 오버라이트 (기본 OFF)</p>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs text-rose-800 hover:text-rose-950 transition-colors">
                  <input
                    type="checkbox"
                    checked={replicationOptions.mysteryProgress}
                    onChange={(e) => setReplicationOptions({ ...replicationOptions, mysteryProgress: e.target.checked })}
                    className="mt-0.5 accent-rose-600 rounded"
                  />
                  <div>
                    <span className="font-bold">📝 학생 추리게임 진행 상황 (⚠️ 주의)</span>
                    <p className="text-[10px] text-rose-600/80 leading-tight">공유 서버의 에피소드별 단서 발견 등 진행로그 전체 덮어쓰기 (기본 OFF)</p>
                  </div>
                </label>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-[11px] text-amber-900 leading-relaxed space-y-1">
                <div className="flex items-center gap-1 font-bold">
                  <span>🚨</span>
                  <span>적용 전 반드시 필독하세요!</span>
                </div>
                <p>적용 전, 현재 공유용 실시간 운영 서버의 상태가 <strong>자동으로 클라우드에 백업되어 백업 이력에 저장</strong>되므로 안심하셔도 좋습니다. 다만 학생 캐릭터, 포인트, 추리 진행은 학생들의 누적된 수고가 날아가지 않도록 반드시 주의하여 체크해 주세요.</p>
              </div>

              <div className="flex justify-end pt-1">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={handleApplyPresetToServer}
                  disabled={isApplyingPreset}
                  className="py-2.5 px-6 text-xs font-bold bg-[#E11D48] hover:bg-[#BE123C] text-white border-transparent cursor-pointer select-none whitespace-nowrap shrink-0 transition-colors rounded-xl shadow-md flex items-center gap-1.5"
                >
                  <span>🔌</span>
                  <span>{isApplyingPreset ? "⏳ 공유 서버에 반영하는 중..." : "공유용 실시간 운영 서버에 최종 적용하기"}</span>
                </Button>
              </div>
            </div>

            {presetApplyMessage && (
              <div className={`p-3 mt-3 border rounded-xl text-xs font-bold leading-relaxed ${
                presetApplyMessage.type === "success" 
                  ? "bg-[#B5EAD7]/40 border-[#83CCA1] text-[#2F5245]" 
                  : "bg-red-50/50 border-[#FFDAC1] text-[#7A3631]"
              }`}>
                {presetApplyMessage.text}
              </div>
            )}
          </div>
        ) : appEnv === "production" ? (
          <div className="mb-6 bg-emerald-50/45 border border-emerald-200/50 p-5 rounded-2xl text-left bg-gradient-to-br from-[#ECFDF5]/50 to-white shadow-sm">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-emerald-700 text-lg">🔒</span>
              <h5 className="font-bold text-emerald-950 text-sm">공유용 실시간 운영 서버 (Production Environment)</h5>
            </div>
            <p className="text-[11px] text-emerald-800 leading-relaxed">
              현재 시스템은 학생들이 실제 접속하여 상호작용하는 <strong>실시간 운영 서버</strong> 모드로 동작 중입니다. 프리뷰 데이터 덮어쓰기 기능 및 적용 단추는 프리뷰 서버에서만 노출되며, 운영 서버 데이터의 안전성 및 원치 않는 오버라이트를 방지하기 위해 이 서버에서는 직접 덮어쓰기를 허용하지 않습니다.
            </p>
          </div>
        ) : null}



        {/* 구글시트 백업 연동 관리 */}
        <div id="section-google-sheet-backup" className="mb-6 bg-emerald-50/40 border border-emerald-200/60 p-5 rounded-2xl text-left bg-gradient-to-br from-emerald-50/50 to-white shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">📊</span>
            <h5 className="font-bold text-emerald-900 text-sm">구글 스프레드시트 백업 관리</h5>
          </div>
          <p className="text-[11px] text-[#5A6F62] leading-relaxed mb-4">
            구글 스프레드시트(Google Apps Script Web App)와 연동하여 실시간 운영 데이터(회원 정보, 상점 일람, 공지사항, 보상율 등)를 영구 기록하고 언제든지 클릭 한 번으로 복원할 수 있습니다. 
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-[11px] font-extrabold text-emerald-950 mb-1">
                Google Apps Script Web App URL
              </label>
              <input
                type="text"
                placeholder="https://script.google.com/macros/s/.../exec"
                value={googleSheetUrl}
                onChange={(e) => setGoogleSheetUrl(e.target.value)}
                className="w-full text-xs p-2 bg-white border border-emerald-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-emerald-950 mb-1">
                Secret Key (보안 인증키)
              </label>
              <div className="relative">
                <input
                  type={showSecretKey ? "text" : "password"}
                  placeholder="구글시트 API 연동 보안 질문키"
                  value={googleSheetSecretKey}
                  onChange={(e) => setGoogleSheetSecretKey(e.target.value)}
                  className="w-full text-xs p-2 pr-10 bg-white border border-emerald-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowSecretKey(!showSecretKey)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-emerald-700 hover:text-emerald-900 cursor-pointer text-[#508a6e]"
                >
                  {showSecretKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 mb-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSaveToGoogleSheet}
              disabled={isGoogleSheetSaving || isGoogleSheetLoading || isGoogleSheetApplying}
              className="py-1.5 px-3 border-emerald-200 text-emerald-800 bg-white hover:bg-emerald-50/60 text-xs font-bold transition-all shadow-sm cursor-pointer"
            >
              {isGoogleSheetSaving ? (
                <span className="flex items-center gap-1">
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  구글시트 기록 중...
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Save className="w-3.5 h-3.5 text-emerald-600" />
                  현재 상태 구글시트에 저장하기
                </span>
              )}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLoadFromGoogleSheet}
              disabled={isGoogleSheetSaving || isGoogleSheetLoading || isGoogleSheetApplying}
              className="py-1.5 px-3 border-emerald-200 text-emerald-800 bg-white hover:bg-emerald-50/60 text-xs font-bold transition-all shadow-sm cursor-pointer"
            >
              {isGoogleSheetLoading ? (
                <span className="flex items-center gap-1">
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  백업 조회 중...
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
                  구글시트에서 최신 백업 불러오기
                </span>
              )}
            </Button>
          </div>

          {/* 구글시트 전용 에러 메시지 */}
          {googleSheetErrorMessage && (
            <div className="p-3 my-3 bg-red-50 border border-red-100 text-red-700 rounded-xl text-xs font-semibold leading-relaxed shadow-sm">
              ⚠️ {googleSheetErrorMessage}
            </div>
          )}

          {/* 구글시트 전용 성공 메시지 */}
          {googleSheetSuccessMessage && (
            <div className="p-3 my-3 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-xs font-semibold leading-relaxed shadow-sm flex items-center gap-2">
              ✨ {googleSheetSuccessMessage}
            </div>
          )}

          {/* 구글시트 복원 완료 결과 알림 */}
          {gsRestoreResult && (
            <div className="p-4 my-3 bg-teal-50 border border-teal-200 text-teal-900 rounded-xl space-y-2 text-xs shadow-sm">
              <div className="flex items-center gap-2 border-b border-teal-150 pb-1.5 font-bold text-teal-950">
                <span>🎉</span>
                <span>구글시트 백업 데이터 적용 완료!</span>
              </div>
              <div className="space-y-1 font-medium text-[11px] text-teal-800">
                <div className="flex justify-between">
                  <span>갱신된 회원 수:</span>
                  <span className="font-extrabold">{gsRestoreResult.updatedMembers}명</span>
                </div>
                <div className="flex justify-between">
                  <span>신규 추가된 회원 수:</span>
                  <span className="font-extrabold">{gsRestoreResult.addedMembers}명</span>
                </div>
                <div className="flex justify-between">
                  <span>상품 목록 갱신 상태:</span>
                  <span className="font-extrabold">{gsRestoreResult.updatedItems ?? 0}개 상품 업데이트 / {gsRestoreResult.addedItems ?? 0}개 추가</span>
                </div>
                <div className="flex justify-between">
                  <span>공지사항 타임스탬프 갱신:</span>
                  <span className="font-extrabold">{gsRestoreResult.noticesApplied ? "현재 적용 시각 적용됨" : "미반영"}</span>
                </div>
                <div className="flex justify-between">
                  <span>광장배경 테마 정보 갱신:</span>
                  <span className="font-extrabold">{gsRestoreResult.plazaApplied ? "현재 적용 시각 적용됨" : "미반영"}</span>
                </div>
              </div>
              <div className="text-[10px] text-teal-600 bg-white/50 p-2 rounded-lg border border-teal-100 mt-2 font-medium">
                🛡️ 데이터 손상 방지용 사전 자동 로컬 백업 완료: <span className="font-bold underline">{gsRestoreResult.autoBackupName}</span>
              </div>
            </div>
          )}

          {/* 구글시트에서 불러온 데이터 미리보기 */}
          {loadedGoogleSheetBackup && (
            <div className="mt-4 p-4 border border-emerald-200 bg-white rounded-xl space-y-4 shadow-sm animate-fade-in-down">
              <div className="flex items-center justify-between border-b border-emerald-50 pb-2">
                <span className="font-extrabold text-xs text-emerald-950 flex items-center gap-1 font-sans">
                  💡 구글시트 수신 데이터 미리보기
                </span>
                <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-bold">
                  KST {googleSheetLoadedTime || loadedGoogleSheetBackup.loadedAtKST} 기준 수집
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[11px]">
                <div className="p-2 bg-slate-50 rounded-lg">
                  <div className="text-slate-400 font-bold mb-0.5">1. 백업 버전</div>
                  <div className="font-extrabold text-slate-700 text-xs text-indigo-600">
                    {loadedGoogleSheetBackup.backupVersion || "1.0.0"}
                  </div>
                </div>

                <div className="p-2 bg-slate-50 rounded-lg">
                  <div className="text-slate-400 font-bold mb-0.5">2. 백업 저장 시각</div>
                  <div className="font-extrabold text-slate-700 text-xs truncate" title={loadedGoogleSheetBackup.backupCreatedAtKST}>
                    {loadedGoogleSheetBackup.backupCreatedAtKST || "정보 없음"}
                  </div>
                </div>

                <div className="p-2 bg-slate-50 rounded-lg">
                  <div className="text-slate-400 font-bold mb-0.5">3. 불러온 시각</div>
                  <div className="font-extrabold text-slate-700 text-xs truncate" title={loadedGoogleSheetBackup.loadedAtKST || googleSheetLoadedTime}>
                    {loadedGoogleSheetBackup.loadedAtKST || googleSheetLoadedTime || "방금 전"}
                  </div>
                </div>

                <div className="p-2 bg-slate-50 rounded-lg">
                  <div className="text-slate-400 font-bold mb-0.5">4. 회원 수</div>
                  <div className="font-extrabold text-slate-700 text-xs text-indigo-600">
                    {(loadedGoogleSheetBackup.data?.members || []).length}명
                  </div>
                </div>

                <div className="p-2 bg-slate-50 rounded-lg">
                  <div className="text-slate-400 font-bold mb-0.5">5. 상점 아이템 수</div>
                  <div className="font-extrabold text-slate-700 text-xs text-indigo-600">
                    {(loadedGoogleSheetBackup.data?.shopItems || []).length}개
                  </div>
                </div>

                <div className="p-2 bg-slate-50 rounded-lg">
                  <div className="text-slate-400 font-bold mb-0.5 font-sans">6. 회원 분류 수</div>
                  <div className="font-extrabold text-slate-700 text-xs">
                    {(loadedGoogleSheetBackup.data?.memberGroups || []).length}개
                  </div>
                </div>

                <div className="p-2 bg-slate-50 rounded-lg col-span-2 sm:col-span-1">
                  <div className="text-slate-400 font-bold mb-0.5">7. 공지사항 제목</div>
                  <div className="font-extrabold text-slate-700 text-xs truncate">
                    {loadedGoogleSheetBackup.data?.notices?.title || (Array.isArray(loadedGoogleSheetBackup.data?.notices) ? (loadedGoogleSheetBackup.data?.notices[0]?.title || "제목 없음") : "제목 없음")}
                  </div>
                </div>

                <div className="p-2 bg-slate-50 rounded-lg col-span-2">
                  <div className="text-slate-400 font-bold mb-0.5">8. 광장 배경 이미지 주소</div>
                  <div className="font-extrabold text-slate-700 text-xs truncate font-mono">
                    {loadedGoogleSheetBackup.data?.plazaSettings?.backgroundImageUrl || loadedGoogleSheetBackup.data?.plazaSettings?.plazaBgUrl || "지정 없음"}
                  </div>
                </div>

                <div className="p-2 bg-slate-50 rounded-lg">
                  <div className="text-slate-400 font-bold mb-0.5">9. 특별판매 패키지 수</div>
                  <div className="font-extrabold text-slate-700 text-xs">
                    {Array.isArray(loadedGoogleSheetBackup.data?.specialSalePackages) 
                      ? loadedGoogleSheetBackup.data?.specialSalePackages.length 
                      : Object.keys(loadedGoogleSheetBackup.data?.specialSalePackages || {}).length}개
                  </div>
                </div>

                <div className="p-2 bg-slate-50 rounded-lg">
                  <div className="text-slate-400 font-bold mb-0.5 font-sans">10. 기프티콘 데이터 여부</div>
                  <div className="font-extrabold text-slate-700 text-xs font-sans">
                    {(loadedGoogleSheetBackup.data?.gifticonSettings || loadedGoogleSheetBackup.data?.gifticons) ? "있음" : "없음"}
                  </div>
                </div>

                <div className="p-2 bg-slate-50 rounded-lg">
                  <div className="text-slate-400 font-bold mb-0.5 font-sans">11. 게임 설정 데이터 여부</div>
                  <div className="font-extrabold text-slate-700 text-xs text-emerald-600 font-bold font-sans">
                    {loadedGoogleSheetBackup.data?.gameSettings ? "있음" : "없음"}
                  </div>
                </div>
              </div>

              <div className="border-t border-emerald-50 pt-2 flex justify-between items-center flex-wrap gap-2">
                <p className="text-[10px] text-emerald-800 font-medium">
                  * 주의: 적용하기 버튼을 누르면 현재 데이터베이스에 교실 백업 데이터가 적용됩니다.
                </p>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setLoadedGoogleSheetBackup(null);
                      setGoogleSheetLoadedTime(null);
                    }}
                    className="py-1 px-3 border-slate-200 text-slate-600 bg-white hover:bg-slate-50 font-bold text-[11px]"
                  >
                    미리보기 삭제
                  </Button>
                  <Button
                    variant="green"
                    size="sm"
                    onClick={() => setGsRestoreConfirmOpen(true)}
                    className="py-1 px-3 bg-emerald-600 hover:bg-emerald-700 border-emerald-600 text-white font-extrabold text-[11px] cursor-pointer"
                  >
                    백업 데이터 적용하기
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* 구글시트 적용 확인 팝업/모달 카드 */}
          {gsRestoreConfirmOpen && (
            <div className="mt-4 p-4 border border-rose-200 bg-rose-50/40 rounded-xl space-y-3 animate-fade-in-down shadow-sm">
              <div className="flex items-center gap-2 text-rose-800 font-extrabold text-xs">
                <ShieldAlert className="w-4 h-4 animate-bounce" />
                <span>데이터 베이스 복원 전 최종 확인</span>
              </div>
              <p className="text-[11px] text-rose-950 leading-relaxed font-semibold">
                “구글시트에서 불러온 데이터를 적용하면 현재 서버 설정 일부가 백업 파일 내용으로 변경됩니다. 계속할까요?”
              </p>
              <div className="flex justify-end gap-2.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setGsRestoreConfirmOpen(false)}
                  className="py-1 px-3 text-[11px] font-bold border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  취소
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={handleApplyGoogleSheetBackup}
                  disabled={isGoogleSheetApplying}
                  className="py-1 px-3.5 text-[11px] bg-rose-600 hover:bg-rose-700 border-[#FFDAC1] text-white font-extrabold cursor-pointer"
                >
                  {isGoogleSheetApplying ? "⏳ 교실 데이터 적용 중..." : "적용하기"}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* 시간대별 주기 자동 백업 및 복원 컨트롤러 비활성화 */}
        <div className="mb-6 border border-indigo-100 bg-indigo-50/20 rounded-2xl p-4 text-left hidden">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="text-lg">🕒</span>
              <div>
                <h5 className="font-bold text-indigo-900 text-sm">시간대별 주기 자동 백업 및 다이렉트 복원</h5>
                <p className="text-[11px] text-indigo-700 mt-0.5 leading-relaxed">최근 3일 내의 자동/수동 백업 시점(30분 주기)을 추적하고 손쉽게 학급을 통째로 롤백 복원합니다.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowBackupsPanel(!showBackupsPanel);
                  if (!showBackupsPanel) fetchBackups();
                }}
                className="py-1.5 px-3 border-indigo-200 text-indigo-700 bg-white hover:bg-indigo-50/50 text-xs font-bold"
              >
                {showBackupsPanel ? "숨기기 ▲" : "백업 목록 보기 ▼"}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleCreateManualBackup}
                className="py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold border-indigo-600 cursor-pointer"
              >
                ⚡️ 수동 백업 생성
              </Button>
            </div>
          </div>

          {showBackupsPanel && (
            <div className="mt-4 pt-4 border-t border-indigo-100/50 space-y-3.5">
              {loadingBackups ? (
                <div className="text-center py-6 text-indigo-600 font-bold text-xs flex items-center justify-center gap-1.5">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>백업 데이터베이스 검색 중...</span>
                </div>
              ) : backups.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-xs bg-white rounded-xl border border-indigo-50">
                  아직 기록된 복원용 백업 시점이 한 개도 없습니다. (잠시 후 백업 Baseline이 생성됩니다)
                </div>
              ) : (
                <div className="overflow-hidden rounded-xl border border-indigo-100/40 bg-white shadow-xs">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-indigo-50/50 text-indigo-900 font-bold border-b border-indigo-100/50">
                        <th className="p-2.5 w-12 text-center">번호</th>
                        <th className="p-2.5 w-44">저장 시간</th>
                        <th className="p-2.5 w-44">한국시간 저장 슬롯</th>
                        <th className="p-2.5 w-24 text-center">회원 수</th>
                        <th className="p-2.5 w-28 text-center">저장 방식</th>
                        <th className="p-2.5">명단 요약</th>
                        <th className="p-2.5 w-28 text-center">복구 행동</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-indigo-50/30">
                      {backups.map((bk, idx) => {
                        const isAuto = bk.source === "auto";
                        const displayKstTime = bk.createdAtKST || (bk.timestamp ? new Date(bk.timestamp).toLocaleString("ko-KR", {
                          year: "numeric",
                          month: "2-digit",
                          day: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit"
                        }) : "알 수 없음");

                        return (
                          <tr key={bk.id} className="hover:bg-indigo-50/10 transition-colors">
                            <td className="p-2.5 text-center text-slate-400 font-mono font-bold">{idx + 1}</td>
                            <td className="p-2.5 font-semibold text-slate-800">
                              {displayKstTime}
                            </td>
                            <td className="p-2.5 font-bold text-sky-755 font-mono">
                              {bk.snapshotSlotKey || "이전 저장본"}
                            </td>
                            <td className="p-2.5 text-center font-bold text-indigo-600 font-mono">
                              {bk.memberCount ?? bk.studentCount}명
                            </td>
                            <td className="p-2.5 text-center">
                              <span className={`inline-block px-1.5 py-0.5 rounded-full text-[9px] font-black ${
                                isAuto 
                                  ? "bg-sky-50 text-sky-700 border border-sky-100" 
                                  : "bg-indigo-50 text-indigo-700 border border-indigo-100"
                              }`}>
                                {bk.memo || (isAuto ? "자동 저장" : "수동 저장")}
                              </span>
                            </td>
                            <td className="p-2.5 text-slate-500 font-semibold truncate max-w-xs">
                              {bk.studentListSnippet}
                            </td>
                            <td className="p-2.5 text-center flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => handleRestoreBackup(bk.id, bk.timestamp || bk.createdAt)}
                                className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-md font-bold text-[10px] cursor-pointer transition-colors"
                              >
                                🔄 복원
                              </button>
                              <button
                                onClick={() => handleDeleteBackup(bk.id)}
                                className="px-1.5 py-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 rounded-md font-bold text-[10px] cursor-pointer transition-colors"
                              >
                                🗑️ 삭제
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <div className="p-2.5 bg-[#FAF9F5] border-t border-indigo-100/30 text-[10.5px] text-[#6A6A50] leading-relaxed select-none">
                    ※ <strong>팁!</strong> 이 백업 저장소는 일반 업데이트, 리셋, 동기화 과정에서 절대로 간섭받거나 훼손 조치되지 않는 마스터 볼륨 공간입니다.
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 학급 소속 그룹(반) 이름 및 광장 배경 변경 센터 */}
        <div className="mb-6 bg-[#FAF9F5]/45 border border-[#E8E6D9] rounded-2xl p-5 text-left">
          <div className="flex items-center gap-2 mb-3.5">
            <span className="text-xl">⚙️</span>
            <div>
              <h5 className="font-bold text-[#5A5A40] text-sm">학급 소속 그룹(반) 이름 및 광장 배경 변경 센터</h5>
              <p className="text-[11px] text-[#8A8A70] mt-0.5 leading-relaxed">
                학생들을 분류할 소속 그룹(반)의 이름을 직접 변경/추가하고, 광장(Plaza) 마당을 꾸밀 뒷배경 이미지 주소를 설정합니다.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            
            {/* Left: Plaza Background URL config */}
            <div className="space-y-3 bg-white p-4 rounded-xl border border-[#E8E6D9]">
              <label className="text-xs font-bold text-[#5A5A40] block">
                🏞️ 광장 배경 이미지 URL 바꾸기
              </label>
              <p className="text-[10px] text-[#9A9A80] leading-normal leading-relaxed">
                <strong>💡 권장 해상도 규격:</strong> 800 x 600 화소 (4:3 가로 비율) 또는 일반 16:9 와이드 수치입니다. Unsplash나 웹 상의 이쁜 수풀/수업 일러스트 링크 주소를 입력하세요.
              </p>
              <input
                type="text"
                value={editingPlazaBgUrl}
                onChange={(e) => setEditingPlazaBgUrl(e.target.value)}
                placeholder="https://images.unsplash.com/... 또는 기타 이미지 주소"
                className="w-full bg-slate-50 border border-slate-200 p-2 text-xs font-semibold text-slate-700 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-400 placeholder-slate-400"
              />
              {editingPlazaBgUrl && (
                <div className="mt-2 text-center bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <span className="text-[9px] font-bold text-slate-400 block mb-1">🖼️ 실시간 이미지 미리보기</span>
                  <img 
                    src={editingPlazaBgUrl} 
                    alt="광장 이미지 미리보기" 
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=1200';
                    }}
                    className="mx-auto max-h-32 object-cover rounded-md border text-[9px] text-slate-400 block" 
                  />
                </div>
              )}
            </div>

            {/* Right: Group lists config */}
            <div className="space-y-3 bg-white p-4 rounded-xl border border-[#E8E6D9]">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#5A5A40]">
                  🗂️ 회원 소속 분류 그룹 고치기 (반 리스트)
                </label>
                <button
                  type="button"
                  onClick={() => setEditingGroupNamesList(prev => [...prev, `새로운 그룹 ${prev.length + 1}`])}
                  className="text-[10px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded cursor-pointer"
                >
                  ➕ 그룹(반) 추가
                </button>
              </div>
              <p className="text-[10px] text-[#9A9A80] leading-normal">
                학급 회원들을 분류할 반 이름을 작성해주세요. 삭제 시 해당 그룹 지정 정보 대신 '미분류'로 자동 연동됩니다.
              </p>
              
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {editingGroupNamesList.map((gName, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-400 font-bold w-4 font-mono">{idx + 1}</span>
                    <input
                      type="text"
                      value={gName}
                      onChange={(e) => {
                        const copy = [...editingGroupNamesList];
                        copy[idx] = e.target.value;
                        setEditingGroupNamesList(copy);
                      }}
                      placeholder="예: 1반, 샛별반, 햇살반"
                      className="flex-grow bg-slate-50 border border-slate-200 p-2 text-xs font-bold text-slate-700 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-400"
                    />
                    <button
                      type="button"
                      disabled={editingGroupNamesList.length <= 1}
                      onClick={() => setEditingGroupNamesList(prev => prev.filter((_, i) => i !== idx))}
                      className="p-2 text-xs text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-xl font-bold cursor-pointer transition-colors disabled:opacity-50"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {settingsActionMessage && (
            <div className={`p-3 mt-3.5 border rounded-xl text-xs font-bold ${
              settingsActionMessage.type === "success" 
                ? "bg-[#B5EAD7]/40 border-[#83CCA1] text-[#2F5245]" 
                : "bg-red-50/50 border-[#FFDAC1] text-[#7A3631]"
            }`}>
              {settingsActionMessage.text}
            </div>
          )}

          <div className="mt-4 flex justify-end">
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleSaveClassroomSettings()}
              disabled={isUpdatingSettings}
              className="py-1.5 px-5 bg-indigo-600 border-indigo-600 hover:bg-indigo-700 text-white font-bold select-none cursor-pointer"
            >
              {isUpdatingSettings ? "⏳ 학급 설정 적용 중..." : "💾 변경된 모든 환경설정 저장하기"}
            </Button>
          </div>
        </div>

        {loadingStudents && students.length === 0 ? (
          <div id="loading-students-bar" className="text-center py-8 text-[#9A9A80] font-bold text-xs animate-pulse">
            학급 구성원 정보를 불러오는 중입니다...
          </div>
        ) : (
          <div className="space-y-4">
            {Array.from(new Set([
              ...groupNames,
              ...students.map(s => s.group_name || "미분류")
            ])).filter(Boolean).map((groupName) => {
              const groupStudents = students.filter(s => (s.group_name || "미분류") === groupName);
              const isExpanded = !!expandedGroups[groupName];

              return (
                <div key={groupName} className="border border-[#E8E6D9] rounded-2xl overflow-hidden bg-white shadow-xs text-left">
                  <button
                    type="button"
                    onClick={() => setExpandedGroups(prev => ({ ...prev, [groupName]: !prev[groupName] }))}
                    className="w-full flex items-center justify-between p-4 bg-[#FAF9F5] hover:bg-[#F2F1EC] transition-colors font-extrabold text-[#5A5A40] text-sm cursor-pointer select-none"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{isExpanded ? "📂" : "📁"}</span>
                      <span>{groupName} <span className="text-xs font-normal text-slate-500">({groupStudents.length}명)</span></span>
                    </div>
                    <span className="text-xs text-indigo-600 font-bold">
                      {isExpanded ? "접기 ▲" : "열기 ▼"}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-[#E8E6D9]">
                      {groupStudents.length === 0 ? (
                        <div className="p-8 text-center text-[#9A9A80] text-xs font-black bg-[#FAF9F5]/20">
                          이 반에 등록된 학생이 없습니다.
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-[#FAF9F5] border-b border-[#E8E6D9] text-[#7A7A60] font-extrabold uppercase tracking-wide">
                                <th className="p-3.5 w-16 text-center">물방울</th>
                                <th className="p-3.5">닉네임 (접속ID)</th>
                                <th className="p-3.5 w-32">소속 반 / 그룹</th>
                                <th className="p-3.5 w-32">역할(Role) 설정</th>
                                <th className="p-3.5 w-48">수정할 포인트(P)</th>
                                <th className="p-3.5 w-24 text-center">동작</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E8E6D9]/60">
                              {groupStudents.map((std: Student) => {
                                const isSaving = savingStudentId === std.id;
                                const curPts = editingPoints[std.id] ?? std.points;
                                const curRole = editingRoles[std.id] ?? std.role;
                                const curGroup = editingGroups[std.id] ?? std.group_name ?? "미분류";

                                return (
                                  <tr id={`student-row-${std.id}`} key={std.id} className="hover:bg-[#FCFBF7] transition-colors">
                                    {/* Character bubble */}
                                    <td className="p-3.5 justify-center flex">
                                      <div className="w-10 h-10 flex items-center justify-center">
                                        <CharacterBubble
                                          characterId={std.character_id}
                                          size="sm"
                                          equippedItems={std.equipped_items}
                                          dropletColor={std.droplet_color_key ? {
                                            key: std.droplet_color_key,
                                            name: std.droplet_color_name || "",
                                            color_value: std.droplet_color_value || "",
                                            gradient_from: std.droplet_color_gradient_from || "",
                                            gradient_to: std.droplet_color_gradient_to || "",
                                            rarity: std.droplet_color_rarity || "common"
                                          } : null}
                                        />
                                      </div>
                                    </td>

                                    {/* Nickname & ID */}
                                    <td className="p-3.5 select-all">
                                      {editingNicknameId === std.id ? (
                                        <div className="space-y-1.5 max-w-[200px] text-left">
                                          <input
                                            id={`input-edit-nickname-${std.id}`}
                                            type="text"
                                            value={editingNicknameVal}
                                            onChange={(e) => setEditingNicknameVal(e.target.value)}
                                            className="w-full bg-white border border-[#E8E6D9] px-2 py-1.5 rounded-lg text-[#5A5A40] text-xs font-bold focus:outline-none focus:ring-1 focus:ring-indigo-400"
                                            placeholder="수정할 닉네임"
                                            maxLength={12}
                                          />
                                          <div className="flex gap-1">
                                            <button
                                              id={`btn-save-nickname-${std.id}`}
                                              type="button"
                                              onClick={() => handleSaveNicknameSubmit(std.id)}
                                              className="bg-[#B5EAD7] hover:bg-[#83CCA1] text-[#2F5245] px-2 py-1 rounded text-[10px] font-black cursor-pointer shadow-3xs"
                                            >
                                              적용
                                            </button>
                                            <button
                                              id={`btn-cancel-nickname-${std.id}`}
                                              type="button"
                                              onClick={() => setEditingNicknameId(null)}
                                              className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded text-[10px] font-bold cursor-pointer"
                                            >
                                              취소
                                            </button>
                                          </div>
                                        </div>
                                      ) : (
                                        <>
                                          <div className="font-extrabold text-[#5A5A40] text-sm flex items-center gap-1.5 flex-wrap">
                                            <span>{std.nickname}</span>
                                            <span className="text-xs text-slate-400 font-bold font-mono">({std.login_id || std.nickname})</span>
                                            
                                            <button
                                              id={`btn-trigger-edit-nick-${std.id}`}
                                              type="button"
                                              onClick={() => {
                                                setEditingNicknameId(std.id);
                                                setEditingNicknameVal(std.nickname);
                                              }}
                                              className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold bg-indigo-50 hover:bg-indigo-100 px-1.5 py-0.5 rounded cursor-pointer transition-colors"
                                              title="닉네임 이름 수정"
                                            >
                                              수정 ✏️
                                            </button>

                                            {std.id === user.id && (
                                              <span className="text-[9px] bg-[#E2F0CB] text-[#5A6D40] px-1 py-0.25 rounded font-sans">나</span>
                                            )}
                                          </div>
                                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">UID: {std.id}</div>
                                        </>
                                      )}
                                    </td>

                                    {/* Group selection dropdown */}
                                    <td className="p-3.5">
                                      <select
                                        id={`student-group-select-${std.id}`}
                                        value={curGroup}
                                        onChange={(e) => {
                                          setEditingGroups(prev => ({ ...prev, [std.id]: e.target.value }));
                                        }}
                                        className="bg-white border border-[#E8E6D9] p-1.5 rounded-lg text-xs font-bold text-[#5A5A40] w-full focus:outline-none focus:ring-1 focus:ring-indigo-400"
                                      >
                                        {groupNames.map((g) => (
                                          <option key={g} value={g}>{g}</option>
                                        ))}
                                        {!groupNames.includes("미분류") && (
                                          <option value="미분류">미분류</option>
                                        )}
                                      </select>
                                    </td>

                                    {/* Role selection dropdown */}
                                    <td className="p-3.5">
                                      <select
                                        id={`student-role-select-${std.id}`}
                                        value={curRole}
                                        onChange={(e) => {
                                          setEditingRoles(prev => ({ ...prev, [std.id]: e.target.value as any }));
                                        }}
                                        className="bg-white border border-[#E8E6D9] p-1.5 rounded-lg text-xs font-bold text-[#5A5A40] w-full focus:outline-none focus:ring-1 focus:ring-indigo-400"
                                      >
                                        <option value="student">학생 (Student)</option>
                                        <option value="admin">선생님 (Admin)</option>
                                      </select>
                                    </td>

                                    {/* Points update input field */}
                                    <td className="p-3.5">
                                      <div className="flex flex-col gap-1.5 max-w-[190px]">
                                        <div className="flex items-center gap-1.5">
                                          <input
                                            id={`student-points-input-${std.id}`}
                                            type="number"
                                            min="0"
                                            max="999999"
                                            value={curPts}
                                            onChange={(e) => {
                                              const val = Math.max(0, parseInt(e.target.value) || 0);
                                              setEditingPoints(prev => ({ ...prev, [std.id]: val }));
                                            }}
                                            className="w-full bg-white border border-[#E8E6D9] px-2 py-1 rounded-md text-xs font-bold font-mono focus:outline-none focus:ring-1 focus:ring-indigo-400"
                                          />
                                          <div className="flex gap-0.5">
                                            <button
                                              id={`add-100-btn-${std.id}`}
                                              type="button"
                                              onClick={() => {
                                                setEditingPoints(prev => ({ ...prev, [std.id]: (prev[std.id] ?? std.points) + 100 }));
                                              }}
                                              className="bg-[#F5F5F0] hover:bg-[#E8E6D9] border border-[#E8E6D9] px-1 py-0.5 rounded text-[9px] font-bold text-slate-600 cursor-pointer"
                                              title="+100 포인트 추가"
                                            >
                                              +100
                                            </button>
                                            <button
                                              id={`add-500-btn-${std.id}`}
                                              type="button"
                                              onClick={() => {
                                                setEditingPoints(prev => ({ ...prev, [std.id]: (prev[std.id] ?? std.points) + 500 }));
                                              }}
                                              className="bg-[#F5F5F0] hover:bg-[#E8E6D9] border border-[#E8E6D9] px-1 py-0.5 rounded text-[9px] font-bold text-slate-600 cursor-pointer"
                                              title="+500 포인트 추가"
                                            >
                                              +500
                                            </button>
                                          </div>
                                        </div>

                                        {/* 회원관리 토글 버튼 */}
                                        <div className="flex justify-end">
                                          <button
                                            id={`manage-student-btn-${std.id}`}
                                            type="button"
                                            onClick={() => {
                                              setManagingStudentId(managingStudentId === std.id ? null : std.id);
                                            }}
                                            className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-1.5 py-0.5 rounded text-[9px] font-bold text-indigo-700 cursor-pointer text-right"
                                          >
                                            회원관리 {managingStudentId === std.id ? "▲" : "▼"}
                                          </button>
                                        </div>

                                        {/* 회원관리 세부 제어 박스 */}
                                        {managingStudentId === std.id && (
                                          <div className="p-1.5 bg-[#FAF9F5] border border-indigo-100 rounded-md flex items-center justify-between gap-1 transition-all">
                                            <span className="text-[9px] font-bold text-indigo-800 font-display">조작:</span>
                                            <div className="flex gap-1">
                                              <button
                                                id={`reset-student-btn-${std.id}`}
                                                type="button"
                                                onClick={() => handleResetStudent(std.id, std.nickname)}
                                                className="bg-amber-500 hover:bg-amber-600 text-white px-1.5 py-0.5 rounded text-[9px] font-bold cursor-pointer font-extrabold"
                                                title="포인트 및 아이템 초기화"
                                              >
                                                초기화
                                              </button>
                                              {std.id !== user.id && (
                                                <button
                                                  id={`delete-student-btn-${std.id}`}
                                                  type="button"
                                                  onClick={() => handleDeleteStudent(std.id, std.nickname)}
                                                  className="bg-red-600 hover:bg-red-700 text-white px-1.5 py-0.5 rounded text-[9px] font-bold cursor-pointer font-extrabold"
                                                  title="회원 삭제"
                                                >
                                                  제거
                                                </button>
                                              )}
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    </td>

                                    {/* Action buttons save */}
                                    <td className="p-3.5 text-center font-bold">
                                      <Button
                                        id={`student-save-btn-${std.id}`}
                                        variant={isSaving ? "outline" : "pink"}
                                        size="sm"
                                        onClick={() => handleUpdateStudent(std.id)}
                                        disabled={isSaving}
                                        className="w-full py-1.5 text-[11px] font-bold flex items-center justify-center gap-1"
                                      >
                                        {isSaving ? (
                                          <RefreshCw className="w-3 h-3 animate-spin text-[#9A9A80]" />
                                        ) : (
                                          <Save className="w-3 h-3" />
                                        )}
                                        <span>저장</span>
                                      </Button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}


      </Card>
      )}

      {/* 4. 기프티콘 매달 관리 시스템 */}
      {activeTab === "shop" && (<>
        <Card variant="white" className="p-6">
        <h4 className="font-bold text-[#8C5A3C] text-lg flex items-center gap-1.5 mb-4">
          <Gift className="w-5 h-5 text-[#8C5A3C]" />
          <span>🎫 매달 달라지는 기프티콘(상평) 관리 시스템</span>
        </h4>
        <p className="text-xs text-slate-500 mb-4 font-semibold leading-relaxed">
          선생님! 매달 상품명과 교환 포인트 단가, 선착순 한정 수량을 자율적으로 조절할 수 있습니다. 수량을 <code className="text-rose-600 bg-rose-50 px-1 py-0.25 rounded font-mono font-bold">-1</code>로 지정하시면 제외수량제한이 풀려 무제한으로 변경됩니다.
        </p>

        {giftActionMessage && (
          <div className={`p-4 mb-4 border rounded-2xl text-xs font-bold ${
            giftActionMessage.type === "success" 
              ? "bg-[#B5EAD7]/45 border-[#83CCA1] text-[#2F5245]" 
              : "bg-rose-50 border-[#FFDAC1] text-[#7A3631]"
          }`}>
            {giftActionMessage.type === "success" ? "🎉 " : "⚠️ "}
            {giftActionMessage.text}
          </div>
        )}

        {adminGifticons.length === 0 ? (
          <div className="p-4 text-center rounded-xl bg-slate-50 border text-xs text-[#9A9A80]">
            상점에 연동된 기프티콘 모듈 캐시가 비어있습니다.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {adminGifticons.map((gift, idx) => (
              <div key={gift.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3.5">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="text-xs font-black text-[#5A5A40]">상품 슬롯 {idx + 1} ({gift.id})</span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded">현재 {gift.sold_qty || 0}개 교환됨</span>
                </div>
                
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">🎁 기프티콘 상품 이름</label>
                  <input
                    type="text"
                    value={gift.name}
                    onChange={(e) => {
                      const next = [...adminGifticons];
                      next[idx].name = e.target.value;
                      setAdminGifticons(next);
                    }}
                    className="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">💰 필요 포인트 (P)</label>
                    <input
                      type="number"
                      value={gift.price}
                      min="1"
                      onChange={(e) => {
                        const next = [...adminGifticons];
                        next[idx].price = Math.max(1, parseInt(e.target.value) || 0);
                        setAdminGifticons(next);
                      }}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs font-bold font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">🚨 제한 수량 (-1: 무제한)</label>
                    <input
                      type="number"
                      value={gift.limit_qty}
                      min="-1"
                      onChange={(e) => {
                        const next = [...adminGifticons];
                        next[idx].limit_qty = parseInt(e.target.value) || 0;
                        setAdminGifticons(next);
                      }}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs font-bold font-mono"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <Button
            variant="pink"
            size="md"
            disabled={updatingGifts}
            onClick={handleSaveGifticonsConfig}
            className="px-6 font-bold flex items-center gap-1.5"
          >
            {updatingGifts ? <RefreshCw className="animate-spin w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>이번 달 기프티콘 셋팅 적용하기</span>
          </Button>
        </div>
      </Card>

      <Card variant="white" className="p-6 mt-6">
        <h4 className="font-bold text-[#8C5A3C] text-lg flex items-center gap-1.5 mb-2">
          <Sparkles className="w-5 h-5 text-[#8C5A3C] animate-pulse" />
          <span>✨ 학급 상점 특별 등급 및 특별판매 패키지 제어판</span>
        </h4>
        <p className="text-xs text-slate-500 mb-6 font-semibold leading-relaxed">
          학생 상점의 <strong>“특별”</strong> 등급 특별판매 전용 패키지를 켜고 끌 수 있습니다.
          <br />
          <span className="text-[#8C5A3C]">✔ 특별 등급 개별 가격은 300P 고정 단가입니다.</span>
          <br />
          <span className="text-rose-500">※ 패키지가 OFF(판매 중지) 상태가 되더라도, 이미 아이템을 소장한 학생은 본인의 꾸미기 인벤토리에서 계속 장착해 사용할 수 있습니다.</span>
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Sanrio-like Package */}
          <div className="p-5 bg-[#FDF8F3] rounded-3xl border border-[#F5E6D3]/45 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#F5E6D3]/40 pb-3">
              <div className="space-y-1">
                <span className="text-sm font-black text-[#5A5A40]">🌸 산리오 오마주 파스텔 패키지</span>
                <p className="text-[10px] text-slate-400 font-bold">20종의 큐트 솜사탕 테마 장치 및 헬로키티 오마주 악세사리 일람</p>
              </div>
              <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                packagesState.sanrio_pastel 
                  ? "bg-[#E8F8F5] text-[#117A65]" 
                  : "bg-slate-100 text-slate-400"
              }`}>
                {packagesState.sanrio_pastel ? "판매 진행중 (ON)" : "판매 중지 (OFF)"}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-xs text-slate-500 font-bold">
                <span>총 아이템 수: <strong className="text-[#8C5A3C]">20종</strong></span>
                <span className="mx-2">|</span>
                <span>단가: <strong className="text-rose-500">300P</strong></span>
              </div>
              <button
                onClick={() => handleTogglePackage("sanrio_pastel", !!packagesState.sanrio_pastel)}
                disabled={updatingPackages}
                className={`px-4 py-2 text-xs font-black rounded-2xl cursor-pointer transition-all ${
                  packagesState.sanrio_pastel
                    ? "bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold active:scale-95"
                    : "bg-[#B5EAD7] hover:bg-[#97DCC3] text-[#2F5245] font-bold active:scale-95"
                }`}
              >
                {packagesState.sanrio_pastel ? "판매 종료 (OFF)" : "판매 시작 (ON)"}
              </button>
            </div>
          </div>

          {/* Summer Package */}
          <div className="p-5 bg-[#EDF7FC] rounded-3xl border border-[#BDDDF4]/40 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#BDDDF4]/40 pb-3">
              <div className="space-y-1">
                <span className="text-sm font-black text-[#1E3A8A]">🌊 시원하고 상큼한 여름 해변 패키지</span>
                <p className="text-[10px] text-slate-400 font-bold font-semibold">20종의 여름 바캉스 수영복, 비치볼, 갈매기, 선글라스 일람</p>
              </div>
              <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                packagesState.summer 
                  ? "bg-blue-50 text-blue-700" 
                  : "bg-slate-100 text-slate-400"
              }`}>
                {packagesState.summer ? "판매 진행중 (ON)" : "판매 중지 (OFF)"}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-xs text-slate-500 font-bold">
                <span>총 아이템 수: <strong className="text-blue-700">20종</strong></span>
                <span className="mx-2">|</span>
                <span>단가: <strong className="text-rose-500">300P</strong></span>
              </div>
              <button
                onClick={() => handleTogglePackage("summer", !!packagesState.summer)}
                disabled={updatingPackages}
                className={`px-4 py-2 text-xs font-black rounded-2xl cursor-pointer transition-all ${
                  packagesState.summer
                    ? "bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold active:scale-95"
                    : "bg-blue-100 hover:bg-blue-200 text-blue-700 font-bold active:scale-95"
                }`}
              >
                {packagesState.summer ? "판매 종료 (OFF)" : "판매 시작 (ON)"}
              </button>
            </div>
          </div>
        </div>
      </Card>
      </>)}

      {activeTab === "blueprint" && (
        <div className="space-y-6">
          <Card variant="white" className="p-6 border border-slate-200 text-left">
            <h4 className="font-bold text-emerald-800 text-lg flex items-center gap-1.5 mb-2">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              <span>📐 캐릭터 의상 및 액세서리 자율 디자인 블루프린트 모눈지</span>
            </h4>
            <p className="text-xs text-slate-500 font-semibold leading-relaxed mb-6">
              선생님! 새로운 의상이나 악세사리를 직접 드로잉하실 때, 기존 슬라임 물방울 캐릭터와의 가로세로 상대적 위치 비율을 완벽히 매칭하기 위한 <strong>1:1 규격 개발자 모눈종이 좌표 시트</strong>입니다.<br />
              모눈종이 위에 마우스를 가져가면 실시간으로 위치하는 상대좌표 <code className="text-emerald-700 bg-emerald-50 px-1 py-0.5 rounded font-bold font-mono">X, Y</code>를 확인할 수 있으며, 하단의 버튼을 눌러 모눈 격자와 투명 물방울 가이드가 완벽히 결합된 SVG 벡터 원본 파일을 무료로 내려받아 Figma, Illustrator, Inkscape 등 전문 디자인 편집 툴의 배경 레이어로 지정하여 즉각적인 의상 작화 작업을 시작할 수 있습니다.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              {/* Left Column: Visual SVG canvas with cursor coordinates tracer */}
              <div className="lg:col-span-3 flex flex-col items-center justify-center p-4 bg-slate-50 border border-slate-200 rounded-3xl relative shadow-inner">
                {/* Float Coordinate Box */}
                <div className="absolute top-4 left-4 px-3 py-1.5 bg-white/95 border border-slate-200 rounded-xl shadow-sm text-xs font-mono font-bold text-slate-700 flex items-center gap-1.5 z-10">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
                  <span>커서 조준점 :</span>
                  <span className="text-rose-600 font-black w-24">
                    {bpHoverCoords ? `(${bpHoverCoords.x}, ${bpHoverCoords.y})` : "마우스 위치"}
                  </span>
                </div>

                <div className="w-full max-w-md aspect-[100/110] relative select-none">
                  <svg
                    id="blueprint-canvas-svg"
                    viewBox="0 0 100 110"
                    className="w-full h-full rounded-2xl border border-slate-300 shadow-md bg-[#FFF] cursor-crosshair transition-all"
                    onMouseMove={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                      const y = Math.round(((e.clientY - rect.top) / rect.height) * 110);
                      setBpHoverCoords({
                        x: Math.max(0, Math.min(100, x)),
                        y: Math.max(0, Math.min(110, y))
                      });
                    }}
                    onMouseLeave={() => setBpHoverCoords(null)}
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <linearGradient id="bp-grad-blue" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#7DD3FC" />
                        <stop offset="50%" stopColor="#38BDF8" />
                        <stop offset="100%" stopColor="#0284C7" />
                      </linearGradient>
                      <linearGradient id="bp-grad-pink" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#F9A8D4" />
                        <stop offset="50%" stopColor="#F472B6" />
                        <stop offset="100%" stopColor="#BE185D" />
                      </linearGradient>
                      <linearGradient id="bp-grad-yellow" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#FDE047" />
                        <stop offset="50%" stopColor="#FACC15" />
                        <stop offset="100%" stopColor="#C2410C" />
                      </linearGradient>
                      <linearGradient id="bp-grad-green" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#86EFAC" />
                        <stop offset="50%" stopColor="#4ADE80" />
                        <stop offset="100%" stopColor="#15803D" />
                      </linearGradient>
                      <linearGradient id="bp-grad-purple" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#D8B4FE" />
                        <stop offset="50%" stopColor="#C084FC" />
                        <stop offset="100%" stopColor="#6D28D9" />
                      </linearGradient>
                      <linearGradient id="bp-grad-rainbow" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FF9AA2" />
                        <stop offset="20%" stopColor="#FFDAC1" />
                        <stop offset="40%" stopColor="#E2F0CB" />
                        <stop offset="60%" stopColor="#B5EAD7" />
                        <stop offset="80%" stopColor="#C7CEEA" />
                        <stop offset="100%" stopColor="#FFB7B2" />
                      </linearGradient>
                    </defs>

                    {/* Background solid clear paper tone */}
                    <rect width="100" height="110" fill="#FCFCFA" />

                    {/* Minor grid lines (dashed, every 5 units) */}
                    {bpShowMinorGrid && (
                      <g>
                        {[5, 15, 25, 35, 45, 55, 65, 75, 85, 95].map(x => (
                          <line
                            key={`minor-grid-x-${x}`}
                            x1={x}
                            y1="0"
                            x2={x}
                            y2="110"
                            stroke={
                              bpGridColor === "slate" ? "#E2E8F0" :
                              bpGridColor === "red" ? "#FFE4E6" :
                              bpGridColor === "sky" ? "#E0F2FE" : "#EEF2FF"
                            }
                            strokeWidth="0.4"
                            strokeDasharray="1,1"
                          />
                        ))}
                        {[5, 15, 25, 35, 45, 55, 65, 75, 85, 95, 105].map(y => (
                          <line
                            key={`minor-grid-y-${y}`}
                            x1="0"
                            y1={y}
                            x2="100"
                            y2={y}
                            stroke={
                              bpGridColor === "slate" ? "#E2E8F0" :
                              bpGridColor === "red" ? "#FFE4E6" :
                              bpGridColor === "sky" ? "#E0F2FE" : "#EEF2FF"
                            }
                            strokeWidth="0.4"
                            strokeDasharray="1,1"
                          />
                        ))}
                      </g>
                    )}

                    {/* Major grid lines (solid, every 10 units) */}
                    <g>
                      {[10, 20, 30, 40, 60, 70, 80, 90].map(x => (
                        <line
                          key={`major-grid-x-${x}`}
                          x1={x}
                          y1="0"
                          x2={x}
                          y2="110"
                          stroke={
                            bpGridColor === "slate" ? "#CBD5E1" :
                            bpGridColor === "red" ? "#FECACA" :
                            bpGridColor === "sky" ? "#BAE6FD" : "#C7D2FE"
                          }
                          strokeWidth="0.75"
                        />
                      ))}
                      {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(y => (
                        <line
                          key={`major-grid-y-${y}`}
                          x1="0"
                          y1={y}
                          x2="100"
                          y2={y}
                          stroke={
                            bpGridColor === "slate" ? "#CBD5E1" :
                            bpGridColor === "red" ? "#FECACA" :
                            bpGridColor === "sky" ? "#BAE6FD" : "#C7D2FE"
                          }
                          strokeWidth="0.75"
                        />
                      ))}
                    </g>

                    {/* Symmetric anchor center line - X=50 */}
                    <line
                      x1="50"
                      y1="0"
                      x2="50"
                      y2="110"
                      stroke={
                        bpGridColor === "slate" ? "#64748B" :
                        bpGridColor === "red" ? "#DC2626" :
                        bpGridColor === "sky" ? "#0284C7" : "#4F46E5"
                      }
                      strokeWidth="1.25"
                      strokeDasharray="3,2"
                    />

                    {/* Transparent Water Droplet Body in Grid */}
                    <g id="grid-droplet-layers">
                      {/* Ground Shadow */}
                      <ellipse
                        cx="50"
                        cy="98"
                        rx="24"
                        ry="4"
                        fill="#5A5A40"
                        fillOpacity={bpOpacity * 0.4}
                      />

                      {/* feet */}
                      <ellipse
                        cx="34"
                        cy="96"
                        rx="6"
                        ry="4"
                        fill={`url(#bp-grad-${bpColor})`}
                        opacity={bpOpacity}
                      />
                      <ellipse
                        cx="66"
                        cy="96"
                        rx="6"
                        ry="4"
                        fill={`url(#bp-grad-${bpColor})`}
                        opacity={bpOpacity}
                      />

                      {/* left hand */}
                      <ellipse
                        cx="15"
                        cy="71"
                        rx="5"
                        ry="4"
                        fill={`url(#bp-grad-${bpColor})`}
                        opacity={bpOpacity}
                        transform="rotate(-15 15 71)"
                      />

                      {/* right hand */}
                      <ellipse
                        cx="85"
                        cy="71"
                        rx="5"
                        ry="4"
                        fill={`url(#bp-grad-${bpColor})`}
                        opacity={bpOpacity}
                        transform="rotate(15 85 71)"
                      />

                      {/* MAIN TEARDROP SLIME BODY */}
                      <path
                        d="M 50 18 C 70 42, 84 55, 84 72 A 34 34 0 0 1 16 72 C 16 55, 30 42, 50 18 Z"
                        fill={`url(#bp-grad-${bpColor})`}
                        opacity={bpOpacity}
                        stroke="#1E293B"
                        strokeWidth="1.2"
                        strokeOpacity={bpOpacity * 1.5}
                      />

                      {/* 3D Glass Wet Glare highlight */}
                      <ellipse
                        cx="34"
                        cy="42"
                        rx="3.5"
                        ry="7.5"
                        fill="white"
                        fillOpacity={bpOpacity * 1.25}
                        transform="rotate(-28 34 42)"
                      />
                      <circle
                        cx="28"
                        cy="52"
                        r="1.8"
                        fill="white"
                        fillOpacity={bpOpacity * 1.0}
                      />

                      {/* Cheeks pink blush circles */}
                      <circle cx="28" cy="65" r="4.5" fill="#FF8093" fillOpacity={bpOpacity * 1.8} />
                      <circle cx="72" cy="65" r="4.5" fill="#FF8093" fillOpacity={bpOpacity * 1.8} />

                      {/* Normal round eyes */}
                      <ellipse cx="38" cy="58" rx="4.5" ry="7" fill="#2C351D" fillOpacity={bpOpacity * 2.2} />
                      <ellipse cx="62" cy="58" rx="4.5" ry="7" fill="#2C351D" fillOpacity={bpOpacity * 2.2} />
                      {/* eye specks */}
                      <circle cx="36" cy="56" r="1.5" fill="white" fillOpacity={bpOpacity * 2.2} />
                      <circle cx="60" cy="56" r="1.5" fill="white" fillOpacity={bpOpacity * 2.2} />

                      {/* Smiling mouth curve */}
                      <path
                        d="M 46 64 Q 50 69 54 64"
                        fill="none"
                        stroke="#2C351D"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeOpacity={bpOpacity * 2.2}
                      />
                    </g>

                    {/* GRID AXES LABELS (X numbers every 10, Y numbers every 10) */}
                    <g opacity="0.8">
                      {/* X coordinates at bottom bar */}
                      {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(x => (
                        <text
                          key={`axis-lbl-x-${x}`}
                          x={x}
                          y="108"
                          fontSize="3.8"
                          fontFamily="monospace"
                          fontWeight="bold"
                          fill="#475569"
                          textAnchor="middle"
                        >
                          {x}
                        </text>
                      ))}

                      {/* Y coordinates at left margin */}
                      {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(y => (
                        <text
                          key={`axis-lbl-y-${y}`}
                          x="1.5"
                          y={y + 1.2}
                          fontSize="3.8"
                          fontFamily="monospace"
                          fontWeight="bold"
                          fill="#475569"
                          textAnchor="start"
                        >
                          {y}
                        </text>
                      ))}
                    </g>

                    {/* Real-time laser-sight guides tracing client cursor coordinates */}
                    {bpHoverCoords && (
                      <g className="hover-guide-element pointer-events-none">
                        <line
                          x1={bpHoverCoords.x}
                          y1="0"
                          x2={bpHoverCoords.x}
                          y2="110"
                          stroke="#EF4444"
                          strokeWidth="0.4"
                          strokeDasharray="2,2"
                        />
                        <line
                          x1="0"
                          y1={bpHoverCoords.y}
                          x2="100"
                          y2={bpHoverCoords.y}
                          stroke="#EF4444"
                          strokeWidth="0.4"
                          strokeDasharray="2,2"
                        />
                        <circle
                          cx={bpHoverCoords.x}
                          cy={bpHoverCoords.y}
                          r="1.8"
                          fill="#EF4444"
                        />
                        {/* Coords text overlay pill inside SVG */}
                        <rect
                          x={bpHoverCoords.x > 75 ? bpHoverCoords.x - 22 : bpHoverCoords.x + 3}
                          y={bpHoverCoords.y > 95 ? bpHoverCoords.y - 10 : bpHoverCoords.y + 3}
                          width="19"
                          height="7.5"
                          rx="1.5"
                          fill="#1E293B"
                        />
                        <text
                          x={bpHoverCoords.x > 75 ? bpHoverCoords.x - 12.5 : bpHoverCoords.x + 12.5}
                          y={bpHoverCoords.y > 95 ? bpHoverCoords.y - 5.0 : bpHoverCoords.y + 8.2}
                          fontSize="3.2"
                          fontFamily="monospace"
                          fontWeight="bold"
                          fill="#F8FAFC"
                          textAnchor="middle"
                        >
                          {`${bpHoverCoords.x},${bpHoverCoords.y}`}
                        </text>
                      </g>
                    )}
                  </svg>
                </div>
              </div>

              {/* Right Column: Custom controls and coordinate reference documentation */}
              <div className="lg:col-span-2 flex flex-col justify-between space-y-4">
                <div className="space-y-4">
                  {/* Grid settings card block */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                    <h5 className="font-extrabold text-slate-800 text-sm mb-3 flex items-center gap-1.5">
                      <span>🎛️ 블루프린트 툴 박스</span>
                    </h5>

                    <div className="space-y-3.5">
                      {/* Opacity adjusting element */}
                      <div>
                        <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                          <span>가이드 투명도 (Opacity)</span>
                          <span className="text-emerald-700 font-extrabold">{Math.round(bpOpacity * 100)}%</span>
                        </div>
                        <input
                          id="opacity-input"
                          type="range"
                          min="0.1"
                          max="1.0"
                          step="0.05"
                          value={bpOpacity}
                          onChange={(e) => setBpOpacity(parseFloat(e.target.value))}
                          className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600 focus:outline-none"
                        />
                      </div>

                      {/* Color switching element */}
                      <div>
                        <label htmlFor="bp-color-picker" className="block text-xs font-bold text-slate-600 mb-1">
                          물방울 가이드 색상 변경
                        </label>
                        <select
                          id="bp-color-picker"
                          value={bpColor}
                          onChange={(e) => setBpColor(e.target.value as any)}
                          className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                        >
                          <option value="blue">💧 파랑 (기본)</option>
                          <option value="pink">🌸 분홍 (부드러움)</option>
                          <option value="yellow">☀️ 노랑 (명랑함)</option>
                          <option value="green">🍃 초록 (싱그러움)</option>
                          <option value="purple">💜 보라 (신비로움)</option>
                          <option value="rainbow">🌈 무지개 (스페셜)</option>
                        </select>
                      </div>

                      {/* Grid color selector */}
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">모눈 격자선 테마</label>
                        <div className="grid grid-cols-4 gap-1.5">
                          {[
                            { key: "slate" as const, name: "회색", bg: "bg-slate-400" },
                            { key: "red" as const, name: "적색", bg: "bg-rose-400" },
                            { key: "sky" as const, name: "청색", bg: "bg-sky-450" },
                            { key: "indigo" as const, name: "자색", bg: "bg-indigo-400" }
                          ].map(item => (
                            <button
                              key={`bp-tc-${item.key}`}
                              type="button"
                              onClick={() => setBpGridColor(item.key)}
                              className={`py-1.5 px-1.5 text-[10px] font-black rounded-lg cursor-pointer flex items-center justify-center gap-1 border transition-all ${
                                bpGridColor === item.key 
                                  ? "bg-slate-800 text-white border-slate-800" 
                                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${item.bg}`}></span>
                              <span>{item.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Visual line checkbox */}
                      <div className="flex items-center justify-between pt-1">
                        <label htmlFor="chk-minor-line" className="text-xs font-bold text-slate-600 cursor-pointer select-none">
                          5단위 미세선(격자) 표시
                        </label>
                        <input
                          id="chk-minor-line"
                          type="checkbox"
                          checked={bpShowMinorGrid}
                          onChange={(e) => setBpShowMinorGrid(e.target.checked)}
                          className="w-4 h-4 text-emerald-600 border-slate-200 rounded focus:ring-emerald-500 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  {/* SVG paths coordinates specifications sheet */}
                  <div className="p-4 bg-amber-50/50 border border-amber-200 rounded-2xl">
                    <h5 className="font-extrabold text-amber-900 text-xs mb-2 flex items-center gap-1.5">
                      <span>📐 완벽 대칭 캐릭터 제작 좌표 요점</span>
                    </h5>
                    <ul className="text-[11px] space-y-1 text-amber-800 font-semibold list-disc list-inside leading-relaxed text-left">
                      <li><strong>가로 세로 캔버스 비율</strong>: 100 x 110</li>
                      <li><strong>수직 대칭 중심선</strong>: <code className="bg-amber-100 px-1 py-0.25 rounded font-mono">X = 50</code></li>
                      <li><strong>눈(Eye) 중심좌표</strong>: 좌 <code className="bg-amber-100 px-1 py-0.25 rounded font-mono">(38, 58)</code> | 우 <code className="bg-amber-100 px-1 py-0.25 rounded font-mono">(62, 58)</code></li>
                      <li><strong>홍조(Cheek) 중심좌표</strong>: 좌 <code className="bg-amber-100 px-1 py-0.25 rounded font-mono">(28, 65)</code> | 우 <code className="bg-amber-100 px-1 py-0.25 rounded font-mono">(72, 65)</code></li>
                      <li><strong>입(Mouth) 정가운데</strong>: <code className="bg-amber-100 px-1 py-0.25 rounded font-mono">X: 50, Y: 64</code></li>
                      <li><strong>정수리 최고 기점</strong>: <code className="bg-amber-100 px-1 py-0.25 rounded font-mono">X: 50, Y: 18</code></li>
                      <li><strong>의상 장착 권장 좌표</strong>: 가로 폭 <code className="bg-amber-100 px-1 py-0.25 rounded font-mono">-2 ~ 102</code>, 세로 시작점 <code className="bg-amber-100 px-1 py-0.25 rounded font-mono">Y: 31</code></li>
                    </ul>
                  </div>
                </div>

                {/* Real physical asset exporter button */}
                <div className="space-y-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const svgEl = document.getElementById("blueprint-canvas-svg");
                      if (!svgEl) return;
                      const clone = svgEl.cloneNode(true) as SVGElement;
                      // Remove dynamic crosshair helpers
                      clone.querySelectorAll(".hover-guide-element").forEach(node => node.remove());

                      const serialized = new XMLSerializer().serializeToString(clone);
                      const blob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
                      const url = URL.createObjectURL(blob);
                      const link = document.createElement("a");
                      link.href = url;
                      link.download = "droplet_character_design_grid.svg";
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                      URL.revokeObjectURL(url);
                    }}
                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-black rounded-2xl shadow-lg shadow-emerald-700/10 cursor-pointer flex items-center justify-center gap-2 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>SVG 블루프린트 벡터 원본 다운로드</span>
                  </button>
                  <p className="text-[10px] text-slate-400 font-semibold text-center leading-normal">
                    Figma, Illustrator의 아트보드에서 그대로 불러와<br />레이어 크기 매칭으로 즉석 오버레이 작업을 할 수 있습니다.
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card variant="white" className="p-6 border border-slate-200 text-left mt-6">
            <h4 className="font-bold text-indigo-800 text-lg flex items-center gap-1.5 mb-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <span>🎁 물방울 공식 상점 전체 데코 자산 일괄 다운로드 센터</span>
            </h4>
            <p className="text-xs text-slate-500 font-semibold leading-relaxed mb-4">
              현재 상점에 등록된 <strong>모든 공식 의상, 모자, 얼굴 장식 자산(SVG 파일)</strong>을 확인하고 백업하거나 일괄 수정하기 위한 허브입니다.<br />
              지정된 비율(1:1) 가로세로 규화가 완벽히 맞춰진 고해상도 벡터 그래픽이며, 아래 버튼을 눌러 새창을 열면 단 한 번의 클릭으로 <strong>전체 ZIP 패키지</strong> 다운로드가 가능합니다.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href="/outfits-exporter.html"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-black text-xs rounded-xl shadow-md transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>🎨 70종 이상 모든 의상/모자/얼굴자산 다운로드 센터 가기 (새창)</span>
              </a>
            </div>
          </Card>
        </div>
      )}

      {activeTab === "suggestion" && (
        <div className="space-y-6 text-left">
          {/* Subtabs lists */}
          <div className="flex border border-slate-200 bg-white p-1 rounded-2xl shadow-sm gap-1 max-w-lg mb-4">
            <button
              type="button"
              onClick={() => setSuggestionSubTab("message")}
              className={`flex-1 py-2 text-center rounded-xl text-xs font-bold transition-all cursor-pointer ${
                suggestionSubTab === "message"
                  ? "bg-purple-100 text-purple-700 shadow-2xs font-extrabold"
                  : "text-slate-500 hover:text-slate-850"
              }`}
            >
              💬 하고싶은말 확인 ({messages.filter(m => !m.isChecked).length})
            </button>
            <button
              type="button"
              onClick={() => setSuggestionSubTab("design")}
              className={`flex-1 py-2 text-center rounded-xl text-xs font-bold transition-all cursor-pointer ${
                suggestionSubTab === "design"
                  ? "bg-purple-100 text-purple-700 shadow-2xs font-extrabold"
                  : "text-slate-500 hover:text-slate-850"
              }`}
            >
              🎨 제출된 의상 ({studentDesigns.filter(d => !d.isChecked).length})
            </button>
            <button
              type="button"
              onClick={() => setSuggestionSubTab("blueprint")}
              className={`flex-1 py-2 text-center rounded-xl text-xs font-bold transition-all cursor-pointer ${
                suggestionSubTab === "blueprint"
                  ? "bg-purple-100 text-purple-700 shadow-2xs font-extrabold"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              📐 기초 도안 관리 ({blueprintDrafts.length})
            </button>
          </div>

          {/* Filter options toggle */}
          {suggestionSubTab !== "blueprint" && (
            <div className="flex items-center gap-3 bg-[#FCFBF7] border border-[#E8E6D9] px-4 py-3 rounded-2xl max-w-lg mb-4 shadow-3xs">
              <span className="text-xs font-extrabold text-[#5A5A40]">🔍 필터링 모드 설정:</span>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showUncheckedOnly}
                  onChange={(e) => setShowUncheckedOnly(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-650"></div>
                <span className="ml-2 text-xs font-bold text-slate-700">
                  {showUncheckedOnly ? "미처리 대상만 보기" : "전체 제출 내역 보기 (처리 완료 포함)"}
                </span>
              </label>
            </div>
          )}

          {/* Loading status */}
          {loadingSuggestions && (
            <div className="p-12 text-center text-xs font-bold text-slate-400 animate-pulse">
              데이터를 실시간 동기화 중입니다... 🔄
            </div>
          )}

          {/* Sub-tab 1: Student Messages / Suggestions */}
          {!loadingSuggestions && suggestionSubTab === "message" && (() => {
            const listToRender = showUncheckedOnly ? messages.filter(m => !m.isChecked) : messages;
            return (
              <Card variant="white" className="p-6">
                <h4 className="text-base font-extrabold text-slate-800 border-b pb-2 mb-4 flex items-center justify-between">
                  <span>💌 학생들이 남긴 소중한 말</span>
                  <span className="text-xs text-slate-400 font-normal">
                    전체: {messages.length}개 / 미처리: {messages.filter(m => !m.isChecked).length}개
                  </span>
                </h4>

                {listToRender.length === 0 ? (
                  <div className="py-12 text-center text-xs font-semibold text-slate-400 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                    {showUncheckedOnly ? "🎉 확인해야 할 새로운 메시지가 없어요!" : "아직 학생들이 보낸 메시지가 없습니다."}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {listToRender.map((msg) => (
                      <div
                        key={msg.suggestionId}
                        className={`p-4 border rounded-2xl flex flex-col justify-between hover:shadow-xs transition-all ${
                          msg.isChecked
                            ? "bg-slate-50/85 border-slate-200 opacity-80"
                            : "bg-purple-50/20 border-purple-100"
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className={`text-xs font-black px-2 py-0.5 rounded-md ${
                              msg.isChecked
                                ? "bg-slate-200 border border-slate-300 text-slate-600"
                                : "bg-indigo-50 border border-indigo-100 text-indigo-700"
                            }`}>
                              작성: {msg.studentNickname}
                            </span>
                            <div className="flex items-center gap-2">
                              {msg.isChecked && (
                                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 px-1.5 py-0.2 rounded">
                                  확인완료 ✓
                                </span>
                              )}
                              <span className="text-[10px] text-slate-400 font-mono font-bold">
                                {msg.createdAt ? msg.createdAt.slice(5, 16) : ""}
                              </span>
                            </div>
                          </div>
                          <h5 className="font-extrabold text-xs text-slate-800">
                            {msg.title || "하고싶은말"}
                          </h5>
                          <p className="text-xs text-slate-600 leading-relaxed bg-white/80 p-2.5 rounded-xl border border-slate-100">
                            {msg.content}
                          </p>
                        </div>

                        <div className="mt-4 flex justify-end">
                          {msg.isChecked ? (
                            <span className="text-xs font-bold text-slate-400 select-none pb-1">
                              ✓ 처리 완료된 글입니다
                            </span>
                          ) : (
                            <Button
                              id={`btn-msg-check-${msg.suggestionId}`}
                              variant="outline"
                              size="sm"
                              onClick={() => handleCheckMessage(msg.suggestionId)}
                              className="text-xs bg-white text-emerald-700 border-[#C1DFB2] hover:bg-emerald-50 py-1 px-2.5 h-8 font-bold"
                            >
                              ✅ 확인 완료
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })()}

          {/* Sub-tab 2: Custom Slime Costumes uploaded by students */}
          {!loadingSuggestions && suggestionSubTab === "design" && (() => {
            const listToRender = showUncheckedOnly ? studentDesigns.filter(d => !d.isChecked) : studentDesigns;
            return (
              <Card variant="white" className="p-6">
                <h4 className="text-base font-extrabold text-slate-800 border-b pb-2 mb-4 flex items-center justify-between">
                  <span>🎨 학생들이 직접 그려서 제안해준 의상 도안</span>
                  <span className="text-xs text-slate-400 font-normal">
                    전체: {studentDesigns.length}개 / 미처리: {studentDesigns.filter(d => !d.isChecked).length}개
                  </span>
                </h4>

                {listToRender.length === 0 ? (
                  <div className="py-12 text-center text-xs font-semibold text-[#9A9A80] border border-dashed border-slate-205 rounded-2xl bg-slate-50/50">
                    {showUncheckedOnly ? "🎨 새로운 학생 창작 의상 아이디어가 아직 없습니다." : "아직 학생들이 제출한 디자인 도안이 없습니다."}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {listToRender.map((design) => (
                      <div
                        key={design.designId}
                        className={`p-4 border rounded-2xl flex flex-col justify-between hover:shadow-xs transition-all ${
                          design.isChecked
                            ? "bg-slate-50 border-slate-200/80 opacity-80"
                            : "bg-amber-50/20 border-amber-100"
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className={`text-xs font-black px-2.5 py-0.5 rounded-md ${
                              design.isChecked
                                ? "bg-slate-200 border border-slate-300 text-slate-600"
                                : "bg-amber-50 border border-amber-100 text-amber-900"
                            }`}>
                              디자이너: {design.studentNickname}
                            </span>
                            <div className="flex items-center gap-2">
                              {design.isChecked && (
                                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 px-1.5 py-0.2 rounded">
                                  확인완료 ✓
                                </span>
                              )}
                              <span className="text-[10px] text-slate-400 font-mono font-bold">
                                {design.createdAt ? design.createdAt.slice(5, 16) : ""}
                              </span>
                            </div>
                          </div>

                          {/* Image Preview */}
                          <div className="p-2 bg-white border border-amber-50 rounded-xl relative overflow-hidden group aspect-video flex items-center justify-center">
                            <img
                              src={design.fileUrl}
                              alt="Student costume proposal draft review"
                              referrerPolicy="no-referrer"
                              className="max-h-[120px] object-contain rounded-lg group-hover:scale-105 transition-transform"
                            />
                          </div>

                          <span className="text-[11px] block font-semibold text-slate-500 truncate text-center font-mono">
                            {design.fileName}
                          </span>
                        </div>

                        <div className="mt-4 flex gap-2">
                          {/* Download link button */}
                          <Button
                            id={`btn-download-costume-${design.designId}`}
                            variant="yellow"
                            size="sm"
                            onClick={() => {
                              const link = document.createElement("a");
                              link.href = design.fileUrl;
                              link.download = `${design.studentNickname}_${design.fileName}`;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                            }}
                            className="flex-1 text-xs py-1 px-2 text-[#7A5B30] bg-amber-100 hover:bg-amber-150"
                          >
                            📥 다운로드
                          </Button>
                          {design.isChecked ? (
                            <span className="flex-1 text-center text-xs font-bold text-slate-400 pt-1.5 cursor-default select-none">
                              처리 완료 ✓
                            </span>
                          ) : (
                            <Button
                              id={`btn-costume-check-${design.designId}`}
                              variant="outline"
                              size="sm"
                              onClick={() => handleCheckCostume(design.designId)}
                              className="flex-1 bg-white text-emerald-800 border-emerald-250 hover:bg-emerald-50 py-1 px-2.5 text-xs font-black rounded-lg"
                            >
                              확인 완료
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })()}

          {/* Sub-tab 3: Blueprint draft upload layouts for teachers */}
          {!loadingSuggestions && suggestionSubTab === "blueprint" && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Left Column: List existing Blueprint Template drafts */}
              <Card variant="white" className="md:col-span-7 p-6 border-slate-200">
                <h4 className="text-base font-extrabold text-slate-800 border-b pb-2 mb-4">
                  💾 학생 다운로드용 캐릭터 기저 도안 목록 ({blueprintDrafts.length})
                </h4>

                {blueprintDrafts.length === 0 ? (
                  <div className="py-12 bg-slate-50 border border-dashed rounded-xl border-slate-200 text-center text-xs font-semibold text-slate-400">
                    아직 업로드된 기초 규격 PNG 도안이 없어요. 우측에서 신규 등록해주세요!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {blueprintDrafts.map((draft) => (
                      <div
                        key={draft.id}
                        className="p-3 bg-slate-55 border rounded-2xl flex items-center justify-between hover:bg-slate-100/50 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <img
                            src={draft.fileUrl}
                            alt="Blueprint draft illustration"
                            referrerPolicy="no-referrer"
                            className="w-12 h-12 rounded-lg object-contain bg-white border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="font-extrabold text-xs text-slate-800 block truncate">
                              {draft.fileName}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              등록일: {draft.created_at ? draft.created_at.slice(0, 10) : ""}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            id={`btn-bp-del-${draft.id}`}
                            variant="danger"
                            size="sm"
                            onClick={() => handleDeleteBlueprint(draft.id)}
                            className="bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 text-xs py-1 px-2.5 h-7 flex items-center rounded-lg"
                          >
                            지우기
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* Right Column: Upload form for new base blueprints */}
              <form onSubmit={handleBlueprintSubmit} className="md:col-span-5">
                <Card variant="white" className="p-6 space-y-4 border-slate-200">
                  <h4 className="text-base font-extrabold text-slate-800 border-b pb-2">
                    ➕ 새 기저 도안 (.png 전용) 등록
                  </h4>

                  {blueprintsStatusMsg && (
                    <div
                      className={`p-3 rounded-xl text-xs font-bold ${
                        blueprintsStatusMsg.type === "success"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200 animate-fadeIn"
                          : "bg-rose-50 text-rose-800 border border-rose-200"
                      }`}
                    >
                      {blueprintsStatusMsg.type === "success" ? "✅ " : "⚠️ "}
                      {blueprintsStatusMsg.text}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-550 block pl-0.5">도안 파일 이름</label>
                    <input
                      type="text"
                      placeholder="예: 물방울_기본_자물쇠_도안.png"
                      value={newBlueprintName}
                      onChange={(e) => setNewBlueprintName(e.target.value)}
                      maxLength={50}
                      required
                      className="w-full p-2.5 text-xs font-semibold border rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-400 text-slate-800 bg-slate-50"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-550 block pl-0.5">PNG 파일 올리기</label>
                    <input
                      id="ip-blueprint-png-uploader"
                      type="file"
                      accept=".png"
                      onChange={handleBlueprintFileChange}
                      required
                      className="w-full text-xs font-semibold file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                    />
                  </div>

                  {newBlueprintBase64 && (
                    <div className="p-2 border bg-slate-50 border-slate-200 rounded-xl space-y-1 text-center">
                      <span className="text-[9px] font-black uppercase text-slate-400 block tracking-widest text-left">도안 썸네일 미리보기</span>
                      <img
                        src={newBlueprintBase64}
                        alt="Blueprint uploaded draft thumbnail preview"
                        className="max-h-[100px] object-contain rounded border bg-white mx-auto"
                      />
                    </div>
                  )}

                  <Button
                    id="btn-blueprint-file-submit"
                    type="submit"
                    variant="primary"
                    disabled={uploadingBlueprint || !newBlueprintBase64}
                    className="w-full bg-purple-600 hover:bg-purple-700 border-purple-800 text-white font-bold py-2 text-xs"
                  >
                    {uploadingBlueprint ? "도안 데이터 업로드 처리 중..." : "🎯 도안 정식 개시하기"}
                  </Button>
                </Card>
              </form>
            </div>
          )}
        </div>
      )}

      {activeTab === "plaza" && (
        <div className="space-y-6 text-left animate-fade-in text-slate-800">
          
          {/* Header Description */}
          <div className="bg-sky-50 border border-sky-100 p-5 rounded-3xl">
            <h3 className="text-base font-black text-sky-800 flex items-center gap-1.5 mb-1">
              <span>🎪 하늘방울 광장 통합 모니터링 및 실시간 정화교탁</span>
            </h3>
            <p className="text-xs font-bold text-sky-600">
              학급 학생들이 신나게 뛰어노는 광장의 실시간 상태와 대화 내역입니다. 부적절하거나 거친 대화가 있을 경우 즉시 숨김/삭제하고, 광장 질서를 어지럽히는 학생을 강제 소환(추방)할 수 있습니다.
            </p>
          </div>

          {/* Headline Blackboard Notice Editor Block */}
          <Card variant="white" className="p-5 border border-slate-200 shadow-sm rounded-3xl">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-150 mb-4">
              <span className="text-lg">📢</span>
              <div>
                <h4 className="text-sm font-black text-slate-800">
                  학생 메인화면 공지사항 (교실 칠판 게시판) 관리
                </h4>
                <p className="text-[11px] font-bold text-slate-450 mt-0.5">
                  여기에 입력한 공지 제목과 내용은 학생들의 시작(로비) 화면 중 칠판에 실시간으로 반영됩니다!
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveNotice} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1 space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 block pl-0.5">
                    공지 제목 📝
                  </label>
                  <input
                    id="admin-notice-title-input"
                    type="text"
                    value={noticeTitle}
                    onChange={(e) => setNoticeTitle(e.target.value)}
                    placeholder="예: 오늘의 물방울 대항전 안내!"
                    className="w-full p-2.5 text-xs font-semibold border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-sky-400 bg-slate-50 text-slate-800"
                  />
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 block pl-0.5">
                    공지 상세 내용 📄
                  </label>
                  <textarea
                    id="admin-notice-content-input"
                    rows={2}
                    value={noticeContent}
                    onChange={(e) => setNoticeContent(e.target.value)}
                    placeholder="학생들에게 보여줄 공지사항 내용을 편리하게 한 줄 또는 줄바꿈을 사용하여 입력해보세요."
                    className="w-full p-2.5 text-xs font-semibold border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-sky-400 bg-slate-50 text-slate-800"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="text-xs font-bold">
                  {noticeStatusMsg && (
                    <span className={noticeStatusMsg.startsWith("✅") ? "text-emerald-600 animate-pulse" : "text-rose-600"}>
                      {noticeStatusMsg}
                    </span>
                  )}
                </div>

                <Button
                  id="btn-admin-save-notice"
                  type="submit"
                  variant="primary"
                  disabled={savingNotice}
                  className="bg-sky-600 hover:bg-sky-700 border-sky-800 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5 shrink-0"
                >
                  {savingNotice ? "등록 중..." : "📣 칠판 공지판에 올리기"}
                </Button>
              </div>
            </form>

            {/* Existing notices list display section */}
            <div className="border-t border-slate-150 mt-5 pt-4">
              <h5 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-1.5 pl-0.5">
                <span>📋 현재 칠판 게시판에 등록되어 있는 공지사항 ({adminNotices.length}개)</span>
              </h5>
              
              {adminNotices.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400 font-bold bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  등록된 공지사항이 없습니다. 새로운 공지사항을 위에 입력해 등록해보세요!
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                  {adminNotices.map((n, idx) => (
                    <div 
                      key={n.noticeId || idx} 
                      className="flex items-start justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all text-xs text-left"
                    >
                      <div className="space-y-1.5 pr-4 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="bg-sky-100 text-sky-800 font-black text-[9px] px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                            순서 {idx + 1}번째
                          </span>
                          {n.updatedAt && (
                            <span className="text-[10px] text-slate-400 font-mono">
                              ({new Date(n.updatedAt).toLocaleString("ko-KR", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })})
                            </span>
                          )}
                          <span className="font-extrabold text-slate-800 truncate block">{n.title}</span>
                        </div>
                        <p className="text-slate-500 font-semibold whitespace-pre-wrap pl-1 font-sans text-[11px] leading-relaxed">
                          {n.content}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteNotice(n.noticeId)}
                        className="py-1 px-2.5 text-[10px] font-black shrink-0 border border-rose-250 hover:bg-rose-100 text-rose-700 bg-rose-50 rounded-lg cursor-pointer transition-colors"
                      >
                        🗑️ 삭제
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Left side: Online members list & Kick controller (5 col) */}
            <div className="lg:col-span-5 flex flex-col space-y-4">
              <Card variant="white" className="p-5 border border-slate-200 shadow-sm flex-1 flex flex-col rounded-3xl">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                    👥 현재 광장 내 접속생 ({plazaOnlinePlayers.length}명)
                  </h4>
                  <Button 
                    id="btn-admin-refresh-plaza" 
                    variant="outline" 
                    size="sm" 
                    onClick={fetchPlazaAdminData}
                    className="py-1 px-2 border-slate-200 text-slate-600 text-[10px] bg-white cursor-pointer"
                  >
                    새로고침 🔄
                  </Button>
                </div>

                {loadingPlaza ? (
                  <div className="text-center py-12 text-xs font-bold text-slate-400">광장 실시간 데이터 적하 중...</div>
                ) : plazaOnlinePlayers.length === 0 ? (
                  <div className="text-center py-16 text-xs font-bold text-slate-400 italic">
                    현재 광장에서 놀고 있는 학생이 없습니다.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
                    {plazaOnlinePlayers.map((p) => (
                      <div key={p.studentId} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 shadow-3xs hover:border-sky-100 transition-all">
                        <div className="flex items-center gap-2.5 text-left">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0 animate-pulse"></span>
                          <div className="space-y-0.5">
                            <span className="font-extrabold text-xs text-slate-800 block">
                              {p.studentNickname}
                            </span>
                            <span className="text-[9px] font-bold text-slate-400 block uppercase">
                              Lv.{p.level || 1} {p.levelTitle || "새싹방울"} • 위치({Math.round(p.x)}, {Math.round(p.y)})
                            </span>
                          </div>
                        </div>

                        <Button
                          id={`btn-admin-kick-${p.studentId}`}
                          variant="danger"
                          size="sm"
                          onClick={() => handleKickPlazaPlayer(p.studentId, p.studentNickname)}
                          className="py-1 px-2.5 bg-rose-550 shrink-0 text-[10px] cursor-pointer"
                        >
                          강제 퇴장/추방
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Right side: Real-time chat log review & Hiding (7 col) */}
            <div className="lg:col-span-7 flex flex-col space-y-4">
              <Card variant="white" className="p-5 border border-slate-200 shadow-sm flex-1 flex flex-col rounded-3xl">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                    💬 실시간 광장 톡톡 흘러가는 대화 (최근 150개)
                  </h4>
                  <span className="text-[10px] font-bold text-slate-400 bg-slate-50 p-1 px-2 border rounded-md">
                    부적절 대화 즉시 조치가능
                  </span>
                </div>

                {loadingPlaza ? (
                  <div className="text-center py-12 text-xs font-bold text-slate-400">톡톡 대화기록 불러오는 중...</div>
                ) : adminPlazaChats.length === 0 ? (
                  <div className="text-center py-16 text-xs text-slate-400 font-bold italic">
                    대화 기록이 아직 비어있습니다.
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1 text-xs">
                    {adminPlazaChats.map((c) => (
                      <div 
                        key={c.chatId} 
                        className={`p-3 rounded-xl border flex items-start justify-between gap-3 text-left ${
                          c.isDeleted 
                            ? "bg-rose-50/50 border-rose-100 opacity-60 line-through" 
                            : "bg-slate-50 border-slate-100"
                        }`}
                      >
                        <div className="space-y-1 pr-2 break-all flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-slate-700">{c.studentNickname}</span>
                            <span className="text-[9px] text-slate-400 font-medium">
                              {new Date(c.createdAt).toLocaleTimeString()}
                            </span>
                            {c.isDeleted && (
                              <span className="text-[8px] font-black bg-rose-200 text-rose-800 p-0.5 px-1 rounded-sm uppercase tracking-wider text-center">
                                삭제(숨김됨)
                              </span>
                            )}
                          </div>
                          
                          <p className={`font-semibold ${c.isDeleted ? "text-rose-500/80" : "text-slate-850"}`}>
                            {c.message}
                          </p>
                        </div>

                        {!c.isDeleted && (
                          <Button
                            id={`btn-admin-delchat-${c.chatId}`}
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeletePlazaChat(c.chatId)}
                            className="bg-white hover:bg-rose-50 text-rose-600 border-rose-200 hover:border-rose-400 select-none text-[9px] font-black shrink-0 cursor-pointer"
                          >
                            내용 삭제
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
