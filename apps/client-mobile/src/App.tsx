import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, Plane, X } from 'lucide-react';
import { ZONES_BY_ID, ZONES_LIST, type RegionId } from '@pokemon/game-data';
import { resolveZoneOrInteriorDef } from '@pokemon/shared';
import {
  PixelAssetManager,
  UnifiedInputController,
  type ContextBfsTarget,
} from '@pokemon/pixel-engine';
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import {
  ActiveModalRouter,
  AuthStarterScreen,
  DialogueBox,
  MoveLearnAndEvolutionModal,
  MultiplayerOverlay,
  OnboardingChecklist,
  OverworldMinimap,
  ToastStack,
  ZoneBanner,
  pixelSfx,
  registerExternalSaveMirror,
  setSharedAssetManager,
  useGameStore,
} from '@pokemon/ui-pixel-kit';

const CAPACITOR_SAVE_PATH = 'PokemonAdventure/save.pkmsave';

function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

function setupCapacitorSaveMirror(): void {
  if (!Capacitor.isNativePlatform()) return;
  registerExternalSaveMirror({
    name: 'capacitor-documents-pkmsave',
    async readSave() {
      try {
        const res = await Filesystem.readFile({
          path: CAPACITOR_SAVE_PATH,
          directory: Directory.Documents,
        });
        if (typeof res.data !== 'string' || !res.data) return null;
        return base64ToBytes(res.data);
      } catch {
        return null;
      }
    },
    async writeSave(bytes: Uint8Array) {
      await Filesystem.writeFile({
        path: CAPACITOR_SAVE_PATH,
        data: bytesToBase64(bytes),
        directory: Directory.Documents,
        recursive: true,
      });
    },
  });
}
import { MobileBattleOverlay } from './components/MobileBattleOverlay';
import { MobileControls } from './components/MobileControls';
import { MobileHud } from './components/MobileHud';
import { MobileOverworldCanvas } from './components/MobileOverworldCanvas';
import { hapticAction, hapticTap } from './utils/haptics';

function createConfiguredAssetManager(): PixelAssetManager {
  const pack = import.meta.env.VITE_ASSET_PACK || 'pixel_hd2d';
  const manager = new PixelAssetManager(pack, '/assets/packs');
  setSharedAssetManager(manager);
  return manager;
}

