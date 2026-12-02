import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  COSMETICS_LIST,
  HELD_ITEMS_LIST,
  POKEBALLS_BY_ID,
  POKEMON_BY_ID,
  RELICS_LIST,
  SHOP_CATALOG,
  SHOP_ITEMS_BY_ID,
  type PokemonType,
  type ShopItemDef,
} from '@pokemon/game-data';
import type { MarketListing } from '@pokemon/shared';
import { netClient, useGameStore } from '../store';
import { useLandscapeCompact } from '../useLandscapeCompact';
import { PokemonThumb } from './PokemonThumb';
import {
  RpgBpIcon,
  RpgCheckSealIcon,
  RpgCloseIcon,
  RpgCoinIcon,
  RpgItemIcon,
  RpgMarketStallIcon,
  RpgMartIcon,
  RpgRefreshIcon,
  RpgSearchIcon,
  RpgShieldIcon,
  RpgSparkleIcon,
  RpgStarSealIcon,
  RpgTagIcon,
} from './RpgIcons';
import { TypeBadge } from './TypeBadge';

export interface ShopMarketModalProps {
  onClose?: () => void;
}

type ShopTab = 'mart' | 'bp' | 'gts';
type MartSub = 'all' | 'ball' | 'medicine' | 'stone' | 'tm';
type BpSub = 'relics' | 'held' | 'cosmetics' | 'materials';
type CurrencyKind = 'pokedollars' | 'bp' | 'raid_emblems';

interface BpCatalogEntry {
  id: string;
  name: string;
  iconCategory: string;
  price: number;
  currency: CurrencyKind;
  owned: number;
  unlockedUnique?: boolean;
  description: string;
  type?: PokemonType;
  badgeText: string;
  badgeTone: 'forest' | 'gold' | 'cobalt' | 'crimson' | 'muted';
  subNote: string;
  swatchColor?: string;
}

const MART_CATEGORIES: ReadonlyArray<{
  id: MartSub;
  label: string;
  iconItem: string;
  iconCat: string;
}> = [
  { id: 'all', label: 'Tất cả', iconItem: 'poke-ball', iconCat: 'ball' },
  { id: 'ball', label: 'Poké Ball', iconItem: 'great-ball', iconCat: 'ball' },
  { id: 'medicine', label: 'Hồi phục', iconItem: 'super-potion', iconCat: 'medicine' },
  { id: 'stone', label: 'Đá tiến hóa', iconItem: 'fire-stone', iconCat: 'stone' },
  { id: 'tm', label: 'Đĩa TM', iconItem: 'TM21', iconCat: 'tm' },
];

const MART_CATEGORY_LABEL: Record<ShopItemDef['category'], string> = {
  ball: 'Poké Ball',
  medicine: 'Hồi phục',
  stone: 'Đá tiến hóa',
  tm: 'Đĩa TM',
  relic: 'Cổ vật',
  cosmetic: 'Trang sức',
  material: 'Vật liệu',
};

const BP_CATEGORIES: ReadonlyArray<{
  id: BpSub;
  label: string;
  iconItem: string;
  iconCat: string;
}> = [
  { id: 'relics', label: 'Cổ vật PvP (36)', iconItem: 'RLC-FIR-01', iconCat: 'relic' },
  { id: 'held', label: 'Held Items (19)', iconItem: 'choice-band', iconCat: 'held' },
  { id: 'cosmetics', label: 'Trang sức (18)', iconItem: 'COS-FAI-01', iconCat: 'cosmetic' },
  { id: 'materials', label: 'Lab & Raid (7)', iconItem: 'rare-candy', iconCat: 'material' },
];

const ANCHOR_LABEL_VI: Record<'head' | 'neck' | 'aura', string> = {
  head: 'Đầu',
  neck: 'Cổ',
  aura: 'Hào quang',
};

function currencyUnit(currency: CurrencyKind): string {
  if (currency === 'bp') return 'BP';
  if (currency === 'raid_emblems') return 'Huy hiệu Raid';
  return '₽';
}

function currencyUnitShort(currency: CurrencyKind): string {
  if (currency === 'bp') return 'BP';
  if (currency === 'raid_emblems') return 'Raid';
  return '₽';
}

function renderCurrencyIcon(currency: CurrencyKind, size = 15): React.ReactNode {
  if (currency === 'bp') return <RpgBpIcon size={size} />;
  if (currency === 'raid_emblems') return <RpgStarSealIcon size={size} />;
  return <RpgCoinIcon size={size} />;
}

function getMartItemHint(item: ShopItemDef): string {
  const ballMeta = POKEBALLS_BY_ID[item.item_id];
  if (ballMeta) return `Hệ số ${ballMeta.base_multiplier}×`;
  if (item.revive) {
    return item.heal_hp && item.heal_hp >= 9999 ? 'Hồi sinh 100% HP' : 'Hồi sinh 50% HP';
  }
  if (item.heal_hp && item.cures_status) return 'Hồi 100% HP & Giải trạng thái';
  if (item.heal_hp) return item.heal_hp >= 9999 ? 'Hồi 100% HP' : `Hồi +${item.heal_hp} HP`;
  if (item.cures_status) return 'Giải trạng thái';
  return MART_CATEGORY_LABEL[item.category];
}

