import worldMapsRaw from '../packages/game-data/src/generated/world_maps.json';
import tmsBfsRaw from '../packages/game-data/src/generated/tms_tutors_bfs.json';
import outfitsRelicsRaw from '../packages/game-data/src/generated/outfits_relics.json';
import defaultManifestRaw from '../apps/client-pc/public/assets/packs/default/manifest.json';
import type {
  BFSDef,
  BFSId,
  MapZoneDef,
  OutfitSetDef,
  TerrainType,
  TimePeriod,
  WeatherType,
} from '../packages/game-data/src/types';
import {
  PixelAssetManager,
  PixelBattleRenderer,
  TileId,
  buildZoneTilemap,
  clearTilemapGroundCache,
  drawLightingAndWeather,
  getTimeLightingConfig,
  getWeatherParticleCount,
  renderTilemapDecorAndEntities,
  renderTilemapGround,
  type AssetPackManifest,
  type BattleSnapshot,
  type TileIdValue,
  type ZoneTilemap,
} from '../packages/pixel-engine/src/index';

const ZONES: MapZoneDef[] = Array.isArray((worldMapsRaw as any).zones)
  ? (worldMapsRaw as any).zones
  : (worldMapsRaw as unknown as MapZoneDef[]);
const BFS_LIST: BFSDef[] = (tmsBfsRaw as any).bfs ?? [];
const OUTFIT_SETS: OutfitSetDef[] = (outfitsRelicsRaw as any).outfit_sets ?? [];

const BIOMES: MapZoneDef['biome'][] = [
  'town',
  'route',
  'forest',
  'cave',
  'water',
  'indoor',
  'volcano',
  'ice',
  'island',
  'league',
  'desert',
  'swamp',
  'ruins',
  'city_metro',
  'canyon',
  'ultra_space',
  'area_zero',
];

const WEATHERS: Array<{ id: WeatherType; name: string; battleDesc: string; badge: string }> = [
  { id: 'clear', name: 'Quang đãng (Clear)', battleDesc: 'Không biến đổi sát thương. Ban đêm hiện 12 đom đóm; ban ngày hiện hạt nắng nhẹ.', badge: 'NỀN' },
  { id: 'sun', name: 'Nắng gắt (Harsh Sunlight)', battleDesc: 'Fire ×1.5, Water ×0.5, Solar Beam bắn ngay, Synthesis/Moonlight hồi 2/3 HP.', badge: 'FIRE ×1.5' },
  { id: 'rain', name: 'Mưa rào (Rain / Thunderstorm)', battleDesc: 'Water ×1.5, Fire ×0.5, Thunder/Hurricane trúng 100%, Solar Beam ×0.5.', badge: 'WATER ×1.5' },
  { id: 'sandstorm', name: 'Bão cát (Sandstorm)', battleDesc: 'Rock SpD ×1.5; gây 1/16 Max HP/lượt ngoài Rock/Ground/Steel.', badge: 'ROCK SpD ×1.5' },
  { id: 'snow', name: 'Tuyết rơi (Snowscape / Hail)', battleDesc: 'Ice DEF ×1.5, Blizzard trúng 100%, mở Aurora Veil (Hail Classic gây 1/16 HP/lượt).', badge: 'ICE DEF ×1.5' },
  { id: 'heavy_fog', name: 'Sương mù dày (Heavy Fog)', battleDesc: 'Giảm nhẹ tầm nhìn map (xua bằng Defog), +15% Hidden Ability hoang dã PvE, tắt ở PvP/GvG.', badge: '+15% HA PvE' },
];

const TIME_PERIODS: Array<{ id: TimePeriod; label: string; realTime: string; desc: string }> = [
  { id: 'MORNING_06_10', label: 'Bình minh (06:00–09:59)', realTime: '20 phút thực', desc: 'Nắng vàng nhạt, đèn 18%, mở cửa sổ tiến hóa Espeon (06:00–17:59).' },
  { id: 'DAY_10_18', label: 'Ban ngày (10:00–17:59)', realTime: '40 phút thực', desc: 'Ánh sáng rõ nét chuẩn, đèn tắt (0%), duy trì tiến hóa Espeon.' },
  { id: 'DUSK_18_20', label: 'Hoàng hôn (18:00–19:59)', realTime: '10 phút thực', desc: 'Ánh cam tím hoàng hôn, đèn bật 72%, săn Pokemon chuyển giao.' },
  { id: 'NIGHT_20_06', label: 'Ban đêm (20:00–05:59)', realTime: '50 phút thực', desc: 'Màn đêm xanh + Bloom đèn 100%, Dusk Ball ×3.0, tiến hóa Umbreon.' },
];

const WORLD_EVENTS = [
  { id: 'WE-05', name: 'Mưa Bão Kanto (Monsoon Storm)', schedule: 'Mỗi 6h (60p) + T7 15:00–16:30', areas: 'Cerulean, Route 12–15, Vermilion, Route 19–21, One–Five Island', effect: 'Kích hoạt Rain toàn bản đồ ngoài trời, tăng +50% tỷ lệ Shiny hệ Water/Electric.' },
  { id: 'WE-06', name: 'Nhật Thực Ma Quái (Spectral Eclipse)', schedule: 'T6 & CN 21:00–22:00', areas: 'Lavender Town, Viridian Forest, Mansion, Lost Cave, Route 8 & 10', effect: 'Trời nhuộm đỏ tía, tính là NIGHT_20_06 (Umbreon + Dusk Ball ×3.0), +15% sát thương PvE Ghost/Dark.' },
  { id: 'WE-07', name: 'Bão Cát Sa Mạc Kanto (Great Sandstorm)', schedule: 'Mỗi 8h (60p) + T3 & T5 17:00–18:00', areas: 'Route 3, Mt. Moon Ext, Route 9, Rock Tunnel Ext, Victory Road, Sevault Canyon', effect: 'Kích hoạt Sandstorm từ lượt 1, lộ mạch Hóa thạch & Đá quý trên mặt đất.' },
  { id: 'WE-08', name: 'Cực Quang Băng Giá (Boreal Aurora Surge)', schedule: 'Mỗi 8h (60p) + T4 & CN 11:00–12:30', areas: 'Seafoam Islands, Icefall Cave, Cerulean Cape, Indigo Plateau Peak', effect: 'Kích hoạt Snowscape (Ice DEF ×1.5, Blizzard 100%, Aurora Veil), tăng gặp Ice & Metagross.' },
];

const TERRAINS: Array<{ id: TerrainType; name: string; desc: string }> = [
  { id: 'none', name: 'Không có (None)', desc: 'Mặt sân tiêu chuẩn không có hiệu ứng Terrain.' },
  { id: 'electric', name: 'Electric Terrain (Điện Trường)', desc: '+30% chiêu Electric, miễn Ngủ cho Pokémon chạm đất, Rising Voltage ×2.' },
  { id: 'grassy', name: 'Grassy Terrain (Thảo Trường)', desc: '+30% chiêu Grass, hồi 1/16 Max HP/lượt, giảm 50% Earthquake/Bulldoze/Magnitude.' },
  { id: 'psychic', name: 'Psychic Terrain (Địa Hình Tâm Linh)', desc: '+30% chiêu Psychic, chặn chiêu ưu tiên (+1..+5) vào mục tiêu chạm đất, Expanding Force ×1.5.' },
  { id: 'misty', name: 'Misty Terrain (Sương Tiên)', desc: 'Miễn toàn bộ Primary Status cho mục tiêu chạm đất, giảm 50% sát thương Dragon.' },
];

const HAZARDS_INFO = [
  { key: 'stealth_rock', name: 'Stealth Rock (Đá Ngầm)', desc: 'Gây sát thương theo độ khắc hệ Rock (3.125% → 50% Max HP) khi đổi sân.' },
  { key: 'spikes', name: 'Spikes (Chông Gai 1–3 lớp)', desc: 'Gây 12.5% / 16.67% / 25% Max HP lên Pokémon chạm đất khi ra sân.' },
  { key: 'toxic_spikes', name: 'Toxic Spikes (Gai Độc 1–2 lớp)', desc: '1 lớp gây Poison, 2 lớp gây Bad Poison; Pokémon hệ Poison chạm đất sẽ hấp thụ xóa bẫy.' },
  { key: 'sticky_web', name: 'Sticky Web (Mạng Nhện)', desc: 'Giảm -1 bậc SPE khi Pokémon chạm đất bước vào sân.' },
  { key: 'reflect_turns', name: 'Reflect (Màn Chắn Vật Lý)', desc: 'Giảm sát thương đòn Physical nhận vào (5 lượt / 8 lượt với Light Clay).' },
  { key: 'light_screen_turns', name: 'Light Screen (Màn Chắn Đặc Biệt)', desc: 'Giảm sát thương đòn Special nhận vào.' },
  { key: 'aurora_veil_turns', name: 'Aurora Veil (Màn Cực Quang)', desc: 'Giảm đồng thời cả sát thương Physical & Special (chỉ đặt được khi có Snow).' },
  { key: 'tailwind_turns', name: 'Tailwind (Thuận Gió)', desc: 'Nhân đôi ×2.0 tốc độ (SPE) cho phe sở hữu trong 4 lượt.' },
];

