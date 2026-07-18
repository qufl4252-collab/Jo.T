const fs = require('fs');
const path = require('path');

const colorsMap = {
  "gold": "#FACC15",
  "softGold": "#FEFAEC",
  "darkGold": "#CA8A04",
  "pink": "#F472B6",
  "softPink": "#FDE8F3",
  "hotPink": "#E11D48",
  "blue": "#38BDF8",
  "navy": "#1D4ED8",
  "mint": "#34D399",
  "darkMint": "#059669",
  "purple": "#A78BFA",
  "darkPurple": "#6D28D9",
  "red": "#EF4444",
  "orange": "#F97316",
  "yellow": "#FDE047",
  "white": "#FFFFFF",
  "gray": "#94A3B8",
  "darkGray": "#475569",
  "frogGreen": "#4ADE80",
  "darkFrogGreen": "#16A34A"
};

function main() {
  const assetsPath = path.join(__dirname, '..', 'src', 'components', 'ItemAssets.tsx');
  if (!fs.existsSync(assetsPath)) {
    console.error("ItemAssets.tsx does not exist at:", assetsPath);
    return;
  }

  const content = fs.readFileSync(assetsPath, 'utf8');

  // We want to extract outfits (37 items) from case statements
  // A typical case is:
  // case "yellow_raincoat":
  //   return (
  //     <svg viewBox="0 0 100 100" className="w-full h-full">
  //        ...
  //     </svg>
  //   );
  
  // Let's split content into cases of the switch block
  const caseRegex = /case\s+"([^"]+)"\s*:\s*(?:return\s*\()?([\s\S]*?)<\/svg>\s*\)?;?/g;
  let match;
  const extractedItems = [];

  while ((match = caseRegex.exec(content)) !== null) {
    const cssKey = match[1];
    let svgBody = match[2] + "</svg>";

    // Clean up variables from react to native SVG
    // 1. strokeWidth => stroke-width, etc.
    svgBody = svgBody
      .replace(/strokeWidth=/g, 'stroke-width=')
      .replace(/strokeLinecap=/g, 'stroke-linecap=')
      .replace(/fillOpacity=/g, 'fill-opacity=')
      .replace(/strokeLinejoin=/g, 'stroke-linejoin=')
      .replace(/strokeDasharray=/g, 'stroke-dasharray=')
      .replace(/clipPath=/g, 'clip-path=');

    // 2. Remove className attribute
    svgBody = svgBody.replace(/className="[^"]*"/g, '');

    // 3. Replace color variable braces, like stroke={darkGold} -> stroke="#CA8A04"
    for (const [key, val] of Object.entries(colorsMap)) {
      const braceRegex = new RegExp(`=\\{\\s*${key}\\s*\\}`, 'g');
      svgBody = svgBody.replace(braceRegex, `="${val}"`);
    }

    // 4. Fallback curly braces string values, like stroke={"#1D4ED8"} -> stroke="#1D4ED8"
    svgBody = svgBody.replace(/=\{"([^"]+)"\}/g, '="$1"');

    // 5. Ensure xmlns is present if not already there
    if (!svgBody.includes('xmlns=')) {
      svgBody = svgBody.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }

    extractedItems.push({
      key: cssKey,
      svg: svgBody
    });
  }

  console.log(`Successfully extracted ${extractedItems.length} graphics from ItemAssets.tsx!`);

  // Let's generate a beautiful HTML file with all extracted outfits and standard batch download capabilities!
  const htmlContent = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>물방울 교실 - 의상 도안 일괄 다운로더 📐</title>
  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- JSZip for package bundling -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&family=JetBrains+Mono:wght@500&display=swap');
    body {
      font-family: 'Inter', sans-serif;
    }
    .font-mono {
      font-family: 'JetBrains Mono', monospace;
    }
  </style>