function getClerkRecommendation(
  item: ShopItemDef | null,
  buyQty: number,
  canAfford: boolean,
): string {
  if (!item) {
    return 'Chào mừng đến Poké Mart! Tôi có thể chuẩn bị vật phẩm nào cho chuyến phiêu lưu hôm nay?';
  }
  if (!canAfford) {
    return `Số dư hiện tại chưa đủ cho ×${buyQty} ${item.name_vi}. Hãy giảm số lượng hoặc chọn vật phẩm khác nhé!`;
  }
  const ballMeta = POKEBALLS_BY_ID[item.item_id];
  if (ballMeta) {
    if (item.item_id === 'quick-ball') {
      return `${item.name_vi} đạt 5.0× ngay Lượt 1 — lựa chọn số một khi đi săn Pokémon hoang dã!`;
    }
    if (item.item_id === 'dusk-ball') {
      return `${item.name_vi} phát huy 3.0× vào ban đêm và trong hang tối. Rất đáng thủ sẵn vài quả!`;
    }
    if (item.item_id === 'heal-ball') {
      return `${item.name_vi} hồi đầy 100% HP và trạng thái ngay sau khi thu phục thành công!`;
    }
    return `${item.name_vi} có hệ số bắt ${ballMeta.base_multiplier}×. Mua dự trữ ngay trước khi tiến vào bãi cỏ cao nhé!`;
  }
  if (item.revive) {
    return `${item.name_vi} giúp đánh thức đồng đội gục ngã giữa trận — đừng quên mang theo khi chinh phục Gym!`;
  }
  if (item.heal_hp) {
    const amount = item.heal_hp >= 9999 ? '100% HP' : `${item.heal_hp} HP`;
    return `${item.name_vi} phục hồi ${amount}${item.cures_status ? ' và giải sạch trạng thái xấu' : ''}. Rất hữu ích cho đội hình của bạn!`;
  }
  if (item.cures_status) {
    return `${item.name_vi} hóa giải trạng thái bất lợi tức thì để Pokémon không bỏ lỡ nhịp đánh!`;
  }
  if (item.category === 'stone') {
    return `${item.name_vi} đánh thức sức mạnh tiến hóa! Sau khi mua, mở Đội Hình & Túi Đồ để sử dụng.`;
  }
  if (item.category === 'tm') {
    return `Đĩa kỹ thuật ${item.name_vi} dạy chiêu thức mới cho Pokémon tương thích ngay trong Túi Đồ!`;
  }
  return `Bạn đang xem ${item.name_vi}. Chọn số lượng ở Quầy Thanh Toán bên phải để mua ngay nhé!`;
}

