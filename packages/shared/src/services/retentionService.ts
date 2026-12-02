import { ZONES_BY_ID } from '@pokemon/game-data';
import { hashSeed, SeededRng } from '../core';
import type {
  DailyMissionKind,
  DailyMissionProgress,
  DailyState,
  PlayerProfile,
} from '../protocol';
import type { IGameDatabase } from './dbInterface';
import { badRequest } from './errors';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  reward_pokedollars: number;
  reward_bp: number;
  badge_icon: 'ball' | 'star' | 'trophy' | 'sparkle' | 'shield' | 'raid';
  check: (profile: PlayerProfile) => boolean;
}

export const ACHIEVEMENT_DEFS: readonly AchievementDef[] = [
  {
    id: 'ach_first_catch',
    title: 'Thợ Săn Khởi Đầu',
    description: 'Bắt thành công ít nhất 5 loài Pokémon vào Pokédex.',
    reward_pokedollars: 1000,
    reward_bp: 15,
    badge_icon: 'ball',
    check: (p) => p.pokedex_caught.length >= 5,
  },
  {
    id: 'ach_dex_30',
    title: 'Nhà Nghiên Cứu Kanto',
    description: 'Đăng ký từ 30 loài trở lên trong Pokédex.',
    reward_pokedollars: 4000,
    reward_bp: 40,
    badge_icon: 'star',
    check: (p) => p.pokedex_caught.length >= 30,
  },
  {
    id: 'ach_dex_151',
    title: 'Bậc Thầy Pokédex',
    description: 'Sưu tầm từ 151 loài Pokémon trở lên.',
    reward_pokedollars: 15000,
    reward_bp: 150,
    badge_icon: 'trophy',
    check: (p) => p.pokedex_caught.length >= 151,
  },
  {
    id: 'ach_combo_10',
    title: 'Chuỗi PokéRadar ×10',
    description: 'Đạt chuỗi Catch Combo liên tiếp 10 con cùng loài.',
    reward_pokedollars: 2500,
    reward_bp: 30,
    badge_icon: 'sparkle',
    check: (p) => (p.catch_combo?.best_count ?? 0) >= 10,
  },
  {
    id: 'ach_combo_31',
    title: 'Bậc Thầy Săn Shiny ×31',
    description: 'Đạt chuỗi Catch Combo kỷ lục 31+ không bị đứt.',
    reward_pokedollars: 8000,
    reward_bp: 80,
    badge_icon: 'sparkle',
    check: (p) => (p.catch_combo?.best_count ?? 0) >= 31,
  },
  {
    id: 'ach_shiny_catcher',
    title: 'Ánh Kim Lấp Lánh',
    description: 'Sở hữu hoặc từng bắt ít nhất 1 Pokémon Shiny.',
    reward_pokedollars: 5000,
    reward_bp: 50,
    badge_icon: 'sparkle',
    check: (p) =>
      (p.stats_counters?.shiny_caught ?? 0) >= 1 ||
      p.party.some((m) => m.is_shiny) ||
      p.pc_box.some((m) => m.is_shiny),
  },
  {
    id: 'ach_badges_4',
    title: 'Chinh Phục 4 Hội Quán',
    description: 'Thu thập tối thiểu 4 Huy Hiệu Gym.',
    reward_pokedollars: 3500,
    reward_bp: 35,
    badge_icon: 'shield',
    check: (p) => p.badges.length >= 4,
  },
  {
    id: 'ach_badges_8',
    title: 'Nhà Vô Địch Liên Đoàn',
    description: 'Thu thập tối thiểu 8 Huy Hiệu Gym.',
    reward_pokedollars: 10000,
    reward_bp: 100,
    badge_icon: 'trophy',
    check: (p) => p.badges.length >= 8,
  },
  {
    id: 'ach_tower_10',
    title: 'Chinh Phục Tháp Bí Cảnh',
    description: 'Đạt chuỗi 10 tầng tại Battle Tower.',
    reward_pokedollars: 4500,
    reward_bp: 60,
    badge_icon: 'shield',
    check: (p) => p.battle_tower_streak >= 10,
  },
  {
    id: 'ach_raids_5',
    title: 'Chiến Binh Co-op Raid',
    description: 'Hoàn thành 5 trận Co-op Raid Boss.',
    reward_pokedollars: 4000,
    reward_bp: 50,
    badge_icon: 'raid',
    check: (p) => (p.stats_counters?.raids_won ?? 0) >= 5 || p.raid_emblems >= 5,
  },
  {
    id: 'ach_hatch_3',
    title: 'Nhà Chăm Sóc Daycare',
    description: 'Ấp nở ít nhất 3 quả trứng Pokémon tại Nhà Trẻ.',
    reward_pokedollars: 2500,
    reward_bp: 25,
    badge_icon: 'star',
    check: (p) => (p.stats_counters?.eggs_hatched ?? 0) >= 3,
  },
  {
    id: 'ach_chest_explorer',
    title: 'Thợ Săn Kho Báu',
    description: 'Mở ít nhất 5 rương kho báu trên các bản đồ.',
    reward_pokedollars: 2000,
    reward_bp: 25,
    badge_icon: 'star',
    check: (p) => (p.collected_chest_ids?.length ?? 0) >= 5,
  },
];