// =========================================================================
// REAL-TIME ASSET MANAGER (SSE Push + HTTP Poll + Folder Watch + Drag&Drop)
// =========================================================================
let assets: PixelAssetManager | null = null;
let liveServerBase: string | null = null;
let liveMode: 'sse' | 'http-poll' | 'folder' | 'file-direct' | 'offline' = 'offline';
let autoReloadEnabled = true;
let eventSource: EventSource | null = null;
let pollTimerId: number | null = null;
let watchedDirHandle: any = null;
const dirFileTimestamps = new Map<string, number>();
const httpHeaderStamps = new Map<string, string>();
const activeBlobUrls = new Map<string, string>();
let toastTimerId: number | null = null;

function formatTimeNow(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

function showLiveToast(msg: string, kind: 'ok' | 'warn' | 'err' = 'ok'): void {
  const el = document.getElementById('liveToast');
  if (!el) return;
  el.textContent = msg;
  el.dataset.kind = kind;
  el.classList.add('show');
  if (toastTimerId !== null) window.clearTimeout(toastTimerId);
  toastTimerId = window.setTimeout(() => el.classList.remove('show'), 3600);
}

function updateAssetStatus(msg: string, tone: 'live' | 'poll' | 'warn' | 'offline' = 'offline'): void {
  const el = document.getElementById('assetStatus');
  if (!el) return;
  el.textContent = msg;
  el.dataset.tone = tone;
}

function warmUpCustomArt(mgr: PixelAssetManager): void {
  const m = mgr.manifest;
  if (!m) return;
  for (const k of Object.keys(m.terrains ?? {})) mgr.getTerrainTexture(k);
  for (const k of Object.keys(m.props ?? {})) mgr.getPropImage(k);
  for (const k of Object.keys(m.landmarks ?? {})) mgr.getLandmarkImage(k);
  for (const k of Object.keys(m.battleBackgrounds ?? {})) mgr.getBattleBackgroundImage(k);
  for (const k of Object.keys(m.battleFx ?? {})) mgr.getBattleFxImage(k);
  mgr.getHdPokemonImage(25, false, 'back');
  mgr.getHdPokemonImage(6, false, 'front');
}

function resolveCacheKeyForFilename(relOrName: string, manifest?: AssetPackManifest | null): string | null {
  const clean = relOrName.replace(/\\/g, '/').replace(/^\/+/, '');
  const lower = clean.toLowerCase();
  const baseName = (lower.split('/').pop() ?? lower).replace(/\.png$/i, '');

  const sections: Array<[string, Record<string, string> | undefined]> = [
    ['terrain', manifest?.terrains],
    ['prop', manifest?.props],
    ['landmark', manifest?.landmarks],
    ['battle_fx', manifest?.battleFx],
    ['battle_bg', manifest?.battleBackgrounds],
    ['char', manifest?.characters],
  ];

  // Exact relative path match first (e.g. "terrains/grass.png" or "props/tall_grass.png")
  for (const [prefix, map] of sections) {
    if (!map) continue;
    for (const [k, v] of Object.entries(map)) {
      const nv = v.replace(/\\/g, '/').replace(/^\/+/, '').toLowerCase();
      if (lower.endsWith('/' + nv) || lower === nv) {
        return `${prefix}:${k}`;
      }
    }
  }

  // Folder hint + stem match
  if (lower.includes('terrain')) return `terrain:${baseName}`;
  if (lower.includes('prop')) return `prop:${baseName}`;
  if (lower.includes('battle_fx') || baseName.startsWith('terrain_') || baseName.startsWith('hazard_')) {
    return `battle_fx:${baseName}`;
  }
  if (lower.includes('battle_bg')) return `battle_bg:${baseName}`;
  if (lower.includes('landmark')) return `landmark:${baseName}`;

  // Stem match across manifest keys (for single PNG drops like `lava.png` or `bfs_cut.png`)
  for (const [prefix, map] of sections) {
    if (map && baseName in map) {
      return `${prefix}:${baseName}`;
    }
  }
  return null;
}

async function applyLiveFileBlob(cacheKey: string, file: File): Promise<boolean> {
  if (!assets) {
    assets = new PixelAssetManager('default', '../apps/client-pc/public/assets/packs');
    assets.setManifest(structuredClone(defaultManifestRaw) as AssetPackManifest);
  }
  const prevUrl = activeBlobUrls.get(cacheKey);
  const blobUrl = URL.createObjectURL(file);
  const img = new Image();
  const loaded = await new Promise<boolean>((resolve) => {
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = blobUrl;
  });
  if (!loaded) {
    URL.revokeObjectURL(blobUrl);
    return false;
  }
  assets.injectCustomImage(cacheKey, img);
  activeBlobUrls.set(cacheKey, blobUrl);
  if (prevUrl) URL.revokeObjectURL(prevUrl);
  return true;
}

async function forceReloadAssets(onlyRelPaths?: string[]): Promise<void> {
  if (!assets) {
    await tryInitAssets();
    return;
  }
  clearTilemapGroundCache();
  const res = await assets.reloadManifestAndArt({
    onlyRelPaths,
    bustToken: Date.now(),
    skipManifestFetch: liveMode === 'file-direct',
  });
  const label =
    onlyRelPaths && onlyRelPaths.length > 0
      ? onlyRelPaths.slice(0, 3).join(', ') + (onlyRelPaths.length > 3 ? ` (+${onlyRelPaths.length - 3})` : '')
      : `${res.reloaded} assets`;
  const modeLabel =
    liveMode === 'sse'
      ? '🟢 Live SSE'
      : liveMode === 'folder'
        ? '📁 Folder Watch'
        : liveMode === 'http-poll'
          ? '🟡 Auto Poll'
          : '📂 File Trực tiếp';
  updateAssetStatus(`${modeLabel} • Cập nhật ${label} (${formatTimeNow()})`, liveMode === 'sse' ? 'live' : 'poll');
  showLiveToast(`Đã nạp lại realtime: ${label}`, 'ok');
}

function connectSse(serverRoot: string): boolean {
  if (typeof EventSource === 'undefined') return false;
  try {
    if (eventSource) {
      eventSource.close();
      eventSource = null;
    }
    const es = new EventSource(`${serverRoot}/__events`);
    eventSource = es;

    es.addEventListener('open', () => {
      liveMode = 'sse';
      updateAssetStatus(`🟢 Live SSE • Tự động cập nhật (${formatTimeNow()})`, 'live');
    });

    es.addEventListener('assets-changed', async (ev: MessageEvent) => {
      if (!autoReloadEnabled) return;
      try {
        const data = JSON.parse(ev.data) as { files?: string[] };
        const files = Array.isArray(data.files) ? data.files : [];
        if (files.length === 0 || files.some((f) => f.endsWith('manifest.json'))) {
          await forceReloadAssets();
        } else {
          await forceReloadAssets(files);
        }
      } catch {
        await forceReloadAssets();
      }
    });

    es.addEventListener('import-status', (ev: MessageEvent) => {
      try {
        const data = JSON.parse(ev.data) as { message?: string; ok?: boolean };
        if (data.message) {
          showLiveToast(data.message, data.ok === false ? 'err' : 'ok');
        }
      } catch {
        // ignore
      }
    });

    es.addEventListener('code-rebuilt', () => {
      if (!autoReloadEnabled) return;
      showLiveToast('Code engine vừa rebuild — đang làm mới trang...', 'ok');
      saveUiStateToSession();
      window.setTimeout(() => location.reload(), 200);
    });

    es.addEventListener('error', () => {
      if (liveMode === 'sse') {
        updateAssetStatus('🟡 Mất kết nối SSE — đang tự kết nối lại...', 'warn');
      }
    });
    return true;
  } catch {
    return false;
  }
}

async function probePreviewServer(): Promise<string | null> {
  const candidates: string[] = [];
  const customParam = new URLSearchParams(location.search).get('server');
  if (customParam) candidates.push(customParam.replace(/\/+$/, ''));
  if (location.protocol !== 'file:') {
    candidates.push(location.origin);
  } else {
    candidates.push('http://127.0.0.1:4175', 'http://localhost:4175');
  }
  for (const root of candidates) {
    try {
      const ctrl = new AbortController();
      const timer = window.setTimeout(() => ctrl.abort(), 500);
      const res = await fetch(`${root}/__health`, { signal: ctrl.signal, cache: 'no-store' });
      window.clearTimeout(timer);
      if (res.ok) return root;
    } catch {
      // try next
    }
  }
  return null;
}

async function pollHttpChanges(): Promise<void> {
  if (!assets || !autoReloadEnabled || liveMode !== 'http-poll') return;
  const m = assets.manifest;
  const targets: string[] = [`${assets.packUrl}/manifest.json`];
  if (m) {
    for (const rel of [
      ...Object.values(m.terrains ?? {}),
      ...Object.values(m.props ?? {}),
      ...Object.values(m.battleFx ?? {}),
      ...Object.values(m.landmarks ?? {}),
    ]) {
      targets.push(`${assets.packUrl}/${rel}`);
    }
  }
  const changedRelPaths: string[] = [];
  await Promise.all(
    targets.map(async (url) => {
      try {
        const res = await fetch(url, { method: 'HEAD', cache: 'no-store' });
        if (!res.ok) return;
        const stamp = `${res.headers.get('etag') ?? ''}|${res.headers.get('last-modified') ?? ''}|${res.headers.get('content-length') ?? ''}`;
        const prev = httpHeaderStamps.get(url);
        httpHeaderStamps.set(url, stamp);
        if (prev && prev !== stamp) {
          const prefix = `${assets!.packUrl}/`;
          changedRelPaths.push(url.startsWith(prefix) ? url.slice(prefix.length) : url);
        }
      } catch {
        // ignore transient network check
      }
    }),
  );
  if (changedRelPaths.length > 0) {
    await forceReloadAssets(changedRelPaths.some((p) => p.endsWith('manifest.json')) ? undefined : changedRelPaths);
  }
}

async function walkDirHandle(
  dirHandle: any,
  prefix: string,
  out: Array<{ relPath: string; handle: any }>,
): Promise<void> {
  for await (const [name, entry] of dirHandle.entries()) {
    const rel = prefix ? `${prefix}/${name}` : name;
    if (entry.kind === 'file') {
      out.push({ relPath: rel, handle: entry });
    } else if (entry.kind === 'directory' && !name.startsWith('.')) {
      await walkDirHandle(entry, rel, out);
    }
  }
}

async function pollWatchedDirectory(): Promise<void> {
  if (!watchedDirHandle || !autoReloadEnabled) return;
  try {
    const entries: Array<{ relPath: string; handle: any }> = [];
    await walkDirHandle(watchedDirHandle, '', entries);
    const updatedNames: string[] = [];

    // Process manifest.json first if modified
    const manifestEntry = entries.find((e) => e.relPath.toLowerCase() === 'manifest.json');
    if (manifestEntry) {
      const mFile: File = await manifestEntry.handle.getFile();
      const prevM = dirFileTimestamps.get('manifest.json');
      if (prevM !== mFile.lastModified) {
        dirFileTimestamps.set('manifest.json', mFile.lastModified);
        try {
          const parsed = JSON.parse(await mFile.text()) as AssetPackManifest;
          if (!assets) assets = new PixelAssetManager('default', '../apps/client-pc/public/assets/packs');
          assets.setManifest(parsed);
        } catch {
          // ignore partial write
        }
      }
    }

    for (const { relPath, handle } of entries) {
      if (!relPath.toLowerCase().endsWith('.png')) continue;
      const file: File = await handle.getFile();
      const prev = dirFileTimestamps.get(relPath);
      if (prev === file.lastModified) continue;
      dirFileTimestamps.set(relPath, file.lastModified);
      const cacheKey = resolveCacheKeyForFilename(relPath, assets?.manifest);
      if (cacheKey) {
        const ok = await applyLiveFileBlob(cacheKey, file);
        if (ok && prev !== undefined) updatedNames.push(relPath);
      }
    }

    if (updatedNames.length > 0) {
      clearTilemapGroundCache();
      updateAssetStatus(`📁 Folder Watch • Đã cập nhật ${updatedNames.slice(0, 2).join(', ')} (${formatTimeNow()})`, 'live');
      showLiveToast(`Folder Watch: nạp lại ${updatedNames.join(', ')}`, 'ok');
    }
  } catch (err) {
    console.warn('[FolderWatch]', err);
  }
}

function startPollingLoop(): void {
  if (pollTimerId !== null) window.clearInterval(pollTimerId);
  pollTimerId = window.setInterval(async () => {
    if (!autoReloadEnabled) return;
    if (watchedDirHandle) {
      await pollWatchedDirectory();
    } else if (liveMode === 'http-poll') {
      await pollHttpChanges();
    } else if (liveMode === 'file-direct') {
      await forceReloadAssets();
    }
  }, 1400);
}

async function tryInitAssets(): Promise<void> {
  // 1. Check if our Live SSE Preview Server (`npm run preview:effects`) is running
  const detectedServer = await probePreviewServer();
  if (detectedServer) {
    liveServerBase = detectedServer;
    const mgr = new PixelAssetManager('default', `${detectedServer}/assets/packs`);
    mgr.pokemonSpritesBasePath = `${detectedServer}/assets/pokemon`;
    mgr.cacheBustToken = Date.now();
    await mgr.loadAll();
    warmUpCustomArt(mgr);
    assets = mgr;
    connectSse(detectedServer);
    const importBtn = document.getElementById('btnRunImport');
    if (importBtn) importBtn.style.display = 'inline-flex';
    return;
  }

  // 2. Fallback to generic HTTP server hosting repo root / client-pc public
  if (location.protocol !== 'file:') {
    const candidates = ['/assets/packs', '../apps/client-pc/public/assets/packs'];
    for (const base of candidates) {
      try {
        const probe = await fetch(`${base}/default/manifest.json`, { cache: 'no-store' });
        if (probe.ok) {
          const mgr = new PixelAssetManager('default', base);
          if (base.startsWith('..')) {
            mgr.pokemonSpritesBasePath = '../apps/client-pc/public/assets/pokemon';
          }
          mgr.cacheBustToken = Date.now();
          await mgr.loadAll();
          warmUpCustomArt(mgr);
          assets = mgr;
          liveMode = 'http-poll';
          await pollHttpChanges(); // baseline HEAD stamps
          startPollingLoop();
          updateAssetStatus(`🟡 HTTP Auto-Poll (1.4s) • ${base}/default`, 'poll');
          return;
        }
      } catch {
        // try next
      }
    }
  }

  // 3. file:// direct mode: load relative PNGs directly with embedded manifest + manual/drop/folder live reload
  const mgr = new PixelAssetManager('default', '../apps/client-pc/public/assets/packs');
  mgr.pokemonSpritesBasePath = '../apps/client-pc/public/assets/pokemon';
  mgr.cacheBustToken = Date.now();
  mgr.setManifest(structuredClone(defaultManifestRaw) as AssetPackManifest);
  warmUpCustomArt(mgr);
  assets = mgr;
  liveMode = 'file-direct';
  autoReloadEnabled = false;
  const chk = document.getElementById('chkAutoLive') as HTMLInputElement | null;
  if (chk) chk.checked = false;
  updateAssetStatus('📂 file:// Trực tiếp • Bấm "Nạp lại" hoặc chạy npm run preview:effects để Auto-Live', 'warn');
}

function setupLiveControls(): void {
  const btnReload = document.getElementById('btnReloadAssets');
  const chkAuto = document.getElementById('chkAutoLive') as HTMLInputElement | null;
  const btnFolder = document.getElementById('btnPickFolder');
  const btnImport = document.getElementById('btnRunImport');
  const fileFallback = document.getElementById('fileInputFallback') as HTMLInputElement | null;
  const dropOverlay = document.getElementById('dropOverlay');

  btnReload?.addEventListener('click', () => {
    void forceReloadAssets();
  });

  chkAuto?.addEventListener('change', () => {
    autoReloadEnabled = chkAuto.checked;
    if (autoReloadEnabled) {
      if (liveMode === 'file-direct') {
        startPollingLoop();
        updateAssetStatus(`📂 file:// Auto-Poll (1.4s) • BẬT (${formatTimeNow()})`, 'poll');
      } else if (liveMode === 'sse') {
        updateAssetStatus(`🟢 Live SSE • BẬT (${formatTimeNow()})`, 'live');
      } else {
        startPollingLoop();
      }
      showLiveToast('Đã bật Auto-Reload realtime', 'ok');
    } else {
      updateAssetStatus('⏸ Đã tạm tắt Auto-Reload (chỉ nạp khi bấm Nạp lại)', 'offline');
      showLiveToast('Đã tạm tắt Auto-Reload', 'warn');
    }
  });

  btnFolder?.addEventListener('click', async () => {
    const winAny = window as any;
    if (typeof winAny.showDirectoryPicker === 'function' && window.isSecureContext) {
      try {
        watchedDirHandle = await winAny.showDirectoryPicker({ mode: 'read' });
        dirFileTimestamps.clear();
        liveMode = 'folder';
        autoReloadEnabled = true;
        if (chkAuto) chkAuto.checked = true;
        await pollWatchedDirectory();
        startPollingLoop();
        updateAssetStatus(`📁 Folder Watch (${watchedDirHandle.name}) • Đang theo dõi`, 'live');
        showLiveToast(`Đang theo dõi realtime thư mục: ${watchedDirHandle.name}`, 'ok');
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }
    fileFallback?.click();
  });

  fileFallback?.addEventListener('change', async () => {
    const files = Array.from(fileFallback.files ?? []);
    if (files.length === 0) return;
    let count = 0;
    const manifestFile = files.find((f) => f.name.toLowerCase() === 'manifest.json');
    if (manifestFile && assets) {
      try {
        assets.setManifest(JSON.parse(await manifestFile.text()) as AssetPackManifest);
      } catch {
        // ignore
      }
    }
    for (const file of files) {
      if (!file.name.toLowerCase().endsWith('.png')) continue;
      const rel = (file as any).webkitRelativePath || file.name;
      const key = resolveCacheKeyForFilename(rel, assets?.manifest);
      if (key && (await applyLiveFileBlob(key, file))) count++;
    }
    clearTilemapGroundCache();
    showLiveToast(`Đã nạp ${count} file ảnh từ ổ đĩa`, 'ok');
    updateAssetStatus(`📁 Đã nạp ${count} ảnh (${formatTimeNow()})`, 'live');
    fileFallback.value = '';
  });

  btnImport?.addEventListener('click', async () => {
    if (!liveServerBase) return;
    btnImport.setAttribute('disabled', 'true');
    showLiveToast('Đang chạy npm run import:art...', 'ok');
    try {
      const res = await fetch(`${liveServerBase}/__api/run-import`, { method: 'POST' });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      showLiveToast(data.message ?? (data.ok ? 'import:art hoàn tất!' : 'import:art lỗi!'), data.ok ? 'ok' : 'err');
      if (data.ok) await forceReloadAssets();
    } catch (err) {
      showLiveToast(`Không gọi được import:art: ${String(err)}`, 'err');
    } finally {
      btnImport.removeAttribute('disabled');
    }
  });

  // Global Drag & Drop for instant PNG/folder preview
  let dragDepth = 0;
  window.addEventListener('dragenter', (e) => {
    e.preventDefault();
    dragDepth++;
    dropOverlay?.classList.add('active');
  });
  window.addEventListener('dragover', (e) => {
    e.preventDefault();
  });
  window.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) dropOverlay?.classList.remove('active');
  });
  window.addEventListener('drop', async (e) => {
    e.preventDefault();
    dragDepth = 0;
    dropOverlay?.classList.remove('active');
    const items = Array.from(e.dataTransfer?.items ?? []);
    const collected: Array<{ file: File; rel: string }> = [];

    const readEntry = async (entry: any, prefix: string): Promise<void> => {
      if (!entry) return;
      if (entry.isFile) {
        const file = await new Promise<File>((resolve) => entry.file(resolve));
        collected.push({ file, rel: prefix ? `${prefix}/${file.name}` : file.name });
      } else if (entry.isDirectory) {
        const reader = entry.createReader();
        const children = await new Promise<any[]>((resolve) => reader.readEntries(resolve));
        for (const ch of children) {
          await readEntry(ch, prefix ? `${prefix}/${entry.name}` : entry.name);
        }
      }
    };

    for (const item of items) {
      const entry = (item as any).webkitGetAsEntry?.();
      if (entry) {
        await readEntry(entry, '');
      } else {
        const f = item.getAsFile();
        if (f) collected.push({ file: f, rel: f.name });
      }
    }

    if (collected.length === 0) return;
    let applied = 0;
    const names: string[] = [];
    for (const { file, rel } of collected) {
      if (!file.name.toLowerCase().endsWith('.png')) continue;
      const cacheKey = resolveCacheKeyForFilename(rel, assets?.manifest);
      if (cacheKey && (await applyLiveFileBlob(cacheKey, file))) {
        applied++;
        names.push(cacheKey);
      }
    }
    if (applied > 0) {
      clearTilemapGroundCache();
      updateAssetStatus(`📥 Kéo thả • Đã thay ${names.slice(0, 2).join(', ')} (${formatTimeNow()})`, 'live');
      showLiveToast(`Đã thay ${applied} asset ngay lập tức: ${names.slice(0, 3).join(', ')}`, 'ok');
    } else {
      showLiveToast('Không khớp tên asset (vd: grass.png, lava.png, bfs_cut.png, terrain_electric.png)', 'warn');
    }
  });
}

