import React, { useState, useEffect } from "react";
import Card from "../components/Card";
import Button from "../components/Button";
import { Student, BlueprintTemplate } from "../types/database";
import { ArrowLeft, MessageSquare, Paintbrush, Download, Upload, CheckCircle2, ChevronRight, Sparkles } from "lucide-react";

interface SuggestionPageProps {
  user: Student;
  onNavigate: (page: any) => void;
}

export default function SuggestionPage({ user, onNavigate }: SuggestionPageProps) {
  const [activeTab, setActiveTab] = useState<"message" | "design">("message");

  // 1. Leave Message States
  const [msgTitle, setMsgTitle] = useState("");
  const [msgContent, setMsgContent] = useState("");
  const [msgSuccess, setMsgSuccess] = useState<string | null>(null);
  const [msgError, setMsgError] = useState<string | null>(null);
  const [submittingMsg, setSubmittingMsg] = useState(false);

  // 2. Outfit Design States
  const [blueprints, setBlueprints] = useState<BlueprintTemplate[]>([]);
  const [loadingBlueprints, setLoadingBlueprints] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [designSuccess, setDesignSuccess] = useState<string | null>(null);
  const [designError, setDesignError] = useState<string | null>(null);
  const [submittingDesign, setSubmittingDesign] = useState(false);

  // Fetch blueprints uploaded by teachers on mount
  useEffect(() => {
    fetch("/api/admin/blueprint-templates")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setBlueprints(data.list || []);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoadingBlueprints(false));
  }, []);

  // Handle Leave Suggestion Message Submission
  const handleMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsgSuccess(null);
    setMsgError(null);

    if (!msgContent.trim()) {
      setMsgError("내용을 입력해주세요.");
      return;
    }

    setSubmittingMsg(true);
    try {
      const res = await fetch("/api/suggestions/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: user.id,
          studentNickname: user.nickname,
          title: msgTitle.trim(),
          content: msgContent.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMsgSuccess(data.message || "소중한 의견을 남겨줘서 고마워요!");
        setMsgTitle("");
        setMsgContent("");
      } else {
        setMsgError(data.error || "메시지 제출에 실패했어요.");
      }
    } catch (err) {
      setMsgError("네트워크 에러가 발생했습니다.");
    } finally {
      setSubmittingMsg(false);
    }
  };

  // Handle local image file uploading with validations
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDesignError(null);
    setDesignSuccess(null);
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      setDesignError("이미지 파일은 5MB 이하로 업로드해주세요.");
      setSelectedFile(null);
      setPreviewUrl(null);
      setFileBase64(null);
      return;
    }

    // Validate type (png, jpg, jpeg, webp)
    const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setDesignError("PNG, JPG, JPEG, WEBP 형식의 이미지만 업로드 가능합니다.");
      setSelectedFile(null);
      setPreviewUrl(null);
      setFileBase64(null);
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));

    // Convert to base64
    const reader = new FileReader();
    reader.onload = () => {
      setFileBase64(reader.result as string);
    };
    reader.onerror = () => {
      setDesignError("파일 변환에 실패했습니다.");
    };
    reader.readAsDataURL(file);
  };

  // Submit costume design
  const handleDesignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDesignError(null);
    setDesignSuccess(null);

    if (!fileBase64) {
      setDesignError("업로드할 이미지를 선택해주세요.");
      return;
    }

    setSubmittingDesign(true);
    try {
      const res = await fetch("/api/suggestions/outfit-design", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: user.id,
          studentNickname: user.nickname,
          fileUrl: fileBase64,
          fileName: selectedFile ? selectedFile.name : "custom_costume.png",
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setDesignSuccess(data.message || "멋진 의상 디자인을 제출했어요!");
        setSelectedFile(null);
        setPreviewUrl(null);
        setFileBase64(null);
      } else {
        setDesignError(data.error || "제출에 실패했습니다.");
      }
    } catch (err) {
      setDesignError("네트워크 통신 중 에러가 발생했습니다.");
    } finally {
      setSubmittingDesign(false);
    }
  };

  // Helper download file
  const triggerDownload = (url: string, filename: string) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 text-left max-w-4xl mx-auto">
      {/* Back button row */}
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => onNavigate("home")}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          <span>로비 광장 가기</span>
        </Button>
        <span className="text-slate-300">|</span>
        <h3 className="text-xl font-bold font-display text-slate-700 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-indigo-500" />
          <span>물방울 학급 소통 건의함</span>
        </h3>
      </div>

      {/* Tabs list selector */}
      <div className="flex border-b border-slate-200">
        <button
          type="button"
          onClick={() => {
            setActiveTab("message");
            setMsgSuccess(null);
            setMsgError(null);
          }}
          className={`flex items-center gap-2 px-6 py-3.5 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
            activeTab === "message"
              ? "border-indigo-500 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>선생님께 하고싶은말 남기기 ✏️</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab("design");
            setDesignSuccess(null);
            setDesignError(null);
          }}
          className={`flex items-center gap-2 px-6 py-3.5 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
            activeTab === "design"
              ? "border-amber-500 text-amber-600"
              : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
          }`}
        >
          <Paintbrush className="w-4 h-4" />
          <span>새 의상 제작 및 도안 제출하기 🎨</span>
        </button>
      </div>

      {/* Tab 1: Leave Suggestion Card */}
      {activeTab === "message" && (
        <Card variant="white" className="p-6 border-slate-200">
          <div className="border-b border-indigo-100 pb-3 mb-5">
            <h4 className="text-base font-extrabold text-slate-800">
              💌 선생님께 건의하거나 하고싶은말을 자유롭게 써보세요!
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              제출하신 건의사항과 소중한 말 한마디는 선생님 교대의 컴퓨터 관리자 화면에서만 확인돼요.
            </p>
          </div>

          <form onSubmit={handleMessageSubmit} className="space-y-4">
            {msgSuccess && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-emerald-800 text-sm font-bold animate-fadeIn">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>{msgSuccess}</span>
              </div>
            )}

            {msgError && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-sm font-bold">
                ⚠️ {msgError}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="msg-title-input" className="text-xs font-black text-slate-600">
                건의 제목 (선택사항, 안 쓰면 '하고싶은말'로 등록돼요!)
              </label>
              <input
                id="msg-title-input"
                type="text"
                placeholder="어느 활동이나 제안하고 싶은 짧은 주제를 적어주세요."
                value={msgTitle}
                onChange={(e) => setMsgTitle(e.target.value)}
                maxLength={40}
                className="w-full p-3 font-semibold text-xs border border-slate-200 bg-slate-50 focus:bg-white text-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="msg-content-input" className="text-xs font-black text-slate-600">
                의견 내용 * (꼭 적어주세요)
              </label>
              <textarea
                id="msg-content-input"
                placeholder="학급에 건의하고 싶거나, 하고싶은 말을 적어주세요. 선생님이 정독하고 긍정적으로 소통해주실 거에요!"
                rows={6}
                value={msgContent}
                onChange={(e) => setMsgContent(e.target.value)}
                maxLength={500}
                required
                className="w-full p-3 font-semibold text-xs border border-slate-200 bg-slate-50 focus:bg-white text-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition-all resize-none"
              />
              <span className="text-[10px] text-slate-400 block text-right font-mono font-bold">
                {msgContent.length}/500자
              </span>
            </div>

            <Button
              id="btn-message-submit"
              type="submit"
              variant="primary"
              size="lg"
              disabled={submittingMsg}
              className="w-full font-bold bg-indigo-500 hover:bg-indigo-600 border-indigo-700"
            >
              {submittingMsg ? "선생님 방의 비둘기 통신 편지 전송 중..." : "✉️ 소중한 말 전송하기"}
            </Button>
          </form>
        </Card>
      )}

      {/* Tab 2: Create Costume Layout */}
      {activeTab === "design" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Instructions and Download Base template column */}
          <Card variant="white" className="md:col-span-6 p-6 border-slate-200 space-y-5">
            <div className="border-b border-amber-100 pb-3">
              <h4 className="text-base font-extrabold text-slate-800 flex items-center gap-1.5">
                <Paintbrush className="w-5 h-5 text-amber-500" />
                <span>1단계: 기초 도안 다운로드</span>
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                선생님이 등록해 주신 물방울 캐릭터 기초 규격 좌표 도안을 다운받아 창의적인 소품이나 장식을 직접 어여쁘게 그려보세요!
              </p>
            </div>

            {loadingBlueprints ? (
              <div className="p-8 text-center text-xs text-slate-400 animate-pulse font-semibold">
                서버로부터 기초 규격 템플릿 도안을 열람 중입니다...
              </div>
            ) : blueprints.length === 0 ? (
              <div className="p-8 bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-400 font-bold rounded-2xl">
                아직 등록된 의상 도안이 없어요.
              </div>
            ) : (
              <div className="space-y-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">쓸 수 있는 다운로드 도안 목록 ({blueprints.length})</span>
                {blueprints.map((bp) => (
                  <div
                    key={bp.id}
                    className="p-3 bg-amber-50/50 border border-[#F2E8A6] rounded-2xl flex items-center justify-between text-xs transition-colors hover:bg-amber-50"
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <Download className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="font-bold text-amber-950 truncate">{bp.fileName}</span>
                    </div>
                    <Button
                      id={`btn-download-bp-${bp.id}`}
                      variant="yellow"
                      size="sm"
                      onClick={() => triggerDownload(bp.fileUrl, bp.fileName)}
                      className="text-xs px-2.5 py-1"
                    >
                      다운로드
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs font-semibold text-slate-600">
              <span className="font-extrabold text-[#5A5A40] block">💡 의상 제작 팁!</span>
              <ul className="list-disc pl-4 space-y-1 text-slate-500">
                <li>좌표가 그려진 모눈종이 도안을 다운받습니다.</li>
                <li>그림 프로그램(아이패드, 컴퓨터 비트맵)이나 색연필로 머리띠, 망토, 신발 등을 예쁘게 칠해요!</li>
                <li>완성된 멋진 창작 도안을 오른쪽 영역에 업로드해 제출해봐요!</li>
                <li><strong>선생님이 승인하면 상점 아이템에 정식 수록될 수도 있어요!</strong></li>
              </ul>
            </div>
          </Card>

          {/* Upload and Submit decorated draft preview column */}
          <Card variant="white" className="md:col-span-6 p-6 border-slate-200">
            <div className="border-b border-amber-100 pb-3 mb-5">
              <h4 className="text-base font-extrabold text-slate-800 flex items-center gap-1.5">
                <Upload className="w-5 h-5 text-amber-500" />
                <span>2단계: 직접 그린 도안 업로드</span>
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                본인이 직접 디자인하여 변이한 이미지 파일(PNG, JPG, JPEG, WEBP)을 올립니다.
              </p>
            </div>

            <form onSubmit={handleDesignSubmit} className="space-y-4">
              {designSuccess && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-sm font-bold animate-fadeIn flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>멋진 의상 디자인을 제출했어요!</span>
                  </div>
                  <p className="text-[11px] text-emerald-700 font-medium font-sans">
                    선생님이 확인 후 교실 상점 아이템으로 고려해주실 예정입니다. 소감을 나눠보세요!
                  </p>
                </div>
              )}

              {designError && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-sm font-bold">
                  ⚠️ {designError}
                </div>
              )}

              {/* Upload Drop Zone Box */}
              <div className="space-y-2">
                <label
                  htmlFor="costume-file-uploader"
                  className="w-full min-h-[180px] border-2 border-dashed border-slate-300 hover:border-amber-400 bg-slate-50 hover:bg-amber-50/20 rounded-2xl flex flex-col justify-center items-center p-4 text-center cursor-pointer transition-all duration-150 group"
                >
                  <input
                    id="costume-file-uploader"
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  {previewUrl ? (
                    <div className="space-y-2">
                      <img
                        src={previewUrl}
                        alt="Costume design draft preview"
                        className="max-h-[140px] rounded-xl object-contain mx-auto border"
                      />
                      <span className="text-[11px] text-amber-900 font-black truncate block max-w-[200px]">
                        {selectedFile?.name}
                      </span>
                      <span className="text-[9px] text-slate-400 block font-mono">
                        {(selectedFile!.size / 1024 / 1024).toFixed(2)} MB (다시 업로드하려면 클릭)
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-1.5 flex flex-col items-center">
                      <Upload className="w-10 h-10 text-slate-400 group-hover:scale-110 transition-transform duration-200 group-hover:text-amber-500" />
                      <span className="text-xs font-extrabold text-slate-700">기기에서 그림 파일 올리기</span>
                      <span className="text-[10px] text-slate-400 font-medium">PNG, JPG, JPEG, WEBP (최대 5MB)</span>
                    </div>
                  )}
                </label>
              </div>

              <Button
                id="btn-costume-design-submit"
                type="submit"
                variant="primary"
                size="lg"
                disabled={submittingDesign || !fileBase64}
                className={`w-full font-bold bg-amber-500 hover:bg-amber-600 border-amber-700 text-white ${
                  !fileBase64 ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {submittingDesign ? "의상 도안을 통신 전송하는 중..." : "🚀 선생님 승인 받으러 제출하기!"}
              </Button>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