export interface LoginStreakReward {
  day: number;
  label: string;
  pokedollars: number;
  bp: number;
  item_id?: string;
  item_qty?: number;
}

export const LOGIN_STREAK_REWARDS: readonly LoginStreakReward[] = [
  { day: 1, label: '1,000 ₽ + 5 Poké Ball', pokedollars: 1000, bp: 0, item_id: 'poke-ball', item_qty: 5 },
  { day: 2, label: '1,500 ₽ + 5 Super Potion', pokedollars: 1500, bp: 0, item_id: 'super-potion', item_qty: 5 },
  { day: 3, label: '2,000 ₽ + 2 Đá Xúc Tác', pokedollars: 2000, bp: 10, item_id: 'evolution-catalyst', item_qty: 2 },
  { day: 4, label: '2,500 ₽ + 5 Ultra Ball', pokedollars: 2500, bp: 15, item_id: 'ultra-ball', item_qty: 5 },
  { day: 5, label: '3,000 ₽ + 2 Linking Cord', pokedollars: 3000, bp: 20, item_id: 'linking-cord', item_qty: 2 },
  { day: 6, label: '4,000 ₽ + 40 BP + 3 Quick Ball', pokedollars: 4000, bp: 40, item_id: 'quick-ball', item_qty: 3 },
  { day: 7, label: '6,000 ₽ + 100 BP + 1 Master Ball', pokedollars: 6000, bp: 100, item_id: 'master-ball', item_qty: 1 },
];

export function getUtcDateKey(nowMs: number = Date.now()): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

function daysBetweenDateKeys(prevKey: string, nextKey: string): number {
  const prevMs = Date.parse(`${prevKey}T00:00:00Z`);
  const nextMs = Date.parse(`${nextKey}T00:00:00Z`);
  if (!Number.isFinite(prevMs) || !Number.isFinite(nextMs)) return 999;
  return Math.round((nextMs - prevMs) / 86_400_000);
}

function buildDailyMissionsForDay(): DailyMissionProgress[] {
  return [
    {
      id: 'daily_catch_5',
      title: 'Bắt 5 Pokémon Hoang Dã',
      kind: 'catch',
      target: 5,
      progress: 0,
      claimed: false,
      reward_pokedollars: 1800,
      reward_item_id: 'great-ball',
      reward_item_qty: 5,
    },
    {
      id: 'daily_win_3',
      title: 'Thắng 3 Trận Đấu Bất Kỳ',
      kind: 'battle_win',
      target: 3,
      progress: 0,
      claimed: false,
      reward_pokedollars: 2200,
      reward_item_id: 'evolution-catalyst',
      reward_item_qty: 1,
    },
    {
      id: 'daily_chest_1',
      title: 'Thu Thập 1 Rương Tiếp Tế',
      kind: 'chest',
      target: 1,
      progress: 0,
      claimed: false,
      reward_pokedollars: 1200,
      reward_item_id: 'super-potion',
      reward_item_qty: 3,
    },
  ];
}

