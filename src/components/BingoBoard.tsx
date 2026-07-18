import { useState } from "react";
import Button from "./Button";

interface BingoBoardProps {
  id?: string;
  words: string[];
  marked?: boolean[];
  onChangeWord?: (index: number, word: string) => void;
  editable?: boolean;
  recentWord?: string;
  gridSize?: number; // 4 or 5
}

export const SEED_CLASSROOM_WORDS = [
  "물방울", "가을나무", "햇빛", "칠판", "선생님", 
  "체육시간", "영어수업", "점심독서", "알림장", "급식소", 
  "연필", "지우개", "정수기", "도서관", "미술시간", 
  "운동장", "손씻기", "수학책", "친구", "피구", 
  "일등모둠", "발야구", "방학식", "과학놀이", "짝꿍"
];

export default function BingoBoard({
  id,
  words,
  marked,
  onChangeWord,
  editable = false,
  recentWord = "",
  gridSize = 5
}: BingoBoardProps) {
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  
  const size = gridSize === 4 ? 4 : 5;
  const totalCells = size * size;
  const boardMarked = marked || Array(totalCells).fill(false);

  const handleWordChangeLocal = (index: number, value: string) => {
    if (value.length > 12) {
       setErrorLocal("단어는 최대 12글자까지만 적을 수 있어요.");
       return;
    }
    setErrorLocal(null);
    if (onChangeWord) {
      onChangeWord(index, value);
    }
  };

  const fillRandom = () => {
    if (!onChangeWord) return;
    const shuffled = [...SEED_CLASSROOM_WORDS].sort(() => Math.random() - 0.5);
    for (let i = 0; i < totalCells; i++) {
      onChangeWord(i, shuffled[i % shuffled.length]);
    }
    setErrorLocal(null);
  };

  return (
    <div id={id || "bingo_board_container"} className="flex flex-col gap-3">
      {editable && (
        <div className="flex justify-between items-center bg-[#FFF9DB]/40 px-4 py-2.5 rounded-2xl border border-[#F2E8A6]">
          <span className="text-sm font-bold text-[#8C7B44]">
            💡 한 칸씩 입력하거나 아래 자동 버튼을 누르세요!
          </span>
          <Button variant="outline" size="sm" onClick={fillRandom} type="button">
            ✨ 추천 단어로 자동 채우기
          </Button>
        </div>
      )}

      {errorLocal && (
        <div className="text-[#7A3631] text-xs font-semibold px-2 animate-bounce">
          ⚠️ {errorLocal}
        </div>
      )}

      <div className={`grid ${size === 4 ? "grid-cols-4" : "grid-cols-5"} gap-1.5 md:gap-2.5 bg-[#F5F5F0] p-2.5 rounded-[32px] border border-[#E8E6D9]`}>
        {Array(totalCells).fill(null).map((_, i) => {
          const word = words[i] || "";
          const isMarked = boardMarked[i];
          const isRecent = word.trim() !== "" && recentWord.trim() !== "" && word.trim().toLowerCase() === recentWord.trim().toLowerCase();

          return (
            <div
              key={i}
              className={`aspect-square flex flex-col justify-center items-center rounded-2xl transition-all duration-300 relative border overflow-hidden ${
                editable
                  ? "bg-white border-[#E8E6D9] focus-within:ring-2 focus-within:ring-[#5A5A40] focus-within:border-[#5A5A40]"
                  : isMarked
                    ? isRecent
                      ? "bg-[#B5EAD7] text-[#2F5245] border-[#83CCA1] shadow-md scale-102 z-10 animate-pulse"
                      : "bg-[#C7EDDE] text-[#2F5245] border-[#9EDCC0] shadow-xs"
                    : isRecent
                      ? "bg-[#FFF9DB] text-[#8C7B44] border-[#F2E8A6] ring-4 ring-[#FFF9DB]/50 ring-offset-1"
                      : "bg-white text-[#4A4A4A] border-[#E8E6D9] hover:bg-[#FDFCF0]"
              }`}
            >
              {editable ? (
                <textarea
                  value={word}
                  onChange={(e) => handleWordChangeLocal(i, e.target.value)}
                  placeholder={`${i + 1}`}
                  rows={2}
                  className="w-full h-full text-center p-1 text-xs md:text-sm bg-transparent outline-none resize-none border-none placeholder-[#D1D1CB] font-bold"
                  style={{ minHeight: '0' }}
                />
              ) : (
                <div className="flex flex-col items-center justify-center p-1 w-full h-full text-center">
                  {/* Position Badge */}
                  <span className={`absolute top-1 left-1.5 text-[9px] font-bold ${isMarked ? 'text-[#2F5245]' : 'text-[#BCBCB5]'}`}>
                    {i + 1}
                  </span>
                  <span className={`break-all font-semibold leading-tight leading-3 ${
                    word.length > 5 ? "text-[10px] md:text-xs" : "text-xs md:text-base"
                  } ${isMarked ? "font-bold text-[#2F5245]" : ""}`}>
                    {word}
                  </span>
                  
                  {isMarked && (
                    <span className="absolute bottom-1 right-1.5 text-xs">
                      ✅
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