function saveUiStateToSession(): void {
  try {
    sessionStorage.setItem(
      'map_preview_state',
      JSON.stringify({
        tab: activeTab,
        biome: (document.getElementById('sbBiomeFilter') as HTMLSelectElement | null)?.value,
        zone: (document.getElementById('sbZone') as HTMLSelectElement | null)?.value,
        period: (document.getElementById('sbPeriod') as HTMLSelectElement | null)?.value,
        weather: (document.getElementById('sbWeather') as HTMLSelectElement | null)?.value,
        terrain: (document.getElementById('sbTerrain') as HTMLSelectElement | null)?.value,
      }),
    );
  } catch {
    // ignore
  }
}

function restoreUiStateFromSession(): void {
  try {
    const raw = sessionStorage.getItem('map_preview_state');
    if (!raw) return;
    sessionStorage.removeItem('map_preview_state');
    const st = JSON.parse(raw) as Record<string, string>;
    if (st.tab) {
      const btn = document.querySelector<HTMLButtonElement>(`.tab-btn[data-tab="${st.tab}"]`);
      btn?.click();
    }
    const triggerSelect = (id: string, val?: string) => {
      const el = document.getElementById(id) as HTMLSelectElement | null;
      if (el && val && Array.from(el.options).some((o) => o.value === val)) {
        el.value = val;
        el.dispatchEvent(new Event('change'));
      }
    };
    triggerSelect('sbBiomeFilter', st.biome);
    triggerSelect('sbZone', st.zone);
    triggerSelect('sbPeriod', st.period);
    triggerSelect('sbWeather', st.weather);
    triggerSelect('sbTerrain', st.terrain);
  } catch {
    // ignore
  }
}