export function ensureDailyState(
  profile: PlayerProfile,
  todayKey: string = getUtcDateKey(),
): DailyState {
  if (!profile.stats_counters) {
    profile.stats_counters = {
      battles_won: 0,
      raids_won: 0,
      eggs_hatched: 0,
      shiny_caught: 0,
    };
  }
  if (!profile.achievements) profile.achievements = [];
  if (!profile.collected_chest_ids) profile.collected_chest_ids = [];
  if (!profile.daily_supply_claims) profile.daily_supply_claims = {};

  if (!profile.daily_state) {
    profile.daily_state = {
      last_login_date: '',
      streak_day: 0,
      claimed_login_today: false,
      missions_date: todayKey,
      missions: buildDailyMissionsForDay(),
    };
    return profile.daily_state;
  }

  const st = profile.daily_state;
  if (st.missions_date !== todayKey) {
    st.missions_date = todayKey;
    st.missions = buildDailyMissionsForDay();
  }
  if (st.last_login_date !== todayKey) {
    st.claimed_login_today = false;
    if (st.last_login_date) {
      const diff = daysBetweenDateKeys(st.last_login_date, todayKey);
      if (diff > 1 || diff < 0) {
        st.streak_day = 0;
      }
    }
  }
  return st;
}

export function claimDailyLogin(
  db: IGameDatabase,
  profile: PlayerProfile,
  todayKey: string = getUtcDateKey(),
): { profile: PlayerProfile; streak_day: number; reward: LoginStreakReward } {
  const st = ensureDailyState(profile, todayKey);
  if (st.claimed_login_today && st.last_login_date === todayKey) {
    throw badRequest('Bạn đã điểm danh nhận quà hôm nay rồi.');
  }

  const isConsecutive =
    Boolean(st.last_login_date) && daysBetweenDateKeys(st.last_login_date, todayKey) === 1;
  const nextStreak = isConsecutive ? ((st.streak_day % 7) + 1) : 1;

  const reward = LOGIN_STREAK_REWARDS[nextStreak - 1] ?? LOGIN_STREAK_REWARDS[0]!;
  profile.pokedollars += reward.pokedollars;
  profile.bp += reward.bp;
  if (reward.item_id && reward.item_qty) {
    profile.inventory[reward.item_id] =
      (profile.inventory[reward.item_id] ?? 0) + reward.item_qty;
  }

  st.last_login_date = todayKey;
  st.streak_day = nextStreak;
  st.claimed_login_today = true;

  evaluateAchievements(profile);
  db.saveProfile(profile);
  return { profile, streak_day: nextStreak, reward };
}

export function advanceDailyMission(
  profile: PlayerProfile,
  kind: DailyMissionKind,
  delta: number = 1,
  todayKey: string = getUtcDateKey(),
): void {
  if (delta <= 0) return;
  const st = ensureDailyState(profile, todayKey);
  for (const m of st.missions) {
    if (m.kind === kind && !m.claimed) {
      m.progress = Math.min(m.target, m.progress + delta);
    }
  }
}

export function claimDailyMission(
  db: IGameDatabase,
  profile: PlayerProfile,
  missionId: string,
  todayKey: string = getUtcDateKey(),
): { profile: PlayerProfile; mission: DailyMissionProgress } {
  const st = ensureDailyState(profile, todayKey);
  const mission = st.missions.find((m) => m.id === missionId);
  if (!mission) {
    throw badRequest(`Nhiệm vụ hằng ngày "${missionId}" không tồn tại.`);
  }
  if (mission.claimed) {
    throw badRequest('Bạn đã nhận thưởng nhiệm vụ này rồi.');
  }
  if (mission.progress < mission.target) {
    throw badRequest('Chưa hoàn thành mục tiêu nhiệm vụ hằng ngày.');
  }

  mission.claimed = true;
  profile.pokedollars += mission.reward_pokedollars;
  if (mission.reward_item_id && mission.reward_item_qty) {
    profile.inventory[mission.reward_item_id] =
      (profile.inventory[mission.reward_item_id] ?? 0) + mission.reward_item_qty;
  }

  evaluateAchievements(profile);
  db.saveProfile(profile);
  return { profile, mission };
}

export function evaluateAchievements(profile: PlayerProfile): string[] {
  if (!profile.achievements) profile.achievements = [];
  const newlyUnlocked: string[] = [];

  for (const def of ACHIEVEMENT_DEFS) {
    if (profile.achievements.includes(def.id)) continue;
    if (def.check(profile)) {
      profile.achievements.push(def.id);
      profile.pokedollars += def.reward_pokedollars;
      profile.bp += def.reward_bp;
      newlyUnlocked.push(def.id);
    }
  }
  return newlyUnlocked;
}

