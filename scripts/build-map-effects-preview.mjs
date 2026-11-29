import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DEFAULT_ENTRY = path.join(ROOT_DIR, 'scripts', 'map-effects-preview.ts');
const DEFAULT_OUT = path.join(ROOT_DIR, 'docs', 'map-effects-preview.html');

const require = createRequire(import.meta.url);
const esbuild = require(path.join(ROOT_DIR, 'node_modules', 'esbuild'));

export async function buildPreviewHtml(outPath = DEFAULT_OUT) {
  const result = await esbuild.build({
    entryPoints: [DEFAULT_ENTRY],
    bundle: true,
    minify: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: ['chrome115', 'edge115', 'firefox115'],
    alias: {
      '@pokemon/game-data': path.join(ROOT_DIR, 'packages', 'game-data', 'src', 'index.ts'),
      '@pokemon/pixel-engine': path.join(ROOT_DIR, 'packages', 'pixel-engine', 'src', 'index.ts'),
      '@pokemon/shared': path.join(ROOT_DIR, 'packages', 'shared', 'src', 'index.ts'),
    },
    loader: { '.json': 'json' },
  });

  const bundleJs = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Map Effects & Obstacles Preview — Pokémon Online Adventure</title>
  <style>
    :root {
      --bg: #0b1120;
      --panel: #131c31;
      --card: #182238;
      --border: #2a3958;
      --text: #f1f5f9;
      --muted: #94a3b8;
      --accent: #f59e0b;
      --cyan: #38bdf8;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.45;
    }
    header {
      background: linear-gradient(135deg, #111827, #1e293b);
      border-bottom: 2px solid var(--accent);
      padding: 14px 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      position: sticky;
      top: 0;
      z-index: 20;
    }
    header h1 {
      margin: 0;
      font-size: 18px;
      font-weight: 800;
      letter-spacing: 0.2px;
    }
    header .sub {
      font-size: 12px;
      color: var(--muted);
      margin-top: 2px;
    }
    .header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .status-chip {
      font-size: 11px;
      padding: 5px 10px;
      border-radius: 999px;
      background: #0f172a;
      border: 1px solid var(--border);
      color: var(--cyan);
      max-width: 420px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .status-chip[data-tone="live"] {
      border-color: #10b981;
      color: #6ee7b7;
      background: rgba(6, 78, 59, 0.35);
    }
    .status-chip[data-tone="poll"] {
      border-color: #f59e0b;
      color: #fde68a;
      background: rgba(120, 53, 15, 0.35);
    }
    .status-chip[data-tone="warn"] {
      border-color: #fb923c;
      color: #fed7aa;
    }
    .live-toggle {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 12px;
      font-weight: 600;
      padding: 6px 12px;
      border-radius: 10px;
      background: #0f172a;
      border: 1px solid var(--border);
      color: #e2e8f0;
      cursor: pointer;
      user-select: none;
    }
    button, select, input[type="text"] {
      background: #0f172a;
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 6px 11px;
      font-size: 12px;
      outline: none;
    }
    button {
      cursor: pointer;
      font-weight: 600;
      transition: background 0.15s, border-color 0.15s, transform 0.12s;
    }
    button:hover {
      background: #1e293b;
      border-color: var(--cyan);
    }
    button:disabled {
      opacity: 0.55;
      cursor: wait;
    }
    nav.tabs {
      display: flex;
      gap: 8px;
      padding: 10px 24px;
      background: #0f172a;
      border-bottom: 1px solid var(--border);
      overflow-x: auto;
    }
    .tab-btn {
      padding: 8px 16px;
      border-radius: 999px;
      background: transparent;
      border: 1px solid transparent;
      color: var(--muted);
      white-space: nowrap;
    }
    .tab-btn.active {
      background: var(--card);
      border-color: var(--accent);
      color: #fef08a;
    }
    main {
      padding: 20px 24px 48px;
      max-width: 1600px;
      margin: 0 auto;
    }
    .tab-panel { display: none; }
    .tab-panel.active { display: block; }
    h2 {
      font-size: 15px;
      color: #facc15;
      margin: 22px 0 12px;
      text-transform: uppercase;
      letter-spacing: 0.4px;
    }
    h2:first-child { margin-top: 0; }
    .sandbox-layout {
      display: grid;
      grid-template-columns: 330px 1fr;
      gap: 18px;
      align-items: start;
    }
    @media (max-width: 1024px) {
      .sandbox-layout { grid-template-columns: 1fr; }
    }
    .controls-panel {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-shadow: 0 8px 24px rgba(2, 6, 23, 0.35);
    }
    .ctrl-group {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .ctrl-group label {
      font-size: 11px;
      font-weight: 700;
      color: var(--muted);
      text-transform: uppercase;
    }
    .ctrl-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 12px;
      align-items: center;
      font-size: 12px;
    }
    .ctrl-row label {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
    }
    .cam-pad {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .info-box {
      background: #0b1120;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 10px 12px;
      font-size: 12px;
      color: #cbd5e1;
    }
    .sandbox-stages {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }
    @media (max-width: 1200px) {
      .sandbox-stages { grid-template-columns: 1fr; }
    }
    .stage-box {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 12px;
      box-shadow: 0 8px 24px rgba(2, 6, 23, 0.35);
    }
    .stage-title {
      font-size: 12px;
      font-weight: 700;
      color: #e2e8f0;
      margin-bottom: 8px;
      display: flex;
      justify-content: space-between;
    }
    .stage-box canvas {
      width: 100%;
      height: auto;
      display: block;
      border-radius: 12px;
      background: #0b1120;
      image-rendering: pixelated;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 16px;
    }
    .grid-compact {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 16px;
    }
    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 8px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      gap: 4px;
      box-shadow: 0 8px 22px rgba(2, 6, 23, 0.32);
      transition: transform 0.15s ease, border-color 0.15s ease;
    }
    .card:hover {
      border-color: rgba(56, 189, 248, 0.45);
    }
    .card canvas {
      width: 100%;
      height: auto;
      display: block;
      background: #0b1120;
      image-rendering: pixelated;
      border-radius: 12px;
      border: 1px solid rgba(42, 57, 88, 0.6);
    }
    .card-body {
      padding: 8px 6px 4px;
      display: flex;
      flex-direction: column;
      gap: 5px;
      font-size: 12px;
    }
    .card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      font-size: 13px;
    }
    .badge, .pill {
      font-size: 10px;
      font-weight: 700;
      padding: 3px 9px;
      border-radius: 999px;
      background: #0ea5e9;
      color: #082f49;
      white-space: nowrap;
    }
    .meta {
      font-size: 11px;
      color: var(--muted);
    }
    .card-body p {
      margin: 2px 0 0;
      font-size: 12px;
      color: #cbd5e1;
    }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 11px;
      background: #0b1120;
      padding: 1px 5px;
      border-radius: 4px;
      color: #7dd3fc;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 16px;
      overflow: hidden;
      font-size: 12px;
      margin-top: 10px;
    }
    th, td {
      padding: 9px 12px;
      border-bottom: 1px solid var(--border);
      text-align: left;
      vertical-align: top;
    }
    th {
      background: #0f172a;
      color: #facc15;
      font-size: 11px;
      text-transform: uppercase;
    }
    tr:last-child td { border-bottom: none; }
    .toolbar {
      display: flex;
      gap: 10px;
      align-items: center;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }
    .drop-overlay {
      position: fixed;
      inset: 0;
      z-index: 90;
      background: rgba(15, 23, 42, 0.86);
      border: 4px dashed var(--cyan);
      display: none;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 24px;
      font-size: 18px;
      font-weight: 700;
      color: #e0f2fe;
      pointer-events: none;
    }
    .drop-overlay.active {
      display: flex;
    }
    .live-toast {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 80;
      background: #0f172a;
      border: 1px solid #10b981;
      color: #ecfdf5;
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
      opacity: 0;
      transform: translateY(10px);
      transition: opacity 0.2s, transform 0.2s;
      pointer-events: none;
    }
    .live-toast.show {
      opacity: 1;
      transform: translateY(0);
    }
    .live-toast[data-kind="warn"] { border-color: #f59e0b; color: #fef3c7; }
    .live-toast[data-kind="err"] { border-color: #ef4444; color: #fee2e2; }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>🗺️ Map Effects & Obstacles Preview — Pokémon Online Adventure</h1>
      <div class="sub">Trình xem & kiểm tra trực tiếp 60 FPS từ <code>@pokemon/pixel-engine</code> & <code>@pokemon/game-data</code> • Hỗ trợ Live Reload khi sửa ảnh / kéo thả <code>.png</code></div>
    </div>
    <div class="header-actions">
      <span id="assetStatus" class="status-chip">Đang khởi tạo...</span>
      <label class="live-toggle" title="Tự động nạp lại khi ảnh thay đổi"><input type="checkbox" id="chkAutoLive" checked /> ⚡ Auto-Live</label>
      <button id="btnReloadAssets" title="Nạp lại toàn bộ PNG & manifest ngay lập tức">↻ Nạp lại Asset</button>
      <button id="btnPickFolder" title="Chọn thư mục assets/packs/default để theo dõi thay đổi realtime từ trình duyệt">📂 Mở thư mục</button>
      <button id="btnRunImport" style="display:none" title="Chạy scripts/import-custom-art.py từ assets/art_inbox">⚙️ import:art</button>
      <button id="btnToggleAnim">⏸ Tạm dừng Animation</button>
      <input id="fileInputFallback" type="file" webkitdirectory multiple accept=".png,.json" hidden />
    </div>
  </header>

  <nav class="tabs">
    <button class="tab-btn active" data-tab="sandbox">🎛️ Sandbox Tổng Hợp</button>
    <button class="tab-btn" data-tab="weather">🌦️ Thời tiết & Ngày/Đêm</button>
    <button class="tab-btn" data-tab="tiles">🌊 Ô Map Động & Đạo cụ</button>
    <button class="tab-btn" data-tab="bfs">🪨 8 Vật cản BFS</button>
    <button class="tab-btn" data-tab="biomes">🏜️ 17 Sinh cảnh & Miễn nhiễm</button>
    <button class="tab-btn" data-tab="battle">⚔️ Sân đấu Battle (Terrain & Hazards)</button>
  </nav>

  <main>
    <section id="tab-sandbox" class="tab-panel active">
      <div class="sandbox-layout">
        <div class="controls-panel">
          <div class="ctrl-group">
            <label>Lọc theo Sinh cảnh (Biome)</label>
            <select id="sbBiomeFilter"></select>
          </div>
          <div class="ctrl-group">
            <label>Chọn Bản đồ (Zone — 216 Zones)</label>
            <select id="sbZone"></select>
          </div>
          <div id="sandboxZoneInfo" class="info-box"></div>

          <div class="ctrl-group">
            <label>Khung giờ Ngày / Đêm (TimePeriod)</label>
            <select id="sbPeriod"></select>
          </div>
          <div class="ctrl-group">
            <label>Thời tiết (WeatherType)</label>
            <select id="sbWeather"></select>
          </div>
          <div class="ctrl-row">
            <label><input type="checkbox" id="sbLowPower" /> Low Power (50% hạt)</label>
            <label><input type="checkbox" id="sbEclipse" /> Nhật thực WE-06</label>
          </div>

          <div class="ctrl-group">
            <label>Di chuyển Camera Overworld</label>
            <div class="cam-pad">
              <button id="camLeft">◀ Trái</button>
              <button id="camUp">▲ Lên</button>
              <button id="camDown">▼ Xuống</button>
              <button id="camRight">▶ Phải</button>
              <button id="camReset">⌖ Spawn</button>
            </div>
          </div>

          <hr style="border:0;border-top:1px solid var(--border);width:100%" />

          <div class="ctrl-group">
            <label>Địa hình Battle (TerrainType)</label>
            <select id="sbTerrain"></select>
          </div>
          <div class="ctrl-group">
            <label>Bẫy & Màn chắn (BattleSideHazards)</label>
            <div class="ctrl-row">
              <label><input type="checkbox" id="sbStealthRock" /> Stealth Rock</label>
              <label><input type="checkbox" id="sbStickyWeb" /> Sticky Web</label>
            </div>
            <div class="ctrl-row">
              <label>Spikes:
                <select id="sbSpikes">
                  <option value="0">0</option><option value="1">1</option><option value="2">2</option><option value="3">3</option>
                </select>
              </label>
              <label>Toxic Spikes:
                <select id="sbToxicSpikes">
                  <option value="0">0</option><option value="1">1</option><option value="2">2</option>
                </select>
              </label>
            </div>
            <div class="ctrl-row">
              <label><input type="checkbox" id="sbReflect" /> Reflect</label>
              <label><input type="checkbox" id="sbLightScreen" /> Light Screen</label>
              <label><input type="checkbox" id="sbAuroraVeil" /> Aurora Veil</label>
            </div>
          </div>
        </div>

        <div class="sandbox-stages">
          <div class="stage-box">
            <div class="stage-title"><span>Overworld Live Preview (240×135 virtual → 2× HD)</span><span>60 FPS</span></div>
            <canvas id="sbOverworldCanvas"></canvas>
          </div>
          <div class="stage-box">
            <div class="stage-title"><span>Battle Arena Live Preview (Biome + Weather + Terrain + Hazards)</span><span>960×540</span></div>
            <canvas id="sbBattleCanvas"></canvas>
          </div>
        </div>
      </div>
    </section>

    <section id="tab-weather" class="tab-panel">
      <h2>A. 6 Trạng thái Thời tiết (WeatherType)</h2>
      <div id="weatherCards" class="grid"></div>
      <h2>B. 4 Khung giờ Ngày / Đêm (12× World Clock) & Nguồn sáng</h2>
      <div id="timeCards" class="grid"></div>
      <h2>C. 4 Sự kiện Thời tiết Toàn Server (WE-05 → WE-08)</h2>
      <table>
        <thead><tr><th>Mã</th><th>Sự kiện</th><th>Lịch trình</th><th>Khu vực</th><th>Hiệu ứng đặc thù</th></tr></thead>
        <tbody id="worldEventsBody"></tbody>
      </table>
    </section>

    <section id="tab-tiles" class="tab-panel">
      <h2>Ô Map Động (Animated Tiles), Cổng Portal, Hạt bước chân & Đạo cụ</h2>
      <div id="tilesCards" class="grid-compact"></div>
    </section>

    <section id="tab-bfs" class="tab-panel">
      <h2>Toàn bộ 8 Vật cản Kỹ năng Đồng hành (BFS-01 → BFS-08)</h2>
      <div id="bfsCards" class="grid"></div>
    </section>

    <section id="tab-biomes" class="tab-panel">
      <h2>A. Toàn bộ 17 Sinh cảnh Bản đồ (17 Biomes — 216 Zones)</h2>
      <div class="toolbar">
        <input id="biomeSearch" type="text" placeholder="Tìm theo tên biome, tên zone tiếng Việt, zone id, hoặc region..." style="min-width:340px" />
      </div>
      <div id="biomesCards" class="grid"></div>
      <h2>B. 18 Miễn nhiễm Môi trường từ Bộ Trang phục 4 món (Biome Immunity)</h2>
      <table>
        <thead><tr><th>Hệ</th><th>Bộ Trang Phục</th><th>Miễn nhiễm Môi trường</th><th>Nguồn mở khóa</th></tr></thead>
        <tbody id="immunitiesBody"></tbody>
      </table>
    </section>

    <section id="tab-battle" class="tab-panel">
      <h2>A. 4 Địa hình Mặt sân (TerrainType)</h2>
      <div id="battleTerrainCards" class="grid"></div>
      <h2>B. Bẫy Mặt sân & Màn chắn Bảo vệ (BattleSideHazards)</h2>
      <div id="battleHazardCards" class="grid"></div>
      <h2>C. Bảng thông số 8 Hiệu ứng Phe sân đấu</h2>
      <table>
        <thead><tr><th>Field</th><th>Tên hiệu ứng</th><th>Tác dụng</th></tr></thead>
        <tbody id="hazardsBody"></tbody>
      </table>
    </section>
  </main>

  <div id="dropOverlay" class="drop-overlay">
    <div>📥 Thả ảnh <code>.png</code> hoặc thư mục Asset Pack (vd: <code>grass.png</code>, <code>bfs_cut.png</code>, <code>terrain_electric.png</code>) để cập nhật realtime!</div>
  </div>
  <div id="liveToast" class="live-toast"></div>

  <script>${bundleJs}</script>
</body>
</html>`;

  fs.writeFileSync(outPath, html, 'utf8');
  const sizeKB = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  return { outPath, sizeKB };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const { outPath, sizeKB } = await buildPreviewHtml();
  console.log(`Built ${outPath} (${sizeKB} KB)`);
}
