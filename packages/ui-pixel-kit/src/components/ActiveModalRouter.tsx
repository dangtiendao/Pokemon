import React, { useEffect } from 'react';
import type { PixelAssetManager } from '@pokemon/pixel-engine';
import { useGameStore, type ActiveModal } from '../store';
import { OnlineHubModal } from './OnlineHubModal';
import { PartyBoxModal } from './PartyBoxModal';
import { PokedexModal } from './PokedexModal';
import { QuestLogModal } from './QuestLogModal';
import { ShopMarketModal } from './ShopMarketModal';
import { WardrobeModal } from './WardrobeModal';

export interface ActiveModalRouterProps {
  variant?: 'desktop' | 'mobile';
  assets?: PixelAssetManager | null;
}

const MODAL_TITLES: Record<Exclude<ActiveModal, null>, string> = {
  pokedex: 'Pokédex Kanto & Quốc Gia',
  party: 'Đội Hình & Kho PC Box',
  quests: 'Nhật Ký Phiêu Lưu & Bay Nhanh',
  wardrobe: 'Tủ Đồ 18 Hệ & Ảo Hóa',
  shop: 'PokéMart, Cửa Hàng BP & Chợ Online',
  online: 'Trung Tâm Trực Tuyến MMO',
};

// Contravariant component bindings ensure `onClose` can be passed uniformly to all
// 6 RPG modals both while downstream modals adopt optional `onClose?: () => void`
// and afterward, with zero runtime overhead.
const PokedexModalView: React.ComponentType<{ onClose?: () => void }> = PokedexModal;
const WardrobeModalView: React.ComponentType<{
  assets?: PixelAssetManager | null;
  onClose?: () => void;
}> = WardrobeModal;
const OnlineHubModalView: React.ComponentType<{ onClose?: () => void }> = OnlineHubModal;

export const ActiveModalRouter: React.FC<ActiveModalRouterProps> = ({
  variant,
  assets,
}) => {
  const activeModal = useGameStore((s) => s.activeModal);
  const platform = useGameStore((s) => s.platform);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  const resolvedVariant = variant ?? (platform === 'mobile' ? 'mobile' : 'desktop');

  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, setActiveModal]);

  if (!activeModal) return null;

  const handleClose = () => setActiveModal(null);

  const renderContent = () => {
    switch (activeModal) {
      case 'pokedex':
        return <PokedexModalView onClose={handleClose} />;
      case 'party':
        return <PartyBoxModal onClose={handleClose} />;
      case 'quests':
        return <QuestLogModal onClose={handleClose} />;
      case 'wardrobe':
        return <WardrobeModalView assets={assets} onClose={handleClose} />;
      case 'shop':
        return <ShopMarketModal onClose={handleClose} />;
      case 'online':
        return <OnlineHubModalView onClose={handleClose} />;
    }
  };

  return (
    <div
      className={`px-modal-backdrop rpg-backdrop ${resolvedVariant === 'mobile' ? 'rpg-backdrop-sheet' : ''}`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={MODAL_TITLES[activeModal]}
    >
      <div className="rpg-dialog-shell" onClick={(e) => e.stopPropagation()}>
        {renderContent()}
      </div>
    </div>
  );
};
