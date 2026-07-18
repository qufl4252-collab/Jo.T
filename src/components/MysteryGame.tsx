import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import Card from "./Card";
import Button from "./Button";
import { Student } from "../types/database";
import { 
  FileText, 
  Users, 
  Layers, 
  Search, 
  CheckSquare, 
  Award, 
  X, 
  Play, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Compass, 
  HelpCircle,
  TrendingUp,
  BrainCircuit,
  CornerDownRight,
  RefreshCcw,
  Plus,
  Trash2,
  Check,
  Send,
  Eye,
  FileSearch,
  BookOpen
} from "lucide-react";

interface MysteryGameProps {
  user: Student;
  onRefreshPoints: (newPoints: number) => void;
  onNavigateBack: () => void;
}

interface MysteryProgress {
  studentId: string;
  episodeId: string;
  currentLocation: string;
  foundClues: string[];
  readClues: string[];
  suspectBoard: Record<string, string>;
  timelineAnswer: string[];
  combinationResults: string[];
  finalReport: Record<string, string>;
  score: number;
  rewardClaimed: boolean;
  completedAt: string | null;
}

import { EPISODE_LIST, EpisodeDefinition, ClueData, HotspotObject, SuspectData } from "../data/mysteryEpisodes";
import { getMergedEpisodes } from "../utils/mysteryUtils";

