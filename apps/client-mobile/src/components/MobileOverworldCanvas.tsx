import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigation, X } from 'lucide-react';
import {
  QUESTS_BY_ID,
  QUESTS_LIST,
  ZONES_BY_ID,
  ZONES_LIST,
  type MapZoneDef,
  type NpcTrainerDef,
  type OutfitSlot,
  type OutfitTier,
} from '@pokemon/game-data';
import {
  getNpcsForZoneOrInterior,
  getWorldClock,
  resolveActiveLeadPokemon,
  resolveInteriorForBuilding,
  resolveZoneOrInteriorDef,
  type InteriorZoneId,
  type OverworldPlayerState,
} from '@pokemon/shared';
import {
  PixelOverworldRenderer,
  TileId,
  buildZoneTilemap,
  detectContextBfs,
  directionToDelta,
  isTileWalkable,
  type ContextBfsTarget,
  type Direction,
  type OverworldNpcEntity,
  type PixelAssetManager,
  type SafeAreaInsets,
  type UnifiedInputController,
} from '@pokemon/pixel-engine';
import {
  pixelSfx,
  subscribeAssetReady,
  useGameStore,
} from '@pokemon/ui-pixel-kit';
import { hapticAction, hapticError, hapticTap } from '../utils/haptics';

export interface MobileOverworldCanvasProps {
  controller: UnifiedInputController;
  assets: PixelAssetManager;
  tapToMoveEnabled: boolean;
  onContextBfsChange: (target: ContextBfsTarget | null, isOutdoor: boolean) => void;
  onInteractHintChange?: (hint: string | null) => void;
  onOpenFlySheet?: () => void;
}

interface TapRipple {
  id: number;
  x: number;
  y: number;
}

const OUTFIT_SLOTS: readonly OutfitSlot[] = ['HEAD', 'BODY', 'LEGS_BOOTS', 'ACCESSORY_CLOAK'];
const STEP_WALK_MS = PixelOverworldRenderer.WALK_STEP_MS;
const STEP_SPRINT_MS = PixelOverworldRenderer.SPRINT_STEP_MS;

function readSafeAreaInsets(probeEl: HTMLDivElement | null): SafeAreaInsets {
  if (!probeEl || typeof window === 'undefined') {
    return { top: 0, right: 0, bottom: 0, left: 0 };
  }
  const cs = window.getComputedStyle(probeEl);
  return {
    top: parseFloat(cs.paddingTop) || 0,
    right: parseFloat(cs.paddingRight) || 0,
    bottom: parseFloat(cs.paddingBottom) || 0,
    left: parseFloat(cs.paddingLeft) || 0,
  };
}

function resolveZoneNpcs(
  zone: MapZoneDef,
  starterChoice: 'bulbasaur' | 'charmander' | 'squirtle' | null,
  returnZoneId: string | null,
): NpcTrainerDef[] {
  const list: NpcTrainerDef[] = [];
  const seenCoords = new Set<string>();
  for (const npc of getNpcsForZoneOrInterior(zone.id, returnZoneId)) {
    if (npc.starter_variant && starterChoice && npc.starter_variant !== starterChoice) {
      continue;
    }
    const key = `${npc.x},${npc.y}`;
    if (seenCoords.has(key)) continue;
    seenCoords.add(key);
    list.push(npc);
  }
  return list;
}

function buildLocalOverworldPlayer(
  profile: NonNullable<ReturnType<typeof useGameStore.getState>['profile']>,
  x: number,
  y: number,
  facing: Direction,
  inBattle: boolean,
): OverworldPlayerState {
  const outfitVisual: Record<OutfitSlot, string | null> = {
    HEAD: null,
    BODY: null,
    LEGS_BOOTS: null,
    ACCESSORY_CLOAK: null,
  };
  for (const slot of OUTFIT_SLOTS) {
    outfitVisual[slot] =
      profile.wardrobe.transmog[slot] ?? profile.wardrobe.equipped[slot] ?? null;
  }

  let highestTier: OutfitTier = 1;
  for (const tier of Object.values(profile.wardrobe.unlocked_sets)) {
    if (tier > highestTier) highestTier = tier;
  }

  const partner = resolveActiveLeadPokemon(profile.party);

  return {
    player_id: profile.id,
    display_name: profile.display_name,
    zone_id: profile.zone_id,
    channel: profile.channel,
    x,
    y,
    facing,
    platform: 'mobile',
    outfit_visual: outfitVisual,
    outfit_tier: highestTier,
    partner_species_id: partner?.species_id ?? null,
    partner_form_id: partner?.form_id ?? null,
    partner_is_shiny: partner?.is_shiny ?? false,
    partner_is_alpha: partner?.is_alpha ?? false,
    partner_cosmetic_id: partner?.cosmetic_id ?? null,
    in_battle: inBattle,
  };
}