// Helper: make unique custom tilemaps so staticGroundCache never collides
let customCounter = 0;
function makeCustomMap(w: number, h: number, biome: MapZoneDef['biome'], baseGround: TileIdValue): ZoneTilemap {
  customCounter++;
  const ground: TileIdValue[][] = [];
  const decor: TileIdValue[][] = [];
  const collision: boolean[][] = [];
  const encounter: boolean[][] = [];
  for (let y = 0; y < h; y++) {
    ground.push(new Array(w).fill(baseGround));
    decor.push(new Array(w).fill(TileId.NONE));
    collision.push(new Array(w).fill(false));
    encounter.push(new Array(w).fill(false));
  }
  return {
    zoneId: `preview_custom_${customCounter}`,
    region: 'kanto',
    biome,
    accentColor: '#F59E0B',
    width: w,
    height: h,
    spawnX: Math.floor(w / 2),
    spawnY: Math.floor(h / 2),
    ground,
    decor,
    collision,
    encounter,
    portals: [],
    obstacles: [],
    obstacleMap: new Map(),
    buildings: [],
    lightSources: [],
    seed: 100 + customCounter,
  };
}

function makeBattleSnap(
  terrain: TerrainType,
  weather: WeatherType,
  hazards: {
    stealth_rock: boolean;
    spikes: number;
    toxic_spikes: number;
    sticky_web: boolean;
    reflect_turns: number;
    light_screen_turns: number;
    aurora_veil_turns: number;
    tailwind_turns: number;
  }
): BattleSnapshot {
  return {
    battle_id: 'preview',
    mode: 'WILD',
    turn: 2,
    status: 'ACTIVE',
    pvp_firewall_active: false,
    normalized_lv50: false,
    can_catch: true,
    can_run: true,
    can_mega: false,
    mega_used: false,
    opponent_name: 'Charizard',
    opponent_party_remaining: 1,
    weather,
    weather_turns: weather === 'clear' ? 0 : 4,
    terrain,
    terrain_turns: terrain === 'none' ? 0 : 4,
    player_hazards: { ...hazards },
    opponent_hazards: { ...hazards },
    player_active: {
      uid: 'p1',
      species_id: 25,
      name: 'Pikachu',
      level: 50,
      types: ['electric'],
      current_hp: 140,
      max_hp: 140,
      status: 'none',
      is_shiny: false,
      is_alpha: false,
      stages: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, eva: 0 },
      moves: [],
    },
    opponent_active: {
      uid: 'o1',
      species_id: 6,
      name: 'Charizard',
      level: 50,
      types: ['fire', 'flying'],
      current_hp: 185,
      max_hp: 185,
      status: 'none',
      is_shiny: false,
      is_alpha: false,
      stages: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, eva: 0 },
      moves: [],
    },
    player_party_summary: [],
    logs: [],
  };
}

// Active animated canvas registry (only animates canvases currently in the active visible tab!)
interface LiveCanvasJob {
  canvas: HTMLCanvasElement;
  tab: string;
  render: (timeMs: number) => void;
}
const liveJobs: LiveCanvasJob[] = [];
let activeTab = 'sandbox';
let animPaused = false;
let animOffsetMs = 0;

function registerLiveCanvas(tab: string, canvas: HTMLCanvasElement, render: (timeMs: number) => void) {
  liveJobs.push({ tab, canvas, render });
  render(performance.now());
}

// Sandbox State
const sandboxState = {
  zoneId: ZONES.find((z) => z.id === 'pallet_town')?.id ?? ZONES[0].id,
  period: 'DAY_10_18' as TimePeriod,
  weather: 'clear' as WeatherType,
  lowPower: false,
  eclipseTint: false,
  terrain: 'none' as TerrainType,
  camTileX: 0,
  camTileY: 0,
  stepFx: true,
  hazards: {
    stealth_rock: false,
    spikes: 0,
    toxic_spikes: 0,
    sticky_web: false,
    reflect_turns: 0,
    light_screen_turns: 0,
    aurora_veil_turns: 0,
    tailwind_turns: 0,
  },
};

let sandboxTilemap: ZoneTilemap | null = null;
function rebuildSandboxTilemap() {
  const z = ZONES.find((item) => item.id === sandboxState.zoneId) ?? ZONES[0];
  const tm = buildZoneTilemap(z, []);
  // Ensure sample lamps exist for night preview if none
  if (tm.lightSources.length === 0) {
    tm.lightSources.push({
      x: tm.spawnX + 0.5,
      y: Math.max(1, tm.spawnY - 1),
      color: '#FFD27D',
      radius: 44,
      intensity: 1.0,
    });
  }
  sandboxTilemap = tm;
  sandboxState.camTileX = Math.max(0, Math.min(tm.width - 15, tm.spawnX - 7));
  sandboxState.camTileY = Math.max(0, Math.min(tm.height - 9, tm.spawnY - 4));
  const infoEl = document.getElementById('sandboxZoneInfo');
  if (infoEl) {
    const obsText = z.obstacles.length > 0 ? z.obstacles.map((o) => `${o.bfs_id} (${o.x},${o.y})`).join(', ') : 'Không có';
    infoEl.innerHTML = `
      <b>${z.name_vi}</b> (<code>${z.id}</code>) • Vùng: <code>${z.region}</code> • Biome: <span class="pill">${z.biome}</span><br/>
      Kích thước: <code>${z.width}×${z.height}</code> • Portals: <code>${z.portals.length}</code> • Nguồn sáng: <code>${tm.lightSources.length}</code> • Vật cản BFS: <code>${obsText}</code>
    `;
  }
}