</head>
<body class="bg-slate-50 text-slate-800 min-h-screen flex flex-col">
  <header class="bg-gradient-to-r from-purple-700 to-indigo-800 text-white py-10 px-6 shadow-md relative overflow-hidden">
    <!-- Decors -->
    <div class="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
    <div class="absolute -left-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>

    <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10 text-left">
      <div>
        <span class="inline-block px-3 py-1 bg-purple-500/30 text-purple-200 text-xs font-black rounded-full mb-3 uppercase tracking-wider">Developer & Admin Utilities</span>
        <h1 class="text-3xl font-black tracking-tight flex items-center gap-2">
          <span>🎨 물방울 의상 자산(.svg) 일괄 추출기</span>
        </h1>
        <p class="text-purple-200 text-sm font-semibold mt-2 max-w-2xl leading-relaxed">
          선생님/개발자님! 현재 연동되어 서비스 중인 모든 게임용 물방울 캐릭터 코스튬 의상 자산 리스트입니다. <br />
          아래 버튼을 눌러 개별 SVG 코드를 받거나, 한 번에 <strong>ZIP 패키지</strong>로 묶어 다운로드할 수 있습니다. 피그마나 벡터 에디터에서 일괄 편집 후 교체 시 매우 편리합니다.
        </p>
      </div>

      <div class="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
        <button id="btn-download-all" class="bg-white hover:bg-slate-100 text-indigo-700 font-black py-3.5 px-6 rounded-2xl shadow-md transition-all active:scale-95 text-sm flex items-center justify-center gap-2 h-12">
          <span>📦 모든 의상 ZIP 다운로드 (.zip)</span>
        </button>
        <button onclick="window.close()" class="bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3.5 px-5 rounded-2xl transition-all active:scale-95 text-sm h-12 shrink-0">
          닫기
        </button>
      </div>
    </div>
  </header>

  <main class="max-w-7xl mx-auto py-10 px-6 flex-1 w-full text-left">
    <div id="status-alert" class="hidden mb-6 p-4 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-sm"></div>

    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b pb-4">
      <div>
        <h2 class="text-lg font-black text-slate-800">
          현재 등록된 의상 자산 목록 (<span id="count-span" class="text-purple-600">0</span>개)
        </h2>
        <p class="text-xs font-semibold text-slate-400 mt-0.5">자율 작화 편집용 표준 1:1 슬라임 가이드라인과 매칭되도록 제작된 순수 벡터 그래픽(SVG)입니다.</p>
      </div>
      
      <div>
        <input type="text" id="search-input" placeholder="의상 이름으로 검색..." class="px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 w-64 font-semibold" />
      </div>
    </div>

    <!-- Grid items -->
    <div id="items-grid" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
      <!-- Injected by script -->
    </div>
  </main>

  <footer class="bg-slate-100 border-t border-slate-200 py-6 px-6 text-center text-xs font-semibold text-slate-400">
    물방울 교실 (Droplet Class) 개발자 도구 © 2026. All Rights Reserved.
  </footer>

  <script>
    const outfits = ${JSON.stringify(extractedItems, null, 2)};
    
    // Inject count
    document.getElementById('count-span').textContent = outfits.length;

    const grid = document.getElementById('items-grid');
    const searchInput = document.getElementById('search-input');
    const statusAlert = document.getElementById('status-alert');

    function showAlert(text, type = 'success') {
      statusAlert.textContent = text;
      statusAlert.className = "mb-6 p-4 rounded-xl font-bold text-sm bg-emerald-50 text-emerald-800 border border-emerald-200 animate-fadeIn";
      statusAlert.classList.remove('hidden');
      setTimeout(() => {
        statusAlert.classList.add('hidden');
      }, 5000);
    }

    function downloadFile(content, fileName, contentType) {
      const a = document.createElement("a");
      const file = new Blob([content], { type: contentType });
      a.href = URL.createObjectURL(file);
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(a.href);
    }

    function renderOutfits(filterText = '') {
      grid.innerHTML = '';
      const filtered = outfits.filter(item => {
        return item.key.toLowerCase().includes(filterText.toLowerCase());
      });

      if (filtered.length === 0) {
        grid.innerHTML = \`<div class="col-span-full py-16 text-center text-sm font-semibold text-slate-400">검색어와 완전히 일치하는 의상이 없습니다.</div>\`;
        return;
      }

      filtered.forEach(item => {
        const card = document.createElement('div');
        card.className = "bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between hover:shadow-md transition-shadow relative group";
        
        // Header
        const header = document.createElement('div');
        header.className = "mb-3 min-w-0";
        header.innerHTML = \`
          <span class="text-[10px] font-black font-mono text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded truncate block">
            \${item.key}
          </span>
        \`;
        
        // Preview area
        const preview = document.createElement('div');
        preview.className = "w-full aspect-square bg-slate-50 border border-slate-100 rounded-xl p-4 mb-4 flex items-center justify-center relative overflow-hidden";
        preview.innerHTML = item.svg;

        // Footer buttons
        const actions = document.createElement('div');
        actions.className = "space-y-1.5 mt-auto";

        const btnDown = document.createElement('button');
        btnDown.className = "w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-black transition-colors active:scale-95 cursor-pointer";
        btnDown.textContent = "📥 SVG 받기";
        btnDown.onclick = () => {
          downloadFile(item.svg, \`\${item.key}.svg\`, 'image/svg+xml');
          showAlert(\`\${item.key}.svg 파일이 성공적으로 내려받아졌습니다.\`);
        };

        const btnCopy = document.createElement('button');
        btnCopy.className = "w-full py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl text-[11px] font-bold transition-all active:scale-95 cursor-pointer border border-slate-100";
        btnCopy.textContent = "📋 코드 복사";
        btnCopy.onclick = () => {
          navigator.clipboard.writeText(item.svg);
          showAlert(\`\${item.key} 의상의 SVG 코드를 클립보드에 저정했습니다!\`);
        };

        actions.appendChild(btnDown);
        actions.appendChild(btnCopy);

        card.appendChild(header);
        card.appendChild(preview);
        card.appendChild(actions);

        grid.appendChild(card);
      });
    }

    searchInput.oninput = (e) => {
      renderOutfits(e.target.value);
    };

    // Download zip bulk
    document.getElementById('btn-download-all').onclick = async () => {
      const btn = document.getElementById('btn-download-all');
      const originalText = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span>⏳ ZIP 패키지 생성 중...</span>';

      try {
        const zip = new JSZip();
        outfits.forEach(item => {
          zip.file(\`\${item.key}.svg\`, item.svg);
        });

        const blob = await zip.generateAsync({ type: 'blob' });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "mulbangul_official_outfits.zip";
        a.click();
        URL.revokeObjectURL(a.href);
        showAlert("🎁 총 \${outfits.length}종의 모든 공식 의상 자산이 하나의 ZIP 패키지로 완벽하게 묶여 다운로드되었습니다!");
      } catch (err) {
        console.error("Zip error:", err);
        alert("ZIP 파일 생성 중 오류가 발생했습니다.");
      } finally {
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    };

    // Initial render
    renderOutfits();
  </script>
</body>
</html>`;

  fs.writeFileSync(path.join(__dirname, '..', 'outfits-exporter.html'), htmlContent);
  console.log("Generated outfits-exporter.html successfully!");
}

main();