export const MobileOverworldCanvas: React.FC<MobileOverworldCanvasProps> = ({
  controller,
  assets,
  tapToMoveEnabled,
  onContextBfsChange,
  onInteractHintChange,
  onOpenFlySheet,
}) => {
  const profile = useGameStore((s) => s.profile);
  const worldClock = useGameStore((s) => s.worldClock);
  const zonePlayers = useGameStore((s) => s.zonePlayers);
  const activeBattle = useGameStore((s) => s.activeBattle);
  const activeModal = useGameStore((s) => s.activeModal);
  const dialogue = useGameStore((s) => s.dialogue);
  const chatMessages = useGameStore((s) => s.chatMessages);
  const batterySaver = useGameStore((s) => s.batterySaver);
  const requestedWalkTarget = useGameStore((s) => s.requestedWalkTarget);
  const clearWalkRequest = useGameStore((s) => s.clearWalkRequest);

  const usePortal = useGameStore((s) => s.usePortal);
  const enterInterior = useGameStore((s) => s.enterInterior);
  const interactNpc = useGameStore((s) => s.interactNpc);
  const triggerBfs = useGameStore((s) => s.triggerBfs);
  const triggerWildEncounter = useGameStore((s) => s.triggerWildEncounter);
  const healParty = useGameStore((s) => s.healParty);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const dismissDialogue = useGameStore((s) => s.dismissDialogue);
  const pushToast = useGameStore((s) => s.pushToast);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const safeProbeRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<PixelOverworldRenderer | null>(null);

  const [tapRipple, setTapRipple] = useState<TapRipple | null>(null);
  const [pathStepsRemaining, setPathStepsRemaining] = useState(0);

  // Refs for smooth 60/30 FPS overworld step loop without React re-render stalls
  const localPosRef = useRef<{ x: number; y: number; facing: Direction; zoneId: string }>({
    x: profile?.x ?? 10,
    y: profile?.y ?? 10,
    facing: profile?.facing ?? 'down',
    zoneId: profile?.zone_id ?? 'pallet_town',
  });
  const isSteppingRef = useRef(false);
  const stepProgressRef = useRef(0);
  const lastTilemapZoneIdRef = useRef<string | null>(null);
  const lastPortalMsRef = useRef(0);
  const grassStepsRef = useRef(0);
  const pendingNpcRef = useRef<string | null>(null);
  const pendingDoorRef = useRef<InteriorZoneId | null>(null);
  const lastChatIdRef = useRef<string | null>(null);

  const returnZoneId = profile?.interior_return_pos?.zone_id ?? null;
  const currentZone: MapZoneDef = useMemo(() => {
    const id = profile?.zone_id ?? 'pallet_town';
    return resolveZoneOrInteriorDef(id, returnZoneId) ?? ZONES_BY_ID['pallet_town'] ?? ZONES_LIST[0]!;
  }, [profile?.zone_id, returnZoneId]);

  const isOutdoor = currentZone.biome !== 'indoor' && currentZone.biome !== 'cave';

  const zoneNpcDefs = useMemo(
    () => resolveZoneNpcs(currentZone, profile?.starter_choice ?? null, returnZoneId),
    [currentZone, profile?.starter_choice, returnZoneId],
  );

  const tilemap = useMemo(
    () => buildZoneTilemap(currentZone, zoneNpcDefs),
    [currentZone, zoneNpcDefs],
  );

  const npcEntities: OverworldNpcEntity[] = useMemo(() => {
    const questsMap = profile?.quests ?? {};
    return zoneNpcDefs.map((npc) => {
      let marker: '!' | '?' | null = null;
      for (const q of QUESTS_LIST) {
        if (q.npc_giver !== npc.id) continue;
        const st = questsMap[q.id]?.status;
        if (st === 'READY_TO_CLAIM') {
          marker = '?';
          break;
        }
        if (
          (!st || st === 'AVAILABLE') &&
          q.prereq_quests.every((pre) => questsMap[pre]?.status === 'CLAIMED')
        ) {
          marker = '!';
        }
      }
      return {
        id: npc.id,
        name: npc.name,
        title: npc.title,
        x: Math.max(1, Math.min(tilemap.width - 2, Math.floor(npc.x))),
        y: Math.max(1, Math.min(tilemap.height - 2, Math.floor(npc.y))),
        facing: npc.facing,
        role: npc.role,
        outfitType: npc.outfit_type,
        questMarker: marker,
      };
    });
  }, [zoneNpcDefs, profile?.quests, tilemap.width, tilemap.height]);

  const npcCoordMap = useMemo(() => {
    const map = new Map<string, OverworldNpcEntity>();
    for (const n of npcEntities) {
      map.set(`${n.x},${n.y}`, n);
    }
    return map;
  }, [npcEntities]);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const questNpc =
      npcEntities.find((n) => n.questMarker === '?') ??
      npcEntities.find((n) => n.questMarker === '!');
    if (questNpc) {
      renderer.setWaypointTarget({ x: questNpc.x, y: questNpc.y, label: questNpc.name });
      return;
    }
    const trackedId = useGameStore.getState().trackedQuestId;
    const tracked = trackedId ? QUESTS_BY_ID[trackedId] : undefined;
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
  }, [npcEntities, currentZone, profile?.quests]);

  const refreshContextSignals = useCallback(() => {
    const state = useGameStore.getState();
    const prof = state.profile;
    if (!prof) {
      onContextBfsChange(null, false);
      onInteractHintChange?.(null);
      return;
    }

    const pos = localPosRef.current;
    const ctxBfs = detectContextBfs(tilemap, pos.x, pos.y, pos.facing, prof.unlocked_bfs);
    onContextBfsChange(ctxBfs, isOutdoor);

    if (!onInteractHintChange) return;
    const delta = directionToDelta(pos.facing);
    const fx = pos.x + delta.x;
    const fy = pos.y + delta.y;

    const frontNpc =
      npcCoordMap.get(`${fx},${fy}`) ??
      npcEntities.find((n) => Math.abs(n.x - pos.x) + Math.abs(n.y - pos.y) === 1);
    if (frontNpc) {
      onInteractHintChange(frontNpc.role === 'NURSE' ? 'Hồi máu' : 'Nói');
      return;
    }

    const onPortal = tilemap.portals.some(
      (p) => (p.x === pos.x && p.y === pos.y) || (p.x === fx && p.y === fy),
    );
    if (onPortal) {
      onInteractHintChange('Qua cổng');
      return;
    }

    const frontDecor = tilemap.decor[fy]?.[fx];
    if (frontDecor === TileId.POKECENTER_DOOR) {
      onInteractHintChange('Vào Center');
      return;
    }
    if (frontDecor === TileId.POKEMART_DOOR) {
      onInteractHintChange('Vào Mart');
      return;
    }
    if (frontDecor === TileId.GYM_DOOR || frontDecor === TileId.HOUSE_DOOR) {
      onInteractHintChange('Vào Cửa');
      return;
    }

    if (tilemap.encounter[pos.y]?.[pos.x]) {
      onInteractHintChange('Đánh cỏ');
      return;
    }

    if (ctxBfs) {
      onInteractHintChange(ctxBfs.label);
      return;
    }

    onInteractHintChange(currentZone.spawns.length > 0 ? 'Tìm thú' : 'Chạm');
  }, [
    tilemap,
    isOutdoor,
    npcCoordMap,
    npcEntities,
    currentZone.spawns.length,
    onContextBfsChange,
    onInteractHintChange,
  ]);

  // Keep live refs for the unified 60/30 FPS RAF movement loop so quest/NPC updates never restart it
  const tilemapRef = useRef(tilemap);
  const npcCoordMapRef = useRef(npcCoordMap);
  const npcEntitiesRef = useRef(npcEntities);
  const hasWildSpawnsRef = useRef(currentZone.spawns.length > 0);
  const refreshContextSignalsRef = useRef(refreshContextSignals);

  useEffect(() => {
    tilemapRef.current = tilemap;
    npcCoordMapRef.current = npcCoordMap;
    npcEntitiesRef.current = npcEntities;
    hasWildSpawnsRef.current = currentZone.spawns.length > 0;
    refreshContextSignalsRef.current = refreshContextSignals;
  }, [tilemap, npcCoordMap, npcEntities, currentZone.spawns.length, refreshContextSignals]);

  // Helper to sync players array into PixelOverworldRenderer
  const pushPlayersToRenderer = useCallback(() => {
    const renderer = rendererRef.current;
    const state = useGameStore.getState();
    const prof = state.profile;
    if (!renderer || !prof) return;

    const pos = localPosRef.current;
    const localPlayer = buildLocalOverworldPlayer(
      prof,
      pos.x,
      pos.y,
      pos.facing,
      Boolean(state.activeBattle),
    );
    const others = state.zonePlayers.filter((p) => p.player_id !== prof.id);
    renderer.setLocalPlayerId(prof.id);
    renderer.setPlayers([localPlayer, ...others]);
  }, []);

  // Mount PixelOverworldRenderer in strict Mobile Safe-Area Tile Expansion mode
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const initialBattery = useGameStore.getState().batterySaver;
    const renderer = new PixelOverworldRenderer({
      assets,
      mode: 'mobile',
      batterySaver: initialBattery,
      targetFps: initialBattery ? 30 : 60,
      safeAreaInsets: readSafeAreaInsets(safeProbeRef.current),
    });
    rendererRef.current = renderer;
    renderer.attach(canvas);

    const applyLayout = () => {
      const rect = stage.getBoundingClientRect();
      const insets = readSafeAreaInsets(safeProbeRef.current);
      renderer.resize(
        Math.max(160, rect.width),
        Math.max(160, rect.height),
        window.devicePixelRatio || 1,
        insets,
      );
    };

    applyLayout();
    renderer.start();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(applyLayout) : null;
    ro?.observe(stage);
    window.addEventListener('resize', applyLayout);
    window.addEventListener('orientationchange', applyLayout);

    const unsubAssets = subscribeAssetReady(() => {
      renderer.setAssets(assets);
      renderer.renderFrame();
    });

    return () => {
      unsubAssets();
      ro?.disconnect();
      window.removeEventListener('resize', applyLayout);
      window.removeEventListener('orientationchange', applyLayout);
      renderer.destroy();
      rendererRef.current = null;
    };
  }, [assets]);

  // Sync Battery Saver (30 FPS vs 60 FPS) immediately
  useEffect(() => {
    rendererRef.current?.setBatterySaver(batterySaver);
  }, [batterySaver]);

  // Sync Tilemap when zone changes (never resets camera on same-zone updates!)
  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;

    const prevZoneId = lastTilemapZoneIdRef.current;
    lastTilemapZoneIdRef.current = tilemap.zoneId;

    renderer.setTilemap(tilemap);
    renderer.setNpcs(npcEntitiesRef.current);
    pushPlayersToRenderer();

    if (prevZoneId !== null && prevZoneId !== tilemap.zoneId) {
      isSteppingRef.current = false;
      stepProgressRef.current = 0;
      controller.clearPath();
      renderer.setActivePath([]);
      setPathStepsRemaining(0);
      pendingNpcRef.current = null;
      grassStepsRef.current = 0;
    }
  }, [tilemap, controller, pushPlayersToRenderer]);

  // Update NPCs separately (e.g. when quest markers change) without touching tilemap or camera!
  useEffect(() => {
    rendererRef.current?.setNpcs(npcEntities);
  }, [npcEntities]);

  // Sync profile coordinates when zone changes or server snaps position
  useEffect(() => {
    if (!profile) return;
    const cur = localPosRef.current;
    const zoneChanged = cur.zoneId !== profile.zone_id;
    const serverDist = Math.abs(cur.x - profile.x) + Math.abs(cur.y - profile.y);
    if (zoneChanged || serverDist > 3) {
      isSteppingRef.current = false;
      stepProgressRef.current = 0;
      localPosRef.current = {
        x: Math.max(0, Math.min(tilemap.width - 1, profile.x)),
        y: Math.max(0, Math.min(tilemap.height - 1, profile.y)),
        facing: profile.facing,
        zoneId: profile.zone_id,
      };
      controller.clearPath();
      rendererRef.current?.setActivePath([]);
      setPathStepsRemaining(0);
    }
    pushPlayersToRenderer();
    refreshContextSignals();
  }, [
    profile,
    tilemap.width,
    tilemap.height,
    controller,
    pushPlayersToRenderer,
    refreshContextSignals,
  ]);

  // Sync online players in zone & active battle state
  useEffect(() => {
    pushPlayersToRenderer();
  }, [zonePlayers, activeBattle, pushPlayersToRenderer]);

  // Trigger A* auto-walk when user clicks a portal on Minimap or Cổng menu
  useEffect(() => {
    if (!requestedWalkTarget || !profile || requestedWalkTarget.zoneId !== tilemap.zoneId) {
      if (requestedWalkTarget) clearWalkRequest();
      return;
    }
    const pos = localPosRef.current;
    if (pos.x === requestedWalkTarget.x && pos.y === requestedWalkTarget.y) {
      const portalHere = tilemap.portals.find((p) => p.x === pos.x && p.y === pos.y);
      if (portalHere) {
        hapticTap();
        usePortal(portalHere);
      }
      clearWalkRequest();
      return;
    }

    const unlockedSet = new Set(profile.unlocked_bfs);
    const extraBlocked = new Set<string>();
    for (const n of npcEntities) extraBlocked.add(`${n.x},${n.y}`);
    for (const obs of tilemap.obstacles) {
      if (!unlockedSet.has(obs.bfs_id)) extraBlocked.add(`${obs.x},${obs.y}`);
    }

    pendingNpcRef.current = null;
    pendingDoorRef.current = null;
    const path = controller.planPathToTile(
      tilemap,
      pos.x,
      pos.y,
      requestedWalkTarget.x,
      requestedWalkTarget.y,
      extraBlocked,
    );
    if (path.length > 0) {
      hapticTap();
      rendererRef.current?.setActivePath(path);
      setPathStepsRemaining(path.length);
    }
    clearWalkRequest();
  }, [requestedWalkTarget, profile, tilemap, npcEntities, controller, usePortal, clearWalkRequest]);

  // Sync 12x World Clock & Weather
  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    renderer.setWorldClock(worldClock ?? getWorldClock());
  }, [worldClock]);

  // Show crisp overworld chat bubbles when zone chat arrives
  useEffect(() => {
    const latest = chatMessages[chatMessages.length - 1];
    if (!latest || latest.id === lastChatIdRef.current) return;
    lastChatIdRef.current = latest.id;
    if (latest.channel === 'zone') {
      rendererRef.current?.showChatBubble(latest.sender_id, latest.text, 4500);
    }
  }, [chatMessages]);

  // Handle Controller Action Events (Interact A, Cancel B, Context BFS, Keyboard/Gamepad)
  useEffect(() => {
    const unsub = controller.onAction((event) => {
      const state = useGameStore.getState();
      const prof = state.profile;
      if (!prof) return;

      if (event.type === 'CANCEL') {
        if (state.dialogue) {
          dismissDialogue();
          return;
        }
        if (controller.getActivePath().length > 0) {
          controller.clearPath();
          rendererRef.current?.setActivePath([]);
          setPathStepsRemaining(0);
          pendingNpcRef.current = null;
        }
        return;
      }

      if (event.type === 'INTERACT') {
        if (state.dialogue) {
          dismissDialogue();
          return;
        }
        if (state.activeBattle || state.activeModal) return;

        const pos = localPosRef.current;
        const delta = directionToDelta(pos.facing);
        const fx = pos.x + delta.x;
        const fy = pos.y + delta.y;

        // 1. Facing or adjacent NPC
        const targetNpc =
          npcCoordMap.get(`${fx},${fy}`) ??
          npcEntities.find((n) => Math.abs(n.x - pos.x) + Math.abs(n.y - pos.y) === 1);
        if (targetNpc) {
          void interactNpc(targetNpc.id);
          return;
        }

        // 2. Portal on current or facing tile
        const portal = tilemap.portals.find(
          (p) => (p.x === pos.x && p.y === pos.y) || (p.x === fx && p.y === fy),
        );
        if (portal) {
          usePortal(portal);
          return;
        }

        // 2.5 Interactive Chests (Rare / Daily Supply) or Road Signs
        const chestHit = tilemap.chests.find(
          (c) => (c.x === fx && c.y === fy) || Math.abs(c.x - pos.x) + Math.abs(c.y - pos.y) === 1,
        );
        if (chestHit) {
          void state.openWorldChest(chestHit.id, chestHit.kind, tilemap.zoneId);
          return;
        }
        const signHit = tilemap.signs.find(
          (s) => (s.x === fx && s.y === fy) || Math.abs(s.x - pos.x) + Math.abs(s.y - pos.y) === 1,
        );
        if (signHit) {
          pushToast('info', `Biển chỉ dẫn: ${signHit.text}`);
          return;
        }

        // 3. Enterable building doors (PokéCenter / PokéMart / Gym / Oak's Lab)
        const doorBld = tilemap.buildings.find(
          (b) =>
            (b.doorX === pos.x && Math.abs(b.doorY - pos.y) <= 1) ||
            (b.doorX === fx && b.doorY === fy),
        );
        const doorInterior = doorBld
          ? resolveInteriorForBuilding(doorBld.kind, doorBld.label)
          : null;
        if (doorBld && doorInterior) {
          enterInterior(doorInterior, doorBld.doorX, doorBld.doorY + 1);
          return;
        }

        // 4. Tall grass / wild encounter tile
        if (tilemap.encounter[pos.y]?.[pos.x] || tilemap.encounter[fy]?.[fx]) {
          void triggerWildEncounter();
          return;
        }

        // 5. Context BFS obstacle directly ahead
        const ctxBfs = detectContextBfs(tilemap, pos.x, pos.y, pos.facing, prof.unlocked_bfs);
        if (ctxBfs) {
          triggerBfs(ctxBfs.bfsId);
          return;
        }

        // 6. Fallback wild encounter in wild routes/caves/forests
        if (currentZone.spawns.length > 0) {
          void triggerWildEncounter();
          return;
        }

        pushToast('info', 'Hãy tiến tới gần NPC, cửa hàng, cổng vùng hoặc bụi cỏ cao để tương tác!');
        return;
      }

      if (event.type === 'CONTEXT_BFS') {
        if (state.activeBattle || state.activeModal) return;
        const pos = localPosRef.current;
        const ctxBfs = detectContextBfs(tilemap, pos.x, pos.y, pos.facing, prof.unlocked_bfs);
        if (ctxBfs) {
          if (ctxBfs.unlocked) hapticAction();
          else hapticError();
          triggerBfs(ctxBfs.bfsId);
          return;
        }
        if (isOutdoor) {
          if (prof.unlocked_bfs.includes('BFS-04')) {
            hapticAction();
            onOpenFlySheet?.();
          } else {
            hapticError();
            triggerBfs('BFS-04');
          }
        }
        return;
      }

      if (event.type === 'TRIGGER_BFS') {
        if (state.activeBattle) return;
        if (event.bfsId === 'BFS-04' && prof.unlocked_bfs.includes('BFS-04')) {
          onOpenFlySheet?.();
        } else {
          triggerBfs(event.bfsId);
        }
      }
    });

    return unsub;
  }, [
    controller,
    tilemap,
    npcCoordMap,
    npcEntities,
    currentZone.spawns.length,
    isOutdoor,
    dismissDialogue,
    interactNpc,
    usePortal,
    healParty,
    setActiveModal,
    triggerWildEncounter,
    triggerBfs,
    pushToast,
    onOpenFlySheet,
  ]);

  // Unified Frame-Locked RAF Movement & A* Path Stepper Loop (D-Pad + Tap-to-Move in parallel!)
  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;

    renderer.setBeforeFrameCallback((now, dtMs) => {
      const state = useGameStore.getState();
      const prof = state.profile;
      if (!prof || state.activeBattle || state.activeModal || state.dialogue) {
        isSteppingRef.current = false;
        stepProgressRef.current = 0;
        return;
      }

      controller.pollGamepad();

      const cadence = controller.isSprinting() ? STEP_SPRINT_MS : STEP_WALK_MS;
      renderer.setLocalStepSpeed(cadence);

      const tm = tilemapRef.current;
      const npcsByCoord = npcCoordMapRef.current;
      const npcsList = npcEntitiesRef.current;

      const attemptNextStep = (): boolean => {
        const pos = localPosRef.current;
        const dir = controller.getNextDirection(pos.x, pos.y);
        const remaining = controller.getActivePath();

        if (!dir) {
          if (remaining.length === 0) {
            renderer.setActivePath([]);
            setPathStepsRemaining((prev) => (prev === 0 ? 0 : 0));
            if (pendingNpcRef.current) {
              const targetNpc = npcsList.find((n) => n.id === pendingNpcRef.current);
              pendingNpcRef.current = null;
              if (targetNpc && Math.abs(targetNpc.x - pos.x) + Math.abs(targetNpc.y - pos.y) <= 1) {
                hapticAction();
                void state.interactNpc(targetNpc.id);
              }
            } else if (pendingDoorRef.current) {
              const interiorId = pendingDoorRef.current;
              const bld = tm.buildings.find(
                (b) => resolveInteriorForBuilding(b.kind, b.label) === interiorId,
              );
              pendingDoorRef.current = null;
              if (bld && Math.abs(bld.doorX - pos.x) + Math.abs(bld.doorY - pos.y) <= 1) {
                hapticAction();
                state.enterInterior(interiorId, bld.doorX, bld.doorY + 1);
              }
            }
          }
          return false;
        }

        const delta = directionToDelta(dir);
        const nextX = pos.x + delta.x;
        const nextY = pos.y + delta.y;

        const npcBlocking = npcsByCoord.has(`${nextX},${nextY}`);
        const walkable =
          !npcBlocking && isTileWalkable(tm, nextX, nextY, prof.unlocked_bfs, pos.x, pos.y);

        if (!walkable) {
          if (pos.facing !== dir) {
            pos.facing = dir;
            renderer.upsertPlayer(buildLocalOverworldPlayer(prof, pos.x, pos.y, dir, false));
            refreshContextSignalsRef.current();
          }
          if (remaining.length > 0) {
            controller.clearPath();
            renderer.setActivePath([]);
            setPathStepsRemaining(0);
            if (npcBlocking) {
              const hitNpc = npcsByCoord.get(`${nextX},${nextY}`);
              if (hitNpc && pendingNpcRef.current === hitNpc.id) {
                pendingNpcRef.current = null;
                hapticAction();
                void state.interactNpc(hitNpc.id);
              }
            }
          }
          return false;
        }

        // Advance smoothly to next tile
        pos.x = nextX;
        pos.y = nextY;
        pos.facing = dir;
        renderer.upsertPlayer(buildLocalOverworldPlayer(prof, nextX, nextY, dir, false));
        state.sendMove(nextX, nextY, dir);
        refreshContextSignalsRef.current();

        // Update Tap-to-Move A* breadcrumb overlay
        const afterPath = controller.getActivePath();
        const cleanedPath =
          afterPath.length > 0 && afterPath[0]!.x === nextX && afterPath[0]!.y === nextY
            ? afterPath.slice(1)
            : afterPath;
        if (cleanedPath.length !== afterPath.length) {
          controller.setPath(cleanedPath);
        }
        renderer.setActivePath(cleanedPath);
        setPathStepsRemaining(cleanedPath.length);

        // Auto-trigger portal if stepped onto one
        const portal = tm.portals.find((p) => p.x === nextX && p.y === nextY);
        if (portal && now - lastPortalMsRef.current > 750) {
          lastPortalMsRef.current = now;
          controller.clearPath();
          renderer.setActivePath([]);
          setPathStepsRemaining(0);
          pendingNpcRef.current = null;
          hapticTap();
          state.usePortal(portal);
          return false;
        }

        // Auto-enter building interior when stepping onto a doorway tile
        const steppedDoor = tm.buildings.find((b) => b.doorX === nextX && b.doorY === nextY);
        const steppedInterior = steppedDoor
          ? resolveInteriorForBuilding(steppedDoor.kind, steppedDoor.label)
          : null;
        if (steppedDoor && steppedInterior && now - lastPortalMsRef.current > 750) {
          lastPortalMsRef.current = now;
          controller.clearPath();
          renderer.setActivePath([]);
          setPathStepsRemaining(0);
          pendingDoorRef.current = null;
          hapticTap();
          state.enterInterior(steppedInterior, steppedDoor.doorX, steppedDoor.doorY + 1);
          return false;
        }

        // Tall grass / cave / water wild encounter roll (Shaking Grass guarantees boosted PokéRadar encounter)
        if (tm.encounter[nextY]?.[nextX] && hasWildSpawnsRef.current) {
          const isShakingTile = tm.shakingPatches.some((sp) => sp.x === nextX && sp.y === nextY);
          grassStepsRef.current += 1;
          if (isShakingTile || (grassStepsRef.current >= 3 && Math.random() < 0.14)) {
            grassStepsRef.current = 0;
            controller.clearPath();
            renderer.setActivePath([]);
            setPathStepsRemaining(0);
            pendingNpcRef.current = null;
            hapticAction();
            void state.triggerWildEncounter(
              isShakingTile ? { shaking: true } : undefined,
            );
            return false;
          }
        }

        return true;
      };

      // Seamless fractional step-time carryover locked to renderer velocity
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

    return () => {
      renderer.setBeforeFrameCallback(null);
    };
  }, [controller, assets]);

  // Direct Canvas Finger Tap -> A* Tap-to-Move Pathfinding
  const handleCanvasPointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!tapToMoveEnabled) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      const state = useGameStore.getState();
      const prof = state.profile;
      const renderer = rendererRef.current;
      if (!prof || !renderer || state.activeBattle || state.activeModal || state.dialogue) {
        return;
      }

      const tile = renderer.screenToTile(e.clientX, e.clientY);
      if (!tile) return;

      setTapRipple({ id: Date.now(), x: e.clientX, y: e.clientY });

      const pos = localPosRef.current;
      const tappedOnlinePlayer = state.zonePlayers.find(
        (p) => p.player_id !== prof.id && p.x === tile.x && p.y === tile.y,
      );
      if (tappedOnlinePlayer) {
        controller.clearPath();
        renderer.setActivePath([]);
        setPathStepsRemaining(0);
        hapticAction();
        state.selectOverworldPlayer(tappedOnlinePlayer);
        return;
      }

      const tappedNpc = npcCoordMap.get(`${tile.x},${tile.y}`);

      // If tapping an adjacent NPC directly, interact immediately!
      if (tappedNpc && Math.abs(tappedNpc.x - pos.x) + Math.abs(tappedNpc.y - pos.y) <= 1) {
        controller.clearPath();
        renderer.setActivePath([]);
        setPathStepsRemaining(0);
        hapticAction();
        void interactNpc(tappedNpc.id);
        return;
      }

      // If tapping current portal tile directly, transition immediately
      const tappedPortal = tilemap.portals.find((p) => p.x === tile.x && p.y === tile.y);
      if (tappedPortal && pos.x === tappedPortal.x && pos.y === tappedPortal.y) {
        hapticTap();
        usePortal(tappedPortal);
        return;
      }

      // If tapping an enterable building door, enter immediately if adjacent or queue on arrival
      const tappedDoor = tilemap.buildings.find(
        (b) =>
          resolveInteriorForBuilding(b.kind, b.label) !== null &&
          b.doorX === tile.x &&
          (b.doorY === tile.y || b.doorY + 1 === tile.y),
      );
      const tappedInterior = tappedDoor
        ? resolveInteriorForBuilding(tappedDoor.kind, tappedDoor.label)
        : null;
      if (tappedDoor && tappedInterior) {
        if (Math.abs(tappedDoor.doorX - pos.x) + Math.abs(tappedDoor.doorY - pos.y) <= 1) {
          controller.clearPath();
          renderer.setActivePath([]);
          setPathStepsRemaining(0);
          hapticAction();
          enterInterior(tappedInterior, tappedDoor.doorX, tappedDoor.doorY + 1);
          return;
        }
        pendingDoorRef.current = tappedInterior;
      } else {
        pendingDoorRef.current = null;
      }

      // Build dynamic obstacle blocklist (NPCs + locked BFS tiles)
      const unlockedSet = new Set(prof.unlocked_bfs);
      const extraBlocked = new Set<string>();
      for (const n of npcEntities) {
        extraBlocked.add(`${n.x},${n.y}`);
      }
      for (const obs of tilemap.obstacles) {
        if (!unlockedSet.has(obs.bfs_id)) {
          extraBlocked.add(`${obs.x},${obs.y}`);
        }
      }

      pendingNpcRef.current = tappedNpc ? tappedNpc.id : null;
      const path = controller.planPathToTile(
        tilemap,
        pos.x,
        pos.y,
        tile.x,
        tile.y,
        extraBlocked,
      );

      if (path.length > 0) {
        hapticTap();
        pixelSfx.click();
        renderer.setActivePath(path);
        setPathStepsRemaining(path.length);
      } else {
        hapticError();
        renderer.setActivePath([]);
        setPathStepsRemaining(0);
        pendingNpcRef.current = null;
      }
    },
    [tapToMoveEnabled, npcCoordMap, npcEntities, tilemap, controller, interactNpc],
  );

  const handleCancelPath = useCallback(() => {
    hapticTap();
    controller.clearPath();
    rendererRef.current?.setActivePath([]);
    setPathStepsRemaining(0);
    pendingNpcRef.current = null;
  }, [controller]);

  return (
    <div ref={stageRef} className="mob-overworld-stage">
      {/* Hidden safe-area probe to convert CSS env(safe-area-inset-*) into numeric pixels */}
      <div
        ref={safeProbeRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          visibility: 'hidden',
          pointerEvents: 'none',
          paddingTop: 'env(safe-area-inset-top, 0px)',
          paddingRight: 'env(safe-area-inset-right, 0px)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          paddingLeft: 'env(safe-area-inset-left, 0px)',
        }}
      />

      <canvas
        ref={canvasRef}
        className="mob-overworld-canvas pixelated"
        onPointerDown={handleCanvasPointerDown}
        aria-label="Bản đồ thế giới Pokémon HD-Pixel (Chạm để di chuyển A*)"
      />

      {/* Crisp pixel tap marker ripple */}
      {tapRipple && (
        <div
          key={tapRipple.id}
          className="mob-tap-ripple"
          style={{ left: tapRipple.x, top: tapRipple.y }}
          onAnimationEnd={() => setTapRipple(null)}
        />
      )}

      {/* Active A* Tap-to-Move indicator pill */}
      {pathStepsRemaining > 0 && !activeBattle && !activeModal && (
        <button
          type="button"
          className="mob-path-badge"
          onClick={handleCancelPath}
          aria-label="Hủy tự động di chuyển"
        >
          <Navigation size={12} color="#22d3ee" />
          <span>Tự bước ({pathStepsRemaining} ô)</span>
          <X size={12} color="#94a3b8" />
        </button>
      )}
    </div>
  );
};
