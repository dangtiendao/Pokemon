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
  useGameStore,
} from '@pokemon/ui-pixel-kit';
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
