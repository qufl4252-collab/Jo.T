import { useEffect, useState } from "react";
import { BingoCall, BingoCard } from "../types/database";
import Button from "./Button";

interface BingoCallListProps {
  id?: string;
  calls: BingoCall[];
  myCard: BingoCard | null;
  myStudentId: string;
  onClaimResponder: (callId: string) => void;
}

export default function BingoCallList({
  id,
  calls,
  myCard,
  myStudentId,
  onClaimResponder
}: BingoCallListProps) {
  // Trigger state updates for live 100ms tick
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTick(t => t + 1);
    }, 100);
    return () => clearInterval(timer);
  }, []);

  if (calls.length === 0) {
    return (
      <div id={id} className="text-center py-10 bg-[#FDFCF0]/60 rounded-[24px] border border-dashed border-[#E8E6D9] text-[#9A9A80] font-bold">
        🔔 아직 부른 단어가 없어요. 게임이 시작되면 단어가 여기에 보여요!
      </div>
    );
  }

  return (
    <div id={id || "bingo_call_list_feed"} className="flex flex-col gap-4">
      {calls.map((call, index) => {
        const deadline = new Date(call.response_deadline).getTime();
        const now = Date.now();
        const isExpired = now >= deadline;
        const secondsLeft = Math.max(0, (deadline - now) / 1000);
        
        // Check if I have the word
        const cleanCallWord = call.word.trim().toLowerCase();
        const myCardIndex = myCard 
          ? myCard.words_json.findIndex(w => w.trim().toLowerCase() === cleanCallWord)
          : -1;
        const iHaveWord = myCardIndex !== -1;

        // Submitter rule check
        const isMeSubmitter = call.submitter_id === myStudentId;

        // "내꺼다!" button eligibility status
        const showActiveButton = iHaveWord && !isMeSubmitter && !call.resolved && !isExpired;

        // Action text or badge
        let statusBadge = null;
        if (call.resolved) {
          if (call.first_responder_id) {
            const responderName = call.first_responder_id === myStudentId ? "나" : "다른 친구";
            statusBadge = (
              <span className="text-xs bg-[#B5EAD7] text-[#2F5245] border border-[#83CCA1] px-2.5 py-1 rounded-full font-bold">
                ⚡ {responderName}에게 차례 이동 완료
              </span>
            );
          } else {
            statusBadge = (
              <span className="text-xs bg-[#F5F5F0] text-[#9A9A80] border border-[#E8E6D9] px-2.5 py-1 rounded-full">
                ⏳ 응답 없음 (작성자 차례 유지)
              </span>
            );
          }
        } else if (isExpired) {
          statusBadge = (
            <span className="text-xs bg-[#F5F5F0] text-[#9A9A80] border border-[#E8E6D9] px-2.5 py-1 rounded-full font-bold">
              ⌛ 계산 중...
            </span>
          );
        } else {
          statusBadge = (
            <span className="text-xs bg-[#FFDAC1] text-[#7A3631] border border-[#E0AF87] px-2.5 py-1 rounded-full animate-pulse font-bold">
              ⏱️ {secondsLeft.toFixed(1)}초 남음!
            </span>
          );
        }

        return (
          <div
            key={call.id}
            className={`flex flex-col md:flex-row items-stretch md:items-center justify-between p-4 rounded-2xl border transition-all ${
              index === 0
                ? !call.resolved && !isExpired
                  ? "bg-[#FFF9DB]/40 border-[#F2E8A6] shadow-xs ring-1 ring-[#F2E8A6]"
                  : "bg-[#FFCB9E]/10 border-[#E8E6D9] shadow-xs"
                : "bg-white border-[#E8E6D9]"
            }`}
          >
            {/* Left Info Column */}
            <div className="flex flex-col gap-1 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2 py-0.5 bg-[#F5F5F0] border border-[#E8E6D9] rounded-md text-[#5A5A40]">
                  {calls.length - index}번째 단어
                </span>
                {statusBadge}
              </div>

              <div className="text-2xl font-extrabold text-[#4A4A4A] flex items-center gap-2 mt-1">
                <span>{call.word}</span>
                {iHaveWord && (
                  <span className="text-xs bg-[#E2F0CB] text-[#454D32] border border-[#B1C88B] font-extrabold px-20 py-0.5 rounded-[12px] whitespace-nowrap">
                    내 판에 있음!
                  </span>
                )}
              </div>

              <div className="text-xs text-[#9A9A80] mt-1 font-bold">
                제출자: <span className="font-extrabold text-[#5A5A40]">{call.submitter_nickname}</span>
                {isMeSubmitter && <span className="text-[#8C5A3C] font-extrabold ml-1">(나)</span>}
              </div>
            </div>

            {/* Right Action Column: "내꺼다!" Button */}
            <div className="flex items-center mt-3 md:mt-0 justify-end">
              {call.resolved ? (
                <div className="text-xs text-[#9A9A80] font-bold">
                  {call.first_responder_id ? (
                    <span className="font-bold text-[#5A5A40]">
                      가장 빠른 응답자: {call.first_responder_id === myStudentId ? "✨ 나! (차례 획득)" : "친구"}
                    </span>
                  ) : (
                    "자동 마킹 완료"
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-end gap-1 w-full md:w-auto">
                  {showActiveButton ? (
                    <Button
                      variant="green"
                      size="lg"
                      onClick={() => onClaimResponder(call.id)}
                      className="w-full md:w-auto bg-[#B5EAD7] hover:bg-[#83CCA1] border-b-4 border-[#5EAD7D] text-[#2F5245] hover:text-[#2F5245] font-bold text-base rounded-2xl shadow-xs"
                    >
                      🙋 내꺼다!
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="md"
                      disabled
                      className="w-full md:w-auto bg-[#F5F5F0] border-[#E8E6D9] text-[#BCBCB5] cursor-not-allowed text-xs font-semibold rounded-2xl"
                    >
                      {isMeSubmitter
                        ? "내가 적었음"
                        : iHaveWord 
                          ? "응답 마감됨" 
                          : "내 판에 없음"}
                    </Button>
                  )}
                  {!call.resolved && !isExpired && iHaveWord && !isMeSubmitter && (
                    <span className="text-[10px] text-[#2F5245] font-bold animate-pulse mt-1">
                      👉 가지고 있으면 빨리 누르세요!
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