function setupSandboxTab() {
  const zoneSel = document.getElementById('sbZone') as HTMLSelectElement;
  const biomeFilter = document.getElementById('sbBiomeFilter') as HTMLSelectElement;

  const populateZones = (biomeVal: string) => {
    const filtered = biomeVal === 'ALL' ? ZONES : ZONES.filter((z) => z.biome === biomeVal);
    zoneSel.innerHTML = '';
    for (const z of filtered) {
      const opt = document.createElement('option');
      opt.value = z.id;
      opt.textContent = `[${z.region.toUpperCase()}] ${z.name_vi} (${z.id}) — ${z.biome}`;
      zoneSel.appendChild(opt);
    }
    if (filtered.some((z) => z.id === sandboxState.zoneId)) {
      zoneSel.value = sandboxState.zoneId;
    } else if (filtered.length > 0) {
      sandboxState.zoneId = filtered[0].id;
      zoneSel.value = filtered[0].id;
    }
    rebuildSandboxTilemap();
  };

  biomeFilter.innerHTML = '<option value="ALL">Tất cả 17 Biomes (216 Zones)</option>';
  for (const b of BIOMES) {
    const count = ZONES.filter((z) => z.biome === b).length;
    const opt = document.createElement('option');
    opt.value = b;
    opt.textContent = `${b} (${count} zones)`;
    biomeFilter.appendChild(opt);
  }
  populateZones('ALL');

  biomeFilter.addEventListener('change', () => populateZones(biomeFilter.value));
  zoneSel.addEventListener('change', () => {
    sandboxState.zoneId = zoneSel.value;
    rebuildSandboxTilemap();
  });

  const periodSel = document.getElementById('sbPeriod') as HTMLSelectElement;
  for (const p of TIME_PERIODS) {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = `${p.id} — ${p.label}`;
    periodSel.appendChild(opt);
  }
  periodSel.value = sandboxState.period;
  periodSel.addEventListener('change', () => {
    sandboxState.period = periodSel.value as TimePeriod;
  });

  const weatherSel = document.getElementById('sbWeather') as HTMLSelectElement;
  for (const w of WEATHERS) {
    const opt = document.createElement('option');
    opt.value = w.id;
    opt.textContent = `${w.id} — ${w.name}`;
    weatherSel.appendChild(opt);
  }
  weatherSel.value = sandboxState.weather;
  weatherSel.addEventListener('change', () => {
    sandboxState.weather = weatherSel.value as WeatherType;
  });

  const terrainSel = document.getElementById('sbTerrain') as HTMLSelectElement;
  for (const t of TERRAINS) {
    const opt = document.createElement('option');
    opt.value = t.id;
    opt.textContent = t.name;
    terrainSel.appendChild(opt);
  }
  terrainSel.value = sandboxState.terrain;
  terrainSel.addEventListener('change', () => {
    sandboxState.terrain = terrainSel.value as TerrainType;
  });

  const bindCheck = (id: string, cb: (checked: boolean) => void) => {
    const el = document.getElementById(id) as HTMLInputElement;
    el.addEventListener('change', () => cb(el.checked));
  };
  bindCheck('sbLowPower', (v) => (sandboxState.lowPower = v));
  bindCheck('sbEclipse', (v) => (sandboxState.eclipseTint = v));
  bindCheck('sbStealthRock', (v) => (sandboxState.hazards.stealth_rock = v));
  bindCheck('sbStickyWeb', (v) => (sandboxState.hazards.sticky_web = v));
  bindCheck('sbReflect', (v) => (sandboxState.hazards.reflect_turns = v ? 4 : 0));
  bindCheck('sbLightScreen', (v) => (sandboxState.hazards.light_screen_turns = v ? 4 : 0));
  bindCheck('sbAuroraVeil', (v) => (sandboxState.hazards.aurora_veil_turns = v ? 4 : 0));

  (document.getElementById('sbSpikes') as HTMLSelectElement).addEventListener('change', (e) => {
    sandboxState.hazards.spikes = Number((e.target as HTMLSelectElement).value);
  });
  (document.getElementById('sbToxicSpikes') as HTMLSelectElement).addEventListener('change', (e) => {
    sandboxState.hazards.toxic_spikes = Number((e.target as HTMLSelectElement).value);
  });

  // Camera pan buttons
  const pan = (dx: number, dy: number) => {
    if (!sandboxTilemap) return;
    sandboxState.camTileX = Math.max(0, Math.min(Math.max(0, sandboxTilemap.width - 15), sandboxState.camTileX + dx));
    sandboxState.camTileY = Math.max(0, Math.min(Math.max(0, sandboxTilemap.height - 9), sandboxState.camTileY + dy));
  };
  document.getElementById('camLeft')?.addEventListener('click', () => pan(-3, 0));
  document.getElementById('camRight')?.addEventListener('click', () => pan(3, 0));
  document.getElementById('camUp')?.addEventListener('click', () => pan(0, -3));
  document.getElementById('camDown')?.addEventListener('click', () => pan(0, 3));
  document.getElementById('camReset')?.addEventListener('click', () => {
    if (!sandboxTilemap) return;
    sandboxState.camTileX = Math.max(0, Math.min(sandboxTilemap.width - 15, sandboxTilemap.spawnX - 7));
    sandboxState.camTileY = Math.max(0, Math.min(sandboxTilemap.height - 9, sandboxTilemap.spawnY - 4));
  });

  // Overworld Sandbox Canvas (480x270 scaled 2x -> 960x540 CSS responsive)
  const owCanvas = document.getElementById('sbOverworldCanvas') as HTMLCanvasElement;
  owCanvas.width = 480;
  owCanvas.height = 270;
  const owCtx = owCanvas.getContext('2d')!;
  registerLiveCanvas('sandbox', owCanvas, (t) => {
    if (!sandboxTilemap) return;
    const viewW = 240;
    const viewH = 135;
    const camX = sandboxState.camTileX * 16;
    const camY = sandboxState.camTileY * 16;
    owCtx.save();
    owCtx.setTransform(2, 0, 0, 2, 0, 0);
    owCtx.imageSmoothingEnabled = false;
    owCtx.fillStyle = '#0B1120';
    owCtx.fillRect(0, 0, viewW, viewH);
    renderTilemapGround(owCtx, sandboxTilemap, assets, camX, camY, viewW, viewH, t);
    renderTilemapDecorAndEntities(owCtx, sandboxTilemap, assets, camX, camY, viewW, viewH, t, []);
    drawLightingAndWeather(
      owCtx,
      viewW,
      viewH,
      { period: sandboxState.period, weather: sandboxState.weather },
      t,
      sandboxState.lowPower,
      {
        lightSources: sandboxTilemap.lightSources,
        cameraX: camX,
        cameraY: camY,
        tileSize: 16,
      }
    );
    if (sandboxState.eclipseTint) {
      owCtx.fillStyle = 'rgba(139, 26, 72, 0.24)';
      owCtx.fillRect(0, 0, viewW, viewH);
    }
    owCtx.restore();
  });

  // Battle Sandbox Canvas
  const btCanvas = document.getElementById('sbBattleCanvas') as HTMLCanvasElement;
  btCanvas.width = 960;
  btCanvas.height = 540;
  const btCtx = btCanvas.getContext('2d')!;
  const br = new PixelBattleRenderer({ assets, biome: 'town', timePeriod: 'DAY_10_18', showHud: false });
  br.attach(btCanvas);
  registerLiveCanvas('sandbox', btCanvas, (t) => {
    if (!sandboxTilemap) return;
    br.setAssets(assets);
    br.setBiome(sandboxTilemap.biome);
    br.setTimePeriod(sandboxState.period);
    br.setLowPowerMode(sandboxState.lowPower);
    br.setSnapshot(makeBattleSnap(sandboxState.terrain, sandboxState.weather, sandboxState.hazards), t);
    br.render(btCtx, t);
  });
}

