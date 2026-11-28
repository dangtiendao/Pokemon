import React, { useEffect, useMemo } from 'react';
import { PixelAssetManager } from '@pokemon/pixel-engine';
import {
  ActiveModalRouter,
  AuthStarterScreen,
  DialogueBox,
  OverworldMinimap,
  ToastStack,
  ZoneBanner,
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

export const App: React.FC = () => {
  const profile = useGameStore((s) => s.profile);
  const activeBattle = useGameStore((s) => s.activeBattle);
  const initSession = useGameStore((s) => s.initSession);

  // Single shared HD-Pixel Asset Manager for Overworld, Battle, Wardrobe & Thumbnails
  const assets = useMemo(() => {
    const pack = import.meta.env.VITE_ASSET_PACK || 'default';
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

  return (
    <div className="px-root" style={{ width: '100%', height: '100%', position: 'relative' }}>
      {!isInWorld ? (
        <AuthStarterScreen />
      ) : (
        <>
          <PcOverworldCanvas assets={assets} />
          <PcHud />
          <OverworldMinimap variant="pc" />
          <ZoneBanner />
          {activeBattle && <PcBattleOverlay assets={assets} />}
          <DialogueBox />
          <ActiveModalRouter variant="desktop" assets={assets} />
        </>
      )}

      <ToastStack />
    </div>
  );
};

export default App;
