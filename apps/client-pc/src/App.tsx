import React, { useEffect, useMemo } from 'react';
import { resolveZoneOrInteriorDef } from '@pokemon/shared';
import { PixelAssetManager } from '@pokemon/pixel-engine';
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
  setSharedAssetManager,
  registerExternalSaveMirror,
  useGameStore,
} from '@pokemon/ui-pixel-kit';

type TauriInternals = {
  invoke?: <T>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
};

function setupTauriSaveMirror(): void {
  const tauri = (globalThis as { __TAURI_INTERNALS__?: TauriInternals }).__TAURI_INTERNALS__;
  if (!tauri?.invoke) return;
  const invoke = tauri.invoke.bind(tauri);
  registerExternalSaveMirror({
    name: 'tauri-documents-pkmsave',
    async readSave() {
      const arr = await invoke<number[] | null>('read_offline_save');
      return arr && arr.length > 0 ? new Uint8Array(arr) : null;
    },
    async writeSave(bytes: Uint8Array) {
      await invoke('write_offline_save', { data: Array.from(bytes) });
    },
  });
}
import { PcBattleOverlay } from './components/PcBattleOverlay';
import { PcHud } from './components/PcHud';
import { PcOverworldCanvas } from './components/PcOverworldCanvas';

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error: Error): { error: Error } {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'grid',
            placeItems: 'center',
            background: '#060B16',
            color: '#F8FAFC',
            padding: 24,
          }}
        >
          <div className="scifi-ceremony-card" style={{ borderColor: '#F87171', textAlign: 'center' }}>
            <strong style={{ color: '#F87171', fontSize: 16 }}>Đã xảy ra lỗi hiển thị giao diện</strong>
            <p style={{ fontSize: 13, color: '#CBD5E1', margin: '10px 0 14px', wordBreak: 'break-word' }}>
              {this.state.error.message}
            </p>
            <button
              type="button"
              className="rpg-btn rpg-btn-cobalt"
              onClick={() => window.location.reload()}
            >
              Tải Lại Trang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const App: React.FC = () => {
  const profile = useGameStore((s) => s.profile);
  const activeBattle = useGameStore((s) => s.activeBattle);
  const initSession = useGameStore((s) => s.initSession);

  // Single shared HD-Pixel Asset Manager for Overworld, Battle, Wardrobe & Thumbnails
  const assets = useMemo(() => {
    const pack = import.meta.env.VITE_ASSET_PACK || 'pixel_hd2d';
    return new PixelAssetManager(pack, '/assets/packs');
  }, []);

  useEffect(() => {
    setSharedAssetManager(assets);
    void assets.loadAll();
  }, [assets]);

  useEffect(() => {
    setupTauriSaveMirror();
    void initSession('pc');
  }, [initSession]);

  const isInWorld = Boolean(profile && profile.starter_choice);

  useEffect(() => {
    if (activeBattle) return;
    if (!isInWorld || !profile) {
      pixelSfx.playBgm('title');
      return;
    }
    const biome = resolveZoneOrInteriorDef(profile.zone_id)?.biome ?? 'town';
    const isTown = biome === 'town' || biome === 'city_metro' || biome === 'indoor' || biome === 'league';
    pixelSfx.playBgm(isTown ? 'town' : 'route');
  }, [isInWorld, activeBattle, profile?.zone_id]);

  return (
    <AppErrorBoundary>
      <div className="px-root" style={{ width: '100%', height: '100%', position: 'relative' }}>
        {!isInWorld ? (
          <AuthStarterScreen />
        ) : (
          <>
            <PcOverworldCanvas assets={assets} />
            <PcHud />
            <OverworldMinimap variant="pc" />
            <OnboardingChecklist />
            <ZoneBanner />
            {activeBattle && <PcBattleOverlay assets={assets} />}
            <DialogueBox />
            <ActiveModalRouter variant="desktop" assets={assets} />
            <MoveLearnAndEvolutionModal />
            <MultiplayerOverlay />
          </>
        )}

        <ToastStack />
      </div>
    </AppErrorBoundary>
  );
};

export default App;
