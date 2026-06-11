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
  onSetStatus: (status: 'card' | 'ended') => void;
  onStartGame: () => void;
  onRandomTurn: () => void;
  onForceEnd: () => void;
}

export default function AdminBingoPanel({
  id,
  room,
  players,
  calls,
  winners,
  onSetStatus,
  onStartGame,
  onRandomTurn,
  onForceEnd
}: AdminBingoPanelProps) {
  
  const submittedCount = players.filter(p => p.has_card).length;
  const currentTurnPlayer = players.find(p => p.student_id === room.current_turn_student_id);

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
                {room.status === "card" && "학생들이 5x5 빙고판을 작성하고 있습니다."}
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
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      p.has_card ? "bg-[#C7EDDE] text-[#2F5245] border-[#9EDCC0]" : "bg-[#F5F5F0] text-[#BCBCB5] border-[#E8E6D9]"
                    }`}>
                      {p.has_card ? "빙고판 제출" : "대기중"}
                    </span>
                    {room.status === "playing" && (
                      <div className="text-right text-xs">
                        <span className="text-[#9A9A80] font-bold">빙고: </span>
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

    </div>
  );
}