export const App: React.FC = () => {
  const initSession = useGameStore((s) => s.initSession);
  const profile = useGameStore((s) => s.profile);
  const activeBattle = useGameStore((s) => s.activeBattle);
  const loading = useGameStore((s) => s.loading);
  const flyToZone = useGameStore((s) => s.flyToZone);

  const assetManager = useMemo(() => createConfiguredAssetManager(), []);
  const controllerRef = useRef<UnifiedInputController | null>(null);
  if (!controllerRef.current) {
    controllerRef.current = new UnifiedInputController();
  }
  const controller = controllerRef.current;

  const [contextBfs, setContextBfs] = useState<ContextBfsTarget | null>(null);
  const [isOutdoor, setIsOutdoor] = useState(true);
  const [interactHint, setInteractHint] = useState<string | null>(null);
  const [dpadMinimized, setDpadMinimized] = useState(false);
  const [flySheetOpen, setFlySheetOpen] = useState(false);
  const [flyRegion, setFlyRegion] = useState<'all' | RegionId>('all');

  // Initialize Cross-Save session strictly as 'mobile'
  useEffect(() => {
    setupCapacitorSaveMirror();
    void initSession('mobile');
  }, [initSession]);

  // Attach hardware keyboard/gamepad support alongside mobile touch controls
  useEffect(() => {
    controller.attach(window);
    return () => {
      controller.detach();
    };
  }, [controller]);

  const handleContextBfsChange = useCallback(
    (target: ContextBfsTarget | null, outdoor: boolean) => {
      setContextBfs((prev) => {
        if (
          prev?.bfsId === target?.bfsId &&
          prev?.unlocked === target?.unlocked &&
          prev?.tile.x === target?.tile.x &&
          prev?.tile.y === target?.tile.y
        ) {
          return prev;
        }
        return target;
      });
      setIsOutdoor(outdoor);
    },
    [],
  );

  const flyZones = useMemo(() => {
    return ZONES_LIST.filter(
      (z) => flyRegion === 'all' || z.region === flyRegion,
    );
  }, [flyRegion]);

  useEffect(() => {
    if (activeBattle) return;
    if (!profile || !profile.starter_choice) {
      pixelSfx.playBgm('title');
      return;
    }
    const biome = resolveZoneOrInteriorDef(profile.zone_id)?.biome ?? 'town';
    const isTown = biome === 'town' || biome === 'city_metro' || biome === 'indoor' || biome === 'league';
    pixelSfx.playBgm(isTown ? 'town' : 'route');
  }, [profile?.starter_choice, profile?.zone_id, activeBattle]);

  // Brief splash while checking saved session token
  if (loading && !profile) {
    return (
      <div
        className="mob-shell px-root"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          background:
            'radial-gradient(circle at 50% 35%, rgba(34,211,238,0.16), #0d1321 70%)',
        }}
      >
        <div
          className="px-panel-accent"
          style={{ padding: '16px 22px', textAlign: 'center', maxWidth: 320 }}
        >
          <div className="px-title-pixel" style={{ fontSize: 16, color: '#fbbf24' }}>
            POKÉMON ONLINE
          </div>
          <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 6 }}>
            Đang đồng bộ Cross-Save Mobile HD-Pixel...
          </div>
        </div>
        <ToastStack />
      </div>
    );
  }

  // Auth / Professor Oak Starter Selection (touch-friendly shared screen)
  if (!profile || !profile.starter_choice) {
    return (
      <div className="mob-shell px-root">
        <AuthStarterScreen />
        <ToastStack />
      </div>
    );
  }

  return (
    <div className="mob-shell px-root">
      {/* Layer 1: Fullscreen Safe-Area HD-Pixel Overworld Canvas + Tap-to-Move A* */}
      <MobileOverworldCanvas
        controller={controller}
        assets={assetManager}
        tapToMoveEnabled
        onContextBfsChange={handleContextBfsChange}
        onInteractHintChange={setInteractHint}
        onOpenFlySheet={() => setFlySheetOpen(true)}
      />

      {/* Layer 2: Compact Safe-Area Top Bar + Bottom Thumb Dock + 6-Dot Party HP */}
      <MobileHud />
      <OverworldMinimap variant="mobile" />
      <OnboardingChecklist />
      <ZoneBanner compact />

      {/* Layer 3: Left Virtual D-Pad / Tap-to-Move Switch + Right A / B / Context BFS */}
      <MobileControls
        controller={controller}
        contextBfs={contextBfs}
        isOutdoor={isOutdoor}
        interactHint={interactHint}
        dpadMinimized={dpadMinimized}
        onToggleControlMode={() => setDpadMinimized((v) => !v)}
      />

      {/* Layer 4: Fullscreen Portrait/Landscape Thumb-Zone Battle Overlay */}
      <MobileBattleOverlay assets={assetManager} />

      {/* Layer 5: RPG Dialogue Box */}
      <DialogueBox />

      {/* Layer 6: Shared Modals rendered as Mobile Bottom-Sheet Drawers */}
      <ActiveModalRouter variant="mobile" assets={assetManager} />
      <MoveLearnAndEvolutionModal />

      {/* Layer 7: Quick 1-Tap Fly Sheet triggered by outdoor Context BFS-04 button */}
      {flySheetOpen && (
        <div
          className="px-modal-backdrop px-modal-backdrop-mobile"
          onClick={() => setFlySheetOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Bay Nhanh BFS-04"
        >
          <div
            className="px-sheet mob-fly-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-sheet-handle" />
            <div className="px-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Plane size={18} color="#38bdf8" />
                <h2 className="px-title-pixel" style={{ margin: 0, fontSize: 14, color: '#fbbf24' }}>
                  Bay Nhanh (BFS-04) — Toàn Thế Giới
                </h2>
              </div>
              <button
                type="button"
                className="px-btn px-btn-danger px-btn-sm"
                onClick={() => setFlySheetOpen(false)}
                aria-label="Đóng bản đồ Bay"
              >
                <X size={15} />
              </button>
            </div>

            <div className="px-modal-tabs" style={{ overflowX: 'auto', flexWrap: 'nowrap' }}>
              {(
                [
                  ['all', `Tất cả (${ZONES_LIST.length})`],
                  ['kanto', 'Kanto'],
                  ['sevii', 'Sevii'],
                  ['johto', 'Johto'],
                  ['hoenn', 'Hoenn'],
                  ['sinnoh', 'Sinnoh'],
                  ['unova', 'Unova'],
                  ['kalos', 'Kalos'],
                  ['alola', 'Alola'],
                  ['galar', 'Galar'],
                  ['hisui', 'Hisui'],
                  ['paldea', 'Paldea'],
                ] as const
              ).map(([r, label]) => (
                <button
                  key={r}
                  type="button"
                  className={`px-tab ${flyRegion === r ? 'px-tab-active' : ''}`}
                  style={{ whiteSpace: 'nowrap' }}
                  onClick={() => {
                    hapticTap();
                    setFlyRegion(r);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div
              className="px-scroll"
              style={{
                flex: 1,
                padding: 10,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(156px, 1fr))',
                gap: 8,
                alignContent: 'start',
              }}
            >
              {flyZones.map((z) => {
                const isHere = z.id === profile.zone_id;
                return (
                  <button
                    key={z.id}
                    type="button"
                    className={`px-card ${isHere ? 'px-card-selected' : 'px-card-interactive'}`}
                    disabled={isHere}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                      textAlign: 'left',
                      color: '#f1f5f9',
                      minHeight: 56,
                    }}
                    onClick={() => {
                      hapticAction();
                      setFlySheetOpen(false);
                      void flyToZone(z.id);
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                      <strong style={{ fontSize: 12, color: isHere ? '#fbbf24' : '#f8fafc' }}>
                        {z.name_vi}
                      </strong>
                      <MapPin size={12} color={z.accent_color || '#38bdf8'} />
                    </div>
                    <div style={{ fontSize: 10.5, color: '#94a3b8' }}>
                      {isHere
                        ? 'Vị trí hiện tại'
                        : `Lv.${z.tier_min_level}–${z.tier_max_level} • ${z.region.toUpperCase()}`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Layer 8: Global Multiplayer Overlays & Toast Notifications */}
      <MultiplayerOverlay />
      <ToastStack />
    </div>
  );
};

export default App;