export default function MysteryGame({ user, onRefreshPoints, onNavigateBack }: MysteryGameProps) {
  const [customConfigs, setCustomConfigs] = useState<any>(null);
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<string>("episode1_51road");

  const mergedEpisodes = getMergedEpisodes(EPISODE_LIST, customConfigs);
  const activeEpisode = mergedEpisodes.find(e => e.id === selectedEpisodeId) || mergedEpisodes[0];
  const EPISODE_ID = activeEpisode.id;

  // Flow State
  const [gameState, setGameState] = useState<"list" | "intro" | "gameplay">("list");
  
  // Game progress and state
  const [progress, setProgress] = useState<MysteryProgress | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [currentLocation, setCurrentLocation] = useState<string>("제주달빛점 편의점");

  // Interaction Dialog
  const [currentModalClue, setCurrentModalClue] = useState<ClueData[] | null>(null);
  const [modalTitle, setModalTitle] = useState<string>("");
  const [modalDesc, setModalDesc] = useState<string>("");

  // Investigation HQ Workspace active tabs: "clues" | "suspects" | "timeline" | "combination" | "report"
  const [hqTab, setHqTab] = useState<"clues" | "suspects" | "timeline" | "combination" | "report">("clues");

  // Combination selection state
  const [selectedCombineClues, setSelectedCombineClues] = useState<string[]>([]);
  const [combineFeedback, setCombineFeedback] = useState<{ status: "success" | "error" | null, message: string }>({ status: null, message: "" });

  // Reporting Answers state
  const [reportForm, setReportForm] = useState({
    suspect: "",
    witness: "",
    helper: "",
    innocent1: "",
    innocent2: "",
    revelation: "",
    clue1: "",
    clue2: "",
    finalReason: ""
  });

  // Track completion of both episodes for the selection menu
  const [episodeCompletionMap, setEpisodeCompletionMap] = useState<Record<string, { completed: boolean; score?: number }>>({});

  const fetchConfigs = async () => {
    try {
      const resp = await fetch("/api/games/mystery/configs");
      const data = await resp.json();
      if (data.success && data.configs) {
        setCustomConfigs(data.configs);
      }
    } catch (e) {
      console.error("Error loading configs:", e);
    }
  };

  useEffect(() => {
    fetchCompletionStatus();
    fetchConfigs();
  }, [user.id]);

  useEffect(() => {
    // Reset temporary states on episode transition
    setReportForm({
      suspect: "",
      witness: "",
      helper: "",
      innocent1: "",
      innocent2: "",
      revelation: "",
      clue1: "",
      clue2: "",
      finalReason: ""
    });
    setSelectedCombineClues([]);
    setCombineFeedback({ status: null, message: "" });
    setCurrentLocation(activeEpisode.defaultLocation || "제주달빛점 편의점");
    fetchProgress();
  }, [user.id, selectedEpisodeId]);

  const fetchCompletionStatus = async () => {
    try {
      const map: Record<string, { completed: boolean; score?: number }> = {};
      for (const ep of mergedEpisodes) {
        const resp = await fetch(`/api/games/mystery/progress?studentId=${user.id}&episodeId=${ep.id}`);
        const data = await resp.json();
        if (data.success && data.progress && data.progress.completedAt) {
          map[ep.id] = { completed: true, score: data.progress.score };
        } else {
          map[ep.id] = { completed: false };
        }
      }
      setEpisodeCompletionMap(map);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchProgress = async () => {
    setLoading(true);
    try {
      const resp = await fetch(`/api/games/mystery/progress?studentId=${user.id}&episodeId=${EPISODE_ID}`);
      const data = await resp.json();
      if (data.success && data.progress) {
        const p = data.progress;
        setProgress(p);
        setCurrentLocation(p.currentLocation || activeEpisode.defaultLocation || "제주달빛점 편의점");
        
        // Sync report state if completed
        if (p.completedAt && p.finalReport) {
          setReportForm({
            suspect: p.finalReport.suspect || "",
            witness: p.finalReport.witness || "",
            helper: p.finalReport.helper || "",
            innocent1: p.finalReport.innocent1 || "",
            innocent2: p.finalReport.innocent2 || "",
            revelation: p.finalReport.revelation || "",
            clue1: p.finalReport.clue1 || "",
            clue2: p.finalReport.clue2 || "",
            finalReason: p.finalReport.finalReason || ""
          });
        }
      } else {
        // If no progress exists yet, initialize a clean default state
        setProgress({
          studentId: user.id,
          episodeId: EPISODE_ID,
          currentLocation: activeEpisode.defaultLocation || "제주달빛점 편의점",
          foundClues: [],
          readClues: [],
          suspectBoard: {},
          timelineAnswer: [],
          combinationResults: [],
          finalReport: {},
          score: 0,
          rewardClaimed: false,
          completedAt: null
        });
      }
    } catch (e) {
      console.error("Error fetching progress:", e);
    } finally {
      setLoading(false);
    }
  };

  const saveProgressState = async (updates: Partial<MysteryProgress>) => {
    if (!progress) return;
    setSaving(true);
    try {
      const body = {
        studentId: user.id,
        episodeId: EPISODE_ID,
        ...updates
      };
      const resp = await fetch("/api/games/mystery/save-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await resp.json();
      if (data.success && data.progress) {
        setProgress(data.progress);
      }
    } catch (e) {
      console.error("Error saving progress:", e);
    } finally {
      setSaving(false);
    }
  };

  const handleLocationChange = (locName: string) => {
    setCurrentLocation(locName);
    saveProgressState({ currentLocation: locName });
  };

  const handleHotspotClick = (hotspot: HotspotObject) => {
    // Collect associated clues
    const cluesFoundNow: ClueData[] = [];
    let updatedFound = progress ? [...progress.foundClues] : [];
    let hasNew = false;

    if (hotspot.clueIds.length > 0) {
      hotspot.clueIds.forEach(cid => {
        const clueObj = activeEpisode.clues.find(c => c.id === cid);
        if (clueObj) {
          cluesFoundNow.push(clueObj);
          if (!updatedFound.includes(cid)) {
            updatedFound.push(cid);
            hasNew = true;
          }
        }
      });
    }

    if (cluesFoundNow.length > 0) {
      setCurrentModalClue(cluesFoundNow);
      setModalTitle(hotspot.name);
      setModalDesc(hotspot.extraDescription || "");

      // Increment readClues list
      let updatedRead = progress ? [...progress.readClues] : [];
      cluesFoundNow.forEach(cl => {
        if (!updatedRead.includes(cl.id)) {
          updatedRead.push(cl.id);
        }
      });

      if (progress) {
        setProgress({
          ...progress,
          foundClues: updatedFound,
          readClues: updatedRead
        });
        saveProgressState({
          foundClues: updatedFound,
          readClues: updatedRead
        });
      }
    } else {
      // Empty object clicked (dummy description)
      setCurrentModalClue([]);
      setModalTitle(hotspot.name);
      setModalDesc(hotspot.extraDescription || "이 오브젝트에서는 특별한 사건 혐의점을 찾지 못했습니다.");
    }
  };

  // Combine Clues logic
  const handleCombineClues = () => {
    if (selectedCombineClues.length !== 2) {
      setCombineFeedback({ status: "error", message: "조합할 단서 카드를 정확히 2개 선택해주세요." });
      return;
    }

    const firstClue = activeEpisode.clues.find(c => c.id === selectedCombineClues[0]);
    const secondClue = activeEpisode.clues.find(c => c.id === selectedCombineClues[1]);

    if (!firstClue || !secondClue) return;

    // Find combination rule
    const matchRule = activeEpisode.correctCombinations.find(rule => 
      (rule.pair[0] === firstClue.name && rule.pair[1] === secondClue.name) ||
      (rule.pair[1] === firstClue.name && rule.pair[0] === secondClue.name)
    );

    if (matchRule) {
      // Correct match!
      let updatedCombos = progress ? [...progress.combinationResults] : [];
      if (!updatedCombos.includes(matchRule.result)) {
        updatedCombos.push(matchRule.result);
        setProgress(p => p ? { ...p, combinationResults: updatedCombos } : null);
        saveProgressState({ combinationResults: updatedCombos });
      }
      setCombineFeedback({ status: "success", message: `추리 성공! 새로운 정황 발견: \n"${matchRule.result}"` });
      setSelectedCombineClues([]);
    } else {
      setCombineFeedback({ status: "error", message: "이 두 단서에서는 직접적인 유의미한 모순이나 연결고리가 도출되지 않습니다." });
    }
  };

  // Timeline Click order handler
  const handleTimelineItemClick = (item: string) => {
    if (!progress) return;
    let currentTimeline = [...(progress.timelineAnswer || [])];
    
    if (currentTimeline.includes(item)) {
      // Remove it
      currentTimeline = currentTimeline.filter(i => i !== item);
    } else {
      // Add it
      currentTimeline.push(item);
    }

    setProgress({ ...progress, timelineAnswer: currentTimeline });
    saveProgressState({ timelineAnswer: currentTimeline });
  };

  const handleTimelineReset = () => {
    if (!progress) return;
    setProgress({ ...progress, timelineAnswer: [] });
    saveProgressState({ timelineAnswer: [] });
  };

  // Suspect State change
  const handleSuspectStatusChange = (charId: string, status: string) => {
    if (!progress) return;
    const updatedSuspects = { ...(progress.suspectBoard || {}), [charId]: status };
    setProgress({ ...progress, suspectBoard: updatedSuspects });
    saveProgressState({ suspectBoard: updatedSuspects });
  };

  // Submitting the final report
  const handleReportSubmit = async () => {
    const { suspect, witness, helper, innocent1, innocent2, revelation, clue1, clue2, finalReason } = reportForm;

    const isEp3 = EPISODE_ID === "episode3_bluejewel";

    const isMissingField = !suspect || !witness || !helper || !innocent1 || !innocent2 || (isEp3 && !revelation) || !clue1 || !clue2 || !finalReason.trim();
    if (isMissingField) {
      alert("⚠️ 최종 조사 보고서의 모든 평가 문항을 채워주십시오!");
      return;
    }

    if (!isEp3 && innocent1 === innocent2) {
      alert("⚠️ 범인이 아닌 무고한 인물 2명은 각각 다르게 선택해 주십시오.");
      return;
    }

    if (clue1 === clue2) {
      alert("⚠️ 결정적 핵심 증거 2개는 서로 다른 단서로 지목해 주십시오.");
      return;
    }

    if (!window.confirm("수사관님, 이 진술서로 최종 수사 보고서를 사법 본부에 접수하시겠습니까? 점수가 계산되어 1회에 한정해 포인트 수당이 지급됩니다.")) {
      return;
    }

    try {
      const resp = await fetch("/api/games/mystery/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: user.id,
          episodeId: EPISODE_ID,
          finalReport: reportForm
        })
      });
      const data = await resp.json();
      if (data.success) {
        alert(`🎉 최종 수사 보고서 제출 완료! \n획득 점수: ${data.score}점 \n보상 지급: +${data.rewardPoints}P`);
        onRefreshPoints(data.currentPoints);
        fetchProgress();
      } else {
        alert(data.error || "제출 중 오류가 발생했습니다.");
      }
    } catch (e) {
      console.error(e);
      alert("제출 통신 장애가 발생했습니다.");
    }
  };

  // Compute stats
  const totalCluesCount = activeEpisode.clues.length; 
  const foundCluesCount = progress ? progress.foundClues.length : 0;
  
  // Total interactive hotspots in the entire game (excluding hq since it's workspace)
  const totalLocationsCount = activeEpisode.locations.filter(l => l.id !== "hq").length;
  const totalHotspotsCount = Object.keys(activeEpisode.hotspots)
    .filter(loc => loc !== "조사본부")
    .reduce((sum, key) => sum + activeEpisode.hotspots[key].length, 0);

  // Checked/visited hotspots count (we estimate progress by fraction of foundClues over total available clues)
  const progressPercent = totalCluesCount > 0 ? Math.min(100, Math.round((foundCluesCount / totalCluesCount) * 100)) : 0;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-400">
        <Sparkles className="w-12 h-12 text-[#9A9374] animate-spin mb-4" />
        <p className="font-semibold text-sm">심야 조사본부 기밀 파일을 해제하는 중...</p>
      </div>
    );
  }

  return (
    <div id="mystery_game_root" className="w-full text-slate-200 max-w-6xl mx-auto rounded-3xl overflow-hidden shadow-2xl bg-[#090D16] border border-slate-800">
      
      {/* 1. EPISODE OUTSIDE LIST VIEW */}
      {gameState === "list" && (
        <div className="p-8 space-y-8 animate-fade-in text-left">
          <div className="flex items-center justify-between border-b border-slate-800 pb-5">
            <div>
              <span className="text-xs text-amber-500 uppercase font-black tracking-widest block mb-1">Dystopian Mystery Club</span>
              <h2 className="text-3xl font-black text-white">🔮 물방울 심야 추리교실</h2>
              <p className="text-xs text-slate-400 mt-1">사건 현장을 정밀 수색하여 흩어진 단서를 수집하고 범죄의 진상을 조합하십시오.</p>
            </div>
            <Button variant="outline" size="sm" onClick={onNavigateBack} className="bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800">
              오락실 가기
            </Button>
          </div>

          <div className="max-w-3xl bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl space-y-3">
            <h3 className="font-extrabold text-sm text-amber-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              <span>방탈출 탐색형 추리게임 안내</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              플레이어는 <strong>“방울 조사관”</strong>이 되어 5개의 주요 거점 장소를 종횡무진 누비며 단서를 채취합니다. 
              일반 카드 나열형이 아닌, 입체적인 <strong>포인트 앤 클릭</strong> 지형 정밀 조사를 완수하십시오. 수집된 자료는 <strong>[조사본부]</strong>의 칠판에서 서로 교차하고 검증하여 진상을 파악할 수 있습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto pt-2">
            {mergedEpisodes.map((ep, idx) => {
              const compInfo = episodeCompletionMap[ep.id] || { completed: false };
              return (
                <div key={ep.id} className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 hover:border-amber-500/50 hover:shadow-lg hover:shadow-amber-500/5 transition-all group flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-bold px-2.5 py-0.5 bg-amber-950 border border-amber-900 text-amber-300 rounded-full">
                        Episode {idx + 1} (수사 가능)
                      </span>
                      <div className="flex gap-2">
                        <span className="text-[10px] font-extrabold px-2 bg-slate-800 text-slate-300 rounded-full flex items-center gap-1">
                          난이도: {ep.difficulty}
                        </span>
                        <span className="text-[10px] font-extrabold px-2 bg-slate-800 text-slate-300 rounded-full flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {ep.duration}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-xl font-black text-white group-hover:text-amber-400 transition-colors">
                      “{ep.title}”
                    </h3>
                    <p className="text-xs text-slate-400 mt-3 leading-relaxed">
                      {ep.description}
                    </p>

                    {compInfo.completed && (
                      <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>최종 보고 제출 완료 ({compInfo.score}점 획득)</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-8">
                    <Button 
                      variant="primary" 
                      onClick={() => {
                        setSelectedEpisodeId(ep.id);
                        setGameState("intro");
                      }}
                      className="w-full bg-amber-600 hover:bg-amber-500 border-amber-800 text-slate-950 font-black py-3 rounded-xl"
                    >
                      <Play className="w-4 h-4 mr-2 fill-current" />
                      {compInfo.completed ? "다시 현장 수사하기 🕵️" : "사건 브리핑 파일 개봉 🕵️"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. STORY INTRO BRIEFING */}
      {gameState === "intro" && (
        <div className="p-8 space-y-6 text-left animate-fade-in bg-[#070B13]">
          <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
            <div>
              <span className="text-xs text-amber-500 font-extrabold uppercase tracking-wider">SPECIAL MISSION BRIEFING</span>
              <h3 className="text-2xl font-black text-white">{activeEpisode.title}</h3>
            </div>
            <Button variant="outline" size="sm" onClick={() => setGameState("list")} className="bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800">
              사건 목록
            </Button>
          </div>

          <div className="max-w-3xl mx-auto bg-slate-900/60 border border-slate-800 p-8 rounded-3xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
            
            <h4 className="text-sm font-extrabold text-amber-400 mb-5 flex items-center gap-2">
              <span>📌 특별 사법 조사관 비밀 브리핑 조서</span>
            </h4>

            <div className="space-y-4 text-slate-300 text-xs leading-relaxed font-sans">
              <p className="text-sm font-medium text-slate-200">
                {activeEpisode.description}
              </p>
              
              <div className="bg-[#111827]/40 p-4 rounded-2xl border border-slate-900 space-y-2 mt-4 text-slate-400">
                <span className="text-xs font-bold text-amber-500 block">🔬 수사 기요 및 특성</span>
                <ul className="list-disc list-inside space-y-1 text-[11px]">
                  <li><strong>장르:</strong> {activeEpisode.genre || "미스터리 추리"}</li>
                  <li><strong>난이도:</strong> {activeEpisode.difficulty}</li>
                  <li><strong>예상 플레이 시간:</strong> {activeEpisode.duration}</li>
                  <li><strong>조사 지점:</strong> {activeEpisode.locations.map(l => l.name).join(", ")}</li>
                </ul>
              </div>

              <p className="bg-[#111827] p-4 rounded-xl text-slate-400 border border-slate-850 mt-6">
                🕵️ <strong>조사관 수색 강령:</strong> 
                각 거점 지형들의 돋보기 아이콘 및 반짝이는 핵심 조사 장소들을 터치해 단서들을 수집하십시오. 
                그 후 <strong>[조사본부]</strong>에 귀환하여 용의자들의 프로필을 체크하고, 시간 순서를 엮어내며, 2개의 모순적 기밀을 병합 조합한 다음 최종 보고서를 기안하십시오.
              </p>
            </div>

            <div className="pt-8 flex justify-center">
              <Button 
                variant="primary" 
                onClick={() => {
                  setGameState("gameplay");
                }}
                className="px-12 py-3.5 bg-amber-600 hover:bg-amber-500 border-amber-800 text-slate-950 font-black text-sm rounded-xl shadow-lg shadow-amber-950/20"
              >
                현장 기동 수사 개시 🔍
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 3. GAMEPLAY POINT & CLICK STAGE */}
      {gameState === "gameplay" && (
        <div className="flex flex-col min-h-[600px] animate-fade-in text-left">
          
          {/* Header Progress Dashboard */}
          <div className="bg-slate-950 p-4 border-b border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                <Compass className="w-5 h-5 text-amber-500 animate-spin-slow" />
              </div>
              <div>
                <span className="text-[10px] text-amber-500 font-extrabold uppercase tracking-widest block leading-none">ACTIVE ESCAPE ROOM STAGE</span>
                <h4 className="text-sm font-black text-white mt-1 flex items-center gap-2">
                  <span>{currentLocation}</span>
                  <span className="text-xs text-slate-500">|</span>
                  <span className="text-xs text-slate-400 font-normal">{activeEpisode.title}</span>
                </h4>
              </div>
            </div>

            <div className="flex items-center gap-6 w-full sm:w-auto text-xs">
              <div className="space-y-1 w-full sm:w-36">
                <div className="flex justify-between font-bold text-[11px] text-slate-400">
                  <span>수색 기여 진척도</span>
                  <span className="text-amber-400 font-mono">{progressPercent}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-amber-500 to-amber-400 h-full transition-all duration-500" style={{ width: `${progressPercent}%` }} />
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg flex items-center gap-2 shrink-0">
                <Search className="w-4 h-4 text-amber-400" />
                <span className="font-extrabold text-slate-300 font-mono">단서: {foundCluesCount} / {totalCluesCount}</span>
              </div>

              <button
                onClick={() => {
                  if (confirm("현장 수색을 임시정지하고 메인 브리핑실로 퇴각하시겠습니까? 기록은 모두 오독 없이 안전하게 저장됩니다.")) {
                    setGameState("list");
                  }
                }}
                className="text-[11px] font-bold text-slate-400 hover:text-white bg-slate-900 border border-slate-800 px-2.5 py-1.5 rounded-lg transition-all"
              >
                일시중지 🚪
              </button>
            </div>
          </div>

          {/* Core Interactive Screen Stage */}
          <div className="flex-1 bg-[#05070c] relative flex flex-col lg:flex-row min-h-[420px]">
            
            {/* The Canvas Backdrop or Workspace */}
            {currentLocation !== "조사본부" ? (
              <div className="flex-1 relative overflow-hidden bg-slate-950 border-r border-slate-900 min-h-[380px] select-none flex items-center justify-center p-4">
                
                {/* Visual Atmosphere Background */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/40 to-slate-950 pointer-events-none" />
                
                {/* Tech Blueprint grid to reinforce investigation aesthetic */}
                <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

                {/* Styled 16:9 Aspect ratio locked stage wrapper */}
                <div 
                  className="w-full max-w-3xl aspect-video rounded-3xl border border-slate-800/80 bg-gradient-to-br from-[#0c101c] to-[#06080e] bg-cover bg-center bg-no-repeat relative flex flex-col items-center justify-center overflow-hidden shadow-2xl"
                  style={(() => {
                    const matchedLoc = activeEpisode.locations.find(l => l.name === currentLocation || l.id === currentLocation);
                    const epConfig = customConfigs?.[EPISODE_ID];
                    const locConfig = epConfig?.locations?.find((l: any) => l.id === matchedLoc?.id);
                    const bgUrl = locConfig?.backgroundImage || "";
                    return bgUrl ? { backgroundImage: `url(${bgUrl})` } : {};
                  })()}
                >
                  <div className="absolute inset-0 bg-slate-950/20 pointer-events-none" />

                  {/* Standard instructions shown ONLY if no background image is registered */}
                  {(() => {
                    const matchedLoc = activeEpisode.locations.find(l => l.name === currentLocation || l.id === currentLocation);
                    const epConfig = customConfigs?.[EPISODE_ID];
                    const locConfig = epConfig?.locations?.find((l: any) => l.id === matchedLoc?.id);
                    const bgUrl = locConfig?.backgroundImage || "";
                    if (bgUrl) return null;

                    return (
                      <div className="p-8 text-center flex flex-col items-center relative z-0">
                        {/* Location Aesthetic Icon / Drawing */}
                        <div className="w-16 h-16 rounded-full bg-slate-900/80 border border-slate-800 flex items-center justify-center mb-4 text-3xl">
                          {currentLocation === "제주달빛점 편의점" && "🏪"}
                          {currentLocation === "51번길 도로" && "🛣️"}
                          {currentLocation === "펜션 주차장" && "🏡"}
                          {currentLocation === "렌트카 사무소" && "🚗"}
                          {currentLocation === "연구실" && "🔬"}
                          {currentLocation === "부엌" && "🍳"}
                          {currentLocation === "식당" && "🍽️"}
                          {currentLocation === "정원" && "🌹"}
                          {currentLocation === "아이 방" && "👧"}
                        </div>

                        <h4 className="text-md font-black text-slate-100">{currentLocation}</h4>
                        <p className="text-[11px] text-slate-400 mt-2 max-w-sm leading-relaxed">
                          지형 내에 숨어 있는 돋보기 아이콘을 정밀 추적하십시오. 
                          클릭하여 비밀 증거를 취득할 수 있습니다. 이미 조사가 끝난 구역은 녹색 <span className="text-emerald-500 font-bold">✔</span>이 표시됩니다.
                        </p>

                        <div className="text-[10px] text-amber-500 font-bold bg-amber-950/40 border border-amber-900/60 px-3 py-1 rounded-full mt-4 flex items-center gap-1">
                          <Sparkles className="w-3 h-3 animate-pulse" />
                          현재 구역 수색용 돋보기 개수: {(activeEpisode.hotspots[currentLocation] || []).length}개
                        </div>
                      </div>
                    );
                  })()}

                  {/* Hotspot Indicators Overlay */}
                  {(activeEpisode.hotspots[currentLocation] || []).map((hot) => {
                    // Determine if all clues associated with this hotspot have been found
                    const isChecked = hot.clueIds.length > 0 && hot.clueIds.every(cid => progress?.foundClues.includes(cid));
                    const isVisible = hot.visible !== false;

                    // Hide hotspot if invisible in editor
                    if (!isVisible) return null;
                    
                    return (
                      <button
                        key={hot.id}
                        onClick={() => handleHotspotClick(hot)}
                        className="absolute -translate-x-1/2 -translate-y-1/2 p-2 flex flex-col items-center group focus:outline-none transition-transform active:scale-95 z-10"
                        style={{ left: `${hot.x}%`, top: `${hot.y}%` }}
                      >
                        {/* Magnifier / Indicator Bulb */}
                        <div className="relative flex items-center justify-center">
                          {isChecked ? (
                            <div className="w-9 h-9 rounded-full bg-emerald-950/90 border-2 border-emerald-500 flex items-center justify-center shadow-lg text-emerald-400">
                              <Check className="w-4 h-4 stroke-[3]" />
                            </div>
                          ) : (
                            <>
                              <span className="absolute inline-flex h-full w-full rounded-full bg-amber-400/40 opacity-75 animate-ping" style={{ minWidth: "36px", minHeight: "36px" }} />
                              <div className="w-9 h-9 rounded-full bg-slate-900/90 border-2 border-amber-500 flex items-center justify-center shadow-lg text-amber-500 group-hover:bg-amber-500 group-hover:text-slate-950 transition-colors">
                                <Search className="w-4 h-4" />
                              </div>
                            </>
                          )}
                        </div>

                        {/* Floating Name Label */}
                        <span className="mt-1.5 px-2 py-0.5 rounded bg-slate-900/90 border border-slate-800 text-[10px] font-bold text-slate-300 whitespace-nowrap opacity-0 group-hover:opacity-100 group-hover:border-amber-500 transition-all pointer-events-none absolute top-10 z-20">
                          {hot.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* INVESTIGATION HQ DENSE TAB PANEL WORKSPACE */
              <div className="flex-1 bg-[#090e18] flex flex-col min-h-[420px] border-r border-slate-900 p-6 overflow-y-auto">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <BrainCircuit className="w-5 h-5 text-amber-500" />
                    <h4 className="text-sm font-black text-white">특별 수사 합동 데스크</h4>
                  </div>
                  
                  {/* HQ sub-navigation tabs */}
                  <div className="flex gap-1.5 flex-wrap">
                    <button
                      onClick={() => setHqTab("clues")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${hqTab === "clues" ? "bg-amber-500 text-slate-950" : "bg-slate-900 text-slate-400 hover:text-white"}`}
                    >
                      💼 증거보관함 ({foundCluesCount})
                    </button>
                    <button
                      onClick={() => setHqTab("suspects")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${hqTab === "suspects" ? "bg-amber-500 text-slate-950" : "bg-slate-900 text-slate-400 hover:text-white"}`}
                    >
                      👥 용의자 분석
                    </button>
                    <button
                      onClick={() => setHqTab("timeline")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${hqTab === "timeline" ? "bg-amber-500 text-slate-950" : "bg-slate-900 text-slate-400 hover:text-white"}`}
                    >
                      🗓️ 시간표 맞추기
                    </button>
                    <button
                      onClick={() => setHqTab("combination")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${hqTab === "combination" ? "bg-amber-500 text-slate-950" : "bg-slate-900 text-slate-400 hover:text-white"}`}
                    >
                      🧪 증거 조합
                    </button>
                    <button
                      onClick={() => setHqTab("report")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${hqTab === "report" ? "bg-amber-500 text-slate-950" : "bg-slate-900 text-slate-400 hover:text-white"}`}
                    >
                      ✍️ 최종 보고서
                    </button>
                  </div>
                </div>

                {/* HQ CONTENT RENDERERS */}
                {hqTab === "clues" && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="flex justify-between items-center bg-slate-950/40 p-3 rounded-xl border border-slate-850">
                      <p className="text-[11px] text-slate-400">
                        현장 탐색을 통해 발견한 사건 단서 실시간 목록입니다. <strong>핵심 단서, 보조 단서, 가짜 단서</strong>의 정밀 내용을 대조하세요.
                      </p>
                    </div>

                    {foundCluesCount === 0 ? (
                      <div className="py-16 text-center text-xs text-slate-500 border-2 border-dashed border-slate-900 rounded-3xl">
                        🔍 각 거점 지형으로 이동하여 반짝이는 돋보기 hotspot을 클릭하면 단서가 이곳에 적립됩니다!
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {progress?.foundClues.map(cid => {
                          const clue = activeEpisode.clues.find(c => c.id === cid);
                          if (!clue) return null;
                          return (
                            <div key={clue.id} className="bg-[#0b0f19] border border-slate-800 p-4 rounded-xl flex flex-col justify-between">
                              <div>
                                <span className="text-[9px] font-bold text-amber-500 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-900/40 block w-max mb-2">
                                  수집처: {clue.location} / {clue.objectName}
                                </span>
                                <h5 className="text-xs font-extrabold text-slate-100">{clue.name}</h5>
                                <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">{clue.content}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {hqTab === "suspects" && (
                  <div className="space-y-4 animate-fade-in">
                    <p className="text-[11px] text-slate-400">
                      관계인 {activeEpisode.suspects.length}명의 상태를 추정하여 기안하십시오. 용의자들을 핵심 증인, 의심, 은폐 등으로 분별하세요.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {activeEpisode.suspects.map(sus => {
                        const activeStatus = progress?.suspectBoard?.[sus.id] || "보류";
                        return (
                          <div key={sus.id} className="bg-[#0b0f19] border border-slate-800 p-3 rounded-xl flex items-start gap-3">
                            <span className="text-2xl mt-0.5">{sus.emoji}</span>
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-extrabold text-white">{sus.name}</span>
                                <span className="text-[10px] text-slate-400">({sus.age} | {sus.role})</span>
                              </div>
                              <p className="text-[10px] text-slate-400 leading-normal line-clamp-2">{sus.desc}</p>
                              
                              {/* Status choice pills */}
                              <div className="flex flex-wrap gap-1 pt-1.5">
                                {["의심", "보류", "제외", "핵심 증인", "은폐 의심"].map(st => (
                                  <button
                                    key={st}
                                    onClick={() => handleSuspectStatusChange(sus.id, st)}
                                    className={`text-[9px] px-2 py-0.5 rounded font-bold transition-all ${
                                      activeStatus === st 
                                        ? "bg-amber-500 text-slate-950 font-black border border-amber-400" 
                                        : "bg-slate-900 text-slate-400 hover:text-white"
                                    }`}
                                  >
                                    {st}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {hqTab === "timeline" && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                      <h5 className="text-xs font-black text-amber-500 mb-1">⏱️ 사건 발생 시간표 배치</h5>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        사건 당일 밤의 흐름을 논리적으로 추적하여 일련의 8개 사건 카드를 순서대로 클릭하여 배치하십시오. 
                        지목된 정렬 목록을 누르면 제거할 수 있습니다.
                      </p>
                    </div>

                    {/* Active Sorted Timeline List */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-slate-400">정렬 진행 상태 ({progress?.timelineAnswer?.length || 0} / 8)</span>
                        <button
                          onClick={handleTimelineReset}
                          className="text-[9px] text-amber-500 hover:underline flex items-center gap-1"
                        >
                          <RefreshCcw className="w-3 h-3" /> 전체 초기화
                        </button>
                      </div>

                      <div className="bg-slate-950 p-4 rounded-xl min-h-[80px] border border-slate-900 flex flex-wrap gap-2 items-center">
                        {(!progress?.timelineAnswer || progress.timelineAnswer.length === 0) ? (
                          <span className="text-[11px] text-slate-500 mx-auto">아래 사건 카드를 발생한 순서대로 하나씩 터치하십시오.</span>
                        ) : (
                          progress.timelineAnswer.map((item, index) => (
                            <button
                              key={item}
                              onClick={() => handleTimelineItemClick(item)}
                              className="bg-amber-950/40 border border-amber-900/60 hover:bg-rose-950 hover:border-rose-800 text-amber-300 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all"
                            >
                              <span className="text-[9px] bg-amber-500 text-slate-950 rounded-full w-4 h-4 flex items-center justify-center font-mono font-black">{index + 1}</span>
                              <span>{item}</span>
                            </button>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Unsorted items choices */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-400">미배치 사건 목록</span>
                      <div className="flex flex-wrap gap-2">
                        {activeEpisode.timelineItems.map(item => {
                          const isAssigned = progress?.timelineAnswer?.includes(item);
                          if (isAssigned) return null;
                          return (
                            <button
                              key={item}
                              onClick={() => handleTimelineItemClick(item)}
                              className="bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-200 transition-all flex items-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5 text-slate-500" />
                              <span>{item}</span>
                            </button>
                          );
                        })}
                        {activeEpisode.timelineItems.every(i => progress?.timelineAnswer?.includes(i)) && (
                          <div className="text-[10px] text-emerald-400 bg-emerald-950/40 border border-emerald-900/30 w-full p-2.5 rounded-xl text-center font-bold">
                            ✔ {activeEpisode.timelineItems.length}개 사건 카드를 시간표 보드에 모두 채웠습니다! 조합 내용 및 최종 보고서를 점검하십시오.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {hqTab === "combination" && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                      <h5 className="text-xs font-black text-amber-500 mb-1">🧪 가공 책상: 단서 교차 검증</h5>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        발견된 2개의 다른 단서를 동시 선택하고 [조합하기] 버튼을 눌러 연관 관계를 추적하십시오. 
                        숨겨진 범죄적 연결 및 핵심 전황이 성립되면 최종 조서에 등재됩니다.
                      </p>
                    </div>

                    {/* Unlocked Combination Results list */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-black text-slate-400">잠금 해제된 융합 추론 ({progress?.combinationResults?.length || 0})</span>
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 space-y-2.5">
                        {(!progress?.combinationResults || progress.combinationResults.length === 0) ? (
                          <p className="text-[11px] text-slate-500 text-center">아직 융합에 성공한 교차 모순이 없습니다. 단서들을 직접 대조해 보십시오.</p>
                        ) : (
                          progress.combinationResults.map((combo, idx) => (
                            <div key={idx} className="flex gap-2 items-start bg-slate-900/40 p-2.5 rounded-lg border border-slate-800">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <span className="text-xs font-extrabold text-slate-300">{combo}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Selector Area */}
                    <div className="space-y-2 pt-2 border-t border-slate-900">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-400">선택한 단서 (정확히 2개 필요)</span>
                        <button
                          onClick={() => setSelectedCombineClues([])}
                          className="text-[9px] text-slate-400 hover:underline"
                        >
                          선택 비우기
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-2 p-3 bg-slate-950 rounded-xl min-h-[44px]">
                        {selectedCombineClues.map(cid => {
                          const clue = activeEpisode.clues.find(c => c.id === cid);
                          return clue ? (
                            <button
                              key={cid}
                              onClick={() => setSelectedCombineClues(prev => prev.filter(x => x !== cid))}
                              className="bg-amber-500 text-slate-950 text-xs font-extrabold px-2.5 py-1 rounded-md flex items-center gap-1.5"
                            >
                              <span>{clue.name}</span>
                              <X className="w-3.5 h-3.5" />
                            </button>
                          ) : null;
                        })}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                        {progress?.foundClues.map(cid => {
                          const clue = activeEpisode.clues.find(c => c.id === cid);
                          if (!clue) return null;
                          const isSelected = selectedCombineClues.includes(cid);
                          return (
                            <button
                              key={cid}
                              disabled={!isSelected && selectedCombineClues.length >= 2}
                              onClick={() => {
                                if (isSelected) {
                                  setSelectedCombineClues(prev => prev.filter(x => x !== cid));
                                } else {
                                  setSelectedCombineClues(prev => [...prev, cid]);
                                }
                              }}
                              className={`p-2.5 rounded-xl border text-xs text-left font-bold transition-all truncate leading-none ${
                                isSelected 
                                  ? "bg-amber-950/40 border-amber-500 text-amber-400" 
                                  : "bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700 disabled:opacity-40"
                              }`}
                            >
                              {clue.name}
                            </button>
                          );
                        })}
                      </div>

                      {combineFeedback.status && (
                        <div className={`p-3 rounded-xl border text-xs font-bold ${
                          combineFeedback.status === "success" 
                            ? "bg-emerald-950/40 border-emerald-900/60 text-emerald-400" 
                            : "bg-rose-950/40 border-rose-900/60 text-rose-400"
                        }`}>
                          {combineFeedback.message}
                        </div>
                      )}

                      <Button
                        variant="pink"
                        disabled={selectedCombineClues.length !== 2}
                        onClick={handleCombineClues}
                        className="w-full bg-amber-600 hover:bg-amber-500 border-amber-800 text-slate-950 font-black py-2.5 text-xs rounded-xl mt-1"
                      >
                        🧬 단서 교차 대조하기 (조합)
                      </Button>
                    </div>
                  </div>
                )}

                {hqTab === "report" && (
                  <div className="space-y-5 animate-fade-in text-left">
                    <div className="bg-amber-950/20 border border-amber-900/30 p-4 rounded-xl">
                      <h5 className="text-xs font-black text-amber-500 flex items-center gap-1">
                        <Award className="w-4 h-4" />
                        <span>최종 사법 조사 보고서 제출 책상</span>
                      </h5>
                      <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                        발견한 모든 정황과 조합 결과를 토대로 본안 보고서를 접수하십시오. 
                        중복 보상은 불가능하지만, 90점 이상 달성 시 150P의 거액 보상이 계정에 입금됩니다!
                      </p>
                    </div>

                    <div className="space-y-4 text-xs font-sans">
                      {EPISODE_ID === "episode3_bluejewel" ? (
                        <>
                          {/* Q1. Culprit */}
                          <div className="space-y-1.5">
                            <label className="block text-slate-300 font-extrabold">1. 푸른 보석을 훔친 진짜 범인은 누구인가?</label>
                            <select
                              value={reportForm.suspect}
                              onChange={(e) => setReportForm(prev => ({ ...prev, suspect: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                            >
                              <option value="">-- 진짜 범인 선택 --</option>
                              <option value="A. 서이준">A. 서이준 (초대 손님, 기업가)</option>
                              <option value="B. 차유민">B. 차유민 (초대 손님, 피아니스트)</option>
                              <option value="C. 강하윤">C. 강하윤 (보석 감정사)</option>
                              <option value="D. 오민석">D. 오민석 (보안요원)</option>
                              <option value="E. 백도윤">E. 백도윤 (저택 주인, 수집가)</option>
                            </select>
                          </div>

                          {/* Q2. Fake Alibi Reason */}
                          <div className="space-y-1.5">
                            <label className="block text-slate-300 font-extrabold">2. 서이준과 차유민이 거짓 알리바이를 말한 이유는 무엇인가?</label>
                            <select
                              value={reportForm.witness}
                              onChange={(e) => setReportForm(prev => ({ ...prev, witness: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                            >
                              <option value="">-- 거짓 알리바이 사유 선택 --</option>
                              <option value="A. 보석을 함께 훔쳤기 때문에">A. 보석을 함께 훔쳤기 때문에</option>
                              <option value="B. B. 비밀 관계를 숨기기 위해">B. 비밀 관계를 숨기기 위해</option>
                              <option value="C. 보안실에 몰래 들어갔기 때문에">C. 보안실에 몰래 들어갔기 때문에</option>
                              <option value="D. 기자의 카메라를 훔쳤기 때문에">D. 기자의 카메라를 훔쳤기 때문에</option>
                            </select>
                          </div>

                          {/* Q3. Actual Disappearance Timing */}
                          <div className="space-y-1.5">
                            <label className="block text-slate-300 font-extrabold">3. 보석이 사라진 진짜 시점은 언제인가?</label>
                            <select
                              value={reportForm.helper}
                              onChange={(e) => setReportForm(prev => ({ ...prev, helper: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                            >
                              <option value="">-- 소실 시점 선택 --</option>
                              <option value="A. 정전이 일어난 3분 동안">A. 정전이 일어난 3분 동안</option>
                              <option value="B. 조명이 다시 켜진 직후">B. 조명이 다시 켜진 직후</option>
                              <option value="C. C. 강하윤이 정전 전 마지막 감정을 했을 때">C. 강하윤이 정전 전 마지막 감정을 했을 때</option>
                              <option value="D. 기자가 사진을 찍은 뒤">D. 기자가 사진을 찍은 뒤</option>
                            </select>
                          </div>

                          {/* Q4. Decisive Clue */}
                          <div className="space-y-1.5">
                            <label className="block text-slate-300 font-extrabold">4. 강하윤을 가장 강하게 의심하게 만드는 결정적 단서는 무엇인가?</label>
                            <select
                              value={reportForm.innocent1}
                              onChange={(e) => setReportForm(prev => ({ ...prev, innocent1: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                            >
                              <option value="">-- 결정적 단서 선택 --</option>
                              <option value="A. 서이준의 장갑">A. 서이준의 장갑</option>
                              <option value="B. 차유민의 드레스 실밥">B. 차유민의 드레스 실밥</option>
                              <option value="C. C. 감정 도구 가방의 빈 홈과 푸른 가루">C. 감정 도구 가방의 빈 홈과 푸른 가루</option>
                              <option value="D. 오민석의 빚 독촉 문자">D. 오민석의 빚 독촉 문자</option>
                            </select>
                          </div>

                          {/* Q5. Couple Innocent Evidence */}
                          <div className="space-y-1.5">
                            <label className="block text-slate-300 font-extrabold">5. 서이준과 차유민이 범인이 아니라는 것을 보여주는 단서 조합은?</label>
                            <select
                              value={reportForm.innocent2}
                              onChange={(e) => setReportForm(prev => ({ ...prev, innocent2: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                            >
                              <option value="">-- 무죄 증거 조합 선택 --</option>
                              <option value="A. A. 테라스 발자국 + 끊긴 연주">A. 테라스 발자국 + 끊긴 연주</option>
                              <option value="B. 보험금 메모 + 보석 받침대">B. 보험금 메모 + 보석 받침대</option>
                              <option value="C. 정전 기록표 + 보안요원 의자">C. 정전 기록표 + 보안요원 의자</option>
                              <option value="D. 기자 사진 + 유리 흠집">D. 기자 사진 + 유리 흠집</option>
                            </select>
                          </div>

                          {/* Q6. Core Twist */}
                          <div className="space-y-1.5">
                            <label className="block text-slate-300 font-extrabold">6. 이 사건의 핵심 반전은 무엇인가?</label>
                            <select
                              value={reportForm.revelation}
                              onChange={(e) => setReportForm(prev => ({ ...prev, revelation: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                            >
                              <option value="">-- 핵심 반전 선택 --</option>
                              <option value="A. 보석은 처음부터 가짜였다">A. 보석은 처음부터 가짜였다</option>
                              <option value="B. B. 보석은 정전 중 사라진 것이 아니라 정전 전에 이미 바뀌었다">B. 보석은 정전 중 사라진 것이 아니라 정전 전에 이미 바뀌었다</option>
                              <option value="C. 보석은 저택 주인이 숨겼다">C. 보석은 저택 주인이 숨겼다</option>
                              <option value="D. 보석은 테라스에 떨어져 있었다">D. 보석은 테라스에 떨어져 있었다</option>
                            </select>
                          </div>
                        </>
                      ) : EPISODE_ID === "episode2_pocketwatch" ? (
                        <>
                          {/* Q1. Reason for Watch Disappearance */}
                          <div className="space-y-1.5">
                            <label className="block text-slate-300 font-extrabold">1. 한도현 박사의 회중시계가 사라진 진짜 이유는 무엇입니까?</label>
                            <select
                              value={reportForm.suspect}
                              onChange={(e) => setReportForm(prev => ({ ...prev, suspect: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                            >
                              <option value="">-- 원인 선택 --</option>
                              <option value="A. 하녀장 이정화가 은숟가락으로 오해해 훔쳐갔다">A. 하녀장 이정화가 은숟가락으로 오해해 훔쳐갔다</option>
                              <option value="B. 정원사 장기철이 기계 부품으로 사용하려고 몰래 가졌다">B. 정원사 장기철이 기계 부품으로 사용하려고 몰래 가졌다</option>
                              <option value="C. C. 과학자가 숟가락으로 착각해 수프 냄비에 빠뜨렸다">C. 과학자가 숟가락으로 착각해 수프 냄비에 빠뜨렸다</option>
                              <option value="D. 하녀 민소희가 장식용 은줄과 함께 반지함에 숨겼다">D. 하녀 민소희가 장식용 은줄과 함께 반지함에 숨겼다</option>
                            </select>
                          </div>

                          {/* Q2. Current Location */}
                          <div className="space-y-1.5">
                            <label className="block text-slate-300 font-extrabold">2. 실종된 회중시계가 현재 가라앉아 있는 구체적인 장소는 어디입니까?</label>
                            <select
                              value={reportForm.witness}
                              onChange={(e) => setReportForm(prev => ({ ...prev, witness: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                            >
                              <option value="">-- 장소 선택 --</option>
                              <option value="A. 은식기 보관장 첫 번째 서랍 속">A. 은식기 보관장 첫 번째 서랍 속</option>
                              <option value="B. 정원 온실의 낙엽 더미 아래">B. 정원 온실의 낙엽 더미 아래</option>
                              <option value="C. 아이 방 장난감 상자 인형의 집 내부">C. 아이 방 장난감 상자 인형의 집 내부</option>
                              <option value="D. 부엌의 수프 냄비 안">D. 부엌의 수프 냄비 안</option>
                            </select>
                          </div>

                          {/* Q3. Key Witness */}
                          <div className="space-y-1.5">
                            <label className="block text-slate-300 font-extrabold">3. 박사가 회중시계를 숟가락처럼 착각했음을 알려주는 핵심 증인은 누구입니까?</label>
                            <select
                              value={reportForm.helper}
                              onChange={(e) => setReportForm(prev => ({ ...prev, helper: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                            >
                              <option value="">-- 증인 선택 --</option>
                              <option value="A. 배나영">A. 배나영 (보조 하녀)</option>
                              <option value="B. 이정화">B. 이정화 (하녀장)</option>
                              <option value="C. 윤서령">C. 윤서령 (박사의 아내)</option>
                              <option value="D. 민소희">D. 민소희 (하녀)</option>
                            </select>
                          </div>

                          {/* Q4. Red Herrings Combination */}
                          <div className="space-y-1.5">
                            <label className="block text-slate-300 font-extrabold">4. 초반에는 수상하게 느껴지지만 실제로는 시계 분실과 아무 상관 없는 가짜 용의자 조합은 누구입니까?</label>
                            <select
                              value={reportForm.innocent1}
                              onChange={(e) => setReportForm(prev => ({ ...prev, innocent1: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                            >
                              <option value="">-- 용의자 조합 선택 --</option>
                              <option value="A. 민소희, 장기철">A. 민소희, 장기철</option>
                              <option value="B. 한도현, 배나영">B. 한도현, 배나영</option>
                              <option value="C. 한라온, 배나영">C. 한라온, 배나영</option>
                              <option value="D. 한도현, 이정화">D. 한도현, 이정화</option>
                            </select>
                          </div>

                          {/* Q5. Child's Password Meaning */}
                          <div className="space-y-1.5">
                            <label className="block text-slate-300 font-extrabold">5. '따뜻한 방에 갔다'는 어린 딸 한라온의 암호 같은 말이 실제로 뜻하는 장소는 어디입니까?</label>
                            <select
                              value={reportForm.innocent2}
                              onChange={(e) => setReportForm(prev => ({ ...prev, innocent2: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                            >
                              <option value="">-- 대상 장소 선택 --</option>
                              <option value="A. 벽난로가 켜진 아이 방">A. 벽난로가 켜진 아이 방</option>
                              <option value="B. 햇빛이 내리쬐는 정원 온실">B. 햇빛이 내리쬐는 정원 온실</option>
                              <option value="C. 뜨거운 수프가 담긴 냄비">C. 뜨거운 수프가 담긴 냄비</option>
                              <option value="D. 아내의 잠긴 서랍">D. 아내의 잠긴 서랍</option>
                            </select>
                          </div>
                        </>
                      ) : (
                        <>
                          {/* Q1. Culprit */}
                          <div className="space-y-1.5">
                            <label className="block text-slate-300 font-extrabold">1. 51번길 뺑소니 사고를 유발하고 현장 이탈한 직접 가해자 (사고를 낸 사람):</label>
                            <select
                              value={reportForm.suspect}
                              onChange={(e) => setReportForm(prev => ({ ...prev, suspect: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                            >
                              <option value="">-- 인물 선택 --</option>
                              {activeEpisode.suspects.map(s => <option key={s.id} value={s.name}>{s.name} ({s.role})</option>)}
                            </select>
                          </div>

                          {/* Q2. Witness */}
                          <div className="space-y-1.5">
                            <label className="block text-slate-300 font-extrabold">2. 사고 당시 조수석에서 사고 직후 상황을 인지하고 하차 조사한 동승인 (사고 직후 상황을 본 사람):</label>
                            <select
                              value={reportForm.witness}
                              onChange={(e) => setReportForm(prev => ({ ...prev, witness: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                            >
                              <option value="">-- 인물 선택 --</option>
                              {activeEpisode.suspects.map(s => <option key={s.id} value={s.name}>{s.name} ({s.role})</option>)}
                            </select>
                          </div>

                          {/* Q3. Cover up */}
                          <div className="space-y-1.5">
                            <label className="block text-slate-300 font-extrabold">3. 사건 직후 펜션 투숙 중 모임원들에게 단체 단톡방 대화 캡처 삭제를 지시한 관여인 (은폐에 관여한 사람):</label>
                            <select
                              value={reportForm.helper}
                              onChange={(e) => setReportForm(prev => ({ ...prev, helper: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                            >
                              <option value="">-- 인물 선택 --</option>
                              {activeEpisode.suspects.map(s => <option key={s.id} value={s.name}>{s.name} ({s.role})</option>)}
                            </select>
                          </div>

                          {/* Q4. Innocents */}
                          <div className="space-y-1.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <label className="block text-slate-300 font-extrabold">4-1. 본 건 사고와 전혀 무관한 무고한 인물 1:</label>
                              <select
                                value={reportForm.innocent1}
                                onChange={(e) => setReportForm(prev => ({ ...prev, innocent1: e.target.value }))}
                                className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                              >
                                <option value="">-- 인물 선택 --</option>
                                {activeEpisode.suspects.map(s => <option key={s.id} value={s.name}>{s.name} ({s.role})</option>)}
                              </select>
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-slate-300 font-extrabold">4-2. 본 건 사고와 전혀 무관한 무고한 인물 2:</label>
                              <select
                                value={reportForm.innocent2}
                                onChange={(e) => setReportForm(prev => ({ ...prev, innocent2: e.target.value }))}
                                className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                              >
                                <option value="">-- 인물 선택 --</option>
                                {activeEpisode.suspects.map(s => <option key={s.id} value={s.name}>{s.name} ({s.role})</option>)}
                              </select>
                            </div>
                          </div>
                        </>
                      )}

                      {/* Q5. Core Clues */}
                      <div className="space-y-1.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <label className="block text-slate-300 font-extrabold">
                            {EPISODE_ID === "episode3_bluejewel" ? "7-1. 범행 입증 결정적 증거 1:" : EPISODE_ID === "episode2_pocketwatch" ? "6-1. 용의자의 범죄 혐의를 입증할 결정적 증거 1:" : "5-1. 용의자의 범죄 혐의를 입증할 결정적 증거 1:"}
                          </label>
                          <select
                            value={reportForm.clue1}
                            onChange={(e) => setReportForm(prev => ({ ...prev, clue1: e.target.value }))}
                            className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                          >
                            <option value="">-- 단서 지목 --</option>
                            {activeEpisode.clues.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-slate-300 font-extrabold">
                            {EPISODE_ID === "episode3_bluejewel" ? "7-2. 범행 입증 결정적 증거 2:" : EPISODE_ID === "episode2_pocketwatch" ? "6-2. 용의자의 범죄 혐의를 입증할 결정적 증거 2:" : "5-2. 용의자의 범죄 혐의를 입증할 결정적 증거 2:"}
                          </label>
                          <select
                            value={reportForm.clue2}
                            onChange={(e) => setReportForm(prev => ({ ...prev, clue2: e.target.value }))}
                            className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                          >
                            <option value="">-- 단서 지목 --</option>
                            {activeEpisode.clues.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                          </select>
                        </div>
                      </div>

                      {/* Q6. Reason (1 sentence) */}
                      <div className="space-y-1.5">
                        <label className="block text-slate-300 font-extrabold font-sans">
                          {EPISODE_ID === "episode3_bluejewel" ? "8. 조사관 최종 추리 한 줄 총평:" : EPISODE_ID === "episode2_pocketwatch" ? "7. 조사관 최종 추리 한 줄 총평:" : "6. 조사관 최종 추리 한 줄 총평:"}
                        </label>
                        <textarea
                          value={reportForm.finalReason}
                          onChange={(e) => setReportForm(prev => ({ ...prev, finalReason: e.target.value }))}
                          placeholder={EPISODE_ID === "episode3_bluejewel" ? "강하윤의 가방 홈 및 흰 장갑의 흔적, 그리고 테라스 발자국의 모순점을 한 문장으로 간단히 서술하시오." : EPISODE_ID === "episode2_pocketwatch" ? "박사의 논문 얼룩과 숟가락통, 배나영의 목격담 모순점을 한 문장으로 간단히 서술하시오." : "사고 시간대의 통과 기록과 윤태건의 진술 누설 모순점을 한 문장으로 간단히 기술하시오."}
                          className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl p-3 h-20 focus:outline-none focus:border-amber-500 resize-none font-bold"
                        />
                      </div>

                      {progress?.completedAt ? (
                        <div className="p-4 bg-emerald-950/40 border border-emerald-900/40 rounded-xl space-y-1.5 text-center">
                          <div className="text-xs text-emerald-400 font-bold flex items-center justify-center gap-1">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            <span>최종 심사 완료! 취득 성적: {progress.score}점</span>
                          </div>
                          <p className="text-[10px] text-slate-400">이미 본 에피소드 정밀 검토 및 보상 수령이 완료된 상태입니다.</p>
                        </div>
                      ) : (
                        <Button
                          variant="pink"
                          onClick={handleReportSubmit}
                          className="w-full bg-amber-600 hover:bg-amber-500 border-amber-800 text-slate-950 font-black py-3 rounded-xl mt-2 flex items-center justify-center gap-2"
                        >
                          <Send className="w-4 h-4 fill-current" />
                          <span>최종 조사 보고서 기안 및 제출하기</span>
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Right Side Info Navigation Rail */}
            <div className="w-full lg:w-72 bg-slate-950 p-5 flex flex-col justify-between text-left border-t lg:border-t-0 lg:border-l border-slate-900">
              <div className="space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-900">
                  <BookOpen className="w-4 h-4 text-amber-500" />
                  <span className="text-[11px] font-black text-slate-300 tracking-wider">조사 지침 요약</span>
                </div>

                <div className="space-y-3.5">
                  <div className="bg-[#0a0f18] p-3 rounded-xl border border-slate-850">
                    <span className="text-[9px] font-bold text-amber-500 uppercase block mb-1">교차 검증 규칙</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      지형 수색 후 <strong>[조사본부]</strong>에 귀환하여 두 단서를 대조하십시오. 예를 들어, <strong>‘통화 종료 시각’</strong>과 <strong>‘차량 B 통과 시각’</strong>처럼 톱니가 맞는 두 단서를 합쳐 사건 모순을 성립하십시오.
                    </p>
                  </div>

                  <div className="bg-[#0a0f18] p-3 rounded-xl border border-slate-850">
                    <span className="text-[9px] font-bold text-amber-500 uppercase block mb-1">시간표 맞추기</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      사건 당일 밤 11시 40분부터 익일 자정 무렵까지 8개 사건의 순서를 일관되게 정렬해 증거 보드의 조각들을 일치시키십시오.
                    </p>
                  </div>

                  <div className="bg-[#0a0f18] p-3 rounded-xl border border-slate-850">
                    <span className="text-[9px] font-bold text-amber-500 uppercase block mb-1">수사관 수당 (포인트)</span>
                    <ul className="text-[10px] text-slate-400 space-y-1 mt-1 pl-3 list-disc">
                      <li>90점 이상: <strong className="text-amber-400">150P</strong></li>
                      <li>70점 이상: <strong className="text-amber-400">100P</strong></li>
                      <li>50점 이상: <strong className="text-amber-400">60P</strong></li>
                      <li>50점 미만: <strong className="text-amber-400">20P</strong></li>
                    </ul>
                  </div>
                </div>
              </div>

              {progress?.completedAt && (
                <div className="pt-4 border-t border-slate-900 mt-6">
                  <div className="bg-emerald-950/20 border border-emerald-900/30 p-3 rounded-xl text-center space-y-1">
                    <span className="text-[10px] font-bold text-emerald-400 block">수사 완료 증서</span>
                    <p className="text-[11px] text-slate-300 font-extrabold">{user.nickname} 조사관</p>
                    <p className="text-[9px] text-slate-500">완료 시각: {new Date(progress.completedAt).toLocaleString("ko-KR")}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom quick navigation layout switcher */}
          <div className="bg-slate-950 p-4 border-t border-slate-900 flex items-center justify-between gap-3 overflow-x-auto">
            <span className="text-[11px] font-black text-slate-500 uppercase shrink-0">기동 이동:</span>
            <div className="flex gap-2 w-full overflow-x-auto justify-start sm:justify-end">
              {activeEpisode.locations.map(loc => {
                const isActive = currentLocation === loc.name;
                let emoji = "📍";
                if (loc.id === "store") emoji = "🏪";
                else if (loc.id === "road") emoji = "🛣️";
                else if (loc.id === "pension") emoji = "🏡";
                else if (loc.id === "rental") emoji = "🚗";
                else if (loc.id === "hq" || loc.id === "study") emoji = "🔬";
                else if (loc.id === "kitchen") emoji = "🍳";
                else if (loc.id === "dining") emoji = "🍽️";
                else if (loc.id === "garden") emoji = "🌹";
                else if (loc.id === "room") emoji = "👧";

                return (
                  <button
                    key={loc.id}
                    onClick={() => handleLocationChange(loc.name)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-150 shrink-0 ${
                      isActive 
                        ? "bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/10 border border-amber-400" 
                        : "bg-slate-900 text-slate-300 hover:bg-slate-850 hover:text-white border border-slate-850"
                    }`}
                  >
                    <span>{emoji} {loc.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Modal / Hotspot Dialog Overlays */}
          <AnimatePresence>
            {currentModalClue !== null && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="bg-[#0c0f18] border border-slate-800 rounded-3xl p-6 max-w-lg w-full text-left space-y-4 shadow-2xl relative"
                >
                  <button
                    onClick={() => setCurrentModalClue(null)}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-900 border border-slate-850"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-2">
                    <FileSearch className="w-5 h-5 text-amber-500" />
                    <h4 className="text-sm font-black text-white">{modalTitle} 조사 결과</h4>
                  </div>

                  <p className="text-[11px] text-slate-400 border-b border-slate-850 pb-3 leading-relaxed">{modalDesc}</p>

                  <div className="space-y-3 pt-1">
                    {currentModalClue.length === 0 ? (
                      <div className="text-center py-6 text-slate-500 text-[11px]">
                        현장에서 사건에 유의미한 흔적이나 단서 카드는 발견되지 않았습니다.
                      </div>
                    ) : (
                      currentModalClue.map(cl => (
                        <div key={cl.id} className="bg-slate-900/60 p-4 rounded-2xl border border-amber-500/30 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-bold text-amber-400 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-900/40">
                              단서 획득 성공 📂
                            </span>
                            <span className="text-[9px] text-slate-500 font-mono">ID: {cl.id}</span>
                          </div>
                          <h5 className="text-xs font-black text-slate-100">{cl.name}</h5>
                          <p className="text-[11px] text-slate-300 leading-relaxed font-sans">{cl.content}</p>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="pt-2 flex justify-end">
                    <Button
                      variant="primary"
                      onClick={() => setCurrentModalClue(null)}
                      className="bg-amber-600 hover:bg-amber-500 border-amber-800 text-slate-950 font-black text-xs py-2 px-6 rounded-lg"
                    >
                      기록 저장 및 퇴장
                    </Button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
