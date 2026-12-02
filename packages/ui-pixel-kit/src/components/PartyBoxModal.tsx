import React, { useMemo, useState } from 'react';
import {
  ABILITIES_BY_NAME,
  COSMETICS_BY_ID,
  COSMETICS_LIST,
  HELD_ITEMS_BY_ID,
  HELD_ITEMS_LIST,
  MOVES_BY_NAME,
  POKEBALLS_BY_ID,
  POKEBALLS_LIST,
  POKEMON_BY_ID,
  RELICS_BY_ID,
  RELICS_LIST,
  SHOP_CATALOG,
  SHOP_ITEMS_BY_ID,
  TMS_LIST,
  TUTOR_SCROLLS_LIST,
  ZONES_BY_ID,
  type PokemonType,
} from '@pokemon/game-data';
import {
  checkEvolution,
  computeEvolutionSuccessChance,
  getDirectEvolutionEdges,
  resolveActiveLeadPokemon,
  resolveRequiredEvolutionItem,
  type PokemonInstance,
} from '@pokemon/shared';
import { useGameStore } from '../store';
import { useLandscapeCompact } from '../useLandscapeCompact';
import { PokemonThumb } from './PokemonThumb';
import {
  RpgBagIcon,
  RpgBallIcon,
  RpgBoxIcon,
  RpgCheckSealIcon,
  RpgCloseIcon,
  RpgDiscIcon,
  RpgGemIcon,
  RpgHeartIcon,
  RpgItemIcon,
  RpgLockIcon,
  RpgPotionIcon,
  RpgScrollIcon,
  RpgSearchIcon,
  RpgShieldIcon,
  RpgSparkleIcon,
  RpgSwapIcon,
} from './RpgIcons';
import { TypeBadge } from './TypeBadge';

export interface PartyBoxModalProps {
  onClose?: () => void;
}

type TopTab = 'party' | 'bag' | 'box';
type DetailTab = 'stats' | 'equip' | 'moves' | 'evolve';
type BagPocket = 'all' | 'ball' | 'medicine' | 'relic' | 'cosmetic' | 'tm';

type BagEntryKind =
  | 'ball'
  | 'medicine'
  | 'relic'
  | 'held'
  | 'stone'
  | 'cosmetic'
  | 'tm'
  | 'tutor'
  | 'material'
  | 'key';

interface BagEntry {
  key: string;
  id: string;
  name: string;
  pocket: Exclude<BagPocket, 'all'>;
  kind: BagEntryKind;
  iconCategory: string;
  categoryLabel: string;
  description: string;
  qty: number;
  infinite?: boolean;
  typeTag?: PokemonType;
  metaRows: Array<{ label: string; value: string }>;
  tmCode?: string;
  tutorCode?: string;
}

const STATUS_LABELS: Record<string, string> = {
  burn: 'BỎNG',
  paralysis: 'TÊ LIỆT',
  poison: 'ĐỘC',
  bad_poison: 'KỊCH ĐỘC',
  sleep: 'NGỦ',
  freeze: 'ĐÓNG BĂNG',
};

const STAT_META: ReadonlyArray<{
  key: 'hp' | 'atk' | 'def' | 'spa' | 'spd' | 'spe';
  label: string;
  barColor: string;
}> = [
  { key: 'hp', label: 'HP', barColor: '#36A85C' },
  { key: 'atk', label: 'ATK', barColor: '#D4563B' },
  { key: 'def', label: 'DEF', barColor: '#D99B26' },
  { key: 'spa', label: 'SPA', barColor: '#3274C2' },
  { key: 'spd', label: 'SPD', barColor: '#2E8B6E' },
  { key: 'spe', label: 'SPE', barColor: '#9C52B5' },
];

const ANCHOR_LABELS: Record<string, string> = {
  head: 'Đầu',
  neck: 'Cổ',
  aura: 'Hào quang',
};

