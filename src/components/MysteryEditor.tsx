import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Star, 
  Trash2, 
  Plus, 
  Save, 
  Image as ImageIcon, 
  Copy, 
  Grid, 
  Move, 
  Eye, 
  EyeOff, 
  ChevronRight, 
  Info, 
  Crosshair, 
  HelpCircle,
  Undo
} from "lucide-react";
import Card from "./Card";
import Button from "./Button";
import { EPISODE_LIST, EpisodeDefinition, HotspotObject } from "../data/mysteryEpisodes";
import { getClueTypeFromBaseHotspot } from "../utils/mysteryUtils";

interface MysteryEditorProps {
  adminId: string;
}

export default function MysteryEditor({ adminId }: MysteryEditorProps) {
  // Configs fetched from server
  const [configs, setConfigs] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Selector states
  const [episodeId, setEpisodeId] = useState<string>("episode1_51road");
  const [locationId, setLocationId] = useState<string>("");

  // Editor states
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [studentPreview, setStudentPreview] = useState(false);
  
  // Visual guide toggles
  const [gridOn, setGridOn] = useState(false);
  const [showCenterLines, setShowCenterLines] = useState(false);
  const [showOrigin, setShowOrigin] = useState(false);

  // Mouse coordinate feedback
  const [hoverCoords, setHoverCoords] = useState<{ x: number; y: number } | null>(null);
  const [clickedCoords, setClickedCoords] = useState<{ x: number; y: number } | null>(null);

  // Dragging states
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const imageContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch initial configs
  const fetchConfigs = async () => {
    setLoading(true);
    try {
      const resp = await fetch("/api/games/mystery/configs");
      const data = await resp.json();
      if (data.success && data.configs) {
        setConfigs(data.configs);
      }
    } catch (e) {
      console.error("Error loading configurations:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfigs();
  }, []);

  // Update default location when episode changes
  useEffect(() => {
    const activeEp = EPISODE_LIST.find(e => e.id === episodeId) || EPISODE_LIST[0];
    if (activeEp && activeEp.locations.length > 0) {
      setLocationId(activeEp.locations[0].id);
    }
    setSelectedObjectId(null);
    setClickedCoords(null);
  }, [episodeId]);

  const activeEp = EPISODE_LIST.find(e => e.id === episodeId) || EPISODE_LIST[0];
  const activeLoc = activeEp.locations.find(l => l.id === locationId) || activeEp.locations[0];
  const locName = activeLoc?.name || "";
  const baseHotspots = activeEp.hotspots[locName] || [];

  // Helper: Retrieve currently active objects (merged with base hotspots if not customized yet)
  const getActiveObjects = () => {
    const epConfig = configs[episodeId];
    const locConfig = epConfig?.locations?.find((l: any) => l.id === locationId);
    if (locConfig?.objects) {
      return locConfig.objects;
    }
    
    // Return default hotspots from base list
    return baseHotspots.map((hot: any) => ({
      id: hot.id,
      name: hot.name,
      clueType: getClueTypeFromBaseHotspot(activeEp, hot),
      x: hot.x,
      y: hot.y,
      visible: true,
      description: hot.extraDescription || ""
    }));
  };

  // Helper: Retrieve current location background image
  const getActiveBgImage = () => {
    const epConfig = configs[episodeId];
    const locConfig = epConfig?.locations?.find((l: any) => l.id === locationId);
    return locConfig?.backgroundImage || "";
  };

  // Update single property of a custom object
  const updateObjectProperty = (objId: string, property: string, value: any) => {
    setConfigs((prev: any) => {
      const next = { ...prev };
      if (!next[episodeId]) next[episodeId] = { locations: [] };
      if (!next[episodeId].locations) next[episodeId].locations = [];
      
      let locIndex = next[episodeId].locations.findIndex((l: any) => l.id === locationId);
      if (locIndex === -1) {
        // Construct initial objects list from base hotspots
        const initialObjects = baseHotspots.map((hot: any) => ({
          id: hot.id,
          name: hot.name,
          clueType: getClueTypeFromBaseHotspot(activeEp, hot),
          x: hot.x,
          y: hot.y,
          visible: true,
          description: hot.extraDescription || ""
        }));
        next[episodeId].locations.push({
          id: locationId,
          backgroundImage: "",
          objects: initialObjects
        });
        locIndex = next[episodeId].locations.length - 1;
      }
      
      const loc = next[episodeId].locations[locIndex];
      if (!loc.objects) {
        loc.objects = baseHotspots.map((hot: any) => ({
          id: hot.id,
          name: hot.name,
          clueType: getClueTypeFromBaseHotspot(activeEp, hot),
          x: hot.x,
          y: hot.y,
          visible: true,
          description: hot.extraDescription || ""
        }));
      }
      
      loc.objects = loc.objects.map((obj: any) => {
        if (obj.id === objId) {
          return { ...obj, [property]: value };
        }
        return obj;
      });
      
      return next;
    });
  };

  // Update background image url
  const updateBgImage = (url: string) => {
    setConfigs((prev: any) => {
      const next = { ...prev };
      if (!next[episodeId]) next[episodeId] = { locations: [] };
      if (!next[episodeId].locations) next[episodeId].locations = [];
      
      let locIndex = next[episodeId].locations.findIndex((l: any) => l.id === locationId);
      if (locIndex === -1) {
        const initialObjects = baseHotspots.map((hot: any) => ({
          id: hot.id,
          name: hot.name,
          clueType: getClueTypeFromBaseHotspot(activeEp, hot),
          x: hot.x,
          y: hot.y,
          visible: true,
          description: hot.extraDescription || ""
        }));
        next[episodeId].locations.push({
          id: locationId,
          backgroundImage: url,
          objects: initialObjects
        });
      } else {
        next[episodeId].locations[locIndex].backgroundImage = url;
      }
      return next;
    });
  };

  // Upload Local File as Base64 Data URL
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Warn if file is large (> 2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert("이미지 파일 크기가 너무 큽니다. 원활한 동기화를 위해 2MB 이하의 이미지를 권장합니다.");
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      updateBgImage(base64);
    };
    reader.readAsDataURL(file);
  };

  // Reset or remove background image
  const handleDeleteBgImage = () => {
    if (confirm("이 장소의 배경 이미지를 제거하시겠습니까?")) {
      updateBgImage("");
    }
  };

  // Add custom hotspot object
  const handleAddCustomObject = () => {
    const newId = `custom_${Date.now()}`;
    const newObj = {
      id: newId,
      name: `새 단서 오브젝트 ${getActiveObjects().length + 1}`,
      clueType: "general" as const,
      x: 50.0,
      y: 50.0,
      visible: true,
      description: "새로 배치된 수사 단서 장치입니다."
    };
    
    setConfigs((prev: any) => {
      const next = { ...prev };
      if (!next[episodeId]) next[episodeId] = { locations: [] };
      if (!next[episodeId].locations) next[episodeId].locations = [];
      
      let locIndex = next[episodeId].locations.findIndex((l: any) => l.id === locationId);
      if (locIndex === -1) {
        const initialObjects = baseHotspots.map((hot: any) => ({
          id: hot.id,
          name: hot.name,
          clueType: getClueTypeFromBaseHotspot(activeEp, hot),
          x: hot.x,
          y: hot.y,
          visible: true,
          description: hot.extraDescription || ""
        }));
        next[episodeId].locations.push({
          id: locationId,
          backgroundImage: "",
          objects: [...initialObjects, newObj]
        });
      } else {
        const loc = next[episodeId].locations[locIndex];
        if (!loc.objects) {
          loc.objects = baseHotspots.map((hot: any) => ({
            id: hot.id,
            name: hot.name,
            clueType: getClueTypeFromBaseHotspot(activeEp, hot),
            x: hot.x,
            y: hot.y,
            visible: true,
            description: hot.extraDescription || ""
          }));
        }
        loc.objects.push(newObj);
      }
      return next;
    });
    setSelectedObjectId(newId);
  };

  // Delete hotspot object
  const handleDeleteObject = (objId: string) => {
    if (!confirm("정말로 이 오브젝트 장치를 장소에서 제거하시겠습니까?")) return;
    setConfigs((prev: any) => {
      const next = { ...prev };
      const epConfig = next[episodeId];
      const locIndex = epConfig?.locations?.findIndex((l: any) => l.id === locationId);
      if (locIndex !== undefined && locIndex !== -1) {
        const loc = epConfig.locations[locIndex];
        loc.objects = loc.objects.filter((obj: any) => obj.id !== objId);
      }
      return next;
    });
    if (selectedObjectId === objId) {
      setSelectedObjectId(null);
    }
  };

  // Reset current location's objects to default base coordinates
  const handleResetToDefault = () => {
    if (!confirm("이 장소의 모든 오브젝트 명칭 및 좌표를 기본 탑재된 초기 설정으로 리셋하시겠습니까? (현재 장소 내 작업중인 배치가 유실됩니다.)")) {
      return;
    }
    setConfigs((prev: any) => {
      const next = { ...prev };
      const epConfig = next[episodeId];
      if (epConfig && epConfig.locations) {
        const locIndex = epConfig.locations.findIndex((l: any) => l.id === locationId);
        if (locIndex !== -1) {
          // Reset only objects, keep the background image
          epConfig.locations[locIndex].objects = baseHotspots.map((hot: any) => ({
            id: hot.id,
            name: hot.name,
            clueType: getClueTypeFromBaseHotspot(activeEp, hot),
            x: hot.x,
            y: hot.y,
            visible: true,
            description: hot.extraDescription || ""
          }));
        }
      }
      return next;
    });
    setSelectedObjectId(null);
  };

  // Copy coordinates to Clipboard
  const handleCopyCoordinates = () => {
    const objects = getActiveObjects();
    const locationName = activeLoc?.name || locationId;
    let text = `📍 ${activeEp.title} - [${locationName}] 오브젝트 좌표 데이터\n\n`;
    objects.forEach((obj: any) => {
      const typeLabel = 
        obj.clueType === "core" ? "핵심" : 
        obj.clueType === "supporting" ? "보조" : 
        obj.clueType === "fake" ? "가짜" : "일반";
      text += `* ${obj.name} [${typeLabel}] : x ${obj.x.toFixed(1)} / y ${obj.y.toFixed(1)}\n`;
    });
    
    navigator.clipboard.writeText(text).then(() => {
      alert("좌표 데이터 리스트가 클립보드에 성공적으로 복사되었습니다! 기획이나 이미지 디자인 제작 시 활용하십시오.");
    }).catch(err => {
      console.error("Clipboard copy error:", err);
      alert("클립보드 복사에 실패했습니다.");
    });
  };

  // Save Configs to server DB
  const handleSaveConfigs = async () => {
    setSaving(true);
    try {
      const resp = await fetch("/api/games/mystery/save-configs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId, configs })
      });
      const data = await resp.json();
      if (data.success) {
        alert("🎉 장소 이미지 및 오브젝트 수색 좌표 데이터가 영구 저장되었습니다! 학생들의 추리 모드에서도 실시간 적용됩니다.");
      } else {
        alert(data.error || "설정 저장 도중 오류가 발생했습니다.");
      }
    } catch (e) {
      console.error(e);
      alert("서버 연결에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  };

  // Mouse Interactions on Preview Canvas
  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10));
    const y = Math.max(0, Math.min(100, Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10));
    setHoverCoords({ x, y });

    // Handle Active Dragging coordinate updates
    if (draggingId) {
      updateObjectProperty(draggingId, "x", x);
      updateObjectProperty(draggingId, "y", y);
    }
  };

  const handleCanvasMouseLeave = () => {
    setHoverCoords(null);
    if (draggingId) {
      setDraggingId(null);
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Skip if clicking a button inside or dragging
    if (draggingId) return;
    if ((e.target as HTMLElement).closest(".hotspot-marker")) return;

    if (!imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10));
    const y = Math.max(0, Math.min(100, Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10));
    setClickedCoords({ x, y });
  };

  const handleMarkerMouseDown = (e: React.MouseEvent, objId: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (studentPreview) return; // Disable dragging in student preview mode
    setDraggingId(objId);
    setSelectedObjectId(objId);
  };

  const handleMarkerMouseUp = () => {
    setDraggingId(null);
  };

  const activeObjects = getActiveObjects();
  const bgImage = getActiveBgImage();

  return (
    <div className="space-y-4 text-left animate-fade-in">
      {/* Dashboard Info Header */}
      <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-slate-100">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-amber-400 font-black tracking-wide uppercase">
            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 animate-pulse shrink-0" />
            <span>Mystery Game Level Editor & coordinates configurator</span>
          </div>
          <h2 className="text-md font-extrabold text-slate-100 mt-1">🕵️ 추리게임 장소 편집기</h2>
          <p className="text-[10px] text-slate-400 mt-0.5">
            에피소드별 단서 및 돋보기 오브젝트의 좌표를 퍼센트 기준으로 재배치하고, 맞춤 장소 배경 이미지를 세팅하십시오.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleCopyCoordinates}
            className="py-1.5 px-3 text-xs bg-slate-900 border-slate-800 text-slate-300 hover:text-white flex items-center gap-1 font-bold"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>좌표 데이터 복사 📋</span>
          </Button>
          <Button 
            variant="danger" 
            size="sm" 
            onClick={handleResetToDefault}
            className="py-1.5 px-3 text-xs bg-red-950 border-red-900 text-red-200 hover:text-white flex items-center gap-1 font-bold"
          >
            <Undo className="w-3.5 h-3.5" />
            <span>기본 좌표로 리셋 🔄</span>
          </Button>
          <Button 
            variant="primary" 
            size="sm" 
            onClick={handleSaveConfigs}
            disabled={saving || loading}
            className="py-1.5 px-4 text-xs bg-amber-500 text-slate-950 hover:bg-amber-400 border-none flex items-center gap-1.5 font-black shrink-0 shadow-lg shadow-amber-500/10"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? "설정 저장 중..." : "최종 설정 적용하기 💾"}</span>
          </Button>
        </div>
      </div>

      {/* Editor Main Control Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: 8 Units width - Image Preview & Interaction Canvas */}
        <div className="lg:col-span-8 space-y-4">
          <Card variant="white" className="p-4 border border-[#E8E6D9]">
            {/* Selector Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-black text-[#5A5A40] block">1. 에피소드 선택</span>
                  <select
                    value={episodeId}
                    onChange={(e) => setEpisodeId(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-xs text-slate-700 font-bold rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    {EPISODE_LIST.map(ep => (
                      <option key={ep.id} value={ep.id}>{ep.title}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-black text-[#5A5A40] block">2. 장소/구역 선택</span>
                  <select
                    value={locationId}
                    onChange={(e) => setLocationId(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-xs text-slate-700 font-bold rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    {activeEp.locations.map(loc => (
                      <option key={loc.id} value={loc.id}>{loc.name} {loc.id === "hq" ? "(조사데스크)" : ""}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* View/Toggle controls */}
              <div className="flex items-center gap-2 mt-2 sm:mt-0">
                <button
                  onClick={() => setStudentPreview(!studentPreview)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 ${
                    studentPreview 
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10" 
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {studentPreview ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>학생용 미리보기 {studentPreview ? "ON" : "OFF"}</span>
                </button>
              </div>
            </div>

            {/* Background Image Setup Row (Only visible if not in student preview) */}
            {!studentPreview && (
              <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl space-y-2 mb-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-slate-500" />
                    <span className="text-xs font-black text-slate-700">배경 이미지 리소스 등록</span>
                  </div>
                  {bgImage && (
                    <button
                      onClick={handleDeleteBgImage}
                      className="text-[10px] font-bold text-red-500 hover:text-red-700 flex items-center gap-0.5"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>이미지 제거</span>
                    </button>
                  )}
                </div>
                
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={bgImage.startsWith("data:") ? "📂 [업로드된 파일 데이터 형식]" : bgImage}
                    onChange={(e) => {
                      if (!e.target.value.startsWith("📂")) {
                        updateBgImage(e.target.value);
                      }
                    }}
                    placeholder="인터넷 이미지 URL 주소를 입력하거나, 파일을 업로드하세요. (예: https://...)"
                    className="flex-1 bg-white border border-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-amber-500"
                  />
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="py-1.5 px-3 text-xs bg-white text-slate-600 border-slate-200 font-bold flex items-center gap-1 hover:bg-slate-100 shrink-0"
                  >
                    파일 업로드 📂
                  </Button>
                </div>
                <p className="text-[9px] text-slate-400 leading-normal">
                  * Unsplash나 학교 교육용 리소스를 등록하여 다채로운 연출을 지원할 수 있습니다. 이미지가 없는 상태에서는 설계도 테마 그리드 상태가 기본 적용됩니다.
                </p>
              </div>
            )}

            {/* Grid & Guide Option Toggles (Only visible when editor is active) */}
            {!studentPreview && (
              <div className="flex flex-wrap items-center gap-3 bg-slate-50/50 border border-slate-100/80 p-2.5 rounded-xl mb-3 text-xs text-slate-600 font-bold">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">편집 도구 자석 가이드:</span>
                
                <label className="flex items-center gap-1.5 cursor-pointer hover:text-slate-900 select-none">
                  <input
                    type="checkbox"
                    checked={gridOn}
                    onChange={(e) => setGridOn(e.target.checked)}
                    className="rounded text-amber-500 focus:ring-amber-500 border-slate-300 w-3.5 h-3.5"
                  />
                  <Grid className="w-3.5 h-3.5 text-slate-400" />
                  <span>격자 스냅 표시</span>
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer hover:text-slate-900 select-none">
                  <input
                    type="checkbox"
                    checked={showCenterLines}
                    onChange={(e) => setShowCenterLines(e.target.checked)}
                    className="rounded text-amber-500 focus:ring-amber-500 border-slate-300 w-3.5 h-3.5"
                  />
                  <Crosshair className="w-3.5 h-3.5 text-slate-400" />
                  <span>중심 교차선 (50%)</span>
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer hover:text-slate-900 select-none">
                  <input
                    type="checkbox"
                    checked={showOrigin}
                    onChange={(e) => setShowOrigin(e.target.checked)}
                    className="rounded text-amber-500 focus:ring-amber-500 border-slate-300 w-3.5 h-3.5"
                  />
                  <span className="w-3.5 h-3.5 text-slate-400 font-mono text-[10px] leading-none flex items-center justify-center border border-slate-300 rounded font-black">0</span>
                  <span>좌상단 원점 (0, 0)</span>
                </label>
              </div>
            )}

            {/* Interactive Stage Canvas Wrapper */}
            <div className="relative border border-slate-200 rounded-2xl bg-slate-950 overflow-hidden select-none">
              
              {/* Aspect Ratio Box: forced 16:9 like video game screens */}
              <div 
                ref={imageContainerRef}
                onMouseMove={handleCanvasMouseMove}
                onMouseLeave={handleCanvasMouseLeave}
                onClick={handleCanvasClick}
                className={`w-full aspect-video bg-cover bg-center bg-no-repeat relative flex items-center justify-center cursor-crosshair ${
                  draggingId ? "cursor-grabbing" : ""
                }`}
                style={bgImage ? { backgroundImage: `url(${bgImage})` } : {}}
              >
                
                {/* 1. Placeholder Grid shown if image is missing */}
                {!bgImage && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#070b12]">
                    <div className="absolute inset-0 opacity-[0.05] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:20px_20px]" />
                    <ImageIcon className="w-12 h-12 text-slate-800 mb-2 animate-pulse" />
                    <span className="text-xs font-black text-slate-700">등록된 장소 배경 이미지가 없습니다.</span>
                    <span className="text-[10px] text-slate-400 max-w-xs mt-1 leading-normal">
                      상단의 [배경 이미지 리소스 등록]에서 학교 정원이나 실내 편의점 사진을 연계하면 학생들의 실제 추리 배경으로 세팅됩니다. (미등록 시 임시 설계 모드로 배치)
                    </span>
                  </div>
                )}

                {/* 2. visual snap grids */}
                {gridOn && !studentPreview && (
                  <div className="absolute inset-0 pointer-events-none opacity-20 border border-amber-500/20">
                    {/* 10% grids */}
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#f59e0b_1px,transparent_1px),linear-gradient(to_bottom,#f59e0b_1px,transparent_1px)] bg-[size:10%_10%]" />
                    {/* 5% sub grids */}
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#f59e0b_1px,transparent_1px),linear-gradient(to_bottom,#f59e0b_1px,transparent_1px)] bg-[size:5%_5%] opacity-30" />
                  </div>
                )}

                {/* 3. Center Crossing Guides */}
                {showCenterLines && !studentPreview && (
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute left-1/2 top-0 bottom-0 w-px bg-red-400 opacity-60 border-dashed" />
                    <div className="absolute top-1/2 left-0 right-0 h-px bg-red-400 opacity-60 border-dashed" />
                    <span className="absolute left-1/2 top-2 -translate-x-1/2 bg-slate-900/90 border border-slate-700 text-[8px] font-mono text-red-300 px-1 rounded">x: 50.0%</span>
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 bg-slate-900/90 border border-slate-700 text-[8px] font-mono text-red-300 px-1 rounded">y: 50.0%</span>
                  </div>
                )}

                {/* 4. Origin Marker (0,0) */}
                {showOrigin && !studentPreview && (
                  <div className="absolute left-0 top-0 pointer-events-none flex flex-col items-start p-1 bg-amber-950/95 border border-amber-500/30 text-[8px] font-mono text-amber-400 rounded-br-lg shadow">
                    <span className="font-bold">원점 (ORIGIN)</span>
                    <span>x: 0.0%, y: 0.0%</span>
                  </div>
                )}

                {/* 5. Live Coordinates Hover tooltip */}
                {hoverCoords && !studentPreview && (
                  <div className="absolute bottom-2 left-2 bg-slate-950/90 border border-slate-800 text-[9px] font-mono text-amber-400 px-2.5 py-1 rounded-md flex items-center gap-1.5 shadow-xl">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                    <span>마우스 위치: x <strong className="text-white">{hoverCoords.x.toFixed(1)}%</strong> / y <strong className="text-white">{hoverCoords.y.toFixed(1)}%</strong></span>
                  </div>
                )}

                {/* 6. Click Marker Indicator */}
                {clickedCoords && !studentPreview && (
                  <div 
                    className="absolute pointer-events-none flex items-center justify-center -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${clickedCoords.x}%`, top: `${clickedCoords.y}%` }}
                  >
                    <div className="w-10 h-10 border-2 border-dashed border-red-500 rounded-full animate-spin duration-1000" />
                    <div className="absolute w-2 h-2 rounded-full bg-red-500" />
                    <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-red-950/95 border border-red-500/30 px-1.5 py-0.5 rounded text-[8px] font-mono text-red-300 whitespace-nowrap shadow-md">
                      클릭점 ({clickedCoords.x.toFixed(1)}, {clickedCoords.y.toFixed(1)})
                    </div>
                  </div>
                )}

                {/* 7. HOTSPOT OBJECT MARKERS LAYER */}
                {activeObjects.map((obj: any, idx: number) => {
                  const isSelected = selectedObjectId === obj.id;
                  const isVisible = obj.visible !== false;

                  // Skip if hidden in student mode
                  if (studentPreview && !isVisible) return null;

                  // Style based on clueType
                  let typeColor = "bg-slate-500 border-slate-300 text-slate-100";
                  let typeName = "일반";
                  if (obj.clueType === "core") {
                    typeColor = "bg-rose-600 border-rose-300 text-white";
                    typeName = "핵심";
                  } else if (obj.clueType === "supporting") {
                    typeColor = "bg-blue-600 border-blue-300 text-white";
                    typeName = "보조";
                  } else if (obj.clueType === "fake") {
                    typeColor = "bg-yellow-500 border-yellow-200 text-slate-950";
                    typeName = "가짜";
                  }

                  return (
                    <div
                      key={obj.id}
                      className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus:outline-none z-10 hotspot-marker"
                      style={{ left: `${obj.x}%`, top: `${obj.y}%` }}
                      onMouseDown={(e) => handleMarkerMouseDown(e, obj.id)}
                      onMouseUp={handleMarkerMouseUp}
                    >
                      {/* Interactive Bulb Ring */}
                      <div className="relative flex items-center justify-center">
                        {/* Selected pulse animation */}
                        {(isSelected || draggingId === obj.id) && (
                          <span className="absolute inline-flex h-10 w-10 rounded-full bg-amber-400/50 animate-ping opacity-75" />
                        )}
                        
                        {/* Hover indicator bulb */}
                        <span className={`absolute inline-flex h-8 w-8 rounded-full opacity-0 group-hover:opacity-40 transition-opacity ${
                          obj.clueType === "core" ? "bg-rose-500" :
                          obj.clueType === "supporting" ? "bg-blue-500" :
                          obj.clueType === "fake" ? "bg-yellow-400" : "bg-slate-400"
                        }`} />

                        {/* Visual Marker Bulb (Circle with index number or search icon) */}
                        <div 
                          className={`w-7.5 h-7.5 rounded-full border-2 flex items-center justify-center font-black font-mono text-[10px] shadow-lg transition-all ${typeColor} ${
                            isSelected ? "ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-950 scale-110" : "hover:scale-105"
                          }`}
                        >
                          {studentPreview ? (
                            <Crosshair className="w-3.5 h-3.5 opacity-80" />
                          ) : (
                            idx + 1
                          )}
                        </div>
                      </div>

                      {/* Info Floating Label (Details) */}
                      {!studentPreview ? (
                        <div className="mt-1 flex flex-col items-center pointer-events-none">
                          <span className="px-1.5 py-0.5 rounded-md bg-slate-950/90 border border-slate-800 text-[9px] font-bold text-slate-100 whitespace-nowrap shadow flex items-center gap-1">
                            <span>{obj.name}</span>
                            <span className="text-[8px] text-slate-400 font-mono">({obj.x.toFixed(1)}%, {obj.y.toFixed(1)}%)</span>
                          </span>
                          {!isVisible && (
                            <span className="text-[7px] text-red-400 font-bold bg-red-950/50 border border-red-900/30 px-1 rounded-sm mt-0.5 uppercase">Hidden</span>
                          )}
                        </div>
                      ) : (
                        <div className="mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                          <span className="px-1.5 py-0.5 rounded bg-slate-950/95 border border-slate-800 text-[10px] font-bold text-amber-400 whitespace-nowrap shadow-md block">
                            🔍 {obj.name} 조사하기
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Canvas Instructions Footer */}
            <div className="mt-3 flex items-start gap-1.5 text-[10px] text-slate-400 bg-slate-50 border border-slate-100/60 p-2.5 rounded-xl">
              <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-600 block">💡 장소 디자인 캔버스 사용 요령</strong>
                <ul className="list-disc list-inside space-y-0.5 mt-0.5">
                  <li>이미지 위에서 마커 아이콘(<span className="text-slate-800 font-bold">1, 2, 3..</span>)을 마우스 클릭 후 드래그하면 직관적으로 위치를 변경할 수 있습니다.</li>
                  <li>이미지 상의 빈 화면을 누르면 해당 좌표가 실시간으로 임시 확인되어 마커 생성 위치 기획에 도움을 줍니다.</li>
                  <li>[격자 스냅 표시] 및 [중심 교차선] 기능을 활성화하면 정형화된 정렬 및 완벽한 정합성을 수립할 수 있습니다.</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>

        {/* RIGHT COLUMN: 4 Units width - Object Config & Detail Editor */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Object List Selection Card */}
          <Card variant="white" className="p-4 border border-[#E8E6D9] h-full flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
              <div>
                <h3 className="text-sm font-black text-[#5A5A40]">📦 수사 장치 목록</h3>
                <p className="text-[9px] text-slate-400 mt-0.5">현재 구역에 배치된 모든 단서 및 수색 오브젝트입니다.</p>
              </div>
              {!studentPreview && (
                <button
                  onClick={handleAddCustomObject}
                  className="px-2 py-1 bg-amber-500 text-slate-950 rounded-lg text-[10px] font-bold flex items-center gap-0.5 hover:bg-amber-400 transition-colors shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>새 장치</span>
                </button>
              )}
            </div>

            {/* Objects List */}
            <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1 flex-1">
              {activeObjects.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs font-semibold border border-dashed border-slate-100 rounded-xl">
                  배치된 오브젝트 장치가 없습니다.
                </div>
              ) : (
                activeObjects.map((obj: any, idx: number) => {
                  const isSelected = selectedObjectId === obj.id;
                  const isVisible = obj.visible !== false;

                  let typeLabel = "일반";
                  let typeBadge = "bg-slate-100 text-slate-600 border-slate-200";
                  if (obj.clueType === "core") {
                    typeLabel = "핵심";
                    typeBadge = "bg-rose-50 text-rose-700 border-rose-200";
                  } else if (obj.clueType === "supporting") {
                    typeLabel = "보조";
                    typeBadge = "bg-blue-50 text-blue-700 border-blue-200";
                  } else if (obj.clueType === "fake") {
                    typeLabel = "가짜";
                    typeBadge = "bg-yellow-50 text-yellow-800 border-yellow-200";
                  }

                  return (
                    <div
                      key={obj.id}
                      onClick={() => setSelectedObjectId(obj.id)}
                      className={`p-2.5 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                        isSelected 
                          ? "bg-amber-50/50 border-amber-300 ring-1 ring-amber-300" 
                          : "bg-slate-50/30 border-slate-100 hover:bg-slate-50/80 hover:border-slate-200"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-slate-900 text-slate-100 font-mono text-[9px] font-black flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                            <span>{obj.name}</span>
                            {!isVisible && (
                              <EyeOff className="w-3 h-3 text-red-400 shrink-0" />
                            )}
                          </div>
                          <div className="text-[9px] text-slate-400 font-mono mt-0.5">
                            (x: {obj.x.toFixed(1)} / y: {obj.y.toFixed(1)})
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded-full border ${typeBadge}`}>
                          {typeLabel}
                        </span>
                        <ChevronRight className={`w-3.5 h-3.5 transition-transform text-slate-400 ${
                          isSelected ? "translate-x-0.5 text-amber-500" : ""
                        }`} />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Object Detail Editor Panel */}
            {selectedObjectId && (
              <div className="border-t border-slate-100 pt-4 mt-4 space-y-3 animate-fade-in">
                {(() => {
                  const targetObj = activeObjects.find((o: any) => o.id === selectedObjectId);
                  if (!targetObj) return null;

                  const isCustom = targetObj.id.startsWith("custom_");

                  return (
                    <div className="space-y-3 bg-slate-50/60 p-3.5 rounded-xl border border-slate-100 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                          선택된 장치 정밀 상세 편집
                        </span>
                        {isCustom && (
                          <button
                            onClick={() => handleDeleteObject(targetObj.id)}
                            className="text-[9px] font-bold text-red-500 hover:text-red-700 flex items-center gap-0.5"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>장치 제거</span>
                          </button>
                        )}
                      </div>

                      {/* Name input */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 block">장치/단서 명칭</label>
                        <input
                          type="text"
                          value={targetObj.name}
                          onChange={(e) => updateObjectProperty(targetObj.id, "name", e.target.value)}
                          className="w-full bg-white border border-slate-200 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-amber-500 font-bold"
                        />
                      </div>

                      {/* Clue Type selector */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 block">단서 성격 및 유형</label>
                        <select
                          value={targetObj.clueType || "general"}
                          onChange={(e) => updateObjectProperty(targetObj.id, "clueType", e.target.value)}
                          className="w-full bg-white border border-slate-200 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-amber-500 font-bold cursor-pointer"
                        >
                          <option value="general">일반 단서 / 환경 정보 (Gray)</option>
                          <option value="core">핵심 비밀 단서 (Red)</option>
                          <option value="supporting">조연/보조 비밀 단서 (Blue)</option>
                          <option value="fake">기만/함정 가짜 단서 (Yellow)</option>
                        </select>
                      </div>

                      {/* Coordinates (X, Y) Input */}
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 block">가로 좌표 X (%)</label>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="0.1"
                              value={parseFloat(targetObj.x.toFixed(1))}
                              onChange={(e) => {
                                const val = Math.max(0, Math.min(100, parseFloat(e.target.value) || 0));
                                updateObjectProperty(targetObj.id, "x", val);
                              }}
                              className="w-full bg-white border border-slate-200 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-amber-500 font-mono font-bold text-center"
                            />
                            <span className="text-slate-400 font-mono">%</span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 block">세로 좌표 Y (%)</label>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="0.1"
                              value={parseFloat(targetObj.y.toFixed(1))}
                              onChange={(e) => {
                                const val = Math.max(0, Math.min(100, parseFloat(e.target.value) || 0));
                                updateObjectProperty(targetObj.id, "y", val);
                              }}
                              className="w-full bg-white border border-slate-200 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-amber-500 font-mono font-bold text-center"
                            />
                            <span className="text-slate-400 font-mono">%</span>
                          </div>
                        </div>
                      </div>

                      {/* Visible Toggle */}
                      <div className="flex items-center justify-between bg-white border border-slate-200 p-2 rounded-lg">
                        <div className="flex items-center gap-1">
                          <span className="font-bold text-slate-600">수사 단서 지도 노출 여부</span>
                          <HelpCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" title="이 오브젝트가 학생 탐색 모드에서 노출될 지 설정합니다." />
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={targetObj.visible !== false}
                            onChange={(e) => updateObjectProperty(targetObj.id, "visible", e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500" />
                        </label>
                      </div>

                      {/* Extra Descriptions */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 block">단서 설명 / 비고</label>
                        <textarea
                          rows={2}
                          value={targetObj.description || ""}
                          onChange={(e) => updateObjectProperty(targetObj.id, "description", e.target.value)}
                          placeholder="학생들이 단서를 찾을 때 참고할 설명을 입력하십시오."
                          className="w-full bg-white border border-slate-200 text-xs rounded-lg p-2 focus:outline-none focus:border-amber-500 leading-relaxed font-bold resize-none"
                        />
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