function setupWeatherDayNightTab() {
  const weatherGrid = document.getElementById('weatherCards')!;
  const townZone = ZONES.find((z) => z.id === 'pallet_town') ?? ZONES[0];
  const townMap = buildZoneTilemap(townZone, []);
  const cxTile = Math.max(4, Math.min(townMap.width - 5, townMap.spawnX));
  const cyTile = Math.max(4, Math.min(townMap.height - 5, townMap.spawnY));
  if (townMap.decor[cyTile - 1]?.[cxTile - 2] === TileId.NONE) {
    townMap.decor[cyTile - 1][cxTile - 2] = TileId.LAMP_POST;
    townMap.lightSources.push({ x: cxTile - 1.5, y: cyTile - 0.75, color: '#FFD27D', radius: 42, intensity: 1.0 });
  }
  const viewW = 208;
  const viewH = 128;
  const camX = Math.max(0, Math.min(townMap.width * 16 - viewW, cxTile * 16 - viewW / 2));
  const camY = Math.max(0, Math.min(townMap.height * 16 - viewH, cyTile * 16 - viewH / 2));

  for (const w of WEATHERS) {
    const card = document.createElement('div');
    card.className = 'card';
    const c = document.createElement('canvas');
    c.width = viewW * 2;
    c.height = viewH * 2;
    const ctx = c.getContext('2d')!;
    const countNormal = getWeatherParticleCount(w.id, false);
    const countLow = getWeatherParticleCount(w.id, true);

    card.appendChild(c);
    card.insertAdjacentHTML(
      'beforeend',
      `<div class="card-body">
        <div class="card-top"><b>${w.name}</b><span class="badge">${w.badge}</span></div>
        <div class="meta">ID: <code>${w.id}</code> • Hạt: <code>${countNormal}</code> (LowPower: <code>${countLow}</code>)</div>
        <p>${w.battleDesc}</p>
      </div>`
    );
    weatherGrid.appendChild(card);

    registerLiveCanvas('weather', c, (t) => {
      ctx.save();
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.fillStyle = '#0B1120';
      ctx.fillRect(0, 0, viewW, viewH);
      renderTilemapGround(ctx, townMap, assets, camX, camY, viewW, viewH, t);
      renderTilemapDecorAndEntities(ctx, townMap, assets, camX, camY, viewW, viewH, t, []);
      drawLightingAndWeather(
        ctx,
        viewW,
        viewH,
        { period: w.id === 'heavy_fog' ? 'DUSK_18_20' : 'DAY_10_18', weather: w.id },
        t,
        false,
        { lightSources: townMap.lightSources, cameraX: camX, cameraY: camY, tileSize: 16 }
      );
      ctx.restore();
    });
  }

  const timeGrid = document.getElementById('timeCards')!;
  for (const p of TIME_PERIODS) {
    const cfg = getTimeLightingConfig(p.id);
    const card = document.createElement('div');
    card.className = 'card';
    const c = document.createElement('canvas');
    c.width = viewW * 2;
    c.height = viewH * 2;
    const ctx = c.getContext('2d')!;
    card.appendChild(c);
    card.insertAdjacentHTML(
      'beforeend',
      `<div class="card-body">
        <div class="card-top"><b>${p.label}</b><span class="badge">${p.realTime}</span></div>
        <div class="meta">ID: <code>${p.id}</code> • Darkness: <code>${cfg.darknessAlpha}</code> • Đèn: <code>${Math.round(cfg.lampIntensity * 100)}%</code></div>
        <p>${p.desc}</p>
      </div>`
    );
    timeGrid.appendChild(card);

    registerLiveCanvas('weather', c, (t) => {
      ctx.save();
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.fillStyle = '#0B1120';
      ctx.fillRect(0, 0, viewW, viewH);
      renderTilemapGround(ctx, townMap, assets, camX, camY, viewW, viewH, t);
      renderTilemapDecorAndEntities(ctx, townMap, assets, camX, camY, viewW, viewH, t, []);
      drawLightingAndWeather(ctx, viewW, viewH, { period: p.id, weather: 'clear' }, t, false, {
        lightSources: townMap.lightSources,
        cameraX: camX,
        cameraY: camY,
        tileSize: 16,
      });
      ctx.restore();
    });
  }

  const weBody = document.getElementById('worldEventsBody')!;
  weBody.innerHTML = WORLD_EVENTS.map(
    (ev) => `<tr><td><code>${ev.id}</code></td><td><b>${ev.name}</b></td><td>${ev.schedule}</td><td>${ev.areas}</td><td>${ev.effect}</td></tr>`
  ).join('');
}