const ChevronIcon: React.FC<{ dir: 'up' | 'down'; size?: number }> = ({ dir, size = 12 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
  >
    <path
      d={dir === 'up' ? 'M3.5 10.5 L8 5.5 L12.5 10.5' : 'M3.5 5.5 L8 10.5 L12.5 5.5'}
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function getHpTier(current: number, max: number): 'high' | 'mid' | 'low' {
  const pct = (current / Math.max(1, max)) * 100;
  if (pct > 50) return 'high';
  if (pct > 20) return 'mid';
  return 'low';
}

function getHeldItemName(itemId: string | null): string | null {
  if (!itemId) return null;
  return (
    RELICS_BY_ID[itemId]?.name_vi ??
    HELD_ITEMS_BY_ID[itemId]?.name_vi ??
    SHOP_ITEMS_BY_ID[itemId]?.name_vi ??
    itemId
  );
}

function getEvoItemName(itemId: string): string {
  return SHOP_ITEMS_BY_ID[itemId]?.name_vi ?? itemId;
}

export const PartyBoxModal: React.FC<PartyBoxModalProps> = ({ onClose }) => {
  const profile = useGameStore((s) => s.profile);
  const worldClock = useGameStore((s) => s.worldClock);
  const reorderParty = useGameStore((s) => s.reorderParty);
  const equipPokemon = useGameStore((s) => s.equipPokemon);
  const learnMove = useGameStore((s) => s.learnMove);
  const relearnMove = useGameStore((s) => s.relearnMove);
  const evolvePokemon = useGameStore((s) => s.evolvePokemon);
  const healParty = useGameStore((s) => s.healParty);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const isLandscapeCompact = useLandscapeCompact();

  const [topTab, setTopTab] = useState<TopTab>('party');

  // Party & PC Box selection state
  const [selectedPartyUid, setSelectedPartyUid] = useState<string | null>(null);
  const [selectedBoxUid, setSelectedBoxUid] = useState<string | null>(null);
  const [boxSearch, setBoxSearch] = useState('');
  const [detailTab, setDetailTab] = useState<DetailTab>('stats');
  const [moveSourceTab, setMoveSourceTab] = useState<'tm' | 'tutor' | 'relearn'>('tm');
  const [moveSearch, setMoveSearch] = useState('');
  const [replaceIndex, setReplaceIndex] = useState<number>(0);

  // Bag tab Master-Detail state
  const [bagPocket, setBagPocket] = useState<BagPocket>('all');
  const [bagSearch, setBagSearch] = useState('');
  const [selectedBagKey, setSelectedBagKey] = useState<string | null>(null);
  const [bagTargetUid, setBagTargetUid] = useState<string | null>(null);
  const [bagReplaceSlot, setBagReplaceSlot] = useState<number>(0);

  // Box swap target when party is full
  const [swapPartyUid, setSwapPartyUid] = useState<string | null>(null);

  const party = profile?.party ?? [];
  const pcBox = profile?.pc_box ?? [];

  const selectedPartyMon: PokemonInstance | undefined = useMemo(
    () => party.find((p) => p.uid === selectedPartyUid) ?? party[0],
    [party, selectedPartyUid],
  );

  const filteredBox = useMemo(() => {
    const q = boxSearch.trim().toLowerCase();
    if (!q) return pcBox;
    return pcBox.filter((p) => {
      const sp = POKEMON_BY_ID[p.species_id];
      return (
        (p.nickname ?? '').toLowerCase().includes(q) ||
        (sp?.display_name ?? '').toLowerCase().includes(q) ||
        String(p.species_id).includes(q)
      );
    });
  }, [pcBox, boxSearch]);

  const selectedBoxMon: PokemonInstance | undefined = useMemo(
    () => filteredBox.find((p) => p.uid === selectedBoxUid) ?? filteredBox[0] ?? pcBox[0],
    [filteredBox, pcBox, selectedBoxUid],
  );

  const unlockedTmSet = useMemo(() => new Set(profile?.unlocked_tms ?? []), [profile?.unlocked_tms]);
  const unlockedTutorSet = useMemo(
    () => new Set(profile?.unlocked_tutors ?? []),
    [profile?.unlocked_tutors],
  );
  const unlockedCosSet = useMemo(
    () => new Set(profile?.wardrobe.unlocked_cosmetics ?? []),
    [profile?.wardrobe.unlocked_cosmetics],
  );

  // Unified Trainer Bag ledger entries across all pockets
  const allBagEntries = useMemo<BagEntry[]>(() => {
    if (!profile) return [];
    const entries: BagEntry[] = [];
    const seenInventoryIds = new Set<string>();

    // 1. Poké Balls
    for (const ball of POKEBALLS_LIST) {
      const qty = profile.inventory[ball.id] ?? 0;
      if (qty <= 0) continue;
      seenInventoryIds.add(ball.id);
      const shopDef = SHOP_ITEMS_BY_ID[ball.id];
      entries.push({
        key: `ball:${ball.id}`,
        id: ball.id,
        name: ball.name_vi,
        pocket: 'ball',
        kind: 'ball',
        iconCategory: 'ball',
        categoryLabel: 'Poké Ball',
        description: shopDef?.description ?? ball.condition_desc,
        qty,
        metaRows: [
          { label: 'Hệ số cơ bản', value: `${ball.base_multiplier.toFixed(1)}×` },
          { label: 'Điều kiện nổi bật', value: ball.condition_desc },
        ],
      });
    }

    // 2. Medicines
    for (const item of SHOP_CATALOG) {
      if (item.category !== 'medicine') continue;
      const qty = profile.inventory[item.item_id] ?? 0;
      if (qty <= 0) continue;
      seenInventoryIds.add(item.item_id);
      const meta: Array<{ label: string; value: string }> = [];
      if (item.heal_hp) {
        meta.push({
          label: 'Hồi phục HP',
          value: item.heal_hp >= 999 ? 'Toàn bộ HP' : `+${item.heal_hp} HP`,
        });
      }
      if (item.cures_status) {
        meta.push({ label: 'Trạng thái', value: 'Giải sạch trạng thái bất lợi' });
      }
      if (item.revive) {
        meta.push({ label: 'Hồi sinh', value: 'Đưa Pokémon ngất trở lại chiến đấu' });
      }
      if (meta.length === 0) {
        meta.push({ label: 'Phân loại', value: 'Dược phẩm hỗ trợ' });
      }
      entries.push({
        key: `med:${item.item_id}`,
        id: item.item_id,
        name: item.name_vi,
        pocket: 'medicine',
        kind: 'medicine',
        iconCategory: 'medicine',
        categoryLabel: 'Dược Phẩm',
        description: item.description,
        qty,
        metaRows: meta,
      });
    }

    // 3. Battle Relics (Group A - PvP legal)
    for (const relic of RELICS_LIST) {
      const qty = profile.inventory[relic.id] ?? 0;
      if (qty <= 0) continue;
      seenInventoryIds.add(relic.id);
      entries.push({
        key: `relic:${relic.id}`,
        id: relic.id,
        name: relic.name_vi,
        pocket: 'relic',
        kind: 'relic',
        iconCategory: 'relic',
        categoryLabel: 'Cổ Vật PvP (RLC)',
        description: relic.effect_desc,
        qty,
        typeTag: relic.type,
        metaRows: [
          { label: 'Mã Cổ vật', value: relic.id },
          { label: 'Vai trò', value: relic.role === 'offense' ? 'Tấn công' : 'Phòng thủ' },
          { label: 'Đấu trường PvP', value: 'Hợp lệ Chuẩn PvP' },
        ],
      });
    }

    // 4. Held Items (Group B - PvE/Raid/Tower)
    for (const held of HELD_ITEMS_LIST) {
      const qty = profile.inventory[held.id] ?? 0;
      if (qty <= 0) continue;
      seenInventoryIds.add(held.id);
      entries.push({
        key: `held:${held.id}`,
        id: held.id,
        name: held.name_vi,
        pocket: 'relic',
        kind: 'held',
        iconCategory: 'held',
        categoryLabel: 'Vật Phẩm Cầm Tay (PvE)',
        description: held.effect_desc,
        qty,
        metaRows: [
          { label: 'Nhóm trang bị', value: 'Nhóm B (PvE / Raid / Tháp)' },
          { label: 'Quy tắc PvP', value: 'Tạm khóa trong PvP Ranked' },
        ],
      });
    }

    // 5. Evolution Stones & Linking Cord
    for (const stone of SHOP_CATALOG) {
      if (stone.category !== 'stone') continue;
      const qty = profile.inventory[stone.item_id] ?? 0;
      if (qty <= 0) continue;
      seenInventoryIds.add(stone.item_id);
      entries.push({
        key: `stone:${stone.item_id}`,
        id: stone.item_id,
        name: stone.name_vi,
        pocket: 'relic',
        kind: 'stone',
        iconCategory: 'stone',
        categoryLabel: 'Đá Tiến Hóa',
        description: stone.description,
        qty,
        metaRows: [
          { label: 'Công dụng', value: 'Kích hoạt tiến hóa trực tiếp cho Pokémon phù hợp' },
        ],
      });
    }

    // 6. Lab Materials & Misc Inventory Items
    for (const mat of SHOP_CATALOG) {
      if (mat.category !== 'material') continue;
      const qty = profile.inventory[mat.item_id] ?? 0;
      if (qty <= 0) continue;
      seenInventoryIds.add(mat.item_id);
      entries.push({
        key: `mat:${mat.item_id}`,
        id: mat.item_id,
        name: mat.name_vi,
        pocket: 'relic',
        kind: 'material',
        iconCategory: 'material',
        categoryLabel: 'Nguyên Liệu / Hỗ Trợ',
        description: mat.description,
        qty,
        metaRows: [{ label: 'Phân loại', value: 'Vật phẩm bồi dưỡng & chế tác' }],
      });
    }

    // 7. Cosmetics (COS-*)
    for (const cos of COSMETICS_LIST) {
      const invQty = profile.inventory[cos.id] ?? 0;
      if (!unlockedCosSet.has(cos.id) && invQty <= 0) continue;
      seenInventoryIds.add(cos.id);
      entries.push({
        key: `cos:${cos.id}`,
        id: cos.id,
        name: cos.name_vi,
        pocket: 'cosmetic',
        kind: 'cosmetic',
        iconCategory: 'cosmetic',
        categoryLabel: 'Phụ Kiện Pokémon (COS)',
        description: `Trang sức hiển thị trực tiếp lên sprite Pokémon ở vị trí ${ANCHOR_LABELS[cos.anchor] ?? cos.anchor}. Thuần thẩm mỹ, 0% chỉ số chiến đấu PvP.`,
        qty: Math.max(1, invQty),
        infinite: unlockedCosSet.has(cos.id),
        typeTag: cos.type,
        metaRows: [
          { label: 'Mã Phụ kiện', value: cos.id },
          { label: 'Vị trí gắn', value: ANCHOR_LABELS[cos.anchor] ?? cos.anchor.toUpperCase() },
          { label: 'Tường lửa PvP', value: '0% Chỉ số chiến đấu' },
        ],
      });
    }

    // 8. Unlocked TMs (Infinite reuse)
    for (const tm of TMS_LIST) {
      if (!unlockedTmSet.has(tm.code)) continue;
      const mDef = MOVES_BY_NAME[tm.move_name];
      const moveVi = mDef?.name_vi ?? mDef?.display_name ?? tm.move_name;
      entries.push({
        key: `tm:${tm.code}`,
        id: tm.code,
        name: `${tm.code} — ${moveVi}`,
        pocket: 'tm',
        kind: 'tm',
        iconCategory: 'tm',
        categoryLabel: 'Đĩa Kỹ Thuật (TM)',
        description: mDef?.effect_en
          ? `Đĩa TM tái sử dụng vô hạn dạy chiêu ${moveVi}. Nguồn: ${tm.source_label}.`
          : `Đĩa Kỹ Thuật tái sử dụng vô hạn (${tm.source_label}).`,
        qty: 1,
        infinite: true,
        typeTag: tm.type,
        tmCode: tm.code,
        metaRows: [
          { label: 'Sức mạnh / Chính xác', value: `Pow ${mDef?.power ?? '—'} • Acc ${mDef?.accuracy ?? '—'}` },
          { label: 'PP tối đa', value: `${mDef?.pp ?? '—'} PP` },
          { label: 'Nguồn mở khóa', value: tm.source_label },
        ],
      });
    }

    // 9. Unlocked Move Tutor Scrolls
    for (const scroll of TUTOR_SCROLLS_LIST) {
      if (!unlockedTutorSet.has(scroll.code)) continue;
      const mDef = MOVES_BY_NAME[scroll.move_name];
      const moveVi = mDef?.name_vi ?? mDef?.display_name ?? scroll.move_name;
      entries.push({
        key: `tutor:${scroll.code}`,
        id: scroll.code,
        name: `${scroll.code} — ${moveVi}`,
        pocket: 'tm',
        kind: 'tutor',
        iconCategory: 'tutor',
        categoryLabel: 'Sách Truyền Chiêu',
        description: `Bí kíp truyền chiêu ${moveVi} cho Pokémon trong đội. Nguồn: ${scroll.source_label}.`,
        qty: 1,
        infinite: true,
        typeTag: scroll.type,
        tutorCode: scroll.code,
        metaRows: [
          { label: 'Sức mạnh / Chính xác', value: `Pow ${mDef?.power ?? '—'} • Acc ${mDef?.accuracy ?? '—'}` },
          { label: 'PP tối đa', value: `${mDef?.pp ?? '—'} PP` },
          { label: 'Nguồn', value: scroll.source_label },
        ],
      });
    }

    // 10. Key Items & any remaining inventory keys
    for (const keyItem of profile.key_items) {
      entries.push({
        key: `key:${keyItem}`,
        id: keyItem,
        name: SHOP_ITEMS_BY_ID[keyItem]?.name_vi ?? keyItem,
        pocket: 'relic',
        kind: 'key',
        iconCategory: 'key',
        categoryLabel: 'Vật Phẩm Cốt Truyện',
        description:
          SHOP_ITEMS_BY_ID[keyItem]?.description ??
          'Vật phẩm quan trọng mở khóa khu vực và tính năng đặc biệt trên hành trình Kanto.',
        qty: 1,
        infinite: true,
        metaRows: [{ label: 'Phân loại', value: 'Vật phẩm quan trọng (Không tiêu hao)' }],
      });
    }

    for (const [itemId, rawQty] of Object.entries(profile.inventory)) {
      if (rawQty <= 0 || seenInventoryIds.has(itemId)) continue;
      if (itemId.startsWith('TM') || itemId.startsWith('TUTOR-')) continue;
      const shopDef = SHOP_ITEMS_BY_ID[itemId];
      const ballDef = POKEBALLS_BY_ID[itemId];
      const pocket: Exclude<BagPocket, 'all'> =
        ballDef || shopDef?.category === 'ball'
          ? 'ball'
          : shopDef?.category === 'medicine'
            ? 'medicine'
            : shopDef?.category === 'cosmetic'
              ? 'cosmetic'
              : 'relic';
      entries.push({
        key: `extra:${itemId}`,
        id: itemId,
        name: shopDef?.name_vi ?? ballDef?.name_vi ?? itemId,
        pocket,
        kind: pocket === 'ball' ? 'ball' : pocket === 'medicine' ? 'medicine' : 'material',
        iconCategory: shopDef?.category ?? pocket,
        categoryLabel: shopDef?.category === 'ball' ? 'Poké Ball' : 'Vật Phẩm Khác',
        description: shopDef?.description ?? 'Vật phẩm lưu trữ trong túi hành trang của Huấn luyện viên.',
        qty: rawQty,
        metaRows: [{ label: 'Mã vật phẩm', value: itemId }],
      });
    }

    return entries;
  }, [profile, unlockedCosSet, unlockedTmSet, unlockedTutorSet]);

  const pocketCounts = useMemo(() => {
    const counts: Record<BagPocket, number> = {
      all: allBagEntries.length,
      ball: 0,
      medicine: 0,
      relic: 0,
      cosmetic: 0,
      tm: 0,
    };
    for (const e of allBagEntries) {
      counts[e.pocket] += 1;
    }
    return counts;
  }, [allBagEntries]);

  const filteredBagEntries = useMemo(() => {
    const q = bagSearch.trim().toLowerCase();
    return allBagEntries.filter((entry) => {
      if (bagPocket !== 'all' && entry.pocket !== bagPocket) return false;
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.id.toLowerCase().includes(q) ||
        entry.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [allBagEntries, bagPocket, bagSearch]);

  const selectedBagEntry = useMemo(
    () =>
      filteredBagEntries.find((e) => e.key === selectedBagKey) ??
      filteredBagEntries[0] ??
      null,
    [filteredBagEntries, selectedBagKey],
  );

  const bagTargetMon: PokemonInstance | undefined = useMemo(
    () => party.find((p) => p.uid === bagTargetUid) ?? party[0],
    [party, bagTargetUid],
  );

  const swapPartyMon: PokemonInstance | undefined = useMemo(
    () => party.find((p) => p.uid === swapPartyUid) ?? party[party.length - 1],
    [party, swapPartyUid],
  );

  if (!profile) return null;

  const handleClose = () => {
    if (onClose) onClose();
    else setActiveModal(null);
  };

  const byUid = useMemo(() => {
    const map = new Map<string, PokemonInstance>();
    for (const m of party) map.set(m.uid, m);
    for (const m of pcBox) map.set(m.uid, m);
    return map;
  }, [party, pcBox]);

  const resolveLeadUid = (nextPartyUids: readonly string[]): string | null => {
    const ordered = nextPartyUids.map((id) => byUid.get(id)).filter((m): m is PokemonInstance => Boolean(m));
    return resolveActiveLeadPokemon(ordered)?.uid ?? nextPartyUids[0] ?? null;
  };

  // Party & PC Box store mutations (always keep Partner synced 100% with active battle lead!)
  const moveInParty = (uid: string, delta: -1 | 1) => {
    const idx = party.findIndex((p) => p.uid === uid);
    if (idx < 0) return;
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= party.length) return;
    const nextParty = party.map((p) => p.uid);
    const tmp = nextParty[idx]!;
    nextParty[idx] = nextParty[nextIdx]!;
    nextParty[nextIdx] = tmp;
    void reorderParty(nextParty, pcBox.map((p) => p.uid), resolveLeadUid(nextParty));
  };

  const makePartyLead = (uid: string) => {
    const idx = party.findIndex((p) => p.uid === uid);
    if (idx <= 0) return;
    const nextParty = [uid, ...party.filter((p) => p.uid !== uid).map((p) => p.uid)];
    void reorderParty(nextParty, pcBox.map((p) => p.uid), resolveLeadUid(nextParty));
  };

  const sendToBox = (uid: string) => {
    if (party.length <= 1) return;
    const nextParty = party.filter((p) => p.uid !== uid).map((p) => p.uid);
    const nextBox = [...pcBox.map((p) => p.uid), uid];
    void reorderParty(nextParty, nextBox, resolveLeadUid(nextParty));
  };

  const bringToParty = (uid: string) => {
    if (party.length >= 6) return;
    const nextParty = [...party.map((p) => p.uid), uid];
    const nextBox = pcBox.filter((p) => p.uid !== uid).map((p) => p.uid);
    void reorderParty(nextParty, nextBox, resolveLeadUid(nextParty));
    setSelectedPartyUid(uid);
  };

  const swapBoxWithParty = (boxUid: string, partyUid: string) => {
    const pIdx = party.findIndex((p) => p.uid === partyUid);
    const bIdx = pcBox.findIndex((p) => p.uid === boxUid);
    if (pIdx < 0 || bIdx < 0) return;
    const nextParty = party.map((p) => p.uid);
    const nextBox = pcBox.map((p) => p.uid);
    nextParty[pIdx] = boxUid;
    nextBox[bIdx] = partyUid;
    void reorderParty(nextParty, nextBox, resolveLeadUid(nextParty));
    setSelectedBoxUid(partyUid);
    setSelectedPartyUid(boxUid);
  };

  const setAsPartner = (uid: string) => {
    const inParty = party.some((p) => p.uid === uid);
    const nextParty = inParty ? [uid, ...party.filter((p) => p.uid !== uid).map((p) => p.uid)] : party.map((p) => p.uid);
    void reorderParty(
      nextParty,
      pcBox.map((p) => p.uid),
      resolveLeadUid(nextParty),
    );
  };

  const ownedRelics = RELICS_LIST.filter((r) => (profile.inventory[r.id] ?? 0) > 0);
  const ownedHeldItems = HELD_ITEMS_LIST.filter((h) => (profile.inventory[h.id] ?? 0) > 0);
  const ownedCosmetics = COSMETICS_LIST.filter(
    (c) => unlockedCosSet.has(c.id) || (profile.inventory[c.id] ?? 0) > 0,
  );
  const ownedMedicines = SHOP_CATALOG.filter(
    (item) => item.category === 'medicine' && (profile.inventory[item.item_id] ?? 0) > 0,
  );
  const evolutionStones = SHOP_CATALOG.filter((item) => item.category === 'stone');

  /**
   * Reusable Archival Pokémon Inspector Panel for both Đội hình & Hộp PC tabs.
   * Preserves Stats/IV/EV, Moveset, Medicine Heal, Relics/Held/Cosmetics, 60 TMs, 35 Tutor Scrolls, and Evolution!
   */
  const renderPokemonInspector = (mon: PokemonInstance | undefined, isInParty: boolean) => {
    if (!mon) {
      return (
        <div className="rpg-inspect-card" style={{ flex: 1, justifyContent: 'center' }}>
          <div className="rpg-empty">
            <RpgBallIcon ballId="poke-ball" size={34} />
            <div style={{ marginTop: 8, fontWeight: 700 }}>Chọn một Pokémon để xem hồ sơ chi tiết.</div>
          </div>
        </div>
      );
    }

    const sp = POKEMON_BY_ID[mon.species_id];
    const hpPct = Math.max(0, Math.min(100, Math.round((mon.current_hp / Math.max(1, mon.max_hp)) * 100)));
    const hpTier = getHpTier(mon.current_hp, mon.max_hp);
    const expPct = Math.max(
      0,
      Math.min(100, Math.round((mon.exp / Math.max(1, mon.next_level_exp)) * 100)),
    );
    const partyIdx = isInParty ? party.findIndex((p) => p.uid === mon.uid) : -1;
    const isLead = isInParty && partyIdx === 0;
    const isPartner = profile.partner_uid === mon.uid;
    const directEvoEdges = getDirectEvolutionEdges(mon.species_id);
    const levelEvoCheck = checkEvolution(mon, 'level_up', {
      clock: worldClock,
      zoneId: profile.zone_id,
    });
    const abilityDef = ABILITIES_BY_NAME[mon.ability];
    const heldName = getHeldItemName(mon.held_item_id);
    const cosmeticDef = mon.cosmetic_id ? COSMETICS_BY_ID[mon.cosmetic_id] : null;
    const maxStat = Math.max(
      120,
      mon.stats.hp,
      mon.stats.atk,
      mon.stats.def,
      mon.stats.spa,
      mon.stats.spd,
      mon.stats.spe,
    );

    return (
      <div className="rpg-inspect-card rpg-scroll" style={{ flex: 1 }}>
        {/* Header Profile Band */}
        <div style={{ display: 'flex', gap: 11, alignItems: 'flex-start' }}>
          <div className="rpg-icon-podium rpg-party-podium" style={{ width: 76, height: 76 }}>
            <PokemonThumb
              speciesId={mon.species_id}
              size={68}
              isShiny={mon.is_shiny}
              isAlpha={mon.is_alpha}
              cosmeticId={mon.cosmetic_id}
              animate
            />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <strong style={{ fontSize: 16, fontWeight: 800, color: 'var(--rpg-ink)' }}>
                {mon.nickname || sp?.display_name || `#${mon.species_id}`}
              </strong>
              <span className="rpg-pill rpg-pill-gold">Lv.{mon.level}</span>
              {isLead && <span className="rpg-pill rpg-pill-crimson">#1 CHỦ LỰC</span>}
              {mon.is_shiny && (
                <span className="rpg-pill rpg-pill-gold">
                  <RpgSparkleIcon size={12} /> SHINY
                </span>
              )}
              {mon.is_alpha && <span className="rpg-pill rpg-pill-crimson">ALPHA</span>}
              {mon.status !== 'none' && (
                <span className="rpg-pill rpg-pill-crimson">{STATUS_LABELS[mon.status] ?? mon.status}</span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap', marginTop: 5 }}>
              {sp?.types.map((t) => (
                <TypeBadge key={t} type={t} size="xs" />
              ))}
              <span className="rpg-pill rpg-pill-muted">Tính cách: {mon.nature}</span>
              <span className="rpg-pill rpg-pill-cobalt">
                {abilityDef?.name_vi ?? abilityDef?.display_name ?? mon.ability}
                {mon.is_hidden_ability ? ' (HA)' : ''}
              </span>
            </div>

            {/* HP & EXP Gauges */}
            <div style={{ marginTop: 7, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--rpg-ink-muted)', width: 24 }}>
                  HP
                </span>
                <div className="rpg-hp-track" style={{ flex: 1 }}>
                  <div className={`rpg-hp-fill ${hpTier}`} style={{ width: `${hpPct}%` }} />
                </div>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    color: 'var(--rpg-ink)',
                    fontVariantNumeric: 'tabular-nums',
                    minWidth: 54,
                    textAlign: 'right',
                  }}
                >
                  {mon.current_hp}/{mon.max_hp}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--rpg-ink-muted)', width: 24 }}>
                  EXP
                </span>
                <div className="rpg-progress-track" style={{ flex: 1, height: 6 }}>
                  <div
                    className="rpg-progress-fill"
                    style={{ width: `${expPct}%`, background: '#2D74C4' }}
                  />
                </div>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: 'var(--rpg-ink-muted)',
                    minWidth: 54,
                    textAlign: 'right',
                  }}
                >
                  {expPct}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Origin & Bond Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 6,
            fontSize: 11.5,
            color: 'var(--rpg-ink-muted)',
            background: 'var(--rpg-paper)',
            border: '1.5px solid var(--rpg-border-soft)',
            borderRadius: 6,
            padding: '5px 9px',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <RpgHeartIcon size={13} />
            Thân thiết: <strong style={{ color: 'var(--rpg-ink)' }}>{mon.friendship}/255</strong>
          </span>
          <span>
            Bắt tại:{' '}
            <strong style={{ color: 'var(--rpg-ink)' }}>
              {ZONES_BY_ID[mon.caught_zone]?.name_vi ?? mon.caught_zone}
            </strong>
          </span>
        </div>

        {/* Tactile Quick Actions */}
        {isInParty ? (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="rpg-btn rpg-btn-crimson rpg-btn-xs"
              disabled={isLead}
              onClick={() => makePartyLead(mon.uid)}
            >
              <RpgSwapIcon size={13} /> {isLead ? 'Đang là Chủ lực' : 'Đặt làm Chủ lực'}
            </button>
            <button
              type="button"
              className={`rpg-btn rpg-btn-xs ${isPartner ? 'rpg-btn-gold' : ''}`}
              onClick={() => setAsPartner(mon.uid)}
            >
              <RpgHeartIcon size={13} /> {isPartner ? 'Đang Đồng hành' : 'Đặt làm Đồng hành'}
            </button>
            <button
              type="button"
              className="rpg-btn rpg-btn-ghost rpg-btn-xs"
              disabled={party.length <= 1}
              onClick={() => sendToBox(mon.uid)}
              title={party.length <= 1 ? 'Cần ít nhất 1 Pokémon trong đội hình' : 'Cất vào Hộp PC'}
            >
              <RpgBoxIcon size={13} /> Cất vào Hộp PC
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {party.length < 6 ? (
              <button
                type="button"
                className="rpg-btn rpg-btn-crimson rpg-btn-sm rpg-btn-block"
                onClick={() => bringToParty(mon.uid)}
              >
                <RpgBallIcon ballId={mon.pokeball_id} size={16} /> Đưa vào Đội hình ({party.length}/6)
              </button>
            ) : (
              <div className="rpg-well" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="rpg-section-label">Đội hình đã đầy (6/6) — Đổi chỗ nhanh</div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  <select
                    className="rpg-select"
                    style={{ flex: 1, minWidth: 140, minHeight: 32, padding: '4px 8px', fontSize: 12 }}
                    value={swapPartyMon?.uid ?? ''}
                    onChange={(e) => setSwapPartyUid(e.target.value)}
                    aria-label="Chọn Pokémon trong đội để đổi chỗ"
                  >
                    {party.map((pm, idx) => {
                      const pSp = POKEMON_BY_ID[pm.species_id];
                      return (
                        <option key={pm.uid} value={pm.uid}>
                          #{idx + 1} {pm.nickname || pSp?.display_name || `#${pm.species_id}`} (Lv.{pm.level})
                        </option>
                      );
                    })}
                  </select>
                  <button
                    type="button"
                    className="rpg-btn rpg-btn-crimson rpg-btn-sm"
                    disabled={!swapPartyMon}
                    onClick={() => swapPartyMon && swapBoxWithParty(mon.uid, swapPartyMon.uid)}
                  >
                    <RpgSwapIcon size={14} /> Đổi vào Đội
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <hr className="rpg-divider" />

        {/* Sub-section Selector Pills */}
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`rpg-pocket-pill ${detailTab === 'stats' ? 'active' : ''}`}
            onClick={() => setDetailTab('stats')}
          >
            <RpgHeartIcon size={13} /> Chỉ số & Hồi phục
          </button>
          <button
            type="button"
            className={`rpg-pocket-pill ${detailTab === 'equip' ? 'active' : ''}`}
            onClick={() => setDetailTab('equip')}
          >
            <RpgShieldIcon size={13} /> Cổ vật / Trang sức
          </button>
          <button
            type="button"
            className={`rpg-pocket-pill ${detailTab === 'moves' ? 'active' : ''}`}
            onClick={() => setDetailTab('moves')}
          >
            <RpgDiscIcon size={13} /> 60 TM & 35 Sách
          </button>
          <button
            type="button"
            className={`rpg-pocket-pill ${detailTab === 'evolve' ? 'active' : ''}`}
            onClick={() => setDetailTab('evolve')}
          >
            <RpgSparkleIcon size={13} /> Tiến hóa
            {directEvoEdges.length > 0 ? ` (${directEvoEdges.length})` : ''}
          </button>
        </div>

        {/* SUBTAB 1: STATS, MOVESET & QUICK MEDICINE */}
        {detailTab === 'stats' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <div className="rpg-section-label" style={{ marginBottom: 6 }}>
                Chỉ số chiến đấu / IV / EV
              </div>
              <div className="rpg-stat-grid">
                {STAT_META.map(({ key, label, barColor }) => {
                  const val = mon.stats[key];
                  const iv = mon.ivs[key];
                  const ev = mon.evs[key];
                  const barPct = Math.max(8, Math.min(100, Math.round((val / maxStat) * 100)));
                  return (
                    <div key={key} className="rpg-stat-cell">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--rpg-ink-muted)' }}>
                          {label}
                        </span>
                        <strong style={{ fontSize: 14, color: 'var(--rpg-ink)', fontVariantNumeric: 'tabular-nums' }}>
                          {val}
                        </strong>
                      </div>
                      <div
                        style={{
                          height: 5,
                          borderRadius: 999,
                          background: '#E3D5BA',
                          overflow: 'hidden',
                          margin: '4px 0 3px',
                        }}
                      >
                        <div
                          style={{
                            width: `${barPct}%`,
                            height: '100%',
                            background: barColor,
                            borderRadius: 999,
                          }}
                        />
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--rpg-ink-muted)' }}>
                        IV:{' '}
                        <strong style={{ color: iv >= 30 ? '#A66D0A' : 'var(--rpg-ink)' }}>{iv}</strong>
                        {' • '}EV: {ev}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Moveset */}
            <div>
              <div className="rpg-section-label" style={{ marginBottom: 6 }}>
                Chiêu thức hiện tại ({mon.moves.length}/4)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 6 }}>
                {mon.moves.map((m, i) => {
                  const def = MOVES_BY_NAME[m.move_name];
                  return (
                    <div key={`${m.move_name}_${i}`} className="rpg-well" style={{ padding: '7px 9px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                        <strong
                          style={{
                            fontSize: 12,
                            color: 'var(--rpg-ink)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {def?.name_vi ?? def?.display_name ?? m.move_name}
                        </strong>
                        {def && <TypeBadge type={def.type} size="xs" />}
                      </div>
                      <div style={{ fontSize: 10.5, color: 'var(--rpg-ink-muted)', marginTop: 3 }}>
                        PP <strong style={{ color: 'var(--rpg-ink)' }}>{m.pp}/{m.max_pp}</strong> • Pow{' '}
                        {def?.power ?? '—'} • Acc {def?.accuracy ?? '—'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Held / Cosmetic Summary + Medicine Heal */}
            <div className="rpg-ledger-table">
              <div className="rpg-ledger-row">
                <span style={{ color: 'var(--rpg-ink-muted)', fontWeight: 600 }}>Vật phẩm cầm tay</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700 }}>
                  {mon.held_item_id && <RpgItemIcon itemId={mon.held_item_id} size={16} />}
                  {heldName ?? 'Chưa trang bị'}
                </span>
              </div>
              <div className="rpg-ledger-row">
                <span style={{ color: 'var(--rpg-ink-muted)', fontWeight: 600 }}>Phụ kiện thẩm mỹ</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700 }}>
                  {mon.cosmetic_id && <RpgItemIcon itemId={mon.cosmetic_id} category="cosmetic" size={16} />}
                  {cosmeticDef?.name_vi ?? 'Chưa đeo'}
                </span>
              </div>
            </div>

            <div className="rpg-well">
              <div className="rpg-section-label" style={{ marginBottom: 6 }}>
                Hồi máu / Dùng thuốc trong túi
              </div>
              {ownedMedicines.length > 0 ? (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {ownedMedicines.map((med) => (
                    <button
                      key={med.item_id}
                      type="button"
                      className="rpg-btn rpg-btn-xs rpg-btn-forest"
                      onClick={() => void healParty(med.item_id, mon.uid)}
                    >
                      <RpgPotionIcon itemId={med.item_id} size={14} />
                      {med.name_vi} (×{profile.inventory[med.item_id]})
                    </button>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 12, color: 'var(--rpg-ink-muted)', lineHeight: 1.45 }}>
                  Chưa có thuốc trong túi — ghé Poké Mart hoặc bấm nút <strong>Hồi Máu Toàn Đội</strong>!
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUBTAB 2: EQUIP 36 RLC-* / 19 HELD ITEMS / 18 COS-* */}
        {detailTab === 'equip' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="rpg-well" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span className="rpg-section-label">Vật phẩm cầm tay (36 RLC-* PvP & 19 Held PvE)</span>
                {mon.held_item_id && (
                  <button
                    type="button"
                    className="rpg-btn rpg-btn-crimson rpg-btn-xs"
                    onClick={() => void equipPokemon(mon.uid, null, undefined)}
                  >
                    Tháo vật phẩm
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5 }}>
                <span style={{ color: 'var(--rpg-ink-muted)' }}>Đang cầm:</span>
                {mon.held_item_id && <RpgItemIcon itemId={mon.held_item_id} size={18} />}
                <strong style={{ color: 'var(--rpg-ink)' }}>{heldName ?? 'Không có'}</strong>
              </div>

              <div>
                <div style={{ fontSize: 11.5, fontWeight: 800, color: '#1E5A3D', marginBottom: 5 }}>
                  Nhóm A — Cổ Vật Chiến Đấu RLC-* Đang Có ({ownedRelics.length}/36)
                </div>
                {ownedRelics.length > 0 ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))', gap: 6 }}>
                    {ownedRelics.map((r) => {
                      const equipped = mon.held_item_id === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          className={`rpg-card ${equipped ? 'selected' : ''}`}
                          style={{ textAlign: 'left', padding: 8, cursor: 'pointer' }}
                          onClick={() => void equipPokemon(mon.uid, r.id, undefined)}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <RpgItemIcon itemId={r.id} category="relic" size={20} />
                            <strong style={{ fontSize: 11.5, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {r.name_vi}
                            </strong>
                            <TypeBadge type={r.type} size="xs" />
                          </div>
                          <div style={{ fontSize: 10.5, color: 'var(--rpg-ink-muted)', marginTop: 4, lineHeight: 1.35 }}>
                            {r.effect_desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div style={{ fontSize: 11.5, color: 'var(--rpg-ink-muted)' }}>
                    Chưa sở hữu Cổ vật RLC-* (Mua tại Cửa Hàng BP chỉ 40 BP, hoặc mượn miễn phí trong PvP Rental Box!).
                  </div>
                )}
              </div>

              <div>
                <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--rpg-ink-gold)', marginBottom: 5 }}>
                  Nhóm B — Vật Phẩm Cầm Tay PvE/Raid/Tower Đang Có ({ownedHeldItems.length}/19)
                </div>
                {ownedHeldItems.length > 0 ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))', gap: 6 }}>
                    {ownedHeldItems.map((h) => {
                      const equipped = mon.held_item_id === h.id;
                      return (
                        <button
                          key={h.id}
                          type="button"
                          className={`rpg-card ${equipped ? 'selected' : ''}`}
                          style={{ textAlign: 'left', padding: 8, cursor: 'pointer' }}
                          onClick={() => void equipPokemon(mon.uid, h.id, undefined)}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <RpgItemIcon itemId={h.id} category="held" size={19} />
                            <strong style={{ fontSize: 11.5 }}>{h.name_vi}</strong>
                          </div>
                          <div style={{ fontSize: 10.5, color: 'var(--rpg-ink-muted)', marginTop: 4, lineHeight: 1.35 }}>
                            {h.effect_desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div style={{ fontSize: 11.5, color: 'var(--rpg-ink-muted)' }}>
                    Chưa có Held Item Nhóm B trong túi (Mua tại Cửa Hàng BP).
                  </div>
                )}
              </div>
            </div>

            {/* 18 Cosmetics COS-* */}
            <div className="rpg-well" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span className="rpg-section-label">Trang sức Pokémon COS-* (18 loại — 0% chỉ số PvP)</span>
                {mon.cosmetic_id && (
                  <button
                    type="button"
                    className="rpg-btn rpg-btn-crimson rpg-btn-xs"
                    onClick={() => void equipPokemon(mon.uid, undefined, null)}
                  >
                    Tháo trang sức
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5 }}>
                <span style={{ color: 'var(--rpg-ink-muted)' }}>Đang đeo:</span>
                {mon.cosmetic_id && <RpgItemIcon itemId={mon.cosmetic_id} category="cosmetic" size={18} />}
                <strong style={{ color: 'var(--rpg-ink)' }}>{cosmeticDef?.name_vi ?? 'Không có'}</strong>
              </div>

              {ownedCosmetics.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(155px, 1fr))', gap: 6 }}>
                  {ownedCosmetics.map((cos) => {
                    const worn = mon.cosmetic_id === cos.id;
                    return (
                      <button
                        key={cos.id}
                        type="button"
                        className={`rpg-card ${worn ? 'selected' : ''}`}
                        style={{ textAlign: 'left', padding: 8, cursor: 'pointer' }}
                        onClick={() => void equipPokemon(mon.uid, undefined, cos.id)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <RpgItemIcon itemId={cos.id} category="cosmetic" size={19} />
                          <strong style={{ fontSize: 11.5, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {cos.name_vi}
                          </strong>
                          <span
                            style={{
                              width: 10,
                              height: 10,
                              borderRadius: 3,
                              background: cos.color,
                              border: '1.5px solid #2A211C',
                              flexShrink: 0,
                            }}
                          />
                        </div>
                        <div style={{ fontSize: 10.5, color: 'var(--rpg-ink-muted)', marginTop: 3 }}>
                          Vị trí: {ANCHOR_LABELS[cos.anchor] ?? cos.anchor.toUpperCase()} • {cos.id}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div style={{ fontSize: 11.5, color: 'var(--rpg-ink-muted)' }}>
                  Chưa mở khóa Trang sức COS-*. Mua tại Cửa Hàng để trang trí trực tiếp lên sprite Pokémon!
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUBTAB 3: 60 TMs & 35 TUTOR SCROLLS */}
        {detailTab === 'moves' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <div className="rpg-well">
              <div className="rpg-section-label" style={{ marginBottom: 6 }}>
                1. Chọn ô chiêu thức muốn thay thế (Đang chọn Ô #{replaceIndex + 1})
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                {[0, 1, 2, 3].map((slotIdx) => {
                  const mv = mon.moves[slotIdx];
                  const def = mv ? MOVES_BY_NAME[mv.move_name] : null;
                  return (
                    <button
                      key={slotIdx}
                      type="button"
                      className={`rpg-card ${replaceIndex === slotIdx ? 'selected' : ''}`}
                      style={{ padding: '6px 8px', textAlign: 'left', cursor: 'pointer' }}
                      onClick={() => setReplaceIndex(slotIdx)}
                    >
                      <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--rpg-ink-muted)' }}>
                        Ô #{slotIdx + 1}
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--rpg-ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {def?.name_vi ?? def?.display_name ?? mv?.move_name ?? '(Ô trống)'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`rpg-pocket-pill ${moveSourceTab === 'tm' ? 'active' : ''}`}
                onClick={() => setMoveSourceTab('tm')}
              >
                <RpgDiscIcon size={14} /> {TMS_LIST.length} TM ({profile.unlocked_tms.length}/{TMS_LIST.length})
              </button>
              <button
                type="button"
                className={`rpg-pocket-pill ${moveSourceTab === 'tutor' ? 'active' : ''}`}
                onClick={() => setMoveSourceTab('tutor')}
              >
                <RpgScrollIcon size={14} /> {TUTOR_SCROLLS_LIST.length} Sách ({profile.unlocked_tutors.length}/{TUTOR_SCROLLS_LIST.length})
              </button>
              <button
                type="button"
                className={`rpg-pocket-pill ${moveSourceTab === 'relearn' ? 'active' : ''}`}
                onClick={() => setMoveSourceTab('relearn')}
              >
                <RpgSparkleIcon size={14} /> Nhớ Lại Chiêu (500₽)
              </button>
              <div className="rpg-search-wrap" style={{ minWidth: 130 }}>
                <RpgSearchIcon size={15} />
                <input
                  type="text"
                  className="rpg-input"
                  style={{ minHeight: 30, paddingTop: 4, paddingBottom: 4, fontSize: 12 }}
                  placeholder="Tìm mã TM / tên chiêu..."
                  value={moveSearch}
                  onChange={(e) => setMoveSearch(e.target.value)}
                />
              </div>
            </div>

            {moveSourceTab === 'tm' ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 6 }}>
                {TMS_LIST.filter((tm) => {
                  const q = moveSearch.trim().toLowerCase();
                  if (!q) return true;
                  const mDef = MOVES_BY_NAME[tm.move_name];
                  return (
                    tm.code.toLowerCase().includes(q) ||
                    tm.move_name.toLowerCase().includes(q) ||
                    (mDef?.name_vi ?? '').toLowerCase().includes(q) ||
                    (mDef?.display_name ?? '').toLowerCase().includes(q)
                  );
                }).map((tm) => {
                  const unlocked = unlockedTmSet.has(tm.code);
                  const mDef = MOVES_BY_NAME[tm.move_name];
                  return (
                    <div
                      key={tm.code}
                      className="rpg-card"
                      style={{
                        padding: 8,
                        opacity: unlocked ? 1 : 0.62,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 5,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <RpgItemIcon itemId={tm.code} category="tm" size={18} />
                        <strong style={{ fontSize: 11.5, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {tm.code} {mDef?.name_vi ?? mDef?.display_name ?? tm.move_name}
                        </strong>
                        <TypeBadge type={tm.type} size="xs" />
                      </div>
                      <div style={{ fontSize: 10.5, color: 'var(--rpg-ink-muted)' }}>
                        Pow {mDef?.power ?? '—'} • Acc {mDef?.accuracy ?? '—'} • {tm.source_label}
                      </div>
                      <button
                        type="button"
                        className={`rpg-btn rpg-btn-xs rpg-btn-block ${unlocked ? 'rpg-btn-cobalt' : 'rpg-btn-ghost'}`}
                        disabled={!unlocked}
                        onClick={() => void learnMove(mon.uid, 'tm', tm.code, replaceIndex)}
                      >
                        {unlocked ? (
                          `Dạy vào Ô #${replaceIndex + 1}`
                        ) : (
                          <>
                            <RpgLockIcon size={12} /> Chưa mở khóa
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : moveSourceTab === 'tutor' ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 6 }}>
                {TUTOR_SCROLLS_LIST.filter((t) => {
                  const q = moveSearch.trim().toLowerCase();
                  if (!q) return true;
                  const mDef = MOVES_BY_NAME[t.move_name];
                  return (
                    t.code.toLowerCase().includes(q) ||
                    t.move_name.toLowerCase().includes(q) ||
                    (mDef?.name_vi ?? '').toLowerCase().includes(q) ||
                    (mDef?.display_name ?? '').toLowerCase().includes(q)
                  );
                }).map((scroll) => {
                  const unlocked = unlockedTutorSet.has(scroll.code);
                  const mDef = MOVES_BY_NAME[scroll.move_name];
                  return (
                    <div
                      key={scroll.code}
                      className="rpg-card"
                      style={{
                        padding: 8,
                        opacity: unlocked ? 1 : 0.62,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 5,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <RpgScrollIcon size={18} />
                        <strong style={{ fontSize: 11.5, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {scroll.code} {mDef?.name_vi ?? mDef?.display_name ?? scroll.move_name}
                        </strong>
                        <TypeBadge type={scroll.type} size="xs" />
                      </div>
                      <div style={{ fontSize: 10.5, color: 'var(--rpg-ink-muted)' }}>
                        Pow {mDef?.power ?? '—'} • {scroll.bp_cost.toLocaleString('vi-VN')} BP • {scroll.source_label}
                      </div>
                      <button
                        type="button"
                        className={`rpg-btn rpg-btn-xs rpg-btn-block ${unlocked ? 'rpg-btn-forest' : 'rpg-btn-ghost'}`}
                        disabled={!unlocked}
                        onClick={() => void learnMove(mon.uid, 'tutor', scroll.code, replaceIndex)}
                      >
                        {unlocked ? (
                          `Truyền vào Ô #${replaceIndex + 1}`
                        ) : (
                          <>
                            <RpgLockIcon size={12} /> Chưa sở hữu Sách
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 6 }}>
                {(() => {
                  const pool = new Set(mon.learned_move_pool ?? mon.moves.map((m) => m.move_name));
                  if (sp) {
                    for (const entry of sp.level_up_moves) {
                      if (entry.level <= mon.level) pool.add(entry.move);
                    }
                  }
                  const knownSet = new Set(mon.moves.map((m) => m.move_name));
                  const q = moveSearch.trim().toLowerCase();
                  const relearnCandidates = [...pool]
                    .filter((mName) => !knownSet.has(mName))
                    .filter((mName) => {
                      if (!q) return true;
                      const mDef = MOVES_BY_NAME[mName];
                      return (
                        mName.toLowerCase().includes(q) ||
                        (mDef?.name_vi ?? '').toLowerCase().includes(q) ||
                        (mDef?.display_name ?? '').toLowerCase().includes(q)
                      );
                    });
                  if (relearnCandidates.length === 0) {
                    return (
                      <div style={{ gridColumn: '1 / -1', fontSize: 12, color: 'var(--rpg-ink-muted)' }}>
                        Chưa có chiêu nào khác trong kho Nhớ Lại Chiêu của Pokémon này.
                      </div>
                    );
                  }
                  return relearnCandidates.map((mName) => {
                    const mDef = MOVES_BY_NAME[mName];
                    return (
                      <div
                        key={mName}
                        className="rpg-card"
                        style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 5 }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <strong style={{ fontSize: 11.5, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {mDef?.name_vi ?? mDef?.display_name ?? mName}
                          </strong>
                          {mDef && <TypeBadge type={mDef.type} size="xs" />}
                        </div>
                        <div style={{ fontSize: 10.5, color: 'var(--rpg-ink-muted)' }}>
                          Pow {mDef?.power ?? '—'} • Acc {mDef?.accuracy ?? '—'} • 500₽
                        </div>
                        <button
                          type="button"
                          className="rpg-btn rpg-btn-xs rpg-btn-block rpg-btn-gold"
                          disabled={profile.pokedollars < 500}
                          onClick={() => void relearnMove(mon.uid, mName, replaceIndex)}
                        >
                          Nhớ lại vào Ô #{replaceIndex + 1} (500₽)
                        </button>
                      </div>
                    );
                  });
                })()}
              </div>
            )}
          </div>
        )}

        {/* SUBTAB 4: EVOLUTION */}
        {detailTab === 'evolve' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="rpg-well" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="rpg-section-label">
                Tiến hóa Thủ công (Bắt buộc Vật phẩm • Có tỷ lệ thất bại & Pity +4%)
              </div>

              {directEvoEdges.length === 0 ? (
                <div style={{ fontSize: 12.5, color: 'var(--rpg-ink-muted)' }}>
                  {sp?.display_name ?? `#${mon.species_id}`} đã đạt cấp tiến hóa tối đa!
                </div>
              ) : (
                <>
                  {levelEvoCheck?.canEvolve && (
                    <div className="rpg-banner">
                      <div style={{ fontSize: 12 }}>
                        <strong style={{ color: '#22D3EE' }}>Đủ điều kiện cấp độ/tình bạn!</strong>
                        <div style={{ color: 'var(--rpg-ink-muted)', marginTop: 2 }}>
                          Dùng <strong>Tinh Thể Tiến Hóa</strong> (×{profile.inventory['evolution-catalyst'] ?? 0}) để tiến hóa thành{' '}
                          <strong>
                            {POKEMON_BY_ID[levelEvoCheck.targetSpeciesId ?? 0]?.display_name ??
                              levelEvoCheck.targetSpeciesName}
                          </strong>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="rpg-btn rpg-btn-gold rpg-btn-sm"
                        disabled={(profile.inventory['evolution-catalyst'] ?? 0) <= 0}
                        onClick={() => void evolvePokemon(mon.uid, 'evolution-catalyst')}
                      >
                        <RpgSparkleIcon size={15} /> Kích Hoạt Tiến Hóa!
                      </button>
                    </div>
                  )}

                  {directEvoEdges.map((edge, idx) => {
                    const targetSp = POKEMON_BY_ID[edge.toSpeciesId];
                    const neededItem = resolveRequiredEvolutionItem(edge);
                    const ownedQty = profile.inventory[neededItem] ?? 0;
                    const odds = computeEvolutionSuccessChance(mon, edge.toSpeciesId);
                    const pct = Math.round(odds.finalChance * 100);
                    const pityPct = Math.round(odds.pityBonus * 100);

                    return (
                      <div
                        key={`${edge.toName}_${idx}`}
                        className="rpg-card"
                        style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: 9 }}
                      >
                        <div className="rpg-sprite-well" style={{ width: 48, height: 48 }}>
                          <PokemonThumb speciesId={edge.toSpeciesId} size={42} showBadges={false} />
                        </div>
                        <div style={{ flex: 1, minWidth: 150 }}>
                          <strong style={{ fontSize: 13, color: 'var(--rpg-ink)' }}>
                            → {targetSp?.display_name ?? edge.toName}
                          </strong>
                          <div style={{ fontSize: 11, color: 'var(--rpg-ink-muted)', marginTop: 2 }}>
                            Điều kiện: {edge.raw || edge.kind} • Tỷ lệ thành công:{' '}
                            <strong style={{ color: pct >= 70 ? '#34D399' : pct >= 45 ? '#FBBF24' : '#F87171' }}>
                              {pct}%
                            </strong>
                            {odds.pityCount > 0 ? ` (+${pityPct}% Pity)` : ''}
                          </div>
                        </div>
                        <button
                          type="button"
                          className={`rpg-btn rpg-btn-xs ${ownedQty > 0 ? 'rpg-btn-gold' : 'rpg-btn-ghost'}`}
                          disabled={ownedQty <= 0}
                          onClick={() => void evolvePokemon(mon.uid, neededItem)}
                        >
                          <RpgItemIcon itemId={neededItem} category="stone" size={14} />
                          Dùng {getEvoItemName(neededItem)} (×{ownedQty})
                        </button>
                      </div>
                    );
                  })}
                </>
              )}
            </div>

            <div className="rpg-well">
              <div className="rpg-section-label" style={{ marginBottom: 6 }}>
                Đá Tiến Hóa & Linking Cord trong túi
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {evolutionStones
                  .filter((s) => (profile.inventory[s.item_id] ?? 0) > 0)
                  .map((stone) => (
                    <button
                      key={stone.item_id}
                      type="button"
                      className="rpg-btn rpg-btn-xs rpg-btn-gold"
                      onClick={() => void evolvePokemon(mon.uid, stone.item_id)}
                    >
                      <RpgItemIcon itemId={stone.item_id} category="stone" size={14} />
                      {stone.name_vi} (×{profile.inventory[stone.item_id]})
                    </button>
                  ))}
                {evolutionStones.every((s) => (profile.inventory[s.item_id] ?? 0) <= 0) && (
                  <div style={{ fontSize: 12, color: 'var(--rpg-ink-muted)' }}>
                    Chưa có Đá tiến hóa hoặc Linking Cord trong túi — mua tại Poké Mart!
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  /**
   * Renders the Bag Inspector's target Pokémon selector & primary action button.
   */
  const renderBagInspectorAction = (entry: BagEntry) => {
    if (entry.kind === 'ball') {
      return (
        <div className="rpg-well" style={{ fontSize: 12, color: 'var(--rpg-ink-muted)', lineHeight: 1.45 }}>
          <strong style={{ color: 'var(--rpg-ink)', display: 'block', marginBottom: 3 }}>
            Hướng dẫn sử dụng Poké Ball
          </strong>
          Bóng thu phục chỉ dùng trực tiếp trong trận gặp Pokémon hoang dã. Chọn nút <strong>Ném Bóng</strong> khi chiến đấu!
        </div>
      );
    }

    if (entry.kind === 'material' || entry.kind === 'key') {
      return (
        <div className="rpg-well" style={{ fontSize: 12, color: 'var(--rpg-ink-muted)', lineHeight: 1.45 }}>
          <strong style={{ color: 'var(--rpg-ink)', display: 'block', marginBottom: 3 }}>
            {entry.kind === 'key' ? 'Vật phẩm cốt truyện đang kích hoạt' : 'Vật phẩm lưu trữ trong hành trang'}
          </strong>
          {entry.kind === 'key'
            ? 'Vật phẩm quan trọng được tự động nhận diện khi tương tác trên bản đồ Kanto.'
            : 'Có thể sử dụng tại Trung tâm chế tác, Tủ đồ hoặc khi trao đổi cùng NPC chuyên môn.'}
        </div>
      );
    }

    if (party.length === 0) {
      return (
        <div className="rpg-well" style={{ fontSize: 12, color: 'var(--rpg-ink-muted)' }}>
          Chưa có Pokémon nào trong đội hình để áp dụng vật phẩm này.
        </div>
      );
    }

    const target = bagTargetMon ?? party[0]!;
    const alreadyEquippedHeld =
      (entry.kind === 'relic' || entry.kind === 'held') && target.held_item_id === entry.id;
    const alreadyEquippedCos = entry.kind === 'cosmetic' && target.cosmetic_id === entry.id;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        <div>
          <div className="rpg-section-label" style={{ marginBottom: 6 }}>
            Chọn Pokémon mục tiêu
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 6 }}>
            {party.map((mon) => {
              const sp = POKEMON_BY_ID[mon.species_id];
              const isSelected = target.uid === mon.uid;
              const hpPct = Math.max(0, Math.min(100, Math.round((mon.current_hp / Math.max(1, mon.max_hp)) * 100)));
              const hpTier = getHpTier(mon.current_hp, mon.max_hp);
              const evoMatch =
                entry.kind === 'stone' &&
                getDirectEvolutionEdges(mon.species_id).some(
                  (edge) =>
                    edge.itemId === entry.id ||
                    (edge.kind === 'trade' && entry.id === 'linking-cord') ||
                    edge.heldItemId === entry.id,
                );

              return (
                <button
                  key={mon.uid}
                  type="button"
                  className={`rpg-card ${isSelected ? 'selected' : ''}`}
                  style={{
                    padding: '6px 8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 7,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                  onClick={() => setBagTargetUid(mon.uid)}
                >
                  <PokemonThumb
                    speciesId={mon.species_id}
                    size={34}
                    isShiny={mon.is_shiny}
                    isAlpha={mon.is_alpha}
                    cosmeticId={mon.cosmetic_id}
                    showBadges={false}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                      <strong
                        style={{
                          fontSize: 11.5,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {mon.nickname || sp?.display_name || `#${mon.species_id}`}
                      </strong>
                      <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--rpg-ink-muted)' }}>
                        Lv.{mon.level}
                      </span>
                    </div>

                    {entry.kind === 'medicine' ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 3 }}>
                        <div className="rpg-hp-track" style={{ height: 6, flex: 1, borderWidth: 1.5 }}>
                          <div className={`rpg-hp-fill ${hpTier}`} style={{ width: `${hpPct}%` }} />
                        </div>
                        <span style={{ fontSize: 9.5, fontWeight: 700, color: 'var(--rpg-ink-muted)' }}>
                          {mon.current_hp}/{mon.max_hp}
                        </span>
                      </div>
                    ) : entry.kind === 'stone' ? (
                      <div style={{ fontSize: 10, marginTop: 2, fontWeight: 700, color: evoMatch ? '#1E5A3D' : 'var(--rpg-ink-muted)' }}>
                        {evoMatch ? 'Tương thích tiến hóa!' : 'Không dùng đá này'}
                      </div>
                    ) : entry.kind === 'cosmetic' ? (
                      <div style={{ fontSize: 10, marginTop: 2, color: 'var(--rpg-ink-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {mon.cosmetic_id === entry.id
                          ? 'Đang đeo món này'
                          : mon.cosmetic_id
                            ? `Đeo: ${COSMETICS_BY_ID[mon.cosmetic_id]?.name_vi ?? mon.cosmetic_id}`
                            : 'Chưa đeo phụ kiện'}
                      </div>
                    ) : entry.kind === 'relic' || entry.kind === 'held' ? (
                      <div style={{ fontSize: 10, marginTop: 2, color: 'var(--rpg-ink-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {mon.held_item_id === entry.id
                          ? 'Đang cầm món này'
                          : mon.held_item_id
                            ? `Cầm: ${getHeldItemName(mon.held_item_id)}`
                            : 'Chưa cầm vật phẩm'}
                      </div>
                    ) : (
                      <div style={{ fontSize: 10, marginTop: 2, color: 'var(--rpg-ink-muted)' }}>
                        {mon.moves.length}/4 chiêu thức
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Move Slot Picker for TMs & Tutor Scrolls */}
        {(entry.kind === 'tm' || entry.kind === 'tutor') && (
          <div className="rpg-well">
            <div className="rpg-section-label" style={{ marginBottom: 6 }}>
              Chọn ô chiêu thức thay thế (Ô #{bagReplaceSlot + 1})
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {[0, 1, 2, 3].map((slotIdx) => {
                const mv = target.moves[slotIdx];
                const def = mv ? MOVES_BY_NAME[mv.move_name] : null;
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    className={`rpg-card ${bagReplaceSlot === slotIdx ? 'selected' : ''}`}
                    style={{ padding: '6px 8px', textAlign: 'left', cursor: 'pointer' }}
                    onClick={() => setBagReplaceSlot(slotIdx)}
                  >
                    <div style={{ fontSize: 10, color: 'var(--rpg-ink-muted)', fontWeight: 700 }}>
                      Ô #{slotIdx + 1}
                    </div>
                    <div style={{ fontSize: 11.5, fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {def?.name_vi ?? def?.display_name ?? mv?.move_name ?? '(Ô trống)'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Primary Tactile CTA */}
        {entry.kind === 'medicine' && (
          <button
            type="button"
            className="rpg-btn rpg-btn-forest rpg-btn-block"
            onClick={() => void healParty(entry.id, target.uid)}
          >
            <RpgPotionIcon itemId={entry.id} size={18} /> Sử dụng cho{' '}
            {target.nickname || POKEMON_BY_ID[target.species_id]?.display_name || `#${target.species_id}`}
          </button>
        )}

        {(entry.kind === 'relic' || entry.kind === 'held') && (
          <button
            type="button"
            className={`rpg-btn rpg-btn-block ${alreadyEquippedHeld ? 'rpg-btn-ghost' : 'rpg-btn-crimson'}`}
            onClick={() =>
              void equipPokemon(target.uid, alreadyEquippedHeld ? null : entry.id, undefined)
            }
          >
            <RpgShieldIcon size={17} />{' '}
            {alreadyEquippedHeld
              ? `Tháo khỏi ${target.nickname || POKEMON_BY_ID[target.species_id]?.display_name}`
              : `Trang bị cho ${target.nickname || POKEMON_BY_ID[target.species_id]?.display_name}`}
          </button>
        )}

        {entry.kind === 'cosmetic' && (
          <button
            type="button"
            className={`rpg-btn rpg-btn-block ${alreadyEquippedCos ? 'rpg-btn-ghost' : 'rpg-btn-crimson'}`}
            onClick={() =>
              void equipPokemon(target.uid, undefined, alreadyEquippedCos ? null : entry.id)
            }
          >
            <RpgSparkleIcon size={17} />{' '}
            {alreadyEquippedCos
              ? `Tháo phụ kiện khỏi ${target.nickname || POKEMON_BY_ID[target.species_id]?.display_name}`
              : `Trang bị cho ${target.nickname || POKEMON_BY_ID[target.species_id]?.display_name}`}
          </button>
        )}

        {entry.kind === 'stone' && (
          <button
            type="button"
            className="rpg-btn rpg-btn-gold rpg-btn-block"
            onClick={() => void evolvePokemon(target.uid, entry.id)}
          >
            <RpgGemIcon size={17} /> Sử dụng Tiến hóa cho{' '}
            {target.nickname || POKEMON_BY_ID[target.species_id]?.display_name}
          </button>
        )}

        {entry.kind === 'tm' && entry.tmCode && (
          <button
            type="button"
            className="rpg-btn rpg-btn-cobalt rpg-btn-block"
            onClick={() => void learnMove(target.uid, 'tm', entry.tmCode!, bagReplaceSlot)}
          >
            <RpgDiscIcon size={17} /> Học chiêu vào Ô #{bagReplaceSlot + 1}
          </button>
        )}

        {entry.kind === 'tutor' && entry.tutorCode && (
          <button
            type="button"
            className="rpg-btn rpg-btn-forest rpg-btn-block"
            onClick={() => void learnMove(target.uid, 'tutor', entry.tutorCode!, bagReplaceSlot)}
          >
            <RpgScrollIcon size={17} /> Học chiêu vào Ô #{bagReplaceSlot + 1}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="rpg-modal rpg-theme-bag">
      {/* CRIMSON ENAMEL TRAINER CASE HEADER */}
      <div className="rpg-header">
        <div className="rpg-header-main">
          <div className="rpg-header-emblem">
            <RpgBagIcon size={24} />
          </div>
          <div style={{ minWidth: 0 }}>
            <h2 className="rpg-header-title">Đội Hình &amp; Túi Đồ</h2>
            <div className="rpg-header-sub">
              Hộp Huấn Luyện Viên • Đội hình 6 Pokémon, Túi vật phẩm, Cổ vật &amp; Hộp PC
            </div>
          </div>
        </div>

        <div className="rpg-header-right">
          <div className="rpg-coin-badge" title="Tổng quan Đội hình và Hộp PC">
            <RpgBallIcon ballId="poke-ball" size={16} />
            <span>
              Đội {party.length}/6 • Hộp PC {pcBox.length}
            </span>
          </div>
          <button
            type="button"
            className="rpg-close-btn"
            onClick={handleClose}
            aria-label="Đóng cửa sổ"
          >
            <RpgCloseIcon size={18} />
          </button>
        </div>
      </div>

      {/* STITCHED PHYSICAL FOLDER TABS */}
      <div className="rpg-tabs" role="tablist" aria-label="Ngăn Đội Hình & Túi Đồ">
        <button
          type="button"
          role="tab"
          aria-selected={topTab === 'party'}
          className={`rpg-tab ${topTab === 'party' ? 'active' : ''}`}
          onClick={() => setTopTab('party')}
        >
          <RpgBallIcon ballId="poke-ball" size={17} />
          <span>Đội hình</span>
          <span className="rpg-tab-count">{party.length}/6</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={topTab === 'bag'}
          className={`rpg-tab ${topTab === 'bag' ? 'active' : ''}`}
          onClick={() => setTopTab('bag')}
        >
          <RpgBagIcon size={17} />
          <span>Túi đồ</span>
          <span className="rpg-tab-count">{allBagEntries.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={topTab === 'box'}
          className={`rpg-tab ${topTab === 'box' ? 'active' : ''}`}
          onClick={() => setTopTab('box')}
        >
          <RpgBoxIcon size={17} />
          <span>Hộp PC</span>
          <span className="rpg-tab-count">{pcBox.length}</span>
        </button>
      </div>

      {/* ====================================================================
       * TAB 1: ĐỘI HÌNH (Authentic DS / HeartGold Party Capsules + Inspector)
       * ==================================================================== */}
      {topTab === 'party' && (
        <div className="rpg-body">
          <div className="rpg-split">
            {/* LEFT: 2-Column DS Party Capsules */}
            <div className="rpg-pane">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="rpg-section-label">Đội hình chiến đấu ({party.length}/6)</span>
                </div>
                <button
                  type="button"
                  className="rpg-btn rpg-btn-forest rpg-btn-sm"
                  onClick={() => void healParty()}
                >
                  <RpgHeartIcon size={15} /> Hồi Máu Toàn Đội
                </button>
              </div>

              <div className="rpg-scroll" style={{ flex: 1, minHeight: 0, paddingRight: 2 }}>
                <div className="rpg-party-grid">
                  {party.map((mon, idx) => {
                    const sp = POKEMON_BY_ID[mon.species_id];
                    const hpPct = Math.max(
                      0,
                      Math.min(100, Math.round((mon.current_hp / Math.max(1, mon.max_hp)) * 100)),
                    );
                    const hpTier = getHpTier(mon.current_hp, mon.max_hp);
                    const isSelected = selectedPartyMon?.uid === mon.uid;
                    const isLead = idx === 0;
                    const isPartner = profile.partner_uid === mon.uid;
                    const heldName = getHeldItemName(mon.held_item_id);

                    return (
                      <div
                        key={mon.uid}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedPartyUid(mon.uid)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedPartyUid(mon.uid);
                          }
                        }}
                        className={`rpg-party-slot ${isLead ? 'lead' : ''} ${isSelected ? 'selected' : ''}`}
                      >
                        {/* Top Ribbon Row */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                            <span className={`rpg-pill ${isLead ? 'rpg-pill-crimson' : 'rpg-pill-muted'}`}>
                              {isLead ? '#1 CHỦ LỰC' : `#${idx + 1}`}
                            </span>
                            {isPartner && (
                              <span className="rpg-pill rpg-pill-gold" title="Pokémon Đi Theo ngoài bản đồ">
                                <RpgHeartIcon size={11} /> Đồng hành
                              </span>
                            )}
                            {mon.status !== 'none' && (
                              <span className="rpg-pill rpg-pill-crimson">
                                {STATUS_LABELS[mon.status] ?? mon.status}
                              </span>
                            )}
                          </div>
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 800,
                              color: 'var(--rpg-ink)',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            Lv.{mon.level}
                          </span>
                        </div>

                        {/* Sprite Well + Identity + HP Meter */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                          <div className="rpg-sprite-well">
                            <PokemonThumb
                              speciesId={mon.species_id}
                              size={46}
                              isShiny={mon.is_shiny}
                              isAlpha={mon.is_alpha}
                              cosmeticId={mon.cosmetic_id}
                            />
                          </div>

                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: 13.5,
                                fontWeight: 800,
                                color: 'var(--rpg-ink)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {mon.nickname || sp?.display_name || `#${mon.species_id}`}
                            </div>

                            <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap', marginTop: 3 }}>
                              {sp?.types.map((t) => (
                                <TypeBadge key={t} type={t} size="xs" />
                              ))}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 6 }}>
                              <span style={{ fontSize: 9.5, fontWeight: 800, color: 'var(--rpg-ink-muted)' }}>
                                HP
                              </span>
                              <div className="rpg-hp-track" style={{ flex: 1 }}>
                                <div className={`rpg-hp-fill ${hpTier}`} style={{ width: `${hpPct}%` }} />
                              </div>
                              <span
                                style={{
                                  fontSize: 10.5,
                                  fontWeight: 800,
                                  color: 'var(--rpg-ink)',
                                  fontVariantNumeric: 'tabular-nums',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {mon.current_hp}/{mon.max_hp}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Held Item Plaque + Compact Order Controls */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 6,
                            paddingTop: 6,
                            borderTop: '1px dashed var(--rpg-border-soft)',
                          }}
                        >
                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              minWidth: 0,
                              flex: 1,
                              fontSize: 11,
                              color: heldName ? 'var(--rpg-ink)' : 'var(--rpg-ink-faint)',
                              fontWeight: heldName ? 700 : 500,
                            }}
                          >
                            {mon.held_item_id ? (
                              <>
                                <RpgItemIcon itemId={mon.held_item_id} size={15} />
                                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {heldName}
                                </span>
                              </>
                            ) : (
                              <span>Chưa cầm vật phẩm</span>
                            )}
                          </div>

                          <div
                            style={{ display: 'flex', alignItems: 'center', gap: 3, flexShrink: 0 }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              className="rpg-btn rpg-btn-xs rpg-btn-ghost"
                              style={{ padding: '2px 5px', minHeight: 22 }}
                              disabled={idx === 0}
                              onClick={() => moveInParty(mon.uid, -1)}
                              title="Đẩy lên vị trí trước"
                              aria-label="Đẩy lên"
                            >
                              <ChevronIcon dir="up" size={11} />
                            </button>
                            <button
                              type="button"
                              className="rpg-btn rpg-btn-xs rpg-btn-ghost"
                              style={{ padding: '2px 5px', minHeight: 22 }}
                              disabled={idx === party.length - 1}
                              onClick={() => moveInParty(mon.uid, 1)}
                              title="Đẩy xuống vị trí sau"
                              aria-label="Đẩy xuống"
                            >
                              <ChevronIcon dir="down" size={11} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Empty DS Party Capsule Placeholders (up to 6 slots) */}
                  {Array.from({ length: Math.max(0, 6 - party.length) }).map((_, emptyIdx) => {
                    const slotNum = party.length + emptyIdx + 1;
                    return (
                      <button
                        key={`empty_${slotNum}`}
                        type="button"
                        onClick={() => {
                          if (pcBox.length > 0) setTopTab('box');
                        }}
                        style={{
                          background: 'var(--rpg-paper-2)',
                          border: '2px dashed var(--rpg-border-soft)',
                          borderRadius: 9,
                          padding: '12px 10px',
                          minHeight: 108,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 5,
                          color: 'var(--rpg-ink-faint)',
                          cursor: pcBox.length > 0 ? 'pointer' : 'default',
                          fontFamily: 'inherit',
                        }}
                      >
                        <RpgBallIcon ballId="poke-ball" size={22} style={{ opacity: 0.32 }} />
                        <span style={{ fontSize: 11.5, fontWeight: 700 }}>Ô trống #{slotNum}</span>
                        <span style={{ fontSize: 10.5 }}>
                          {pcBox.length > 0 ? 'Bấm để lấy từ Hộp PC' : 'Thu phục thêm Pokémon'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT: Pokemon Detail & Action Panel */}
            <div className="rpg-pane">
              {renderPokemonInspector(selectedPartyMon, true)}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
       * TAB 2: TÚI ĐỒ (Authentic Pokémon Bag Master-Detail)
       * ==================================================================== */}
      {topTab === 'bag' && (() => {
        const bagSubbar = (
          <div className="rpg-subbar">
            <button
              type="button"
              className={`rpg-pocket-pill ${bagPocket === 'all' ? 'active' : ''}`}
              onClick={() => setBagPocket('all')}
            >
              <RpgBagIcon size={15} /> Tất cả ({pocketCounts.all})
            </button>
            <button
              type="button"
              className={`rpg-pocket-pill ${bagPocket === 'ball' ? 'active' : ''}`}
              onClick={() => setBagPocket('ball')}
            >
              <RpgBallIcon ballId="poke-ball" size={15} /> Poké Ball ({pocketCounts.ball})
            </button>
            <button
              type="button"
              className={`rpg-pocket-pill ${bagPocket === 'medicine' ? 'active' : ''}`}
              onClick={() => setBagPocket('medicine')}
            >
              <RpgPotionIcon itemId="potion" size={15} /> Dược Phẩm ({pocketCounts.medicine})
            </button>
            <button
              type="button"
              className={`rpg-pocket-pill ${bagPocket === 'relic' ? 'active' : ''}`}
              onClick={() => setBagPocket('relic')}
            >
              <RpgItemIcon itemId="RLC-FIR-01" category="relic" size={15} /> Cổ Vật &amp; Đá ({pocketCounts.relic})
            </button>
            <button
              type="button"
              className={`rpg-pocket-pill ${bagPocket === 'cosmetic' ? 'active' : ''}`}
              onClick={() => setBagPocket('cosmetic')}
            >
              <RpgItemIcon itemId="COS-FAI-01" category="cosmetic" size={15} /> Phụ Kiện ({pocketCounts.cosmetic})
            </button>
            <button
              type="button"
              className={`rpg-pocket-pill ${bagPocket === 'tm' ? 'active' : ''}`}
              onClick={() => setBagPocket('tm')}
            >
              <RpgDiscIcon size={15} /> TM &amp; Bí Kíp ({pocketCounts.tm})
            </button>

            <div className="rpg-search-wrap" style={{ maxWidth: 210, marginLeft: 'auto' }}>
              <RpgSearchIcon size={15} />
              <input
                type="text"
                className="rpg-input"
                style={{ minHeight: 30, paddingTop: 4, paddingBottom: 4, fontSize: 12 }}
                placeholder="Tìm trong túi..."
                value={bagSearch}
                onChange={(e) => setBagSearch(e.target.value)}
              />
            </div>
          </div>
        );

        return (
        <div className="rpg-body">
          {/* Physical Pocket Filter Pills + Quick Search (folds into left pane in compact landscape) */}
          {!isLandscapeCompact && bagSubbar}

          <div className="rpg-split">
            {/* LEFT: Selectable Bag Ledger */}
            <div className={`rpg-pane ${isLandscapeCompact ? 'rpg-pane-scroll-all' : ''}`}>
              {isLandscapeCompact && bagSubbar}
              <div className="rpg-list rpg-scroll">
                {filteredBagEntries.map((entry) => {
                  const isSelected = selectedBagEntry?.key === entry.key;
                  return (
                    <button
                      key={entry.key}
                      type="button"
                      className={`rpg-row ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedBagKey(entry.key)}
                    >
                      <RpgItemIcon itemId={entry.id} category={entry.iconCategory} size={26} />
                      <div className="rpg-row-main">
                        <div className="rpg-row-title">{entry.name}</div>
                        <div className="rpg-row-sub">{entry.categoryLabel}</div>
                      </div>
                      <div className="rpg-row-meta">
                        {entry.typeTag && <TypeBadge type={entry.typeTag} size="xs" />}
                        <span className={`rpg-pill ${entry.infinite ? 'rpg-pill-cobalt' : 'rpg-pill-gold'}`}>
                          {entry.infinite ? 'Vô hạn' : `×${entry.qty}`}
                        </span>
                      </div>
                    </button>
                  );
                })}

                {filteredBagEntries.length === 0 && (
                  <div className="rpg-empty">
                    <RpgBagIcon size={34} />
                    <div style={{ marginTop: 8, fontWeight: 700, color: 'var(--rpg-ink)' }}>
                      Ngăn túi hiện đang trống
                    </div>
                    <div style={{ fontSize: 12, marginTop: 4 }}>
                      Ghé Poké Mart hoặc hoàn thành nhiệm vụ để thu thập thêm vật phẩm, Cổ vật &amp; TM!
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT: Dedicated Bag Item Inspector Card */}
            <div className="rpg-pane">
              {selectedBagEntry ? (
                <div className="rpg-inspect-card rpg-scroll" style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="rpg-icon-podium">
                      <RpgItemIcon
                        itemId={selectedBagEntry.id}
                        category={selectedBagEntry.iconCategory}
                        size={42}
                      />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                        <span className="rpg-pill rpg-pill-crimson">{selectedBagEntry.categoryLabel}</span>
                        {selectedBagEntry.typeTag && <TypeBadge type={selectedBagEntry.typeTag} size="xs" />}
                      </div>
                      <h3
                        style={{
                          margin: '5px 0 3px',
                          fontSize: 16,
                          fontWeight: 800,
                          color: 'var(--rpg-ink)',
                          lineHeight: 1.25,
                        }}
                      >
                        {selectedBagEntry.name}
                      </h3>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--rpg-ink-muted)' }}>
                        {selectedBagEntry.infinite
                          ? 'Sở hữu vĩnh viễn • Tái sử dụng vô hạn'
                          : `Số lượng trong túi: ×${selectedBagEntry.qty}`}
                      </div>
                    </div>
                  </div>

                  <div className="rpg-well" style={{ fontSize: 12.5, lineHeight: 1.5, color: 'var(--rpg-ink)' }}>
                    {selectedBagEntry.description}
                  </div>

                  {selectedBagEntry.metaRows.length > 0 && (
                    <div className="rpg-ledger-table">
                      {selectedBagEntry.metaRows.map((row) => (
                        <div key={row.label} className="rpg-ledger-row">
                          <span style={{ color: 'var(--rpg-ink-muted)', fontWeight: 600 }}>{row.label}</span>
                          <strong style={{ color: 'var(--rpg-ink)', textAlign: 'right' }}>{row.value}</strong>
                        </div>
                      ))}
                    </div>
                  )}

                  <hr className="rpg-divider" />

                  {renderBagInspectorAction(selectedBagEntry)}
                </div>
              ) : (
                <div className="rpg-inspect-card" style={{ flex: 1, justifyContent: 'center' }}>
                  <div className="rpg-empty">
                    <RpgBagIcon size={36} />
                    <div style={{ marginTop: 8, fontWeight: 700 }}>
                      Chọn một vật phẩm trong danh sách để kiểm tra và sử dụng.
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        );
      })()}

      {/* ====================================================================
       * TAB 3: HỘP PC (Parchment PC Storage Grid + Inspector)
       * ==================================================================== */}
      {topTab === 'box' && (() => {
        const boxSubbar = (
          <div className="rpg-subbar">
            <div className="rpg-search-wrap" style={{ maxWidth: 280 }}>
              <RpgSearchIcon size={15} />
              <input
                type="text"
                className="rpg-input"
                style={{ minHeight: 30, paddingTop: 4, paddingBottom: 4, fontSize: 12 }}
                placeholder="Tìm Pokémon theo tên hoặc #ID..."
                value={boxSearch}
                onChange={(e) => setBoxSearch(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto', flexWrap: 'wrap' }}>
              <span className={`rpg-pill ${party.length >= 6 ? 'rpg-pill-crimson' : 'rpg-pill-forest'}`}>
                <RpgCheckSealIcon size={12} /> Đội hình: {party.length}/6
              </span>
              <span className="rpg-pill rpg-pill-cobalt">
                <RpgBoxIcon size={13} /> Kho PC: {pcBox.length}
              </span>
            </div>
          </div>
        );

        return (
        <div className="rpg-body">
          {!isLandscapeCompact && boxSubbar}

          <div className="rpg-split">
            {/* LEFT: Compact Parchment PC Box Grid */}
            <div className={`rpg-pane ${isLandscapeCompact ? 'rpg-pane-scroll-all' : ''}`}>
              {isLandscapeCompact && boxSubbar}
              <div className="rpg-well rpg-scroll" style={{ flex: 1, minHeight: 0, padding: 10 }}>
                {filteredBox.length > 0 ? (
                  <div className="rpg-box-grid">
                    {filteredBox.map((mon) => {
                      const sp = POKEMON_BY_ID[mon.species_id];
                      const isSelected = selectedBoxMon?.uid === mon.uid;
                      return (
                        <button
                          key={mon.uid}
                          type="button"
                          onClick={() => setSelectedBoxUid(mon.uid)}
                          className={`rpg-card ${isSelected ? 'selected' : ''}`}
                          style={{
                            padding: 7,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 4,
                            cursor: 'pointer',
                            textAlign: 'center',
                          }}
                        >
                          <div
                            style={{
                              width: '100%',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              fontSize: 10,
                              fontWeight: 800,
                              color: 'var(--rpg-ink-muted)',
                            }}
                          >
                            <span>Lv.{mon.level}</span>
                            <span style={{ display: 'inline-flex', gap: 2, alignItems: 'center' }}>
                              {mon.is_shiny && <RpgSparkleIcon size={12} />}
                              {mon.is_alpha && (
                                <span
                                  style={{
                                    fontSize: 9,
                                    fontWeight: 800,
                                    color: 'var(--rpg-ink-crimson)',
                                    background: 'rgba(185, 28, 28, 0.14)',
                                    borderRadius: 3,
                                    padding: '0 3px',
                                  }}
                                >
                                  α
                                </span>
                              )}
                            </span>
                          </div>

                          <div className="rpg-sprite-well" style={{ width: 50, height: 50 }}>
                            <PokemonThumb
                              speciesId={mon.species_id}
                              size={44}
                              isShiny={mon.is_shiny}
                              isAlpha={mon.is_alpha}
                              cosmeticId={mon.cosmetic_id}
                              showBadges={false}
                            />
                          </div>

                          <div
                            style={{
                              fontSize: 11.5,
                              fontWeight: 800,
                              color: 'var(--rpg-ink)',
                              width: '100%',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {mon.nickname || sp?.display_name || `#${mon.species_id}`}
                          </div>

                          {sp?.types[0] && <TypeBadge type={sp.types[0]} size="xs" />}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rpg-empty">
                    <RpgBoxIcon size={36} />
                    <div style={{ marginTop: 8, fontWeight: 700, color: 'var(--rpg-ink)' }}>
                      {pcBox.length === 0 ? 'Hộp PC đang trống' : 'Không tìm thấy Pokémon khớp từ khóa'}
                    </div>
                    <div style={{ fontSize: 12, marginTop: 4 }}>
                      {pcBox.length === 0
                        ? 'Các Pokémon thu phục khi đội hình đã đủ 6 sẽ tự động chuyển về đây.'
                        : 'Thử nhập tên loài hoặc số Pokédex khác.'}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT: Selected PC Box Pokémon Inspector */}
            <div className="rpg-pane">
              {renderPokemonInspector(selectedBoxMon, false)}
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
};
