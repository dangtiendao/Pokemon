import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BFS_BY_ID,
  QUESTS_BY_ID,
  QUESTS_LIST,
  ZONES_BY_ID,
  type BFSId,
  type MapPortal,
  type OutfitSlot,
  type OutfitTier,
} from '@pokemon/game-data';
import {
  PixelOverworldRenderer,
  UnifiedInputController,
  buildZoneTilemap,
  detectContextBfs,
  directionToDelta,
  findGridPath,
  isTileWalkable,
  type Direction,
  type OverworldNpcEntity,
  type PixelAssetManager,
  type ZoneTilemap,
} from '@pokemon/pixel-engine';
import {
  getNpcsForZoneOrInterior,
  getWorldClock,
  resolveActiveLeadPokemon,
  resolveInteriorForBuilding,
  resolveZoneOrInteriorDef,
  type InteriorZoneId,
  type OverworldPlayerState,
  type PlayerProfile,
} from '@pokemon/shared';
import {
  getSharedAssetManager,
  pixelSfx,
  subscribeAssetReady,
  useGameStore,
  type ActiveModal,
} from '@pokemon/ui-pixel-kit';

export interface PcOverworldCanvasProps {
  assets?: PixelAssetManager | null;
}

interface LocalPosState {
  zoneId: string;
  x: number;
  y: number;
  facing: Direction;
}

const STEP_WALK_MS = PixelOverworldRenderer.WALK_STEP_MS;
const STEP_SPRINT_MS = PixelOverworldRenderer.SPRINT_STEP_MS;
const WILD_ENCOUNTER_COOLDOWN_MS = 4500;
const WILD_ENCOUNTER_MIN_STEPS = 3;
const WILD_ENCOUNTER_CHANCE = 0.24;
const PORTAL_COOLDOWN_MS = 900;