function setupTilesTab() {
  const grid = document.getElementById('tilesCards')!;
  const items: Array<{
    title: string;
    code: string;
    desc: string;
    make: () => ZoneTilemap;
    overlay?: (c: CanvasRenderingContext2D, t: number) => void;
  }> = [
    {
      title: 'WATER & DEEP_WATER (Bờ uốn lượn)',
      code: 'TileId.WATER (4) / DEEP_WATER (5)',
      desc: 'Hồ nước bo tròn 8 hướng cả góc lồi & lõm, bọt sóng dao động.',
      make: () => {
        const m = makeCustomMap(6, 5, 'island', TileId.GRASS);
        // Organic L/bay lagoon showcasing convex + concave shorelines
        const waterCoords: Array<[number, number]> = [
          [1, 1], [2, 1], [3, 1],
          [1, 2], [2, 2], [3, 2], [4, 2],
          [2, 3], [3, 3], [4, 3],
        ];
        for (const [x, y] of waterCoords) m.ground[y][x] = TileId.WATER;
        m.ground[2][2] = TileId.DEEP_WATER;
        m.ground[2][3] = TileId.DEEP_WATER;
        return m;
      },
    },
    {
      title: 'Đường mòn Bo góc L/S & Đường phố',
      code: 'DIRT_PATH (2) / STONE_PATH (3)',
      desc: 'Khúc cua chữ L & đường cong uốn mượt cả mép trong lẫn ngoài.',
      make: () => {
        const m = makeCustomMap(6, 5, 'route', TileId.GRASS);
        const dirt: Array<[number, number]> = [[1, 3], [1, 2], [2, 2], [2, 1], [3, 1]];
        for (const [x, y] of dirt) m.ground[y][x] = TileId.DIRT_PATH;
        m.ground[3][4] = TileId.STONE_PATH;
        m.ground[3][5] = TileId.STONE_PATH;
        m.ground[2][4] = TileId.STONE_PATH;
        return m;
      },
    },
    {
      title: 'SWAMP_WATER & SWAMP_TREE',
      code: 'TileId.SWAMP_WATER (18) / SWAMP_TREE (81)',
      desc: 'Đầm lầy uốn khúc bo rêu & cây liễu rủ.',
      make: () => {
        const m = makeCustomMap(6, 5, 'swamp', TileId.GRASS_ALT);
        const swamp: Array<[number, number]> = [
          [1, 1], [2, 1],
          [1, 2], [2, 2], [3, 2],
          [2, 3], [3, 3], [4, 3],
        ];
        for (const [x, y] of swamp) m.ground[y][x] = TileId.SWAMP_WATER;
        m.decor[1][4] = TileId.SWAMP_TREE;
        m.decor[3][1] = TileId.SWAMP_TREE;
        return m;
      },
    },
    {
      title: 'TALL_GRASS + Hạt lá (leaf)',
      code: 'TileId.TALL_GRASS (15)',
      desc: 'Cỏ cao đung đưa theo gió; bước vào bắn 2–3 hạt lá xanh.',
      make: () => {
        const m = makeCustomMap(6, 5, 'route', TileId.GRASS);
        for (let y = 1; y <= 3; y++) for (let x = 1; x <= 4; x++) m.ground[y][x] = TileId.TALL_GRASS;
        return m;
      },
      overlay: (c, t) => {
        const phase = (t % 900) / 900;
        for (let i = 0; i < 3; i++) {
          const lx = 48 + (i - 1) * 14 * phase;
          const ly = 44 - 16 * phase + 24 * phase * phase;
          c.globalAlpha = 1 - phase;
          c.fillStyle = i % 2 === 0 ? '#6BD151' : '#C7F9A3';
          c.beginPath();
          c.ellipse(lx, ly, 2.2, 1.2, phase * 4 + i, 0, Math.PI * 2);
          c.fill();
        }
        c.globalAlpha = 1;
      },
    },
    {
      title: 'FLOWERS (Hoa đung đưa)',
      code: 'TileId.FLOWERS (16)',
      desc: 'Cánh hoa đồng cỏ dao động nhẹ theo nhịp gió.',
      make: () => {
        const m = makeCustomMap(6, 5, 'town', TileId.GRASS);
        m.ground[1][2] = TileId.FLOWERS;
        m.ground[2][2] = TileId.FLOWERS;
        m.ground[2][3] = TileId.FLOWERS;
        m.ground[3][3] = TileId.FLOWERS;
        return m;
      },
    },
    {
      title: 'SAND + Hạt bụi cát (dust)',
      code: 'TileId.SAND (6)',
      desc: 'Bãi cát + cây xương rồng/cọ; bước chân tạo hạt bụi cát.',
      make: () => {
        const m = makeCustomMap(6, 5, 'desert', TileId.SAND);
        m.decor[1][1] = TileId.DESERT_CACTUS;
        m.decor[1][4] = TileId.PALM_TREE;
        return m;
      },
      overlay: (c, t) => {
        const phase = (t % 700) / 700;
        c.globalAlpha = 1 - phase;
        c.fillStyle = '#E5CA98';
        c.beginPath();
        c.arc(48 + phase * 6, 54 - phase * 6, 2, 0, Math.PI * 2);
        c.fill();
        c.globalAlpha = 1;
      },
    },
    {
      title: 'LAVA (Mạch dung nham bo cong)',
      code: 'TileId.LAVA (9)',
      desc: 'Dung nham uốn cong quanh nền núi lửa + phát sáng cam #FF6B35.',
      make: () => {
        const m = makeCustomMap(6, 5, 'volcano', TileId.VOLCANO_FLOOR);
        const lavaPts: Array<[number, number]> = [
          [1, 1], [2, 1], [3, 1],
          [2, 2], [3, 2], [4, 2],
          [3, 3], [4, 3],
        ];
        for (const [x, y] of lavaPts) m.ground[y][x] = TileId.LAVA;
        m.decor[3][1] = TileId.VOLCANO_ROCK;
        m.lightSources.push({ x: 3, y: 2.5, color: '#FF6B35', radius: 48, intensity: 1.1 });
        return m;
      },
    },
    {
      title: 'ULTRA_FLOOR & ULTRA_CRYSTAL',
      code: 'TileId.ULTRA_FLOOR (21) / CRYSTAL (86)',
      desc: 'Sàn không gian tím & tinh thể phát sáng nhấp nháy.',
      make: () => {
        const m = makeCustomMap(6, 5, 'ultra_space', TileId.ULTRA_FLOOR);
        m.decor[1][2] = TileId.ULTRA_CRYSTAL;
        m.decor[2][4] = TileId.ULTRA_CRYSTAL;
        return m;
      },
    },
    {
      title: 'ZERO_FLOOR & ZERO_CRYSTAL',
      code: 'TileId.ZERO_FLOOR (22) / CRYSTAL (87)',
      desc: 'Sàn tinh thể Area Zero & pha lê phát sáng cyan.',
      make: () => {
        const m = makeCustomMap(6, 5, 'area_zero', TileId.ZERO_FLOOR);
        m.decor[1][2] = TileId.ZERO_CRYSTAL;
        m.decor[2][4] = TileId.ZERO_CRYSTAL;
        m.lightSources.push({ x: 3, y: 2.5, color: '#67E8F9', radius: 42, intensity: 0.9 });
        return m;
      },
    },
    {
      title: 'PORTAL_MAT (Cổng chuyển Map)',
      code: 'TileId.PORTAL_MAT (46)',
      desc: 'Vòng sáng cyan-vàng nhấp nháy + mũi tên hướng ra cửa.',
      make: () => {
        const m = makeCustomMap(6, 5, 'route', TileId.DIRT_PATH);
        m.decor[0][2] = TileId.PORTAL_MAT;
        m.decor[4][3] = TileId.PORTAL_MAT;
        m.decor[2][0] = TileId.PORTAL_MAT;
        m.decor[2][5] = TileId.PORTAL_MAT;
        return m;
      },
    },
    {
      title: 'Tap-to-Move A* Path Overlay',
      code: 'drawTapPathOverlay()',
      desc: 'Chuỗi chấm dẫn đường + vòng tròn vàng nhấp nháy tại điểm đích.',
      make: () => makeCustomMap(6, 5, 'town', TileId.STONE_PATH),
      overlay: (c, t) => {
        const pulse = 0.5 + 0.35 * Math.sin(t * 0.009);
        const path = [{ x: 1, y: 3 }, { x: 2, y: 3 }, { x: 2, y: 2 }, { x: 3, y: 2 }, { x: 4, y: 2 }];
        for (let i = 0; i < path.length; i++) {
          const cx = path[i].x * 16 + 8;
          const cy = path[i].y * 16 + 8;
          if (i === path.length - 1) {
            c.strokeStyle = `rgba(245, 183, 49, ${pulse + 0.18})`;
            c.lineWidth = 1.4;
            c.beginPath();
            c.arc(cx, cy, 4.5 + pulse * 1.5, 0, Math.PI * 2);
            c.stroke();
            c.fillStyle = `rgba(250, 244, 228, ${pulse})`;
            c.beginPath();
            c.arc(cx, cy, 2, 0, Math.PI * 2);
            c.fill();
          } else {
            c.fillStyle = 'rgba(250, 244, 228, 0.72)';
            c.beginPath();
            c.arc(cx, cy, 1.3, 0, Math.PI * 2);
            c.fill();
          }
        }
      },
    },
    {
      title: 'TREE, PINE_TREE, SIGN, FENCE, BUSH, STATUE',
      code: 'Decor Props (33..45)',
      desc: 'Cây đung đưa gió + biển báo, hàng rào, bụi cây, tượng Gym.',
      make: () => {
        const m = makeCustomMap(6, 5, 'town', TileId.GRASS);
        m.decor[1][1] = TileId.TREE;
        m.decor[1][4] = TileId.PINE_TREE;
        m.decor[3][1] = TileId.SIGN;
        m.decor[3][2] = TileId.FENCE;
        m.decor[3][3] = TileId.BUSH;
        m.decor[3][4] = TileId.STATUE;
        return m;
      },
    },
    {
      title: 'ICE_PILLAR, RUINS_PILLAR, CANYON, METRO',
      code: 'Biome Props (42, 82..85)',
      desc: 'Cột băng, trụ tàn tích rêu, đá hẻm núi & đèn đô thị.',
      make: () => {
        const m = makeCustomMap(6, 5, 'ruins', TileId.RUINS_FLOOR);
        m.decor[1][1] = TileId.ICE_PILLAR;
        m.decor[1][3] = TileId.RUINS_PILLAR;
        m.decor[3][2] = TileId.CANYON_ROCK;
        m.decor[3][4] = TileId.METRO_LAMP;
        return m;
      },
    },
  ];

  for (const item of items) {
    const map = item.make();
    const card = document.createElement('div');
    card.className = 'card';
    const c = document.createElement('canvas');
    c.width = 6 * 16 * 3;
    c.height = 5 * 16 * 3;
    const ctx = c.getContext('2d')!;
    card.appendChild(c);
    card.insertAdjacentHTML(
      'beforeend',
      `<div class="card-body">
        <div class="card-top"><b>${item.title}</b></div>
        <div class="meta"><code>${item.code}</code></div>
        <p>${item.desc}</p>
      </div>`
    );
    grid.appendChild(card);

    registerLiveCanvas('tiles', c, (t) => {
      ctx.save();
      ctx.setTransform(3, 0, 0, 3, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#0B1120';
      ctx.fillRect(0, 0, 96, 80);
      renderTilemapGround(ctx, map, assets, 0, 0, 96, 80, t);
      renderTilemapDecorAndEntities(ctx, map, assets, 0, 0, 96, 80, t, []);
      if (item.overlay) item.overlay(ctx, t);
      ctx.restore();
    });
  }
}

function setupBfsTab() {
  const grid = document.getElementById('bfsCards')!;
  const tileForBfs: Record<BFSId, { tile: TileIdValue; ground: TileIdValue; biome: MapZoneDef['biome']; period: TimePeriod }> = {
    'BFS-01': { tile: TileId.BFS_CUT, ground: TileId.GRASS, biome: 'forest', period: 'DAY_10_18' },
    'BFS-02': { tile: TileId.BFS_FLASH, ground: TileId.CAVE_FLOOR, biome: 'cave', period: 'NIGHT_20_06' },
    'BFS-03': { tile: TileId.BFS_ROCK_SMASH, ground: TileId.CAVE_FLOOR, biome: 'canyon', period: 'DAY_10_18' },
    'BFS-04': { tile: TileId.BFS_FLY_PAD, ground: TileId.PLAZA_TILE, biome: 'town', period: 'DAY_10_18' },
    'BFS-05': { tile: TileId.BFS_SURF_EDGE, ground: TileId.WATER, biome: 'water', period: 'DAY_10_18' },
    'BFS-06': { tile: TileId.BFS_STRENGTH, ground: TileId.CAVE_FLOOR, biome: 'cave', period: 'DAY_10_18' },
    'BFS-07': { tile: TileId.BFS_WATERFALL, ground: TileId.WATER, biome: 'water', period: 'DAY_10_18' },
    'BFS-08': { tile: TileId.BFS_DIVE_WHIRLPOOL, ground: TileId.DEEP_WATER, biome: 'water', period: 'DAY_10_18' },
  };

  for (const bfs of BFS_LIST) {
    const spec = tileForBfs[bfs.id];
    const m = makeCustomMap(5, 4, spec.biome, spec.ground);
    if (bfs.id === 'BFS-05') {
      for (let x = 0; x < 5; x++) {
        m.ground[0][x] = TileId.SAND;
        m.ground[1][x] = TileId.SAND;
      }
    }
    if (bfs.id === 'BFS-01') {
      m.decor[1][1] = TileId.TREE;
      m.decor[1][3] = TileId.TREE;
    }
    if (bfs.id === 'BFS-02') {
      m.lightSources.push({ x: 2.5, y: 2.5, color: '#FEF08A', radius: 38, intensity: 1.0 });
    }
    m.decor[2][2] = spec.tile;

    const zonesWithBfs = ZONES.filter((z) => z.obstacles.some((o) => o.bfs_id === bfs.id));
    const zonesListStr =
      zonesWithBfs.length > 0
        ? zonesWithBfs.slice(0, 6).map((z) => z.id).join(', ') + (zonesWithBfs.length > 6 ? ` (+${zonesWithBfs.length - 6})` : '')
        : 'Chưa gắn trực tiếp trên world_maps.json';

    const card = document.createElement('div');
    card.className = 'card';
    const c = document.createElement('canvas');
    c.width = 5 * 16 * 3;
    c.height = 4 * 16 * 3;
    const ctx = c.getContext('2d')!;
    card.appendChild(c);
    card.insertAdjacentHTML(
      'beforeend',
      `<div class="card-body">
        <div class="card-top"><b>${bfs.id}: ${bfs.name} (${bfs.name_vi})</b><span class="badge">${bfs.unlock_quest}</span></div>
        <div class="meta">Hệ đủ điều kiện: <code>${bfs.eligible_types.join(', ')}</code></div>
        <div class="meta">Zones xuất hiện (${zonesWithBfs.length}): <code>${zonesListStr}</code></div>
        <p>${bfs.description}</p>
      </div>`
    );
    grid.appendChild(card);

    registerLiveCanvas('bfs', c, (t) => {
      ctx.save();
      ctx.setTransform(3, 0, 0, 3, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#0B1120';
      ctx.fillRect(0, 0, 80, 64);
      renderTilemapGround(ctx, m, assets, 0, 0, 80, 64, t);
      renderTilemapDecorAndEntities(ctx, m, assets, 0, 0, 80, 64, t, []);
      drawLightingAndWeather(ctx, 80, 64, { period: spec.period, weather: 'clear' }, t, false, {
        lightSources: m.lightSources,
        cameraX: 0,
        cameraY: 0,
        tileSize: 16,
      });
      ctx.restore();
    });
  }
}

function setupBiomesTab() {
  const grid = document.getElementById('biomesCards')!;
  const searchEl = document.getElementById('biomeSearch') as HTMLInputElement;

  const cards: Array<{ el: HTMLElement; text: string }> = [];
  for (const b of BIOMES) {
    const zonesOfBiome = ZONES.filter((z) => z.biome === b);
    const sample = zonesOfBiome[0] ?? ZONES[0];
    const tm = buildZoneTilemap(sample, []);
    const viewW = 208;
    const viewH = 128;
    const camX = Math.max(0, Math.min(tm.width * 16 - viewW, tm.spawnX * 16 - viewW / 2));
    const camY = Math.max(0, Math.min(tm.height * 16 - viewH, tm.spawnY * 16 - viewH / 2));

    const card = document.createElement('div');
    card.className = 'card';
    const c = document.createElement('canvas');
    c.width = viewW * 2;
    c.height = viewH * 2;
    const ctx = c.getContext('2d')!;
    const period: TimePeriod = b === 'city_metro' || b === 'ultra_space' ? 'NIGHT_20_06' : 'DAY_10_18';
    const weather: WeatherType = b === 'ice' ? 'snow' : b === 'desert' ? 'sandstorm' : b === 'swamp' ? 'heavy_fog' : 'clear';

    card.appendChild(c);
    card.insertAdjacentHTML(
      'beforeend',
      `<div class="card-body">
        <div class="card-top"><b>${b}</b><span class="badge">${zonesOfBiome.length} zones</span></div>
        <div class="meta">Mẫu: <b>${sample.name_vi}</b> (<code>${sample.id}</code>)</div>
        <div class="meta">Vùng: <code>${[...new Set(zonesOfBiome.map((z) => z.region))].join(', ')}</code></div>
      </div>`
    );
    grid.appendChild(card);
    cards.push({ el: card, text: `${b} ${zonesOfBiome.map((z) => `${z.id} ${z.name_vi} ${z.region}`).join(' ')}`.toLowerCase() });

    registerLiveCanvas('biomes', c, (t) => {
      ctx.save();
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.fillStyle = '#0B1120';
      ctx.fillRect(0, 0, viewW, viewH);
      renderTilemapGround(ctx, tm, assets, camX, camY, viewW, viewH, t);
      renderTilemapDecorAndEntities(ctx, tm, assets, camX, camY, viewW, viewH, t, []);
      drawLightingAndWeather(ctx, viewW, viewH, { period, weather }, t, false, {
        lightSources: tm.lightSources,
        cameraX: camX,
        cameraY: camY,
        tileSize: 16,
      });
      ctx.restore();
    });
  }

  searchEl.addEventListener('input', () => {
    const q = searchEl.value.trim().toLowerCase();
    for (const item of cards) {
      item.el.style.display = !q || item.text.includes(q) ? '' : 'none';
    }
  });

  const immBody = document.getElementById('immunitiesBody')!;
  immBody.innerHTML = OUTFIT_SETS.map(
    (s) => `<tr><td><span class="pill">${s.type.toUpperCase()}</span></td><td><b>${s.name_vi}</b></td><td>${s.biome_immunity}</td><td><code>${s.source_hint}</code></td></tr>`
  ).join('');
}

function setupBattleTab() {
  const terrainGrid = document.getElementById('battleTerrainCards')!;
  const terrainCases: Array<{ t: TerrainType; biome: MapZoneDef['biome']; title: string; desc: string }> = [
    { t: 'electric', biome: 'city_metro', title: 'Electric Terrain', desc: '+30% Electric • Miễn Ngủ • Rising Voltage ×2' },
    { t: 'grassy', biome: 'forest', title: 'Grassy Terrain', desc: '+30% Grass • Hồi 1/16 HP/lượt • Earthquake ×0.5' },
    { t: 'psychic', biome: 'ruins', title: 'Psychic Terrain', desc: '+30% Psychic • Chặn Priority • Expanding Force ×1.5' },
    { t: 'misty', biome: 'island', title: 'Misty Terrain', desc: 'Miễn Primary Status • Giảm 50% Dragon' },
  ];

  for (const tc of terrainCases) {
    const card = document.createElement('div');
    card.className = 'card';
    const c = document.createElement('canvas');
    c.width = 480;
    c.height = 270;
    const ctx = c.getContext('2d')!;
    const br = new PixelBattleRenderer({ assets, biome: tc.biome, timePeriod: 'DAY_10_18', showHud: false });
    br.attach(c);
    card.appendChild(c);
    card.insertAdjacentHTML(
      'beforeend',
      `<div class="card-body">
        <div class="card-top"><b>${tc.title}</b><span class="badge">${tc.t.toUpperCase()}</span></div>
        <p>${tc.desc}</p>
      </div>`
    );
    terrainGrid.appendChild(card);
    registerLiveCanvas('battle', c, (t) => {
      br.setAssets(assets);
      br.setSnapshot(
        makeBattleSnap(tc.t, 'clear', {
          stealth_rock: false,
          spikes: 0,
          toxic_spikes: 0,
          sticky_web: false,
          reflect_turns: 0,
          light_screen_turns: 0,
          aurora_veil_turns: 0,
          tailwind_turns: 0,
        }),
        t
      );
      br.render(ctx, t);
    });
  }

  const hazGrid = document.getElementById('battleHazardCards')!;
  const hazCases = [
    {
      title: 'Stealth Rock (Đá Ngầm)',
      badge: 'ROCK HAZARD',
      desc: '4 tinh thể đá bay lơ lửng gây sát thương khắc Rock khi vào sân.',
      haz: { stealth_rock: true, spikes: 0, toxic_spikes: 0, sticky_web: false, reflect_turns: 0, light_screen_turns: 0, aurora_veil_turns: 0, tailwind_turns: 0 },
    },
    {
      title: 'Spikes (3 Lớp) + Sticky Web',
      badge: 'SPIKES + WEB',
      desc: 'Gai nhọn mặt đất gây HP + mạng nhện giảm -1 SPE.',
      haz: { stealth_rock: false, spikes: 3, toxic_spikes: 0, sticky_web: true, reflect_turns: 0, light_screen_turns: 0, aurora_veil_turns: 0, tailwind_turns: 0 },
    },
    {
      title: 'Toxic Spikes (2 Lớp Gai Độc)',
      badge: 'POISON HAZARD',
      desc: 'Chấm độc tím rải sân gây Poison / Bad Poison.',
      haz: { stealth_rock: false, spikes: 0, toxic_spikes: 2, sticky_web: false, reflect_turns: 0, light_screen_turns: 0, aurora_veil_turns: 0, tailwind_turns: 0 },
    },
    {
      title: 'Reflect / Light Screen / Aurora Veil',
      badge: 'BARRIERS',
      desc: 'Màn chắn bảo vệ hai bên sân đấu (+ Tailwind ×2 SPE).',
      haz: { stealth_rock: false, spikes: 0, toxic_spikes: 0, sticky_web: false, reflect_turns: 4, light_screen_turns: 4, aurora_veil_turns: 4, tailwind_turns: 4 },
    },
  ];

  for (const hc of hazCases) {
    const card = document.createElement('div');
    card.className = 'card';
    const c = document.createElement('canvas');
    c.width = 480;
    c.height = 270;
    const ctx = c.getContext('2d')!;
    const br = new PixelBattleRenderer({ assets, biome: 'league', timePeriod: 'DAY_10_18', showHud: false });
    br.attach(c);
    card.appendChild(c);
    card.insertAdjacentHTML(
      'beforeend',
      `<div class="card-body">
        <div class="card-top"><b>${hc.title}</b><span class="badge">${hc.badge}</span></div>
        <p>${hc.desc}</p>
      </div>`
    );
    hazGrid.appendChild(card);
    registerLiveCanvas('battle', c, (t) => {
      br.setAssets(assets);
      br.setSnapshot(makeBattleSnap('none', 'clear', hc.haz), t);
      br.render(ctx, t);
    });
  }

  const hazBody = document.getElementById('hazardsBody')!;
  hazBody.innerHTML = HAZARDS_INFO.map(
    (h) => `<tr><td><code>${h.key}</code></td><td><b>${h.name}</b></td><td>${h.desc}</td></tr>`
  ).join('');
}

function setupTabs() {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('.tab-btn'));
  const panels = Array.from(document.querySelectorAll<HTMLElement>('.tab-panel'));

  const activate = (tabId: string) => {
    activeTab = tabId;
    for (const b of btns) b.classList.toggle('active', b.dataset.tab === tabId);
    for (const p of panels) p.classList.toggle('active', p.id === `tab-${tabId}`);
  };

  for (const b of btns) {
    b.addEventListener('click', () => activate(b.dataset.tab!));
  }
  activate('sandbox');

  const togglePlayBtn = document.getElementById('btnToggleAnim') as HTMLButtonElement;
  togglePlayBtn.addEventListener('click', () => {
    animPaused = !animPaused;
    togglePlayBtn.textContent = animPaused ? '▶ Tiếp tục Animation' : '⏸ Tạm dừng Animation';
  });
}

function startLoop() {
  let lastT = performance.now();
  const tick = (now: number) => {
    if (!animPaused) {
      animOffsetMs += Math.min(50, now - lastT);
    }
    lastT = now;
    for (const job of liveJobs) {
      if (job.tab === activeTab) {
        job.render(animOffsetMs);
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

async function boot() {
  setupTabs();
  setupSandboxTab();
  setupWeatherDayNightTab();
  setupTilesTab();
  setupBfsTab();
  setupBiomesTab();
  setupBattleTab();
  setupLiveControls();
  restoreUiStateFromSession();
  startLoop();
  await tryInitAssets();
}

boot();