export const ShopMarketModal: React.FC<ShopMarketModalProps> = ({ onClose }) => {
  const profile = useGameStore((s) => s.profile);
  const buyShopItem = useGameStore((s) => s.buyShopItem);
  const listMarket = useGameStore((s) => s.listMarket);
  const buyMarket = useGameStore((s) => s.buyMarket);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const isLandscapeCompact = useLandscapeCompact();

  const handleClose = onClose ?? (() => setActiveModal(null));

  const [tab, setTab] = useState<ShopTab>('mart');
  const [martSub, setMartSub] = useState<MartSub>('all');
  const [bpSub, setBpSub] = useState<BpSub>('relics');
  const [martSearch, setMartSearch] = useState('');
  const [bpSearch, setBpSearch] = useState('');
  const [selectedMartId, setSelectedMartId] = useState<string>('poke-ball');
  const [selectedBpId, setSelectedBpId] = useState<string>('');
  const [qty, setQty] = useState<number>(1);
  const [purchasing, setPurchasing] = useState(false);
  const [clerkReceipt, setClerkReceipt] = useState<string | null>(null);

  // Online Player Market (GTS) state
  const [listings, setListings] = useState<MarketListing[]>([]);
  const [loadingMarket, setLoadingMarket] = useState(false);
  const [sellUid, setSellUid] = useState('');
  const [sellPrice, setSellPrice] = useState('5000');
  const [submittingGts, setSubmittingGts] = useState(false);

  const fetchMarket = useCallback(async () => {
    setLoadingMarket(true);
    try {
      const res = await netClient.getMarket();
      setListings(res.listings);
    } catch {
      // Errors toasted by user actions; keep silent on background refresh
    } finally {
      setLoadingMarket(false);
    }
  }, []);

  useEffect(() => {
    if (tab === 'gts') {
      void fetchMarket();
    }
  }, [tab, fetchMarket]);

  const martItems = useMemo(() => {
    const q = martSearch.trim().toLowerCase();
    return SHOP_CATALOG.filter((item) => {
      const isMartCategory =
        item.category === 'ball' ||
        item.category === 'medicine' ||
        item.category === 'stone' ||
        item.category === 'tm';
      if (!isMartCategory) return false;
      if (martSub !== 'all' && item.category !== martSub) return false;
      if (item.price <= 0) return false; // Exclude unbuyable story-only Master Ball
      if (!q) return true;
      return (
        item.name_vi.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.item_id.toLowerCase().includes(q)
      );
    });
  }, [martSub, martSearch]);

  const selectedMartItem = useMemo((): ShopItemDef | null => {
    if (martItems.length === 0) return null;
    return martItems.find((it) => it.item_id === selectedMartId) ?? martItems[0] ?? null;
  }, [martItems, selectedMartId]);

  const materialItems = useMemo(
    () => SHOP_CATALOG.filter((item) => item.category === 'material'),
    [],
  );

  const bpEntries = useMemo((): BpCatalogEntry[] => {
    if (!profile) return [];
    const q = bpSearch.trim().toLowerCase();
    let list: BpCatalogEntry[] = [];

    if (bpSub === 'relics') {
      list = RELICS_LIST.map((r) => ({
        id: r.id,
        name: r.name_vi,
        iconCategory: 'relic',
        price: r.bp_cost,
        currency: 'bp' as CurrencyKind,
        owned: profile.inventory[r.id] ?? 0,
        description: r.effect_desc,
        type: r.type,
        badgeText: 'Nhóm A • Chuẩn PvP',
        badgeTone: 'forest' as const,
        subNote: r.role === 'offense' ? 'Cổ vật Tấn công' : 'Cổ vật Phòng thủ',
      }));
    } else if (bpSub === 'held') {
      list = HELD_ITEMS_LIST.map((h) => ({
        id: h.id,
        name: h.name_vi,
        iconCategory: 'held',
        price: h.bp_cost,
        currency: 'bp' as CurrencyKind,
        owned: profile.inventory[h.id] ?? 0,
        description: h.effect_desc,
        badgeText: 'Nhóm B • PvE / Raid / Tower',
        badgeTone: 'gold' as const,
        subNote: 'Vật phẩm cầm chiến đấu PvE',
      }));
    } else if (bpSub === 'cosmetics') {
      list = COSMETICS_LIST.map((cos) => {
        const catalogEntry = SHOP_ITEMS_BY_ID[cos.id];
        const price = catalogEntry?.price ?? 15000;
        const currency: CurrencyKind = catalogEntry?.currency ?? 'pokedollars';
        const isUnlocked =
          profile.wardrobe.unlocked_cosmetics.includes(cos.id) ||
          (profile.inventory[cos.id] ?? 0) > 0;
        return {
          id: cos.id,
          name: cos.name_vi,
          iconCategory: 'cosmetic',
          price,
          currency,
          owned: isUnlocked ? 1 : 0,
          unlockedUnique: isUnlocked,
          description: `Trang sức đồng hành gắn tại vị trí ${ANCHOR_LABEL_VI[cos.anchor]} (${cos.anchor.toUpperCase()}). Đảm bảo Tường lửa Zero-P2W: 0% chỉ số trong Đấu Trường PvP.`,
          type: cos.type,
          badgeText: '0% Chỉ số PvP',
          badgeTone: 'forest' as const,
          subNote: `Vị trí: ${ANCHOR_LABEL_VI[cos.anchor]}`,
          swatchColor: cos.color,
        };
      });
    } else {
      list = materialItems.map((mat) => ({
        id: mat.item_id,
        name: mat.name_vi,
        iconCategory: 'material',
        price: mat.price,
        currency: mat.currency,
        owned: profile.inventory[mat.item_id] ?? 0,
        description: mat.description,
        badgeText: mat.currency === 'raid_emblems' ? 'Đổi Huy hiệu Raid' : 'Vật liệu Phòng Lab',
        badgeTone: mat.currency === 'raid_emblems' ? ('crimson' as const) : ('cobalt' as const),
        subNote: mat.currency === 'raid_emblems' ? 'Vật liệu Raid cao cấp' : 'Huấn luyện & Cải tạo',
      }));
    }

    if (!q) return list;
    return list.filter(
      (entry) =>
        entry.name.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        entry.id.toLowerCase().includes(q),
    );
  }, [profile, bpSub, bpSearch, materialItems]);

  const selectedBpEntry = useMemo((): BpCatalogEntry | null => {
    if (bpEntries.length === 0) return null;
    return bpEntries.find((entry) => entry.id === selectedBpId) ?? bpEntries[0] ?? null;
  }, [bpEntries, selectedBpId]);

  if (!profile) return null;

  const getBalance = (currency: CurrencyKind): number => {
    if (currency === 'bp') return profile.bp;
    if (currency === 'raid_emblems') return profile.raid_emblems;
    return profile.pokedollars;
  };

  // Mart checkout calculations
  const martBuyQty = selectedMartItem?.category === 'tm' ? 1 : qty;
  const martTotalCost = selectedMartItem ? selectedMartItem.price * martBuyQty : 0;
  const martBalance = selectedMartItem ? getBalance(selectedMartItem.currency) : profile.pokedollars;
  const martCanAfford = selectedMartItem ? martBalance >= martTotalCost : false;
  const martRemaining = martBalance - martTotalCost;
  const selectedBallMeta = selectedMartItem ? POKEBALLS_BY_ID[selectedMartItem.item_id] : undefined;

  const clerkDialogue =
    clerkReceipt ?? getClerkRecommendation(selectedMartItem, martBuyQty, martCanAfford);

  const handleMartBuy = async () => {
    if (!selectedMartItem || !martCanAfford || purchasing) return;
    const beforeOwned = profile.inventory[selectedMartItem.item_id] ?? 0;
    const itemName = selectedMartItem.name_vi;
    const itemId = selectedMartItem.item_id;
    const buyCount = martBuyQty;

    setPurchasing(true);
    try {
      await buyShopItem(itemId, buyCount);
      const afterOwned = useGameStore.getState().profile?.inventory[itemId] ?? beforeOwned;
      if (afterOwned > beforeOwned) {
        setClerkReceipt(
          `Cảm ơn Quý khách đã mua ×${buyCount} ${itemName}! Túi đồ hiện có ${afterOwned} chiếc — chúc bạn thượng lộ bình an!`,
        );
      }
    } finally {
      setPurchasing(false);
    }
  };

  const handleBpBuy = async (entry: BpCatalogEntry) => {
    if (purchasing || entry.unlockedUnique || getBalance(entry.currency) < entry.price) return;
    setPurchasing(true);
    try {
      await buyShopItem(entry.id, 1);
    } finally {
      setPurchasing(false);
    }
  };

  const resolvedSellUid =
    sellUid && profile.pc_box.some((m) => m.uid === sellUid)
      ? sellUid
      : (profile.pc_box[0]?.uid ?? '');
  const selectedSellMon = profile.pc_box.find((m) => m.uid === resolvedSellUid) ?? null;

  const handleListSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetUid = resolvedSellUid;
    const priceNum = Math.max(100, Math.floor(Number(sellPrice) || 0));
    if (!targetUid || !priceNum || submittingGts) return;
    setSubmittingGts(true);
    try {
      await listMarket(targetUid, priceNum);
      setSellUid('');
      void fetchMarket();
    } finally {
      setSubmittingGts(false);
    }
  };

  const handleBuyListing = async (listingId: string) => {
    if (submittingGts) return;
    setSubmittingGts(true);
    try {
      await buyMarket(listingId);
      void fetchMarket();
    } finally {
      setSubmittingGts(false);
    }
  };

  const clampQty = (next: number) => {
    setQty(Math.max(1, Math.min(99, next)));
    setClerkReceipt(null);
  };

  return (
    <div className="rpg-modal rpg-theme-mart">
      {/* POKÉ MART COBALT-BLUE & WHITE AWNING HEADER */}
      <div className="rpg-header">
        <div className="rpg-header-main">
          <div className="rpg-header-emblem">
            <RpgMartIcon size={26} title="Poké Mart" />
          </div>
          <div style={{ minWidth: 0 }}>
            <h2 className="rpg-header-title">Poké Mart &amp; Giao Dịch</h2>
            <div className="rpg-header-sub">
              Quầy vật phẩm Kanto • Đổi điểm BP &amp; Cổ vật • Chợ Online GTS
            </div>
          </div>
        </div>

        <div className="rpg-header-right">
          <span className="rpg-coin-badge" title="Số dư Pokédollar">
            <RpgCoinIcon size={16} />
            <span>{profile.pokedollars.toLocaleString('vi-VN')} ₽</span>
          </span>
          <span className="rpg-coin-badge rpg-coin-badge-bp" title="Điểm Chiến Đấu (Battle Points)">
            <RpgBpIcon size={16} />
            <span>{profile.bp.toLocaleString('vi-VN')} BP</span>
          </span>
          <button
            type="button"
            className="rpg-close-btn"
            onClick={handleClose}
            aria-label="Đóng Poké Mart"
            title="Đóng (ESC)"
          >
            <RpgCloseIcon size={18} />
          </button>
        </div>
      </div>

      {/* STITCHED COUNTER TABS */}
      <div className="rpg-tabs" role="tablist" aria-label="Quầy Poké Mart & Giao Dịch">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'mart'}
          className={`rpg-tab ${tab === 'mart' ? 'active' : ''}`}
          onClick={() => setTab('mart')}
        >
          <RpgMartIcon size={17} />
          <span>Poké Mart</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'bp'}
          className={`rpg-tab ${tab === 'bp' ? 'active' : ''}`}
          onClick={() => setTab('bp')}
        >
          <RpgBpIcon size={17} />
          <span>Cửa hàng BP</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'gts'}
          className={`rpg-tab ${tab === 'gts' ? 'active' : ''}`}
          onClick={() => setTab('gts')}
        >
          <RpgMarketStallIcon size={17} />
          <span>Chợ Online</span>
          <span className="rpg-tab-count">{listings.length}</span>
        </button>
      </div>

      {/* MODAL BODY */}
      <div className="rpg-body">
        {/* ================================================================
            TAB 1: POKÉ MART COUNTER (MASTER-DETAIL LEDGER + CHECKOUT)
           ================================================================ */}
        {tab === 'mart' && (() => {
          const martSubbar = (
            <div className="rpg-subbar">
              {MART_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`rpg-pocket-pill ${martSub === cat.id ? 'active' : ''}`}
                  onClick={() => {
                    setMartSub(cat.id);
                    setClerkReceipt(null);
                  }}
                >
                  <RpgItemIcon itemId={cat.iconItem} category={cat.iconCat} size={15} />
                  <span>{cat.label}</span>
                </button>
              ))}

              <div className="rpg-search-wrap">
                <RpgSearchIcon size={16} />
                <input
                  type="text"
                  className="rpg-input"
                  style={{ minHeight: 32, paddingTop: 4, paddingBottom: 4, fontSize: 12.5 }}
                  placeholder="Tìm vật phẩm..."
                  value={martSearch}
                  onChange={(e) => {
                    setMartSearch(e.target.value);
                    setClerkReceipt(null);
                  }}
                />
              </div>
            </div>
          );

          return (
          <>
            {/* Poké Mart Clerk Dialogue Ribbon */}
            <div className="rpg-clerk-strip" style={{ flexWrap: 'wrap' }}>
              <span className="rpg-clerk-badge">
                <RpgMartIcon size={14} />
                <span>Quầy Poké Mart</span>
              </span>
              <span style={{ flex: 1, minWidth: 180, fontWeight: 600 }}>{clerkDialogue}</span>
            </div>

            {/* Category Filter Pills & Search (folds into left scrollable pane in compact landscape) */}
            {!isLandscapeCompact && martSubbar}

            {/* 2-Column Stock Ledger & Checkout Counter */}
            <div className="rpg-split">
              {/* Left Column: Stock Ledger */}
              <div className={`rpg-pane ${isLandscapeCompact ? 'rpg-pane-scroll-all' : ''}`}>
                {isLandscapeCompact && martSubbar}
                <div className="rpg-list rpg-scroll" role="listbox" aria-label="Danh mục hàng Poké Mart">
                  {martItems.map((item) => {
                    const owned = profile.inventory[item.item_id] ?? 0;
                    const isSelected = selectedMartItem?.item_id === item.item_id;
                    const unitShort = currencyUnitShort(item.currency);
                    const priceColor =
                      item.currency === 'bp'
                        ? 'var(--rpg-ink-cobalt)'
                        : item.currency === 'raid_emblems'
                          ? 'var(--rpg-ink-crimson)'
                          : 'var(--rpg-ink-gold)';

                    return (
                      <button
                        key={item.item_id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`rpg-row ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          setSelectedMartId(item.item_id);
                          setClerkReceipt(null);
                          if (item.category === 'tm') setQty(1);
                        }}
                      >
                        <RpgItemIcon itemId={item.item_id} category={item.category} size={28} />
                        <div className="rpg-row-main">
                          <div className="rpg-row-title">{item.name_vi}</div>
                          <div className="rpg-row-sub">
                            Đang có: <strong>{owned}</strong> • {getMartItemHint(item)}
                          </div>
                        </div>
                        <div className="rpg-row-meta" style={{ color: priceColor }}>
                          {renderCurrencyIcon(item.currency, 15)}
                          <span>
                            {item.currency === 'pokedollars'
                              ? `₽ ${item.price.toLocaleString('vi-VN')}`
                              : `${item.price.toLocaleString('vi-VN')} ${unitShort}`}
                          </span>
                        </div>
                      </button>
                    );
                  })}

                  {martItems.length === 0 && (
                    <div className="rpg-empty">
                      Không tìm thấy vật phẩm phù hợp với từ khóa &ldquo;{martSearch}&rdquo;.
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Quầy Thanh Toán (Checkout Counter) */}
              <div className="rpg-pane">
                <div className="rpg-inspect-card rpg-scroll" style={{ flex: 1 }}>
                  {selectedMartItem ? (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <span className="rpg-section-label">Quầy Thanh Toán</span>
                        <span className="rpg-pill rpg-pill-cobalt">
                          {MART_CATEGORY_LABEL[selectedMartItem.category]}
                        </span>
                      </div>

                      {/* Item Podium & Identity */}
                      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        <div className="rpg-icon-podium">
                          <RpgItemIcon
                            itemId={selectedMartItem.item_id}
                            category={selectedMartItem.category}
                            size={44}
                          />
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div
                            style={{
                              fontSize: 16,
                              fontWeight: 800,
                              color: 'var(--rpg-ink)',
                              lineHeight: 1.25,
                            }}
                          >
                            {selectedMartItem.name_vi}
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                            <span className="rpg-pill rpg-pill-muted">
                              Đang có: {profile.inventory[selectedMartItem.item_id] ?? 0}
                            </span>
                            {selectedBallMeta && (
                              <span className="rpg-pill rpg-pill-gold">
                                Tỷ lệ bắt {selectedBallMeta.base_multiplier}×
                              </span>
                            )}
                            {selectedMartItem.heal_hp && (
                              <span className="rpg-pill rpg-pill-forest">
                                {selectedMartItem.heal_hp >= 9999
                                  ? 'Hồi 100% HP'
                                  : `Hồi +${selectedMartItem.heal_hp} HP`}
                              </span>
                            )}
                            {selectedMartItem.cures_status && (
                              <span className="rpg-pill rpg-pill-cobalt">Giải trạng thái</span>
                            )}
                            {selectedMartItem.revive && (
                              <span className="rpg-pill rpg-pill-gold">Hồi sinh</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Archival Description Box */}
                      <div className="rpg-well" style={{ fontSize: 12.5, lineHeight: 1.5 }}>
                        {selectedMartItem.description}
                      </div>

                      <hr className="rpg-divider" />

                      {/* Quantity Stepper */}
                      {selectedMartItem.category === 'tm' ? (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                          <span className="rpg-section-label">Số lượng</span>
                          <span className="rpg-pill rpg-pill-muted">Đĩa TM mua từng chiếc (×1)</span>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <span className="rpg-section-label">Chọn số lượng</span>
                          <div className="rpg-stepper">
                            <button
                              type="button"
                              className="rpg-btn rpg-btn-sm"
                              onClick={() => clampQty(qty - 1)}
                              disabled={qty <= 1}
                              aria-label="Giảm số lượng"
                            >
                              −
                            </button>
                            <span className="rpg-stepper-val" aria-live="polite">
                              {qty}
                            </span>
                            <button
                              type="button"
                              className="rpg-btn rpg-btn-sm"
                              onClick={() => clampQty(qty + 1)}
                              disabled={qty >= 99}
                              aria-label="Tăng số lượng"
                            >
                              +
                            </button>

                            <div className="rpg-stepper-presets">
                              {[1, 5, 10].map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  className={`rpg-btn rpg-btn-xs ${
                                    qty === preset ? 'rpg-btn-cobalt' : 'rpg-btn-ghost'
                                  }`}
                                  onClick={() => clampQty(preset)}
                                >
                                  ×{preset}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Subtotal & Remaining Balance Ledger */}
                      <div className="rpg-ledger-table">
                        <div className="rpg-ledger-row">
                          <span style={{ color: 'var(--rpg-ink-muted)' }}>Đơn giá</span>
                          <strong>
                            {selectedMartItem.price.toLocaleString('vi-VN')}{' '}
                            {currencyUnitShort(selectedMartItem.currency)}
                          </strong>
                        </div>
                        <div className="rpg-ledger-row">
                          <span style={{ color: 'var(--rpg-ink-muted)' }}>
                            Tổng cộng (×{martBuyQty})
                          </span>
                          <strong
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                              fontSize: 14,
                              color: selectedMartItem.currency === 'bp' ? 'var(--rpg-ink-cobalt)' : 'var(--rpg-ink-gold)',
                            }}
                          >
                            {renderCurrencyIcon(selectedMartItem.currency, 16)}
                            <span>
                              {martTotalCost.toLocaleString('vi-VN')}{' '}
                              {currencyUnitShort(selectedMartItem.currency)}
                            </span>
                          </strong>
                        </div>
                        <div className="rpg-ledger-row">
                          <span style={{ color: 'var(--rpg-ink-muted)' }}>Còn lại</span>
                          <strong
                            style={{
                              color: martCanAfford ? 'var(--rpg-ink-emerald)' : 'var(--rpg-ink-crimson)',
                            }}
                          >
                            {martCanAfford
                              ? `${martRemaining.toLocaleString('vi-VN')} ${currencyUnitShort(selectedMartItem.currency)}`
                              : `Thiếu ${Math.abs(martRemaining).toLocaleString('vi-VN')} ${currencyUnitShort(selectedMartItem.currency)}`}
                          </strong>
                        </div>
                      </div>

                      {/* Checkout Action Button */}
                      <div style={{ marginTop: 'auto', paddingTop: 4 }}>
                        <button
                          type="button"
                          className="rpg-btn rpg-btn-cobalt rpg-btn-block"
                          disabled={!martCanAfford || purchasing}
                          onClick={() => void handleMartBuy()}
                        >
                          {renderCurrencyIcon(selectedMartItem.currency, 17)}
                          <span>
                            {purchasing
                              ? 'Đang thanh toán...'
                              : martCanAfford
                                ? `Mua ngay ×${martBuyQty}`
                                : `Không đủ ${currencyUnit(selectedMartItem.currency)}`}
                          </span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="rpg-empty">
                      Chọn một vật phẩm trong sổ kho bên trái để xem chi tiết và thanh toán.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
          );
        })()}

        {/* ================================================================
            TAB 2: CỬA HÀNG BP (36 RLC-*, 19 HELD, 18 COS-*, 7 MATERIALS)
           ================================================================ */}
        {tab === 'bp' && (() => {
          const bpSubbar = (
            <div className="rpg-subbar">
              {BP_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`rpg-pocket-pill ${bpSub === cat.id ? 'active' : ''}`}
                  onClick={() => {
                    setBpSub(cat.id);
                    setSelectedBpId('');
                  }}
                >
                  <RpgItemIcon itemId={cat.iconItem} category={cat.iconCat} size={15} />
                  <span>{cat.label}</span>
                </button>
              ))}

              <div className="rpg-search-wrap">
                <RpgSearchIcon size={16} />
                <input
                  type="text"
                  className="rpg-input"
                  style={{ minHeight: 32, paddingTop: 4, paddingBottom: 4, fontSize: 12.5 }}
                  placeholder="Tìm cổ vật, trang sức..."
                  value={bpSearch}
                  onChange={(e) => setBpSearch(e.target.value)}
                />
              </div>

              <span className="rpg-pill rpg-pill-crimson" title="Huy hiệu Co-op Raid Boss">
                <RpgStarSealIcon size={14} />
                <span>{profile.raid_emblems} Raid</span>
              </span>
            </div>
          );

          return (
          <>
            {!isLandscapeCompact && bpSubbar}

            <div className="rpg-split">
              {/* Left Column: BP Stock Ledger */}
              <div className={`rpg-pane ${isLandscapeCompact ? 'rpg-pane-scroll-all' : ''}`}>
                {isLandscapeCompact && bpSubbar}
                <div className="rpg-list rpg-scroll" role="listbox" aria-label="Danh mục Cửa hàng BP">
                  {bpEntries.map((entry) => {
                    const isSelected = selectedBpEntry?.id === entry.id;
                    const unitShort = currencyUnitShort(entry.currency);
                    const priceColor =
                      entry.currency === 'bp'
                        ? 'var(--rpg-ink-cobalt)'
                        : entry.currency === 'raid_emblems'
                          ? 'var(--rpg-ink-crimson)'
                          : 'var(--rpg-ink-gold)';

                    return (
                      <button
                        key={entry.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`rpg-row ${isSelected ? 'selected' : ''}`}
                        onClick={() => setSelectedBpId(entry.id)}
                      >
                        <RpgItemIcon itemId={entry.id} category={entry.iconCategory} size={28} />
                        <div className="rpg-row-main">
                          <div className="rpg-row-title">{entry.name}</div>
                          <div className="rpg-row-sub">
                            {entry.unlockedUnique
                              ? `Đã sở hữu • ${entry.subNote}`
                              : `Đang có: ${entry.owned} • ${entry.subNote}`}
                          </div>
                        </div>
                        <div className="rpg-row-meta" style={{ color: priceColor }}>
                          {entry.unlockedUnique ? (
                            <span className="rpg-pill rpg-pill-forest">
                              <RpgCheckSealIcon size={13} />
                              <span>Đã có</span>
                            </span>
                          ) : (
                            <>
                              {renderCurrencyIcon(entry.currency, 15)}
                              <span>
                                {entry.currency === 'pokedollars'
                                  ? `₽ ${entry.price.toLocaleString('vi-VN')}`
                                  : `${entry.price.toLocaleString('vi-VN')} ${unitShort}`}
                              </span>
                            </>
                          )}
                        </div>
                      </button>
                    );
                  })}

                  {bpEntries.length === 0 && (
                    <div className="rpg-empty">
                      Không tìm thấy vật phẩm BP nào khớp với &ldquo;{bpSearch}&rdquo;.
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: BP Exchange Counter */}
              <div className="rpg-pane">
                <div className="rpg-inspect-card rpg-scroll" style={{ flex: 1 }}>
                  {selectedBpEntry ? (
                    (() => {
                      const bal = getBalance(selectedBpEntry.currency);
                      const canAfford = bal >= selectedBpEntry.price;
                      const remain = bal - selectedBpEntry.price;
                      const unitShort = currencyUnitShort(selectedBpEntry.currency);

                      return (
                        <>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                            <span className="rpg-section-label">Quầy Đổi Điểm BP</span>
                            <span className={`rpg-pill rpg-pill-${selectedBpEntry.badgeTone}`}>
                              {selectedBpEntry.badgeTone === 'forest' && <RpgShieldIcon size={12} />}
                              <span>{selectedBpEntry.badgeText}</span>
                            </span>
                          </div>

                          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                            <div className="rpg-icon-podium">
                              <RpgItemIcon
                                itemId={selectedBpEntry.id}
                                category={selectedBpEntry.iconCategory}
                                size={44}
                              />
                            </div>
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div
                                style={{
                                  fontSize: 16,
                                  fontWeight: 800,
                                  color: 'var(--rpg-ink)',
                                  lineHeight: 1.25,
                                }}
                              >
                                {selectedBpEntry.name}
                              </div>
                              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 5, marginTop: 6 }}>
                                {selectedBpEntry.type && (
                                  <TypeBadge type={selectedBpEntry.type} size="xs" />
                                )}
                                {selectedBpEntry.swatchColor && (
                                  <span
                                    title="Màu chủ đạo trang sức"
                                    style={{
                                      width: 14,
                                      height: 14,
                                      borderRadius: 4,
                                      background: selectedBpEntry.swatchColor,
                                      border: '1.5px solid #2A211C',
                                      display: 'inline-block',
                                    }}
                                  />
                                )}
                                <span className="rpg-pill rpg-pill-muted">
                                  {selectedBpEntry.unlockedUnique
                                    ? 'Đã mở khóa'
                                    : `Đang có: ${selectedBpEntry.owned}`}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="rpg-well" style={{ fontSize: 12.5, lineHeight: 1.5 }}>
                            {selectedBpEntry.description}
                          </div>

                          <hr className="rpg-divider" />

                          <div className="rpg-ledger-table">
                            <div className="rpg-ledger-row">
                              <span style={{ color: 'var(--rpg-ink-muted)' }}>Giá đổi</span>
                              <strong
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 5,
                                  fontSize: 14,
                                  color:
                                    selectedBpEntry.currency === 'bp'
                                      ? 'var(--rpg-ink-cobalt)'
                                      : selectedBpEntry.currency === 'raid_emblems'
                                        ? 'var(--rpg-ink-crimson)'
                                        : 'var(--rpg-ink-gold)',
                                }}
                              >
                                {renderCurrencyIcon(selectedBpEntry.currency, 16)}
                                <span>
                                  {selectedBpEntry.price.toLocaleString('vi-VN')} {unitShort}
                                </span>
                              </strong>
                            </div>
                            <div className="rpg-ledger-row">
                              <span style={{ color: 'var(--rpg-ink-muted)' }}>Số dư hiện tại</span>
                              <strong>
                                {bal.toLocaleString('vi-VN')} {unitShort}
                              </strong>
                            </div>
                            <div className="rpg-ledger-row">
                              <span style={{ color: 'var(--rpg-ink-muted)' }}>Còn lại</span>
                              <strong style={{ color: canAfford ? 'var(--rpg-ink-emerald)' : 'var(--rpg-ink-crimson)' }}>
                                {selectedBpEntry.unlockedUnique
                                  ? 'Đã sở hữu vĩnh viễn'
                                  : canAfford
                                    ? `${remain.toLocaleString('vi-VN')} ${unitShort}`
                                    : `Thiếu ${Math.abs(remain).toLocaleString('vi-VN')} ${unitShort}`}
                              </strong>
                            </div>
                          </div>

                          <div style={{ marginTop: 'auto', paddingTop: 4 }}>
                            <button
                              type="button"
                              className={`rpg-btn rpg-btn-block ${
                                selectedBpEntry.unlockedUnique
                                  ? 'rpg-btn-forest'
                                  : 'rpg-btn-cobalt'
                              }`}
                              disabled={selectedBpEntry.unlockedUnique || !canAfford || purchasing}
                              onClick={() => void handleBpBuy(selectedBpEntry)}
                            >
                              {selectedBpEntry.unlockedUnique ? (
                                <>
                                  <RpgCheckSealIcon size={17} />
                                  <span>Đã sở hữu</span>
                                </>
                              ) : (
                                <>
                                  {renderCurrencyIcon(selectedBpEntry.currency, 17)}
                                  <span>
                                    {purchasing
                                      ? 'Đang xử lý...'
                                      : canAfford
                                        ? `Đổi ngay (${selectedBpEntry.price.toLocaleString('vi-VN')} ${unitShort})`
                                        : `Không đủ ${currencyUnit(selectedBpEntry.currency)}`}
                                  </span>
                                </>
                              )}
                            </button>
                          </div>
                        </>
                      );
                    })()
                  ) : (
                    <div className="rpg-empty">
                      Chọn một Cổ vật, Held Item hoặc Trang sức từ danh sách để đổi điểm BP.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
          );
        })()}

        {/* ================================================================
            TAB 3: CHỢ ONLINE (PLAYER MARKET / GTS TRADING BOARD)
           ================================================================ */}
        {tab === 'gts' && (
          <div className="rpg-split rpg-split-wide-right">
            {/* Left Column: Inline List Pokemon from PC Box Form */}
            <div className="rpg-pane">
              <form
                onSubmit={handleListSubmit}
                className="rpg-inspect-card rpg-scroll"
                style={{ flex: 1 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <RpgTagIcon size={20} />
                  <strong style={{ fontSize: 14, color: 'var(--rpg-ink)' }}>
                    Đăng bán Pokémon từ Hộp PC
                  </strong>
                </div>

                <div className="rpg-well" style={{ fontSize: 12, lineHeight: 1.45, color: 'var(--rpg-ink-muted)' }}>
                  Chỉ có thể niêm yết Pokémon đang cất trong <strong>Hộp PC</strong> (khóa giao dịch nguyên tử chống nhân bản trên máy chủ).
                </div>

                <div>
                  <label
                    htmlFor="gts-pokemon-select"
                    className="rpg-section-label"
                    style={{ display: 'block', marginBottom: 5 }}
                  >
                    Chọn Pokémon trong Hộp PC ({profile.pc_box.length})
                  </label>
                  <select
                    id="gts-pokemon-select"
                    className="rpg-select"
                    value={resolvedSellUid}
                    onChange={(e) => setSellUid(e.target.value)}
                    disabled={profile.pc_box.length === 0}
                  >
                    {profile.pc_box.length === 0 ? (
                      <option value="">Hộp PC đang trống</option>
                    ) : (
                      profile.pc_box.map((mon) => {
                        const sp = POKEMON_BY_ID[mon.species_id];
                        const flags = [
                          mon.is_shiny ? 'Shiny' : '',
                          mon.is_alpha ? 'Alpha' : '',
                        ]
                          .filter(Boolean)
                          .join(', ');
                        return (
                          <option key={mon.uid} value={mon.uid}>
                            {mon.nickname || sp?.display_name} — Lv.{mon.level} ({mon.nature})
                            {flags ? ` [${flags}]` : ''}
                          </option>
                        );
                      })
                    )}
                  </select>
                </div>

                {/* Selected PC Pokemon Live Preview Card */}
                {selectedSellMon && (() => {
                  const sp = POKEMON_BY_ID[selectedSellMon.species_id];
                  const ivSum =
                    selectedSellMon.ivs.hp +
                    selectedSellMon.ivs.atk +
                    selectedSellMon.ivs.def +
                    selectedSellMon.ivs.spa +
                    selectedSellMon.ivs.spd +
                    selectedSellMon.ivs.spe;
                  return (
                    <div className="rpg-card" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <div className="rpg-sprite-well">
                        <PokemonThumb
                          speciesId={selectedSellMon.species_id}
                          size={48}
                          isShiny={selectedSellMon.is_shiny}
                          isAlpha={selectedSellMon.is_alpha}
                          cosmeticId={selectedSellMon.cosmetic_id}
                          showBadges={false}
                        />
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--rpg-ink)' }}>
                          {selectedSellMon.nickname || sp?.display_name}
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                          <span className="rpg-pill rpg-pill-cobalt">Lv.{selectedSellMon.level}</span>
                          <span className="rpg-pill rpg-pill-muted">{selectedSellMon.nature}</span>
                          <span className="rpg-pill rpg-pill-muted">IV {ivSum}/186</span>
                          {selectedSellMon.is_shiny && (
                            <span className="rpg-pill rpg-pill-gold">
                              <RpgSparkleIcon size={11} />
                              <span>Shiny</span>
                            </span>
                          )}
                          {selectedSellMon.is_alpha && (
                            <span className="rpg-pill rpg-pill-crimson">Alpha</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <div>
                  <label
                    htmlFor="gts-price-input"
                    className="rpg-section-label"
                    style={{ display: 'block', marginBottom: 5 }}
                  >
                    Giá niêm yết (Pokédollar ₽)
                  </label>
                  <input
                    id="gts-price-input"
                    type="number"
                    className="rpg-input"
                    min={100}
                    max={9999999}
                    step={100}
                    value={sellPrice}
                    onChange={(e) => setSellPrice(e.target.value)}
                  />
                  <div style={{ display: 'flex', gap: 5, marginTop: 6, flexWrap: 'wrap' }}>
                    {[1000, 5000, 20000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className="rpg-btn rpg-btn-ghost rpg-btn-xs"
                        onClick={() => setSellPrice(String(preset))}
                      >
                        ₽ {preset.toLocaleString('vi-VN')}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ marginTop: 'auto', paddingTop: 4 }}>
                  <button
                    type="submit"
                    className="rpg-btn rpg-btn-gold rpg-btn-block"
                    disabled={profile.pc_box.length === 0 || submittingGts}
                  >
                    <RpgTagIcon size={16} />
                    <span>{submittingGts ? 'Đang niêm yết...' : 'Đăng lên Chợ Online'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Right Column: Live Parchment Trading Board */}
            <div className="rpg-pane">
              <div className="rpg-banner">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <RpgMarketStallIcon size={20} />
                  <strong style={{ fontSize: 13.5, color: 'var(--rpg-ink)' }}>
                    Bảng Giao Dịch Chợ Online
                  </strong>
                  <span className="rpg-pill rpg-pill-cobalt">{listings.length} tin rao</span>
                </div>

                <button
                  type="button"
                  className="rpg-btn rpg-btn-ghost rpg-btn-sm"
                  disabled={loadingMarket}
                  onClick={() => void fetchMarket()}
                >
                  <RpgRefreshIcon size={14} />
                  <span>{loadingMarket ? 'Đang tải...' : 'Làm mới'}</span>
                </button>
              </div>

              <div className="rpg-list rpg-scroll" style={{ gap: 8, padding: 9 }}>
                {listings.map((item) => {
                  const sp = POKEMON_BY_ID[item.pokemon.species_id];
                  const isOwn = item.seller_id === profile.id;
                  const ivSum =
                    item.pokemon.ivs.hp +
                    item.pokemon.ivs.atk +
                    item.pokemon.ivs.def +
                    item.pokemon.ivs.spa +
                    item.pokemon.ivs.spd +
                    item.pokemon.ivs.spe;
                  const canAfford = profile.pokedollars >= item.price_pokedollars;

                  return (
                    <div
                      key={item.id}
                      className="rpg-card"
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                        padding: 11,
                      }}
                    >
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <div className="rpg-sprite-well">
                          <PokemonThumb
                            speciesId={item.pokemon.species_id}
                            size={48}
                            isShiny={item.pokemon.is_shiny}
                            isAlpha={item.pokemon.is_alpha}
                            cosmeticId={item.pokemon.cosmetic_id}
                            showBadges={false}
                          />
                        </div>

                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                              flexWrap: 'wrap',
                            }}
                          >
                            <strong style={{ fontSize: 14, color: 'var(--rpg-ink)' }}>
                              {item.pokemon.nickname || sp?.display_name}
                            </strong>
                            {sp?.types.map((t) => (
                              <TypeBadge key={t} type={t} size="xs" />
                            ))}
                          </div>

                          <div
                            style={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: 4,
                              marginTop: 5,
                            }}
                          >
                            <span className="rpg-pill rpg-pill-cobalt">
                              Lv.{item.pokemon.level}
                            </span>
                            <span className="rpg-pill rpg-pill-muted">{item.pokemon.nature}</span>
                            <span className="rpg-pill rpg-pill-muted">IV {ivSum}/186</span>
                            {item.pokemon.is_shiny && (
                              <span className="rpg-pill rpg-pill-gold">
                                <RpgSparkleIcon size={11} />
                                <span>Shiny</span>
                              </span>
                            )}
                            {item.pokemon.is_alpha && (
                              <span className="rpg-pill rpg-pill-crimson">Alpha</span>
                            )}
                          </div>

                          <div
                            style={{
                              fontSize: 11.5,
                              color: 'var(--rpg-ink-muted)',
                              marginTop: 4,
                            }}
                          >
                            Người bán: <strong>{item.seller_name}</strong>
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                          paddingTop: 7,
                          borderTop: '1px dashed var(--rpg-border-soft)',
                          flexWrap: 'wrap',
                        }}
                      >
                        <span className="rpg-coin-badge">
                          <RpgCoinIcon size={15} />
                          <span>{item.price_pokedollars.toLocaleString('vi-VN')} ₽</span>
                        </span>

                        {isOwn ? (
                          <span className="rpg-pill rpg-pill-gold">Đang niêm yết (Của bạn)</span>
                        ) : (
                          <button
                            type="button"
                            className={`rpg-btn rpg-btn-sm ${
                              canAfford ? 'rpg-btn-forest' : 'rpg-btn-ghost'
                            }`}
                            disabled={!canAfford || submittingGts}
                            onClick={() => void handleBuyListing(item.id)}
                          >
                            <RpgCoinIcon size={14} />
                            <span>{canAfford ? 'Mua' : 'Không đủ ₽'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {!loadingMarket && listings.length === 0 && (
                  <div className="rpg-empty">
                    <div style={{ marginBottom: 8 }}>
                      <RpgMarketStallIcon size={34} />
                    </div>
                    <div>
                      Chưa có Pokémon nào đang rao bán trên Chợ Online. Hãy chọn một Pokémon từ Hộp PC để niêm yết đầu tiên!
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