function isEditableElement(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as { tagName?: string; isContentEditable?: boolean };
  if (el.isContentEditable) return true;
  const tag = el.tagName?.toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

function buildOutfitVisual(profile: PlayerProfile): Record<OutfitSlot, string | null> {
  return {
    HEAD: profile.wardrobe.transmog.HEAD ?? profile.wardrobe.equipped.HEAD ?? null,
    BODY: profile.wardrobe.transmog.BODY ?? profile.wardrobe.equipped.BODY ?? null,
    LEGS_BOOTS: profile.wardrobe.transmog.LEGS_BOOTS ?? profile.wardrobe.equipped.LEGS_BOOTS ?? null,
    ACCESSORY_CLOAK:
      profile.wardrobe.transmog.ACCESSORY_CLOAK ??
      profile.wardrobe.equipped.ACCESSORY_CLOAK ??
      null,
  };
}

function resolveHighestOutfitTier(profile: PlayerProfile): OutfitTier {
  let highest: OutfitTier = 1;
  for (const tier of Object.values(profile.wardrobe.unlocked_sets)) {
    if (tier > highest) highest = tier;
  }
  return highest;
}

function buildLocalOverworldPlayer(
  profile: PlayerProfile,
  pos: LocalPosState,
  inBattle: boolean,
): OverworldPlayerState {
  const partner = resolveActiveLeadPokemon(profile.party);

  return {
    player_id: profile.id,
    display_name: profile.display_name,
    zone_id: pos.zoneId,
    channel: profile.channel,
    x: pos.x,
    y: pos.y,
    facing: pos.facing,
    platform: 'pc',
    outfit_visual: buildOutfitVisual(profile),
    outfit_tier: resolveHighestOutfitTier(profile),
    partner_species_id: partner ? partner.species_id : null,
    partner_form_id: partner?.form_id ?? null,
    partner_is_shiny: partner ? partner.is_shiny : false,
    partner_is_alpha: partner ? partner.is_alpha : false,
    partner_cosmetic_id: partner ? partner.cosmetic_id : null,
    in_battle: inBattle,
  };
}

export const PcOverworldCanvas: React.FC<PcOverworldCanvasProps> = ({ assets }) => {
  const profile = useGameStore((s) => s.profile);
  const worldClock = useGameStore((s) => s.worldClock);
  const zonePlayers = useGameStore((s) => s.zonePlayers);
  const activeBattle = useGameStore((s) => s.activeBattle);
  const activeModal = useGameStore((s) => s.activeModal);
  const dialogue = useGameStore((s) => s.dialogue);
  const chatMessages = useGameStore((s) => s.chatMessages);
  const requestedWalkTarget = useGameStore((s) => s.requestedWalkTarget);
  const clearWalkRequest = useGameStore((s) => s.clearWalkRequest);
  const trackedQuestId = useGameStore((s) => s.trackedQuestId);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<PixelOverworldRenderer | null>(null);
  const controllerRef = useRef<UnifiedInputController | null>(null);

  const localPosRef = useRef<LocalPosState>({
    zoneId: profile?.zone_id ?? 'pallet_town',
    x: profile?.x ?? 10,
    y: profile?.y ?? 10,
    facing: profile?.facing ?? 'down',
  });

  const tilemapRef = useRef<ZoneTilemap | null>(null);
  const npcsRef = useRef<OverworldNpcEntity[]>([]);
  const pendingNpcIdRef = useRef<string | null>(null);
  const pendingBfsRef = useRef<BFSId | null>(null);
  const pendingDoorRef = useRef<InteriorZoneId | null>(null);
  const isSteppingRef = useRef<boolean>(false);
  const stepProgressRef = useRef<number>(0);
  const lastEncounterMsRef = useRef<number>(0);
  const grassStepsRef = useRef<number>(0);
  const lastPortalMsRef = useRef<number>(0);
  const lastBlockedToastMsRef = useRef<number>(0);
  const seenChatIdsRef = useRef<Set<string>>(new Set());

  const [contextHint, setContextHint] = useState<string>(
    'WASD / Mũi tên / Click bản đồ để đi • Shift chạy nhanh • Z tương tác',
  );

  const resolvedAssets = assets ?? getSharedAssetManager();
  const returnZoneId = profile?.interior_return_pos?.zone_id ?? null;
  const currentZone = useMemo(
    () => resolveZoneOrInteriorDef(profile?.zone_id ?? 'pallet_town', returnZoneId) ?? ZONES_BY_ID['pallet_town'],
    [profile?.zone_id, returnZoneId],
  );

  const zoneNpcDefs = useMemo(
    () => (currentZone ? getNpcsForZoneOrInterior(currentZone.id, returnZoneId) : []),
    [currentZone, returnZoneId],
  );

  // Build NPC list with live Quest Markers (! available, ? ready to claim)
  const overworldNpcs = useMemo<OverworldNpcEntity[]>(() => {
    if (!currentZone) return [];
    const questsState = profile?.quests ?? {};
    const list: OverworldNpcEntity[] = [];

    for (const def of zoneNpcDefs) {
      let marker: '!' | '?' | null = null;
      for (const q of QUESTS_LIST) {
        if (q.npc_giver !== def.id) continue;
        const st = questsState[q.id];
        if (st?.status === 'READY_TO_CLAIM') {
          marker = '?';
          break;
        }
        if (!st || st.status === 'AVAILABLE') {
          const prereqsMet = q.prereq_quests.every(
            (pre) => questsState[pre]?.status === 'CLAIMED',
          );
          if (prereqsMet) {
            marker = '!';
          }
        }
      }

      list.push({
        id: def.id,
        name: def.name,
        title: def.title,
        x: def.x,
        y: def.y,
        facing: def.facing,
        role: def.role,
        outfitType: def.outfit_type,
        questMarker: marker,
      });
    }
    return list;
  }, [currentZone, zoneNpcDefs, profile?.quests]);

  // Deterministic 16x16 Zone Tilemap
  const tilemap = useMemo<ZoneTilemap | null>(() => {
    if (!currentZone) return null;
    const npcCoords = zoneNpcDefs.map((n) => ({ x: n.x, y: n.y }));
    return buildZoneTilemap(currentZone, npcCoords);
  }, [currentZone, zoneNpcDefs]);

  // Keep refs updated + update Quest Waypoint Compass target
  useEffect(() => {
    tilemapRef.current = tilemap;
    npcsRef.current = overworldNpcs;
    const renderer = rendererRef.current;
    if (!renderer || !currentZone) return;

    const questNpc =
      overworldNpcs.find((n) => n.questMarker === '?') ??
      overworldNpcs.find((n) => n.questMarker === '!');
    if (questNpc) {
      renderer.setWaypointTarget({ x: questNpc.x, y: questNpc.y, label: questNpc.name });
      return;
    }

    const tracked = trackedQuestId ? QUESTS_BY_ID[trackedQuestId] : undefined;
    if (tracked && tracked.zone_id && tracked.zone_id !== currentZone.id) {
      const targetPortal =
        currentZone.portals.find((p) => p.target_zone === tracked.zone_id) ??
        currentZone.portals[0];
      if (targetPortal) {
        renderer.setWaypointTarget({ x: targetPortal.x, y: targetPortal.y, label: tracked.title });
        return;
      }
    }
    renderer.setWaypointTarget(null);
  }, [tilemap, overworldNpcs, currentZone, trackedQuestId]);

  // Helper to update dynamic context hint based on player's tile & facing
  const refreshContextHint = (
    tm: ZoneTilemap | null,
    npcs: OverworldNpcEntity[],
    pos: LocalPosState,
    unlockedBfs: readonly BFSId[],
  ) => {
    if (!tm) return;
    const delta = directionToDelta(pos.facing);
    const fx = pos.x + delta.x;
    const fy = pos.y + delta.y;

    const frontNpc =
      npcs.find((n) => n.x === fx && n.y === fy) ??
      npcs.find((n) => Math.abs(n.x - pos.x) + Math.abs(n.y - pos.y) === 1);
    if (frontNpc) {
      setContextHint(`[Z / Enter / Click] Tương tác với ${frontNpc.name}`);
      return;
    }

    const ctxBfs = detectContextBfs(tm, pos.x, pos.y, pos.facing, unlockedBfs);
    if (ctxBfs) {
      const bfsDef = BFS_BY_ID[ctxBfs.bfsId];
      const fIdx = Number(ctxBfs.bfsId.slice(-2));
      setContextHint(
        ctxBfs.unlocked
          ? `[Z / F${fIdx}] Dùng ${bfsDef?.name_vi ?? ctxBfs.label} (${ctxBfs.bfsId})`
          : `Cần ${bfsDef?.name_vi ?? ctxBfs.label} (${ctxBfs.bfsId}) — mở qua ${bfsDef?.unlock_quest ?? 'nhiệm vụ'}`,
      );
      return;
    }

    const nearPortal = tm.portals.find(
      (p) => Math.abs(p.x - pos.x) + Math.abs(p.y - pos.y) <= 1,
    );
    if (nearPortal) {
      setContextHint(`Cổng dịch chuyển → ${nearPortal.label}`);
      return;
    }

    if (tm.encounter[pos.y]?.[pos.x]) {
      setContextHint('Đang trong bụi cỏ hoang dã • Di chuyển hoặc nhấn [Z] để gặp Pokémon!');
      return;
    }

    setContextHint('WASD / Mũi tên / Click bản đồ để đi • Shift chạy nhanh • Z tương tác');
  };

  // Mount PixelOverworldRenderer (PC Integer Scaling 480x270) + UnifiedInputController
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const renderer = new PixelOverworldRenderer({
      assets: resolvedAssets,
      mode: 'pc',
      adaptivePcFill: true,
      targetFps: 60,
      batterySaver: false,
    });
    renderer.attach(canvas);
    renderer.resize(container.clientWidth, container.clientHeight, window.devicePixelRatio || 1);
    rendererRef.current = renderer;

    const controller = new UnifiedInputController();
    controller.attach(window, canvas, (clientX, clientY) =>
      renderer.screenToTile(clientX, clientY),
    );
    controllerRef.current = controller;

    // Resize observer for crisp PC integer pixel scaling (ignore transient 0x0 collapse)
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current) return;
      const cw = containerRef.current.clientWidth;
      const ch = containerRef.current.clientHeight;
      if (cw < 16 || ch < 16) return;
      rendererRef.current.resize(cw, ch, window.devicePixelRatio || 1);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);
    window.addEventListener('resize', handleResize);

    // Helper: check portal transition safely
    const tryEnterPortal = (portal: MapPortal, state: ReturnType<typeof useGameStore.getState>) => {
      const now = performance.now();
      if (now - lastPortalMsRef.current < PORTAL_COOLDOWN_MS) return;
      const prof = state.profile;
      if (!prof) return;

      if (portal.required_bfs && !prof.unlocked_bfs.includes(portal.required_bfs)) {
        if (now - lastBlockedToastMsRef.current > 2000) {
          lastBlockedToastMsRef.current = now;
          const bfsDef = BFS_BY_ID[portal.required_bfs];
          state.pushToast(
            'warning',
            `Cần ${bfsDef?.name_vi ?? portal.required_bfs} (${portal.required_bfs}) để đi tới ${portal.label}!`,
          );
        }
        return;
      }

      if (
        portal.required_quest &&
        prof.quests[portal.required_quest]?.status !== 'CLAIMED'
      ) {
        if (now - lastBlockedToastMsRef.current > 2000) {
          lastBlockedToastMsRef.current = now;
          state.pushToast(
            'warning',
            `Cần hoàn thành nhiệm vụ ${portal.required_quest} để vào ${portal.label}!`,
          );
        }
        return;
      }

      lastPortalMsRef.current = now;
      isSteppingRef.current = false;
      stepProgressRef.current = 0;
      controller.clearPath();
      renderer.setActivePath([]);
      pendingNpcIdRef.current = null;
      pendingBfsRef.current = null;
      state.usePortal(portal);
    };

    // UnifiedInputController action events (Click-to-Walk A*, Z/Enter/Space, Esc, F1-F8, Gamepad)
    const unsubActions = controller.onAction((ev) => {
      const state = useGameStore.getState();
      const prof = state.profile;
      const tm = tilemapRef.current;
      const npcs = npcsRef.current;
      if (!prof || !tm) return;

      if (ev.type === 'CANCEL') {
        if (state.dialogue) {
          state.dismissDialogue();
          return;
        }
        if (state.activeModal) {
          state.setActiveModal(null);
          return;
        }
        controller.clearPath();
        renderer.setActivePath([]);
        pendingNpcIdRef.current = null;
        pendingBfsRef.current = null;
        return;
      }

      // When battle or modal is open, ignore overworld actions
      if (state.activeBattle || state.activeModal) return;

      if (ev.type === 'TRIGGER_BFS') {
        if (state.dialogue) return;
        state.triggerBfs(ev.bfsId);
        if (ev.bfsId === 'BFS-04' && prof.unlocked_bfs.includes('BFS-04')) {
          state.setActiveModal('quests');
        }
        return;
      }

      if (ev.type === 'CONTEXT_BFS') {
        if (state.dialogue) return;
        const pos = localPosRef.current;
        const ctx = detectContextBfs(tm, pos.x, pos.y, pos.facing, prof.unlocked_bfs);
        if (ctx) {
          state.triggerBfs(ctx.bfsId);
          if (ctx.bfsId === 'BFS-04' && ctx.unlocked) {
            state.setActiveModal('quests');
          }
        }
        return;
      }

      if (ev.type === 'INTERACT') {
        if (state.dialogue) {
          state.dismissDialogue();
          return;
        }
        const pos = localPosRef.current;
        const delta = directionToDelta(pos.facing);
        const fx = pos.x + delta.x;
        const fy = pos.y + delta.y;

        // 1. Interact with facing or adjacent NPC
        const targetNpc =
          npcs.find((n) => n.x === fx && n.y === fy) ??
          npcs.find((n) => Math.abs(n.x - pos.x) + Math.abs(n.y - pos.y) === 1);
        if (targetNpc) {
          void state.interactNpc(targetNpc.id);
          return;
        }

        // 2. Context BFS obstacle in front
        const ctxBfs = detectContextBfs(tm, pos.x, pos.y, pos.facing, prof.unlocked_bfs);
        if (ctxBfs) {
          state.triggerBfs(ctxBfs.bfsId);
          if (ctxBfs.bfsId === 'BFS-04' && ctxBfs.unlocked) {
            state.setActiveModal('quests');
          }
          return;
        }

        // 2.5 Interactive Chests (Rare / Daily Supply) or Road Signs
        const chestHit = tm.chests.find(
          (c) => (c.x === fx && c.y === fy) || Math.abs(c.x - pos.x) + Math.abs(c.y - pos.y) === 1,
        );
        if (chestHit) {
          void state.openWorldChest(chestHit.id, chestHit.kind, tm.zoneId);
          return;
        }
        const signHit = tm.signs.find(
          (s) => (s.x === fx && s.y === fy) || Math.abs(s.x - pos.x) + Math.abs(s.y - pos.y) === 1,
        );
        if (signHit) {
          state.pushToast('info', `Biển chỉ dẫn: ${signHit.text}`);
          return;
        }

        // 3. Standing at enterable building door (PokéCenter / PokéMart / Gym / Oak's Lab)
        const doorBld = tm.buildings.find(
          (b) =>
            (b.doorX === pos.x && Math.abs(b.doorY - pos.y) <= 1) ||
            (b.doorX === fx && b.doorY === fy),
        );
        const doorInterior = doorBld
          ? resolveInteriorForBuilding(doorBld.kind, doorBld.label)
          : null;
        if (doorBld && doorInterior) {
          state.enterInterior(doorInterior, doorBld.doorX, doorBld.doorY + 1);
          return;
        }

        // 4. Standing on portal
        const portalHere = tm.portals.find((p) => p.x === pos.x && p.y === pos.y);
        if (portalHere) {
          tryEnterPortal(portalHere, state);
          return;
        }

        // 5. Wild encounter in tall grass or wild zone
        const zoneDef = resolveZoneOrInteriorDef(prof.zone_id);
        if (
          zoneDef &&
          zoneDef.spawns.length > 0 &&
          (tm.encounter[pos.y]?.[pos.x] || zoneDef.biome === 'cave' || zoneDef.biome === 'water')
        ) {
          lastEncounterMsRef.current = performance.now();
          grassStepsRef.current = 0;
          void state.triggerWildEncounter();
        }
        return;
      }

      if (ev.type === 'TAP_TILE') {
        if (state.dialogue) return;
        const pos = localPosRef.current;

        // Check if clicked directly on another online player in the same Zone/Channel
        const clickedOnlinePlayer = state.zonePlayers.find(
          (p) => p.player_id !== prof.id && p.x === ev.x && p.y === ev.y,
        );
        if (clickedOnlinePlayer) {
          controller.clearPath();
          renderer.setActivePath([]);
          state.selectOverworldPlayer(clickedOnlinePlayer);
          return;
        }

        // Check if clicked directly on an NPC
        const clickedNpc = npcs.find((n) => n.x === ev.x && n.y === ev.y);
        if (clickedNpc) {
          const dist = Math.abs(clickedNpc.x - pos.x) + Math.abs(clickedNpc.y - pos.y);
          if (dist <= 1) {
            controller.clearPath();
            renderer.setActivePath([]);
            void state.interactNpc(clickedNpc.id);
            return;
          }
          pendingNpcIdRef.current = clickedNpc.id;
          pendingBfsRef.current = null;
        } else {
          pendingNpcIdRef.current = null;
        }

        // Check if clicked directly on a BFS obstacle
        const clickedObs = tm.obstacleMap.get(`${ev.x},${ev.y}`);
        if (clickedObs) {
          const dist = Math.abs(clickedObs.x - pos.x) + Math.abs(clickedObs.y - pos.y);
          if (dist <= 1) {
            controller.clearPath();
            renderer.setActivePath([]);
            state.triggerBfs(clickedObs.bfs_id);
            return;
          }
          pendingBfsRef.current = clickedObs.bfs_id;
        } else {
          pendingBfsRef.current = null;
        }

        // Check if clicked directly on current portal (or 1-tile edge adjacent portal)
        const clickedPortal = tm.portals.find((p) => p.x === ev.x && p.y === ev.y);
        if (clickedPortal && pos.x === clickedPortal.x && pos.y === clickedPortal.y) {
          tryEnterPortal(clickedPortal, state);
          return;
        }

        // Check if clicked directly on an enterable building door
        const clickedDoor = tm.buildings.find(
          (b) =>
            resolveInteriorForBuilding(b.kind, b.label) !== null &&
            b.doorX === ev.x &&
            (b.doorY === ev.y || b.doorY + 1 === ev.y),
        );
        const clickedInterior = clickedDoor
          ? resolveInteriorForBuilding(clickedDoor.kind, clickedDoor.label)
          : null;
        if (clickedDoor && clickedInterior) {
          const doorDist = Math.abs(clickedDoor.doorX - pos.x) + Math.abs(clickedDoor.doorY - pos.y);
          if (doorDist <= 1) {
            controller.clearPath();
            renderer.setActivePath([]);
            state.enterInterior(clickedInterior, clickedDoor.doorX, clickedDoor.doorY + 1);
            return;
          }
          pendingDoorRef.current = clickedInterior;
        } else {
          pendingDoorRef.current = null;
        }

        // Build extraBlocked (NPC positions + locked BFS obstacles) for A* Pathfinder
        const extraBlocked = new Set<string>();
        for (const n of npcs) {
          extraBlocked.add(`${n.x},${n.y}`);
        }
        for (const obs of tm.obstacles) {
          if (!prof.unlocked_bfs.includes(obs.bfs_id)) {
            extraBlocked.add(`${obs.x},${obs.y}`);
          }
        }

        const path = findGridPath(tm, pos.x, pos.y, ev.x, ev.y, {
          allowGoalBlocked: true,
          extraBlocked,
        });
        controller.setPath(path);
        renderer.setActivePath(path);
      }
    });

    // PC Desktop Modal & Heal Hotkeys (P, B, Q, Alt+W/C, M, O, H)
    const handlePcHotkeys = (e: KeyboardEvent) => {
      if (e.repeat || isEditableElement(e.target)) return;
      if (e.ctrlKey || e.metaKey) return;

      const state = useGameStore.getState();
      if (!state.profile || !state.profile.starter_choice) return;
      if (state.activeBattle) return;

      const toggleModal = (target: Exclude<ActiveModal, null>) => {
        e.preventDefault();
        state.setActiveModal(state.activeModal === target ? null : target);
      };

      // Alt+W or C opens Wardrobe; W also switches/closes when a modal is already open
      // (keeps bare W on overworld free for WASD north movement!)
      if (e.altKey && e.code === 'KeyW') {
        toggleModal('wardrobe');
        return;
      }
      if (e.altKey) return;

      switch (e.code) {
        case 'KeyP':
          toggleModal('pokedex');
          break;
        case 'KeyB':
          toggleModal('party');
          break;
        case 'KeyQ':
          toggleModal('quests');
          break;
        case 'KeyC':
          toggleModal('wardrobe');
          break;
        case 'KeyW':
          if (state.activeModal) {
            toggleModal('wardrobe');
          }
          break;
        case 'KeyM':
          toggleModal('shop');
          break;
        case 'KeyO':
          toggleModal('online');
          break;
        case 'KeyH': {
          e.preventDefault();
          const zoneDef = resolveZoneOrInteriorDef(state.profile.zone_id);
          if (zoneDef?.has_pokecenter) {
            void state.healParty();
          } else {
            state.pushToast(
              'info',
              'Khu vực này không có PokéCenter — nhấn [Q] để bay về đô thị hồi máu!',
            );
          }
          break;
        }
        default:
          break;
      }
    };
    window.addEventListener('keydown', handlePcHotkeys);

    // Unified 60Hz+ Frame-Locked Movement & Gamepad Stepper (runs immediately BEFORE renderer interpolation!)
    renderer.setBeforeFrameCallback((now, dtMs) => {
      controller.pollGamepad();

      const state = useGameStore.getState();
      const prof = state.profile;
      const tm = tilemapRef.current;
      const npcs = npcsRef.current;

      if (!prof || !tm || state.activeBattle || state.activeModal || state.dialogue) {
        isSteppingRef.current = false;
        stepProgressRef.current = 0;
        return;
      }

      const cadence = controller.isSprinting() ? STEP_SPRINT_MS : STEP_WALK_MS;
      renderer.setLocalStepSpeed(cadence);

      const attemptNextStep = (): boolean => {
        const cur = localPosRef.current;
        const dir = controller.getNextDirection(cur.x, cur.y);
        if (!dir) return false;

        const delta = directionToDelta(dir);
        const nx = cur.x + delta.x;
        const ny = cur.y + delta.y;

        const blockingNpc = npcs.find((n) => n.x === nx && n.y === ny);
        const walkable =
          !blockingNpc && isTileWalkable(tm, nx, ny, prof.unlocked_bfs, cur.x, cur.y);

        if (!walkable) {
          // Blocked: turn to face direction; if blocked by locked BFS obstacle, inform cleanly
          if (cur.facing !== dir) {
            localPosRef.current = { ...cur, facing: dir };
            renderer.upsertPlayer(
              buildLocalOverworldPlayer(prof, localPosRef.current, false),
            );
            refreshContextHint(tm, npcs, localPosRef.current, prof.unlocked_bfs);
          }

          const obs = tm.obstacleMap.get(`${nx},${ny}`);
          if (obs && !prof.unlocked_bfs.includes(obs.bfs_id)) {
            if (now - lastBlockedToastMsRef.current > 2400) {
              lastBlockedToastMsRef.current = now;
              const bfsDef = BFS_BY_ID[obs.bfs_id];
              state.pushToast(
                'warning',
                `Vật cản ${obs.label}: cần ${bfsDef?.name_vi ?? obs.bfs_id} (${obs.bfs_id})!`,
              );
            }
          }

          if (blockingNpc && pendingNpcIdRef.current === blockingNpc.id) {
            pendingNpcIdRef.current = null;
            void state.interactNpc(blockingNpc.id);
          }
          controller.clearPath();
          renderer.setActivePath([]);
          return false;
        }

        const nextPos: LocalPosState = {
          zoneId: cur.zoneId,
          x: nx,
          y: ny,
          facing: dir,
        };
        localPosRef.current = nextPos;
        renderer.upsertPlayer(buildLocalOverworldPlayer(prof, nextPos, false));
        pixelSfx.step();
        state.sendMove(nx, ny, dir);

        // Trim reached A* waypoint from visual breadcrumbs
        const remaining = controller.getActivePath();
        if (remaining.length > 0 && remaining[0].x === nx && remaining[0].y === ny) {
          remaining.shift();
          controller.setPath(remaining);
        }
        renderer.setActivePath(controller.getActivePath());
        refreshContextHint(tm, npcs, nextPos, prof.unlocked_bfs);

        // Check Portal step-in
        const steppedPortal = tm.portals.find((p) => p.x === nx && p.y === ny);
        if (steppedPortal) {
          tryEnterPortal(steppedPortal, state);
          return false;
        }

        // Check stepping directly into an enterable building doorway tile
        const steppedDoor = tm.buildings.find((b) => b.doorX === nx && b.doorY === ny);
        const steppedInterior = steppedDoor
          ? resolveInteriorForBuilding(steppedDoor.kind, steppedDoor.label)
          : null;
        if (steppedDoor && steppedInterior) {
          pendingDoorRef.current = null;
          controller.clearPath();
          renderer.setActivePath([]);
          state.enterInterior(steppedInterior, steppedDoor.doorX, steppedDoor.doorY + 1);
          return false;
        }

        // Check pending click-to-interact NPC or BFS obstacle upon arrival
        if (pendingNpcIdRef.current) {
          const target = npcs.find((n) => n.id === pendingNpcIdRef.current);
          if (target && Math.abs(target.x - nx) + Math.abs(target.y - ny) <= 1) {
            pendingNpcIdRef.current = null;
            controller.clearPath();
            renderer.setActivePath([]);
            void state.interactNpc(target.id);
            return false;
          }
        } else if (pendingDoorRef.current) {
          const interiorId = pendingDoorRef.current;
          const bld = tm.buildings.find(
            (b) => resolveInteriorForBuilding(b.kind, b.label) === interiorId,
          );
          if (bld && Math.abs(bld.doorX - nx) + Math.abs(bld.doorY - ny) <= 1) {
            pendingDoorRef.current = null;
            controller.clearPath();
            renderer.setActivePath([]);
            state.enterInterior(interiorId, bld.doorX, bld.doorY + 1);
            return false;
          }
        } else if (pendingBfsRef.current) {
          const obs = tm.obstacles.find((o) => o.bfs_id === pendingBfsRef.current);
          if (obs && Math.abs(obs.x - nx) + Math.abs(obs.y - ny) <= 1) {
            const bfsId = pendingBfsRef.current;
            pendingBfsRef.current = null;
            controller.clearPath();
            renderer.setActivePath([]);
            state.triggerBfs(bfsId);
            return false;
          }
        } else if (tm.encounter[ny]?.[nx]) {
          // Tall grass / encounter tile check — Shaking Grass guarantees PokéRadar boosted encounter!
          const zoneDef = resolveZoneOrInteriorDef(prof.zone_id);
          const isShakingTile = tm.shakingPatches.some((sp) => sp.x === nx && sp.y === ny);
          if (zoneDef && zoneDef.spawns.length > 0) {
            grassStepsRef.current += 1;
            if (
              isShakingTile ||
              (grassStepsRef.current >= WILD_ENCOUNTER_MIN_STEPS &&
                now - lastEncounterMsRef.current >= WILD_ENCOUNTER_COOLDOWN_MS &&
                Math.random() < WILD_ENCOUNTER_CHANCE)
            ) {
              lastEncounterMsRef.current = now;
              grassStepsRef.current = 0;
              controller.clearPath();
              renderer.setActivePath([]);
              void state.triggerWildEncounter(
                isShakingTile ? { shaking: true } : undefined,
              );
              return false;
            }
          }
        } else {
          grassStepsRef.current = Math.max(0, grassStepsRef.current - 1);
        }

        return true;
      };

      // Seamless fractional step-time carryover: exact phase lock between logical tile
      // cadence and renderer velocity (zero pause frames across tile boundaries!).
      const dtRatio = dtMs / cadence;
      if (!isSteppingRef.current) {
        if (attemptNextStep()) {
          isSteppingRef.current = true;
          stepProgressRef.current = Math.min(0.99, dtRatio);
        }
      } else {
        stepProgressRef.current = Math.min(1.99, stepProgressRef.current + dtRatio);
        if (stepProgressRef.current >= 1) {
          if (attemptNextStep()) {
            stepProgressRef.current -= 1;
          } else {
            isSteppingRef.current = false;
            stepProgressRef.current = 0;
          }
        }
      }
    });

    renderer.start();
    const unsubAssets = subscribeAssetReady(() => {
      renderer.setAssets(resolvedAssets);
      renderer.renderFrame();
    });

    return () => {
      unsubAssets();
      renderer.setBeforeFrameCallback(null);
      unsubActions();
      window.removeEventListener('keydown', handlePcHotkeys);
      window.removeEventListener('resize', handleResize);
      ro.disconnect();
      controller.detach();
      renderer.destroy();
      controllerRef.current = null;
      rendererRef.current = null;
    };
  }, [resolvedAssets]);

  // Sync Tilemap & NPCs when zone changes
  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer || !tilemap) return;

    const prevZone = localPosRef.current.zoneId;
    if (prevZone !== tilemap.zoneId) {
      isSteppingRef.current = false;
      stepProgressRef.current = 0;
      controllerRef.current?.clearPath();
      renderer.setActivePath([]);
      pendingNpcIdRef.current = null;
      pendingBfsRef.current = null;
      grassStepsRef.current = 0;

      if (profile) {
        const clampedX = Math.max(0, Math.min(tilemap.width - 1, profile.x));
        const clampedY = Math.max(0, Math.min(tilemap.height - 1, profile.y));
        localPosRef.current = {
          zoneId: tilemap.zoneId,
          x: clampedX,
          y: clampedY,
          facing: profile.facing,
        };
      }
    }

    // Attach tilemap & NPCs (renderer preserves camera automatically if zoneId is unchanged)
    renderer.setTilemap(tilemap);
    renderer.setNpcs(overworldNpcs);
    if (profile) {
      refreshContextHint(tilemap, overworldNpcs, localPosRef.current, profile.unlocked_bfs);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tilemap]);

  // Update NPCs separately (e.g. when quest markers update) without resetting camera
  useEffect(() => {
    rendererRef.current?.setNpcs(overworldNpcs);
  }, [overworldNpcs]);

  // Sync server teleport / profile position & online zone players into renderer
  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer || !profile) return;

    renderer.setLocalPlayerId(profile.id);

    // Detect server-authoritative zone change or large teleport (> 3 tiles)
    const cur = localPosRef.current;
    const dist = Math.abs(profile.x - cur.x) + Math.abs(profile.y - cur.y);
    if (cur.zoneId !== profile.zone_id || dist > 3) {
      isSteppingRef.current = false;
      stepProgressRef.current = 0;
      localPosRef.current = {
        zoneId: profile.zone_id,
        x: profile.x,
        y: profile.y,
        facing: profile.facing,
      };
    }

    const localPlayer = buildLocalOverworldPlayer(
      profile,
      localPosRef.current,
      Boolean(activeBattle),
    );
    const others = zonePlayers.filter((p) => p.player_id !== profile.id);
    renderer.setPlayers([localPlayer, ...others]);
  }, [profile, zonePlayers, activeBattle]);

  // Sync 12x World Clock & Weather into renderer
  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    renderer.setWorldClock(worldClock ?? getWorldClock());
  }, [worldClock]);

  // Trigger A* auto-walk when user clicks a portal on the Minimap
  useEffect(() => {
    if (!requestedWalkTarget || !profile) return;
    const renderer = rendererRef.current;
    const controller = controllerRef.current;
    const tm = tilemapRef.current;
    if (!renderer || !controller || !tm || requestedWalkTarget.zoneId !== tm.zoneId) {
      clearWalkRequest();
      return;
    }

    const pos = localPosRef.current;
    if (pos.x === requestedWalkTarget.x && pos.y === requestedWalkTarget.y) {
      const portalHere = tm.portals.find((p) => p.x === pos.x && p.y === pos.y);
      if (portalHere) {
        useGameStore.getState().usePortal(portalHere);
      }
      clearWalkRequest();
      return;
    }

    const extraBlocked = new Set<string>();
    for (const n of npcsRef.current) extraBlocked.add(`${n.x},${n.y}`);
    for (const obs of tm.obstacles) {
      if (!profile.unlocked_bfs.includes(obs.bfs_id)) extraBlocked.add(`${obs.x},${obs.y}`);
    }

    const path = findGridPath(tm, pos.x, pos.y, requestedWalkTarget.x, requestedWalkTarget.y, {
      allowGoalBlocked: true,
      extraBlocked,
    });
    pendingNpcIdRef.current = null;
    pendingBfsRef.current = null;
    pendingDoorRef.current = null;
    controller.setPath(path);
    renderer.setActivePath(path);
    clearWalkRequest();
  }, [requestedWalkTarget, profile, clearWalkRequest]);

  // Show floating pixel chat bubbles for incoming zone chat messages
  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer || chatMessages.length === 0) return;

    for (const msg of chatMessages.slice(-8)) {
      if (seenChatIdsRef.current.has(msg.id)) continue;
      seenChatIdsRef.current.add(msg.id);
      if (msg.channel === 'zone' && msg.sender_id) {
        renderer.showChatBubble(msg.sender_id, msg.text);
      }
    }
    if (seenChatIdsRef.current.size > 300) {
      seenChatIdsRef.current.clear();
      for (const msg of chatMessages.slice(-40)) {
        seenChatIdsRef.current.add(msg.id);
      }
    }
  }, [chatMessages]);

  return (
    <div ref={containerRef} className="pc-stage">
      <canvas
        ref={canvasRef}
        className="pc-overworld-canvas pixelated"
        aria-label="Thế giới HD-Pixel Pokémon Online Adventure"
      />

      {/* Subtle Context Action Hint Pill at Bottom-Right (clear of BFS & Chat) */}
      {!activeBattle && !activeModal && !dialogue && (
        <div
          style={{
            position: 'fixed',
            bottom: 12,
            right: 12,
            zIndex: 20,
            pointerEvents: 'none',
            maxWidth: 'calc(54vw - 24px)',
          }}
        >
          <div className="pc-controls-hint" style={{ pointerEvents: 'none' }}>
            <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{contextHint}</span>
          </div>
        </div>
      )}
    </div>
  );
};