const RARE_CHEST_LOOT_POOL: ReadonlyArray<{ itemId: string; qty: number }> = [
  { itemId: 'evolution-catalyst', qty: 1 },
  { itemId: 'ultra-ball', qty: 4 },
  { itemId: 'linking-cord', qty: 1 },
  { itemId: 'hyper-potion', qty: 2 },
  { itemId: 'quick-ball', qty: 3 },
  { itemId: 'fire-stone', qty: 1 },
  { itemId: 'water-stone', qty: 1 },
  { itemId: 'thunder-stone', qty: 1 },
];

const SUPPLY_CHEST_LOOT_POOL: ReadonlyArray<{ itemId: string; qty: number }> = [
  { itemId: 'poke-ball', qty: 4 },
  { itemId: 'great-ball', qty: 2 },
  { itemId: 'potion', qty: 3 },
  { itemId: 'super-potion', qty: 2 },
  { itemId: 'revive', qty: 1 },
];

export function openWorldChest(
  db: IGameDatabase,
  profile: PlayerProfile,
  zoneId: string,
  chestId: string,
  kind: 'rare' | 'supply',
  todayKey: string = getUtcDateKey(),
): {
  profile: PlayerProfile;
  already_opened: boolean;
  pokedollars_gained: number;
  items_gained: Array<{ item_id: string; qty: number }>;
  unlocked_achievements: string[];
} {
  ensureDailyState(profile, todayKey);
  const chestKey = `${zoneId}:${chestId}`;
  const zone = ZONES_BY_ID[zoneId] ?? ZONES_BY_ID[profile.zone_id];
  const tierLevel = zone?.tier_max_level ?? 10;

  if (kind === 'rare') {
    if (profile.collected_chest_ids!.includes(chestKey)) {
      return {
        profile,
        already_opened: true,
        pokedollars_gained: 0,
        items_gained: [],
        unlocked_achievements: [],
      };
    }

    const rng = new SeededRng(hashSeed(`rare_chest:${chestKey}`));
    const loot = RARE_CHEST_LOOT_POOL[rng.int(0, RARE_CHEST_LOOT_POOL.length - 1)]!;
    const pokedollarsGained = 500 + tierLevel * 35;

    profile.collected_chest_ids!.push(chestKey);
    profile.pokedollars += pokedollarsGained;
    profile.inventory[loot.itemId] = (profile.inventory[loot.itemId] ?? 0) + loot.qty;
    advanceDailyMission(profile, 'chest', 1, todayKey);
    const unlocked = evaluateAchievements(profile);
    db.saveProfile(profile);

    return {
      profile,
      already_opened: false,
      pokedollars_gained: pokedollarsGained,
      items_gained: [{ item_id: loot.itemId, qty: loot.qty }],
      unlocked_achievements: unlocked,
    };
  }

  // Daily respawning Supply Chest
  if (profile.daily_supply_claims![chestKey] === todayKey) {
    return {
      profile,
      already_opened: true,
      pokedollars_gained: 0,
      items_gained: [],
      unlocked_achievements: [],
    };
  }

  const rng = new SeededRng(hashSeed(`supply_chest:${chestKey}:${todayKey}`));
  const loot = SUPPLY_CHEST_LOOT_POOL[rng.int(0, SUPPLY_CHEST_LOOT_POOL.length - 1)]!;
  const pokedollarsGained = 250 + tierLevel * 15;

  profile.daily_supply_claims![chestKey] = todayKey;
  profile.pokedollars += pokedollarsGained;
  profile.inventory[loot.itemId] = (profile.inventory[loot.itemId] ?? 0) + loot.qty;
  advanceDailyMission(profile, 'chest', 1, todayKey);
  const unlocked = evaluateAchievements(profile);
  db.saveProfile(profile);

  return {
    profile,
    already_opened: false,
    pokedollars_gained: pokedollarsGained,
    items_gained: [{ item_id: loot.itemId, qty: loot.qty }],
    unlocked_achievements: unlocked,
  };
}
