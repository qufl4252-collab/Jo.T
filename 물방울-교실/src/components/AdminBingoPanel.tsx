import { useState } from "react";
import { BingoRoom, BingoPlayer, BingoCall, BingoWinner } from "../types/database";
import Button from "./Button";
import Card from "./Card";
import { Users, ClipboardList, Trophy, Play, Star, RotateCw, XOctagon } from "lucide-react";

interface AdminBingoPanelProps {
  id?: string;
  room: BingoRoom;
  players: BingoPlayer[];
  calls: BingoCall[];
  winners: BingoWinner[];
  cards: any[];
  adminId: string;
  onSetStatus: (status: 'card' | 'ended') => void;
  onStartGame: () => void;
  onRandomTurn: () => void;
  onForceEnd: () => void;
  onRefreshAdmin: () => void;
}

export default function AdminBingoPanel({
  id,
  room,
  players,
  calls,
  winners,
  cards,
  adminId,
  onSetStatus,
  onStartGame,
  onRandomTurn,
  onForceEnd,
  onRefreshAdmin
}: AdminBingoPanelProps) {
  
  const submittedCount = players.filter(p => p.has_card).length;
  const currentTurnPlayer = players.find(p => p.student_id === room.current_turn_student_id);

  // Student card edit overlay state variables
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [editingCellIndex, setEditingCellIndex] = useState<number | null>(null);
  const [editWordValue, setEditWordValue] = useState("");
  const [actionSaving, setActionSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleEditCellWord = async (e: any) => {
    e.preventDefault();
    if (!selectedStudentId || editingCellIndex === null) return;
    if (!editWordValue.trim()) {
      setActionError("빈 칸으로 수정할 수 없습니다.");
      return;
    }
    
    setActionSaving(true);
    setActionError(null);
    try {
      const resp = await fetch("/api/rooms/admin-edit-card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminId,
          roomId: room.id,
          studentId: selectedStudentId,
          index: editingCellIndex,
          newWord: editWordValue.trim()
        })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "수정에 실패했습니다.");
      }
      
      setEditingCellIndex(null);
      setEditWordValue("");
      onRefreshAdmin(); // refresh cards state in upper container
    } catch (err: any) {
      setActionError(err.message || "오류가 발생했습니다.");
    } finally {
      setActionSaving(false);
    }
  };

  return (
    <div id={id || "admin_control_panel_layout"} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* 1. Left Side: Teacher Console Controls (lg:col-span-7) */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        
        {/* State Board Card */}
        <Card variant="yellow" className="border-amber-300">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-amber-200">
            <h3 className="text-xl font-bold font-display text-amber-900 flex items-center gap-2">
              🎓 물방울 빙고 수업 통제기
            </h3>
            <span className="text-semibold text-xs px-2.5 py-1 bg-amber-400 text-amber-950 font-bold rounded-lg uppercase">
              {room.status.toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm mb-5 text-[#826922]">
            <div>
              <span className="text-[#9A9A80] font-bold block text-xs">수업 주제</span>
              <span className="font-extrabold text-base text-[#4A4A4A]">{room.title}</span>
            </div>
            <div>
              <span className="text-[#9A9A80] font-bold block text-xs">참여 인원</span>
              <span className="font-extrabold text-base text-[#4A4A4A]">전체 {players.length}명 / 제출 {submittedCount}명</span>
            </div>
            <div>
              <span className="text-[#9A9A80] font-bold block text-xs">현재 진행 상태</span>
              <span className="font-extrabold text-base text-[#4A4A4A]">
                {room.status === "waiting" && "학생들 입장 대기중 (선생님 시작 신호 대기)"}
                {room.status === "card" && `학생들이 ${room.gameType === 'bingo_4x4' ? '4x4' : '5x5'} 빙고판을 작성하고 있습니다.`}
                {room.status === "playing" && "빙고게임이 한창 진행 중입니다."}
                {room.status === "ended" && "게임이 종료되어 최종 순위가 매겨졌습니다."}
              </span>
            </div>
            <div>
              <span className="text-[#9A9A80] font-bold block text-xs">현재 제시어 차례</span>
              <span className="font-extrabold text-base text-[#8C3C3C] block">
                {room.status !== "playing" 
                  ? "게임이 시작되면 배정됩니다." 
                  : currentTurnPlayer 
                    ? `📣 ${currentTurnPlayer.nickname}` 
                    : "⏱️ 단어 제출 후 4초 응답 대기 중!"}
              </span>
            </div>
          </div>

          {/* Action Trigger Group */}
          <div className="flex flex-wrap gap-2.5 pt-2 border-t border-amber-200/50">
            {room.status === "waiting" && (
              <Button
                variant="primary"
                onClick={() => onSetStatus('card')}
                className="flex-1 py-3 text-base flex items-center justify-center gap-1.5"
              >
                ✏️ 빙고판 작성 단계로 이동
              </Button>
            )}

            {room.status === "card" && (
              <Button
                variant="green"
                onClick={onStartGame}
                disabled={submittedCount === 0}
                className="flex-1 py-3 text-base flex items-center justify-center gap-1.5"
              >
                <Play className="w-5 h-5 fill-white" />
                <span>게임 시작하기 ({submittedCount}명 준비됨)</span>
              </Button>
            )}

            {room.status === "playing" && (
              <>
                <Button
                  variant="yellow"
                  onClick={onRandomTurn}
                  className="flex-1 py-3 text-sm flex items-center justify-center gap-1.5"
                  title="강제로 차례를 다음 랜덤 학생에게 전송합니다."
                >
                  <RotateCw className="w-4 h-4 text-amber-950" />
                  <span>차례 강제 무작위 변경</span>
                </Button>
              </>
            )}

            <Button
              variant="danger"
              onClick={onForceEnd}
              className="py-3 px-5 text-sm flex items-center justify-center gap-1"
            >
              <XOctagon className="w-4 h-4" />
              <span>수업 종료</span>
            </Button>
          </div>
        </Card>

        {/* 2. List of Submissions (Calls History) */}
        <Card variant="white">
          <h3 className="text-lg font-bold font-display text-[#4A4A4A] flex items-center gap-2 mb-4">
            <ClipboardList className="w-5 h-5 text-[#8C5A3C]" />
            <span>제출 제시어 내역 ({calls.length}개)</span>
          </h3>

          <div className="max-h-[300px] overflow-y-auto border border-[#E8E6D9] rounded-2xl divide-y divide-[#E8E6D9]">
            {calls.length === 0 ? (
              <div className="p-8 text-center text-[#BCBCB5] font-bold text-xs">
                💬 아직 수업 시간에 출제된 단어가 없습니다.
              </div>
            ) : (
              calls.map((call, i) => (
                <div key={call.id} className="p-3 flex items-center justify-between hover:bg-[#FDFCF0] text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold bg-[#F5F5F0] text-[#9A9A80] border border-[#E8E6D9] px-2 py-0.5 rounded-md">
                      {calls.length - i}
                    </span>
                    <span className="font-extrabold text-[#4A4A4A]">{call.word}</span>
                  </div>
                  <div className="text-xs text-[#9A9A80] font-semibold">
                    제출자: <span className="font-extrabold text-[#5A5A40]">{call.submitter_nickname}</span>
                    <span className="mx-1.5">|</span>
                    일치학생: <span className="text-[#2F5245] font-extrabold">{call.matched_student_ids ? call.matched_student_ids.length : 0}명</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* 2. Right Side: Student Live Attendance and Leaders Board (lg:col-span-5) */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        
        {/* Players Attendance */}
        <Card variant="white" className="flex-1">
          <h3 className="text-lg font-bold font-display text-[#4A4A4A] flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#5A5A40]" />
              <span>실시간 학생 참여부</span>
            </div>
            <span className="text-xs bg-[#F5F5F0] text-[#9A9A80] border border-[#E8E6D9] font-bold px-2.5 py-1 rounded-full">
              {players.length}명 접속
            </span>
          </h3>

          <div className="max-h-[350px] overflow-y-auto border border-[#E8E6D9] rounded-2xl divide-y divide-[#E8E6D9]/50">
            {players.map(p => {
              const isCurrentTurn = room.current_turn_student_id === p.student_id;
              return (
                <div key={p.student_id} className={`p-3 flex items-center justify-between transition-colors ${
                  isCurrentTurn ? "bg-[#FFF9DB]/40 border-y border-[#F2E8A6]/60" : "hover:bg-[#FDFCF0]"
                }`}>
                  <div className="flex items-center gap-2 flex-1">
                    <span className={`w-2.5 h-2.5 rounded-full ${p.is_active ? "bg-[#83CCA1]" : "bg-[#BCBCB5]"}`} />
                    <span className="font-extrabold text-[#4A4A4A] text-sm">{p.nickname}</span>
                    {p.role === "admin" && (
                      <span className="text-[10px] bg-[#FFDAC1] text-[#7A3631] border border-[#E0AF87] px-1.5 py-0.2 rounded-md font-bold">선생님</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5">
                    {p.has_card && (
                      <button
                        onClick={() => {
                          setSelectedStudentId(p.student_id);
                          setEditingCellIndex(null);
                          setActionError(null);
                        }}
                        className="text-[10px] bg-white text-rose-600 hover:bg-rose-50 border border-rose-200 font-bold px-2 py-1 rounded-lg cursor-pointer flex items-center gap-1 shadow-2xs"
                        title="빙고판 오탈자 정정 교정하기"
                      >
                        <span>📝 수정</span>
                      </button>
                    )}
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      p.has_card ? "bg-[#C7EDDE] text-[#2F5245] border-[#9EDCC0]" : "bg-[#F5F5F0] text-[#BCBCB5] border-[#E8E6D9]"
                    }`}>
                      {p.has_card ? "제출됨" : "대기중"}
                    </span>
                    {room.status === "playing" && (
                      <div className="text-right text-xs ml-1">
                        <span className="text-[#9A9A80] font-bold">빙고:</span>
                        <span className="font-extrabold text-[#8C5A3C]">{p.bingo_count || 0}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Live Winners Rank Card */}
        <Card variant="pink" className="border-[#F0B8D4]">
          <h3 className="text-lg font-bold font-display text-[#7A3153] flex items-center gap-2 mb-3.5">
            <Trophy className="w-5 h-5 text-[#8C345C]" />
            <span>실시간 빙고 보상 완수 순위</span>
          </h3>

          <div className="space-y-2 max-h-[220px] overflow-y-auto">
            {winners.length === 0 ? (
              <div className="py-7 text-center text-[#8C345C]/70 font-extrabold text-xs border border-dashed border-[#F0B8D4] rounded-2xl">
                🏆 아직 4빙고를 완성하고 BINGO 버튼을 누른 학생이 없습니다.
              </div>
            ) : (
              winners.map((win, idx) => (
                <div
                  key={win.id}
                  className={`p-3 rounded-2xl border flex items-center justify-between text-sm shadow-2xs ${
                    idx === 0 
                      ? "bg-[#FFF9DB] border-[#F2E8A6] text-[#826922] font-extrabold" 
                      : "bg-white border-[#E8E6D9] text-[#4A4A4A]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-extrabold ${
                      idx === 0 
                        ? "bg-[#826922] text-[#FFF9DB]" 
                        : "bg-[#F5F5F0] text-[#5A5A40] border border-[#E8E6D9]"
                    }`}>
                      {win.rank}
                    </span>
                    <span className="font-extrabold">{win.nickname}</span>
                    {idx === 0 && <Star className="w-4 h-4 fill-[#826922] text-[#826922] inline animate-ping" />}
                  </div>
                  <div className="text-xs">
                    <span className={idx === 0 ? "text-[#826922]" : "text-[#9A9A80]"}>빙고 수: </span>
                    <span className="font-extrabold">{win.bingo_count}개로 완수!</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

      </div>

      {/* 4. Teacher's Student Card Edit Overlay Modal */}
      {selectedStudentId && (() => {
        const targetPlayer = players.find(p => p.student_id === selectedStudentId);
        const targetCard = cards.find(c => c.student_id === selectedStudentId);
        return (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <Card variant="white" className="w-full max-w-md p-6 relative border-dashed border-[#8C5A3C]">
              <div className="flex items-center justify-between border-b pb-3 mb-4">
                <h4 className="text-base font-extrabold text-[#8C5A3C] font-display">
                  🎓 {targetPlayer ? targetPlayer.nickname : "학생"}의 물방울 빙고판 교정 대시보드
                </h4>
                <button
                  onClick={() => setSelectedStudentId(null)}
                  className="text-slate-400 hover:text-slate-600 font-black text-sm"
                >
                  [ X ]
                </button>
              </div>

              {actionError && (
                <div className="p-3 mb-3 bg-red-50 text-rose-700 border border-red-100 rounded-xl text-xs font-semibold">
                  ⚠️ {actionError}
                </div>
              )}

              {!targetCard ? (
                <p className="text-center text-xs text-[#9A9A80] font-bold p-8">이 학생은 아직 빙고판을 제출하지 않았습니다.</p>
              ) : (
                <div className="space-y-4">
                  <p className="text-[11px] text-slate-500 font-bold leading-relaxed">
                    교정할 단어 칸을 클릭하여 오탈자나 동의어 주장을 수정해주세요. 수정 시 실시간으로 전체 학생들의 단어가 대차 대조되어 자동 체크 처리됩니다.
                  </p>

                  <div className={`grid ${targetCard.words_json.length === 16 ? "grid-cols-4" : "grid-cols-5"} gap-1 bg-[#5A5A40] p-2.5 rounded-2xl border border-[#3E3E2A]`}>
                    {targetCard.words_json.map((word: string, i: number) => {
                      const isMarked = targetCard.marked_json[i];
                      return (
                        <button
                          key={i}
                          onClick={() => {
                            setEditingCellIndex(i);
                            setEditWordValue(word);
                            setActionError(null);
                          }}
                          className={`aspect-square p-1.5 flex flex-col items-center justify-center text-center rounded-lg border text-[9.5px] font-bold select-none cursor-pointer transition-all duration-150 ${
                            isMarked
                              ? "bg-amber-400 border-amber-500 text-amber-950 scale-95 shadow-3xs"
                              : "bg-[#425021]/80 hover:bg-[#5b6a38] border-emerald-950/20 text-emerald-100"
                          } ${editingCellIndex === i ? "ring-2 ring-rose-400" : ""}`}
                          title="정정하려면 기입"
                        >
                          <span className="truncate w-full block">{word}</span>
                          <span className="text-[7.5px] scale-80 opacity-60 block mt-0.5">#{i+1}</span>
                        </button>
                      );
                    })}
                  </div>

                  {editingCellIndex !== null && (
                    <form onSubmit={handleEditCellWord} className="bg-slate-50 p-4 border rounded-2xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-500">#{editingCellIndex + 1}번째 단어 교정 중:</span>
                        <button
                          type="button"
                          onClick={() => setEditingCellIndex(null)}
                          className="text-[10px] text-slate-400 font-bold"
                        >
                          [교정 취소]
                        </button>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={12}
                          value={editWordValue}
                          onChange={(e) => setEditWordValue(e.target.value)}
                          className="flex-1 bg-white border border-slate-200 p-2 text-xs font-bold rounded-xl focus:outline-none focus:ring-1 focus:ring-rose-400"
                          placeholder="새 올바른 단어 기입"
                        />
                        <Button
                          type="submit"
                          variant="pink"
                          size="sm"
                          disabled={actionSaving}
                          className="font-bold whitespace-nowrap text-xs"
                        >
                          {actionSaving ? "저장중..." : "교정하기"}
                        </Button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              <div className="mt-5 border-t pt-3.5 flex justify-end">
                <Button
                  onClick={() => setSelectedStudentId(null)}
                  variant="outline"
                  size="sm"
                  className="font-bold text-xs"
                >
                  창 닫기
                </Button>
              </div>
            </Card>
          </div>
        );
      })()}

    </div>
  );
}
