import { useState, useEffect } from "react";
import Card from "../components/Card";
import Button from "../components/Button";
import AdminBingoPanel from "../components/AdminBingoPanel";
import CharacterBubble from "../components/CharacterBubble";
import { Student, BingoRoom, BingoPlayer, BingoCall, BingoWinner } from "../types/database";
import { ArrowLeft, RefreshCw, Settings, ShieldAlert, PlusCircle, Star, Users, Save } from "lucide-react";

interface AdminPageProps {
  id?: string;
  user: Student;
  onNavigate: (page: "home" | "bingo" | "roulette" | "admin") => void;
}

export default function AdminPage({
  id,
  user,
  onNavigate
}: AdminPageProps) {
  // Check permission
  const isAdmin = user.role === "admin";

  const [activeRoom, setActiveRoom] = useState<BingoRoom | null>(null);
  const [roomPlayers, setRoomPlayers] = useState<BingoPlayer[]>([]);
  const [roomCalls, setRoomCalls] = useState<BingoCall[]>([]);
  const [roomWinners, setRoomWinners] = useState<BingoWinner[]>([]);

  // Room Creation Inputs
  const [roomTitle, setRoomTitle] = useState("");
  const [includeAdmin, setIncludeAdmin] = useState(false);

  // Status variables
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorHeader, setErrorHeader] = useState<string | null>(null);

  // Class member points & role management states
  const [students, setStudents] = useState<Student[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [editingPoints, setEditingPoints] = useState<Record<string, number>>({});
  const [editingRoles, setEditingRoles] = useState<Record<string, "student" | "admin">>({});
  const [savingStudentId, setSavingStudentId] = useState<string | null>(null);
  const [adminActionMessage, setAdminActionMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // 1. Initial State Sync
  const syncAdminState = async () => {
    try {
      const resp = await fetch("/api/rooms/active");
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

  // Submit student updates (points and role)
  const handleUpdateStudent = async (targetStudentId: string) => {
    const pointsVal = editingPoints[targetStudentId];
    const roleVal = editingRoles[targetStudentId];
    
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
          role: roleVal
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
      data.students.forEach((s: Student) => {
        pMap[s.id] = s.points;
        rMap[s.id] = s.role;
      });
      setEditingPoints(pMap);
      setEditingRoles(rMap);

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

  useEffect(() => {
    syncAdminState();
    fetchStudents();
    
    // Poll admin panel details and student point directories every 2 seconds for teachers
    // (Rule: "폴링을 써야 한다면 권장 주기: 관리자 화면: 2초")
    const timerId = setInterval(() => {
      syncAdminState();
      fetchStudents(true);
    }, 2000);
    return () => clearInterval(timerId);
  }, []);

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
          studentId: user.id
        })
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "수업방 개설 실패");
      }

      setRoomTitle("");
      setIncludeAdmin(false);
      setActiveRoom(data.room);
      syncAdminState();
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

      {/* 2. Determine if active room exists */}
      {activeRoom ? (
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
            onSetStatus={handleSetStatus}
            onStartGame={handleStartGame}
            onRandomTurn={handleRandomTurn}
            onForceEnd={handleForceEnd}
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

      {/* Class Member Points & Roles Management Panel */}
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

        {loadingStudents && students.length === 0 ? (
          <div id="loading-students-bar" className="text-center py-8 text-[#9A9A80] font-bold text-xs animate-pulse">
            학급 구성원 정보를 불러오는 중입니다...
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#E8E6D9]">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#FAF9F5] border-b border-[#E8E6D9] text-[#7A7A60] font-extrabold uppercase tracking-wide">
                  <th className="p-3.5 w-16 text-center">물방울</th>
                  <th className="p-3.5">닉네임 / ID</th>
                  <th className="p-3.5 w-40">역할(Role) 설정</th>
                  <th className="p-3.5 w-48">수정할 포인트(P)</th>
                  <th className="p-3.5 w-28 text-center">동작</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E6D9]/60">
                {students.map((std: Student) => {
                  const isSaving = savingStudentId === std.id;
                  const curPts = editingPoints[std.id] ?? std.points;
                  const curRole = editingRoles[std.id] ?? std.role;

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
                        <div className="font-extrabold text-[#5A5A40] text-sm flex items-center gap-1.5">
                          <span>{std.nickname}</span>
                          {std.id === user.id && (
                            <span className="text-[9px] bg-[#E2F0CB] text-[#5A6D40] px-1 py-0.25 rounded">나</span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">{std.id}</div>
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
                            className="w-full bg-white border border-[#E8E6D9] px-2.5 py-1.5 rounded-lg text-xs font-bold font-mono focus:outline-none focus:ring-1 focus:ring-indigo-400"
                          />
                          <div className="flex gap-0.5">
                            <button
                              id={`add-100-btn-${std.id}`}
                              type="button"
                              onClick={() => {
                                setEditingPoints(prev => ({ ...prev, [std.id]: (prev[std.id] ?? std.points) + 100 }));
                              }}
                              className="bg-[#F5F5F0] hover:bg-[#E8E6D9] border border-[#E8E6D9] px-1.5 py-1 rounded text-[9px] font-bold text-slate-600 cursor-pointer"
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
                              className="bg-[#F5F5F0] hover:bg-[#E8E6D9] border border-[#E8E6D9] px-1.5 py-1 rounded text-[9px] font-bold text-slate-600 cursor-pointer"
                              title="+500 포인트 추가"
                            >
                              +500
                            </button>
                          </div>
                        </div>
                      </td>

                      {/* Action buttons save */}
                      <td className="p-3.5 text-center">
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
      </Card>

    </div>
  );
}
