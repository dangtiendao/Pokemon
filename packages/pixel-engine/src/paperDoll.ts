import type { PixelAssetManager } from './assetLoader';
import { resolveOutfitPieceColors } from './palette';
import type { Direction, NpcTrainerDef, OutfitSlot, OutfitTier, PokemonType } from './types';

export interface TrainerPaperDollOptions {
  /** Top-left X in virtual pixels (world space offset by camera). */
  x: number;
  /** Top-left Y in virtual pixels (feet sit near y + 24). */
  y: number;
  facing: Direction;
  /** 0..3 walk cycle frame (0 & 2 = neutral, 1 = left stride, 3 = right stride). */
  walkFrame?: number;
  /** Outfit visual piece IDs (already resolved through Transmog -> Equipped). */
  outfitVisual?: Partial<Record<OutfitSlot, string | null>>;
  /** Highest unlocked outfit tier (1..4); Tier IV emits luminous aura + sparkles. */
  outfitTier?: OutfitTier;
  /** Optional scale multiplier (default 1 = 16x24 world footprint rendered at 32x48 sub-pixel HD detail). */
  scale?: number;
  /** Optional NPC role styling (GYM_LEADER, NURSE, ROCKET, RIVAL, etc.). */
  npcRole?: NpcTrainerDef['role'];
  /** Optional NPC display name to recognize iconic Kanto silhouettes (Prof. Oak, etc.). */
  npcName?: string;
  /** Optional fallback elemental type palette for Gym Leaders / Specialists. */
  fallbackType?: PokemonType;
  /** Skin/hair base preset ('classic' | 'alt'). */
  baseStyle?: 'classic' | 'alt';
  /** Current timestamp ms for subtle idle breathing, cape sway & Tier IV aura. */
  timeMs?: number;
}

/**
 * Render an expressive HD-2D Chibi RPG Trainer / NPC sprite (32x48 sub-pixel art detail
 * mapped onto the 16x24 world footprint, so at 3x HD backing scale every curve, highlight,
 * eye catchlight, backpack, cap visor, and flowing cape renders razor-sharp!).
 */
export function drawTrainerPaperDoll(
  ctx: CanvasRenderingContext2D,
  assets: PixelAssetManager | null,
  opts: TrainerPaperDollOptions
): void {
  const scale = opts.scale ?? 1;
  const walk = ((opts.walkFrame ?? 0) % 4 + 4) % 4;
  const timeMs = opts.timeMs ?? 0;
  const visual = opts.outfitVisual ?? {};
  const tier = opts.outfitTier ?? 1;

  // Dynamic bounce on walking frames + subtle breathing idle
  const walkBob = walk === 1 || walk === 3 ? -0.9 : 0;
  const idleBreath = walk === 0 ? Math.sin(timeMs * 0.0045) * 0.25 : 0;
  const ox = opts.x;
  const oy = opts.y + (walkBob + idleBreath) * scale;

  // Soft elliptical contact shadow grounded beneath feet
  ctx.save();
  ctx.fillStyle = 'rgba(10, 18, 36, 0.34)';
  ctx.beginPath();
  ctx.ellipse(
    ox + 8 * scale,
    opts.y + 22.8 * scale,
    5.6 * scale,
    2.2 * scale,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.restore();

  // Back-side Tier IV Masterwork luminous radial aura
  const cloakColors = resolveOutfitPieceColors(visual.ACCESSORY_CLOAK, opts.fallbackType);
  if (tier >= 4) {
    drawMasterworkAuraBack(ctx, ox, oy, scale, cloakColors.light, cloakColors.main, timeMs);
  }

  // Optional custom 5-layer sprite-sheet opt-in
  const supportsFiveLayerSheet = Boolean(
    (assets?.manifest as { paperdollFiveLayer?: boolean } | null)?.paperdollFiveLayer
  );
  if (assets && supportsFiveLayerSheet) {
    const spriteLayers: Array<'BASE' | OutfitSlot> = [
      'BASE',
      'LEGS_BOOTS',
      'BODY',
      'HEAD',
      'ACCESSORY_CLOAK',
    ];
    const baseRect = assets.getPaperDollRect('BASE', 0, opts.facing, walk);
    if (baseRect) {
      for (const layer of spriteLayers) {
        const styleIdx = layer === 'BASE' ? 0 : getPieceStyleIndex(visual[layer]);
        const rect = assets.getPaperDollRect(layer, styleIdx, opts.facing, walk);
        if (rect) {
          ctx.drawImage(rect.image, rect.sx, rect.sy, rect.sw, rect.sh, ox, oy, 16 * scale, 24 * scale);
        }
      }
      if (tier >= 4) {
        drawMasterworkSparklesFront(ctx, ox, oy, scale, cloakColors.light, timeMs);
      }
      return;
    }
  }

  // =========================================================================
  // HD-2D Chibi RPG Character Renderer (DS HeartGold/BW inspired proportions)
  // Coordinate system: 16x24 virtual space drawn with smooth anti-aliased paths
  // =========================================================================
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);

  const lowerName = (opts.npcName ?? '').toLowerCase();
  const isProfOak = lowerName.includes('oak') || lowerName.includes('giáo sư');
  const isMom = lowerName === 'mẹ';
  const isNurse = opts.npcRole === 'NURSE' && !isMom;
  const isRival = opts.npcRole === 'RIVAL';
  const isRocket = opts.npcRole === 'ROCKET';
  const isPlayer = !opts.npcRole;

  const skin = '#FAD4B4';
  const skinShade = '#E2A882';
  const blush = 'rgba(244, 114, 182, 0.35)';
  const outline = '#1F1B2E';

  const hairMain = isProfOak
    ? '#94A3B8'
    : isNurse
      ? '#F472B6'
      : isMom
        ? '#92400E'
        : isRival
          ? '#7C3F1E'
          : isRocket
            ? '#334155'
            : opts.baseStyle === 'alt'
              ? '#7C2D12'
              : '#2D2640';
  const hairHighlight = isProfOak
    ? '#E2E8F0'
    : isNurse
      ? '#FBCFE8'
      : isMom
        ? '#D97706'
        : isRival
          ? '#B46032'
          : '#524970';
  const hairDark = isProfOak ? '#475569' : isNurse ? '#BE185D' : '#181426';

  const legsPal = resolveRoleOrOutfit(opts.npcRole, 'LEGS_BOOTS', visual.LEGS_BOOTS, opts.fallbackType, isProfOak, isMom);
  const bodyPal = resolveRoleOrOutfit(opts.npcRole, 'BODY', visual.BODY, opts.fallbackType, isProfOak, isMom);
  const headPal = resolveRoleOrOutfit(opts.npcRole, 'HEAD', visual.HEAD, opts.fallbackType, isProfOak, isMom);
  const cloakPal = resolveRoleOrOutfit(opts.npcRole, 'ACCESSORY_CLOAK', visual.ACCESSORY_CLOAK, opts.fallbackType, isProfOak, isMom);

  const headArch = resolveHeadArchetype(visual.HEAD, opts.npcRole, opts.fallbackType, isProfOak, isMom);
  const bodyArch = resolveBodyArchetype(visual.BODY, opts.npcRole, opts.fallbackType, isProfOak);
  const cloakArch = resolveCloakArchetype(visual.ACCESSORY_CLOAK, opts.npcRole, opts.fallbackType);

  const hasCloak =
    Boolean(visual.ACCESSORY_CLOAK) ||
    opts.npcRole === 'CHAMPION' ||
    opts.npcRole === 'GYM_LEADER' ||
    opts.npcRole === 'ELITE_FOUR';

  const stride = walk === 1 ? 1.3 : walk === 3 ? -1.3 : 0;
  const cloakSway = Math.sin(timeMs * 0.006) * 0.7;

  // --- LAYER 0: BACK CAPE / WINGS / SCARF (when facing down/side) ---
  if (hasCloak && opts.facing !== 'up') {
    if (cloakArch === 'wings') {
      const flap = Math.sin(timeMs * 0.009) * 0.8;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(8 + side * 2.5, 12.2);
        ctx.quadraticCurveTo(8 + side * 9.5, 8.2 + flap, 8 + side * 9.8, 13.8 + flap);
        ctx.quadraticCurveTo(8 + side * 6.5, 16.4, 8 + side * 2.5, 15.6);
        ctx.closePath();
        ctx.fillStyle = cloakPal.light;
        ctx.fill();
        ctx.strokeStyle = cloakPal.dark;
        ctx.lineWidth = 0.65;
        ctx.stroke();
      }
    } else if (cloakArch === 'scarf') {
      ctx.beginPath();
      ctx.moveTo(9.2, 11.4);
      ctx.quadraticCurveTo(13.8 + cloakSway, 13.2, 14.2 + cloakSway, 18.2);
      ctx.lineTo(11.4 + cloakSway, 18.4);
      ctx.quadraticCurveTo(10.8, 14.2, 8.2, 12.0);
      ctx.closePath();
      ctx.fillStyle = cloakPal.main;
      ctx.fill();
      ctx.strokeStyle = cloakPal.dark;
      ctx.lineWidth = 0.65;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(4.2, 12.2);
      ctx.lineTo(11.8, 12.2);
      ctx.quadraticCurveTo(13.8 + cloakSway, 16.5, 13.0 + cloakSway, 20.4);
      ctx.lineTo(3.0 + cloakSway, 20.4);
      ctx.quadraticCurveTo(2.2 + cloakSway, 16.5, 4.2, 12.2);
      ctx.closePath();
      ctx.fillStyle = cloakPal.main;
      ctx.fill();
      ctx.strokeStyle = cloakPal.dark;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
  }

  // --- LAYER 1: LEGS & RUNNING SNEAKERS ---
  if (opts.facing === 'left' || opts.facing === 'right') {
    // Side stride legs
    drawLeg(ctx, 7.6 - stride * 0.9, 17.4, 2.7, 3.6, legsPal.dark, legsPal.dark, outline);
    drawShoe(ctx, 7.3 - stride * 0.9, 20.5, 3.4, 2.0, '#1E293B', legsPal.light, outline);
    drawLeg(ctx, 6.2 + stride * 0.9, 17.2, 2.8, 3.8, legsPal.main, legsPal.dark, outline);
    drawShoe(ctx, 5.8 + stride * 0.9, 20.4, 3.6, 2.1, isPlayer ? '#DC2626' : legsPal.dark, '#F8FAFC', outline);
  } else {
    const leftLift = walk === 1 ? -1.0 : 0;
    const rightLift = walk === 3 ? -1.0 : 0;
    drawLeg(ctx, 4.6, 17.3 + leftLift, 3.0, 3.6, legsPal.main, legsPal.dark, outline);
    drawShoe(ctx, 4.3, 20.3 + leftLift, 3.4, 2.1, isPlayer ? '#DC2626' : legsPal.dark, '#FFFFFF', outline);
    drawLeg(ctx, 8.4, 17.3 + rightLift, 3.0, 3.6, legsPal.main, legsPal.dark, outline);
    drawShoe(ctx, 8.3, 20.3 + rightLift, 3.4, 2.1, isPlayer ? '#DC2626' : legsPal.dark, '#FFFFFF', outline);
  }

  // --- LAYER 2: ARMS & TORSO / JACKET / LAB COAT ---
  const armSwingL = walk === 1 ? 0.9 : walk === 3 ? -0.6 : 0;
  const armSwingR = -armSwingL;

  if (opts.facing === 'left' || opts.facing === 'right') {
    const faceDir = opts.facing === 'right' ? 1 : -1;
    // Backpack on the back side for Player Trainer
    if (isPlayer) {
      const bpX = faceDir > 0 ? 3.2 : 10.2;
      drawCapsule(ctx, bpX, 11.8, 2.8, 5.2, 1.1, '#1E3A8A', '#0F172A');
      drawCapsule(ctx, bpX + 0.4, 12.6, 2.0, 1.6, 0.6, '#38BDF8', '#0F172A');
    }
    // Torso profile
    drawCapsule(ctx, 5.1, 11.4, 5.8, 6.7, 1.8, bodyPal.main, outline);
    // Highlight stripe on chest
    ctx.fillStyle = bodyPal.light;
    ctx.fillRect(faceDir > 0 ? 9.2 : 5.7, 12.2, 1.1, 4.8);
    // Front swinging arm
    drawCapsule(ctx, 6.8 + stride * 0.7, 12.1, 2.4, 4.4, 1.1, bodyPal.main, outline);
    ctx.beginPath();
    ctx.arc(8.0 + stride * 0.7, 16.4, 1.0, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
  } else {
    // Left & Right sleeves + hands
    drawCapsule(ctx, 2.6, 12.0 + armSwingL, 2.4, 4.3, 1.1, bodyPal.main, outline);
    ctx.beginPath();
    ctx.arc(3.7, 16.4 + armSwingL, 1.0, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 0.5;
    ctx.stroke();

    drawCapsule(ctx, 11.0, 12.0 + armSwingR, 2.4, 4.3, 1.1, bodyPal.main, outline);
    ctx.beginPath();
    ctx.arc(12.3, 16.4 + armSwingR, 1.0, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.stroke();

    // Main jacket / dress / coat body
    drawCapsule(ctx, 4.2, 11.3, 7.6, 6.9, 1.9, bodyPal.main, outline);
    // Subtle lower shading
    ctx.fillStyle = bodyPal.dark;
    ctx.fillRect(4.8, 16.7, 6.4, 1.1);

    if (opts.facing === 'down') {
      if (isProfOak || bodyArch === 'coat') {
        // Tailored lab coat / mystic coat opening + inner tunic
        ctx.fillStyle = isProfOak ? '#991B1B' : bodyPal.dark;
        ctx.fillRect(6.9, 11.9, 2.2, 4.8);
        ctx.fillStyle = isProfOak ? '#E2E8F0' : bodyPal.light;
        ctx.fillRect(5.2, 12.2, 1.6, 5.4);
        ctx.fillRect(9.2, 12.2, 1.6, 5.4);
      } else if (isRocket || bodyArch === 'rocket') {
        // Bold crimson 'R' emblem on sleek dark uniform
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(6.4, 12.6, 3.2, 3.4);
        ctx.fillStyle = '#18181B';
        ctx.fillRect(7.4, 13.3, 1.2, 0.9);
        ctx.fillRect(7.4, 14.9, 1.0, 1.2);
      } else if (isNurse || isMom) {
        // White apron panel + cute ribbon
        drawCapsule(ctx, 5.6, 12.4, 4.8, 5.0, 1.0, '#FFFFFF', '#E2E8F0');
        ctx.fillStyle = isNurse ? '#EC4899' : '#F59E0B';
        ctx.fillRect(7.3, 12.0, 1.4, 1.4);
      } else if (bodyArch === 'armor') {
        // Layered chestplate & golden trim emblem
        drawCapsule(ctx, 5.0, 12.0, 6.0, 4.0, 1.1, bodyPal.light, bodyPal.dark);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(7.3, 13.2, 1.4, 1.8);
        ctx.fillStyle = bodyPal.dark;
        ctx.fillRect(5.2, 16.2, 5.6, 1.2);
      } else if (bodyArch === 'ranger') {
        // Utility vest with twin pockets & bright neckerchief
        ctx.fillStyle = bodyPal.dark;
        ctx.fillRect(5.0, 12.2, 2.2, 4.6);
        ctx.fillRect(8.8, 12.2, 2.2, 4.6);
        ctx.fillStyle = bodyPal.light;
        ctx.fillRect(6.8, 11.7, 2.4, 2.2);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(7.3, 16.4, 1.4, 1.0);
      } else {
        // Classic Pokémon Trainer zipped jacket + crisp white collar & undershirt
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(6.9, 11.6, 2.2, 5.3);
        ctx.fillStyle = bodyPal.light;
        ctx.fillRect(5.4, 11.6, 1.4, 1.4);
        ctx.fillRect(9.2, 11.6, 1.4, 1.4);
        // Belt buckle
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(7.3, 16.5, 1.4, 1.0);
      }
    } else if (isPlayer) {
      // Back view: traveler's blue-and-cyan Poké-backpack!
      drawCapsule(ctx, 4.9, 11.7, 6.2, 5.3, 1.4, '#1D4ED8', outline);
      drawCapsule(ctx, 5.7, 12.3, 4.6, 2.1, 0.8, '#38BDF8', '#1E3A8A');
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(7.4, 14.2, 1.2, 0.9);
    }

    if (tier >= 2 || bodyArch === 'armor') {
      // Tier II+ or Armored outfit glowing shoulder pauldrons
      drawCapsule(ctx, 3.4, 11.2, 2.2, 1.8, 0.7, bodyPal.light, bodyPal.dark);
      drawCapsule(ctx, 10.4, 11.2, 2.2, 1.8, 0.7, bodyPal.light, bodyPal.dark);
    }
  }

  // --- LAYER 3: ROUNDED CHIBI HEAD, HAIR & EXPRESSIVE FACE ---
  // Back hair layer
  ctx.beginPath();
  ctx.ellipse(8.0, 6.8, 5.0, 4.6, 0, 0, Math.PI * 2);
  ctx.fillStyle = hairMain;
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 0.7;
  ctx.stroke();

  if (isNurse) {
    // Nurse Joy iconic pink side hair loops
    ctx.beginPath();
    ctx.ellipse(3.3, 8.1, 1.6, 2.0, 0.25, 0, Math.PI * 2);
    ctx.ellipse(12.7, 8.1, 1.6, 2.0, -0.25, 0, Math.PI * 2);
    ctx.fillStyle = hairMain;
    ctx.fill();
    ctx.strokeStyle = hairDark;
    ctx.lineWidth = 0.55;
    ctx.stroke();
  }

  if (opts.facing !== 'up') {
    // Rounded warm Chibi face
    const faceOffsetX = opts.facing === 'left' ? -0.9 : opts.facing === 'right' ? 0.9 : 0;
    ctx.beginPath();
    ctx.ellipse(8.0 + faceOffsetX, 7.6, 3.8, 3.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 0.55;
    ctx.stroke();

    // Soft chin warm shade
    ctx.beginPath();
    ctx.arc(8.0 + faceOffsetX, 8.1, 3.2, 0.25 * Math.PI, 0.75 * Math.PI);
    ctx.strokeStyle = skinShade;
    ctx.lineWidth = 0.75;
    ctx.stroke();

    if (opts.facing === 'down') {
      // Rosy cheeks
      ctx.fillStyle = blush;
      ctx.beginPath();
      ctx.ellipse(5.5, 8.8, 0.9, 0.5, 0, 0, Math.PI * 2);
      ctx.ellipse(10.5, 8.8, 0.9, 0.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Big expressive anime eyes with white catchlight
      drawChibiEye(ctx, 6.3, 7.7);
      drawChibiEye(ctx, 9.7, 7.7);

      // Hair bangs sweeping over forehead
      ctx.beginPath();
      ctx.moveTo(3.9, 6.4);
      ctx.quadraticCurveTo(5.6, 4.3, 8.0, 5.2);
      ctx.quadraticCurveTo(10.4, 4.3, 12.1, 6.4);
      ctx.lineTo(11.7, 7.4);
      ctx.quadraticCurveTo(10.2, 5.8, 8.8, 6.7);
      ctx.quadraticCurveTo(7.4, 5.8, 5.8, 6.9);
      ctx.lineTo(4.3, 7.4);
      ctx.closePath();
      ctx.fillStyle = hairMain;
      ctx.fill();
    } else if (opts.facing === 'left') {
      drawChibiEye(ctx, 5.6, 7.7);
      // Side bangs covering back of head
      ctx.beginPath();
      ctx.ellipse(9.5, 7.1, 3.1, 3.6, 0, 0, Math.PI * 2);
      ctx.fillStyle = hairMain;
      ctx.fill();
    } else {
      drawChibiEye(ctx, 10.4, 7.7);
      ctx.beginPath();
      ctx.ellipse(6.5, 7.1, 3.1, 3.6, 0, 0, Math.PI * 2);
      ctx.fillStyle = hairMain;
      ctx.fill();
    }
  } else {
    // Facing up: glossy back-of-head hair highlight arc
    ctx.beginPath();
    ctx.arc(8.0, 6.5, 3.2, Math.PI * 1.15, Math.PI * 1.85);
    ctx.strokeStyle = hairHighlight;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  // Spiky rival hair tufts if Rival Blue
  if (isRival && !visual.HEAD) {
    ctx.fillStyle = hairMain;
    ctx.beginPath();
    ctx.moveTo(3.4, 5.2);
    ctx.lineTo(5.2, 1.4);
    ctx.lineTo(7.4, 3.5);
    ctx.lineTo(9.4, 1.0);
    ctx.lineTo(11.1, 3.7);
    ctx.lineTo(13.0, 2.3);
    ctx.lineTo(12.4, 6.0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 0.55;
    ctx.stroke();
  }

  // --- LAYER 4: HEADGEAR (Trainer Cap / Nurse Cap / Crown / Witch Hat / Goggles / Headband / Wreath) ---
  const hasHat = headArch !== 'none' && (Boolean(visual.HEAD) || isPlayer || isNurse || isRocket || opts.npcRole === 'MART');
  if (hasHat && !isProfOak && !isMom && !isRival) {
    if (isNurse) {
      // Crisp white Nurse Cap with pink cross emblem
      drawCapsule(ctx, 4.4, 1.8, 7.2, 3.2, 1.1, '#FFFFFF', '#9D174D');
      ctx.fillStyle = '#EC4899';
      ctx.fillRect(7.5, 2.4, 1.0, 2.0);
      ctx.fillRect(7.0, 2.9, 2.0, 1.0);
    } else if (headArch === 'crown') {
      // Regal Champion / Mythic / Dragon / Fairy Crown
      ctx.beginPath();
      ctx.moveTo(4.0, 5.0);
      ctx.lineTo(3.8, 1.8);
      ctx.lineTo(6.0, 3.2);
      ctx.lineTo(8.0, 0.9);
      ctx.lineTo(10.0, 3.2);
      ctx.lineTo(12.2, 1.8);
      ctx.lineTo(12.0, 5.0);
      ctx.closePath();
      ctx.fillStyle = headPal.light;
      ctx.fill();
      ctx.strokeStyle = headPal.dark;
      ctx.lineWidth = 0.65;
      ctx.stroke();
      ctx.fillStyle = headPal.main;
      ctx.beginPath();
      ctx.arc(8.0, 3.5, 0.9, 0, Math.PI * 2);
      ctx.fill();
    } else if (headArch === 'witch_hat') {
      // Mystic Pointed Hat (Psychic / Ghost)
      ctx.beginPath();
      ctx.ellipse(8.0, 5.2, 6.4, 1.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = headPal.dark;
      ctx.fill();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 0.6;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4.6, 5.0);
      ctx.quadraticCurveTo(6.4, 1.2, 9.8, 0.4);
      ctx.quadraticCurveTo(9.2, 2.8, 11.4, 5.0);
      ctx.closePath();
      ctx.fillStyle = headPal.main;
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = headPal.light;
      ctx.fillRect(5.2, 4.1, 5.6, 0.9);
    } else if (headArch === 'wreath') {
      // Botanical / Coral Circlet (Grass / Bug / Water / Ice)
      ctx.strokeStyle = headPal.main;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(8.0, 4.6, 4.8, 1.5, 0, Math.PI * 0.9, Math.PI * 2.1);
      ctx.stroke();
      for (const fx of [5.0, 8.0, 11.0]) {
        ctx.fillStyle = headPal.light;
        ctx.beginPath();
        ctx.arc(fx, 3.4, 1.0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (headArch === 'headband') {
      // Martial / Ninja Headband with fluttering ties
      drawCapsule(ctx, 3.2, 3.8, 9.6, 1.8, 0.7, headPal.main, outline);
      ctx.fillStyle = headPal.light;
      ctx.fillRect(6.5, 4.1, 3.0, 1.1);
      const tieSway = Math.sin(timeMs * 0.008) * 0.8;
      ctx.beginPath();
      ctx.moveTo(12.6, 4.4);
      ctx.lineTo(14.8, 5.4 + tieSway);
      ctx.lineTo(13.6, 6.3 + tieSway);
      ctx.closePath();
      ctx.fillStyle = headPal.main;
      ctx.fill();
    } else if (headArch === 'goggles') {
      // Explorer Hat / Band with gleaming Goggles on forehead
      drawCapsule(ctx, 3.1, 3.4, 9.8, 2.4, 0.9, headPal.main, outline);
      drawCapsule(ctx, 4.2, 3.6, 3.2, 2.0, 0.6, '#38BDF8', '#0F172A');
      drawCapsule(ctx, 8.6, 3.6, 3.2, 2.0, 0.6, '#38BDF8', '#0F172A');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(4.8, 3.9, 1.2, 0.7);
      ctx.fillRect(9.2, 3.9, 1.2, 0.7);
    } else {
      // Iconic Pokémon Trainer Baseball Cap (or Rocket Cap)
      ctx.beginPath();
      ctx.ellipse(8.0, 4.0, 5.0, 3.0, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(13.0, 5.4);
      ctx.quadraticCurveTo(8.0, 4.5, 3.0, 5.4);
      ctx.closePath();
      ctx.fillStyle = headPal.main;
      ctx.fill();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 0.65;
      ctx.stroke();

      // White front panel + Poké Ball crest when facing down
      if (opts.facing === 'down') {
        ctx.beginPath();
        ctx.ellipse(8.0, 3.6, 2.5, 1.4, 0, Math.PI, Math.PI * 2);
        ctx.lineTo(10.5, 4.7);
        ctx.lineTo(5.5, 4.7);
        ctx.closePath();
        ctx.fillStyle = isRocket || headArch === 'rocket_cap' ? '#EF4444' : '#F8FAFC';
        ctx.fill();
        // Curved cap brim/visor
        ctx.beginPath();
        ctx.ellipse(8.0, 5.3, 4.9, 1.15, 0, 0, Math.PI);
        ctx.fillStyle = headPal.dark;
        ctx.fill();
        ctx.strokeStyle = outline;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      } else if (opts.facing === 'left') {
        drawCapsule(ctx, 1.6, 4.5, 4.4, 1.2, 0.5, headPal.dark, outline);
      } else if (opts.facing === 'right') {
        drawCapsule(ctx, 10.0, 4.5, 4.4, 1.2, 0.5, headPal.dark, outline);
      }
      // Subtle top cap highlight
      ctx.beginPath();
      ctx.arc(8.0, 3.2, 2.6, Math.PI * 1.15, Math.PI * 1.85);
      ctx.strokeStyle = headPal.light;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
  }

  // --- LAYER 5: ACCESSORY_CLOAK (Scarf/Brooch front OR full flowing cape back) ---
  if (hasCloak) {
    if (opts.facing === 'up') {
      ctx.beginPath();
      ctx.moveTo(4.0, 11.2);
      ctx.lineTo(12.0, 11.2);
      ctx.quadraticCurveTo(13.8 + cloakSway, 16.0, 12.8 + cloakSway, 20.6);
      ctx.lineTo(3.2 + cloakSway, 20.6);
      ctx.quadraticCurveTo(2.2 + cloakSway, 16.0, 4.0, 11.2);
      ctx.closePath();
      ctx.fillStyle = cloakPal.main;
      ctx.fill();
      ctx.strokeStyle = cloakPal.dark;
      ctx.lineWidth = 0.7;
      ctx.stroke();
      if (tier >= 3) {
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(3.6 + cloakSway, 19.6);
        ctx.lineTo(12.4 + cloakSway, 19.6);
        ctx.stroke();
      }
    } else {
      drawCapsule(ctx, 4.6, 10.6, 6.8, 1.8, 0.8, cloakPal.main, cloakPal.dark);
      ctx.beginPath();
      ctx.arc(8.0, 11.5, 0.85, 0, Math.PI * 2);
      ctx.fillStyle = '#FACC15';
      ctx.fill();
    }
  }

  ctx.restore();

  // --- LAYER 6: TIER IV MASTERWORK SPARKLES ---
  if (tier >= 4) {
    drawMasterworkSparklesFront(ctx, ox, oy, scale, cloakColors.light, timeMs);
  }
}

function drawCapsule(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 0.55;
    ctx.stroke();
  }
}

function drawLeg(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  shade: string,
  outline: string
): void {
  drawCapsule(ctx, x, y, w, h, 0.9, fill, outline);
  ctx.fillStyle = shade;
  ctx.fillRect(x + w * 0.6, y + 0.4, w * 0.28, h - 0.8);
}

function drawShoe(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  trim: string,
  outline: string
): void {
  drawCapsule(ctx, x, y, w, h, 0.85, fill, outline);
  ctx.fillStyle = trim;
  ctx.fillRect(x + 0.5, y + h - 0.85, w - 1.0, 0.5);
}

function drawChibiEye(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.fillStyle = '#1E1B4B';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 0.85, 1.15, 0, 0, Math.PI * 2);
  ctx.fill();
  // Glossy white anime catchlight
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx - 0.28, cy - 0.42, 0.36, 0, Math.PI * 2);
  ctx.fill();
}

function drawMasterworkAuraBack(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  scale: number,
  lightColor: string,
  mainColor: string,
  timeMs: number
): void {
  const pulse = 0.22 + 0.12 * Math.sin(timeMs * 0.0055);
  const cx = ox + 8 * scale;
  const cy = oy + 12 * scale;
  const r = 13 * scale;
  ctx.save();
  if (typeof ctx.createRadialGradient === 'function') {
    const grad = ctx.createRadialGradient(cx, cy, 2 * scale, cx, cy, r);
    grad.addColorStop(0, lightColor);
    grad.addColorStop(0.55, mainColor);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.globalAlpha = pulse;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMasterworkSparklesFront(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  scale: number,
  lightColor: string,
  timeMs: number
): void {
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const angle = timeMs * 0.003 + (i * Math.PI) / 2;
    const sx = ox + (8 + Math.cos(angle) * 7.5) * scale;
    const sy = oy + (11 + Math.sin(angle) * 8.5) * scale;
    const alpha = 0.45 + 0.45 * Math.sin(timeMs * 0.009 + i);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : lightColor;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.1 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function getPieceStyleIndex(pieceId: string | null | undefined): number {
  if (!pieceId) return 0;
  let sum = 0;
  for (let i = 0; i < pieceId.length; i++) {
    sum = (sum * 31 + pieceId.charCodeAt(i)) % 24;
  }
  return sum;
}

type HeadArchetype = 'cap' | 'crown' | 'witch_hat' | 'goggles' | 'headband' | 'wreath' | 'rocket_cap' | 'none';
type BodyArchetype = 'jacket' | 'coat' | 'armor' | 'rocket' | 'ranger';
type CloakArchetype = 'cape' | 'wings' | 'scarf';

function extractPieceCode(pieceId: string | null | undefined): string {
  return (pieceId ?? '').toUpperCase();
}

function resolveHeadArchetype(
  pieceId: string | null | undefined,
  role: NpcTrainerDef['role'] | undefined,
  fallbackType: PokemonType | undefined,
  isProfOak: boolean,
  isMom: boolean
): HeadArchetype {
  if (isProfOak || isMom) return 'none';
  const u = extractPieceCode(pieceId);
  if (u.includes('PROFESSOR') || u.includes('RESEARCH') || u.includes('OAK')) return 'none';
  if (u.includes('CHAMPION') || u.includes('INDIGO') || u.includes('GOLD') || u.includes('MASTER') || u.includes('MYTHIC') || u.includes('CELESTIAL')) {
    return 'crown';
  }
  if (u.includes('ROCKET') || u.includes('SHADOW') || role === 'ROCKET') return 'rocket_cap';
  if (u.includes('RANGER') || u.includes('SEVII')) return 'goggles';
  if (u.includes('-PSY') || u.includes('PSYCHIC') || u.includes('-GHO') || u.includes('GHOST')) return 'witch_hat';
  if (u.includes('-DRA') || u.includes('DRAGON') || u.includes('-FAI') || u.includes('FAIRY')) return 'crown';
  if (u.includes('-ELE') || u.includes('ELECTRIC') || u.includes('-ROC') || u.includes('ROCK') || u.includes('-STE') || u.includes('STEEL') || u.includes('-GRO') || u.includes('GROUND') || u.includes('-FLY') || u.includes('FLYING')) {
    return 'goggles';
  }
  if (u.includes('-FIG') || u.includes('FIGHTING') || u.includes('-DAR') || u.includes('DARK') || u.includes('-FIR') || u.includes('FIRE')) {
    return 'headband';
  }
  if (u.includes('-GRA') || u.includes('GRASS') || u.includes('-BUG') || u.includes('BUG') || u.includes('-WAT') || u.includes('WATER') || u.includes('-ICE') || u.includes('ICE')) {
    return 'wreath';
  }
  if (role === 'CHAMPION' || role === 'ELITE_FOUR') return 'crown';
  if (!pieceId && fallbackType) {
    if (fallbackType === 'psychic' || fallbackType === 'ghost') return 'witch_hat';
    if (fallbackType === 'rock' || fallbackType === 'electric' || fallbackType === 'steel') return 'goggles';
    if (fallbackType === 'fighting' || fallbackType === 'dark') return 'headband';
    if (fallbackType === 'grass' || fallbackType === 'bug') return 'wreath';
  }
  return 'cap';
}

function resolveBodyArchetype(
  pieceId: string | null | undefined,
  role: NpcTrainerDef['role'] | undefined,
  fallbackType: PokemonType | undefined,
  isProfOak: boolean
): BodyArchetype {
  if (isProfOak) return 'coat';
  const u = extractPieceCode(pieceId);
  if (u.includes('ROCKET') || u.includes('SHADOW') || role === 'ROCKET') return 'rocket';
  if (u.includes('PROFESSOR') || u.includes('RESEARCH') || u.includes('OAK') || u.includes('-PSY') || u.includes('-GHO') || u.includes('-ICE')) {
    return 'coat';
  }
  if (u.includes('RANGER') || u.includes('SEVII')) return 'ranger';
  if (u.includes('CHAMPION') || u.includes('GOLD') || u.includes('MASTER') || u.includes('-STE') || u.includes('-DRA') || u.includes('-ROC') || u.includes('-FIG')) {
    return 'armor';
  }
  if (role === 'CHAMPION' || role === 'GYM_LEADER') return 'armor';
  if (!pieceId && (fallbackType === 'steel' || fallbackType === 'dragon' || fallbackType === 'rock')) return 'armor';
  return 'jacket';
}

function resolveCloakArchetype(
  pieceId: string | null | undefined,
  _role: NpcTrainerDef['role'] | undefined,
  fallbackType: PokemonType | undefined
): CloakArchetype {
  const u = extractPieceCode(pieceId);
  if (u.includes('MYTHIC') || u.includes('CELESTIAL') || u.includes('-FLY') || u.includes('FLYING') || u.includes('-FAI') || u.includes('FAIRY')) {
    return 'wings';
  }
  if (u.includes('RANGER') || u.includes('-FIR') || u.includes('FIRE') || u.includes('-ELE') || u.includes('ELECTRIC') || u.includes('-DAR') || u.includes('-FIG')) {
    return 'scarf';
  }
  if (!pieceId && (fallbackType === 'flying' || fallbackType === 'fairy')) return 'wings';
  return 'cape';
}

function resolveRoleOrOutfit(
  role: NpcTrainerDef['role'] | undefined,
  slot: OutfitSlot,
  pieceId: string | null | undefined,
  fallbackType?: PokemonType,
  isProfOak = false,
  isMom = false
) {
  if (pieceId) return resolveOutfitPieceColors(pieceId, fallbackType);
  if (isProfOak) {
    if (slot === 'BODY') return { main: '#F8FAFC', dark: '#CBD5E1', light: '#FFFFFF' };
    if (slot === 'LEGS_BOOTS') return { main: '#78716C', dark: '#44403C', light: '#A8A29E' };
    return { main: '#94A3B8', dark: '#475569', light: '#E2E8F0' };
  }
  if (isMom) {
    if (slot === 'BODY') return { main: '#FB923C', dark: '#C2410C', light: '#FED7AA' };
    return { main: '#F472B6', dark: '#9D174D', light: '#FBCFE8' };
  }
  if (role === 'NURSE') {
    return slot === 'BODY'
      ? { main: '#F9A8D4', dark: '#BE185D', light: '#FCE7F3' }
      : { main: '#F472B6', dark: '#9D174D', light: '#FBCFE8' };
  }
  if (role === 'MART') {
    return { main: '#2563EB', dark: '#1E3A8A', light: '#93C5FD' };
  }
  if (role === 'ROCKET') {
    return { main: '#27272A', dark: '#09090B', light: '#EF4444' };
  }
  if (role === 'CHAMPION') {
    return { main: '#B91C1C', dark: '#7F1D1D', light: '#FACC15' };
  }
  if (role === 'ELITE_FOUR') {
    return { main: '#6D28D9', dark: '#4C1D95', light: '#DDD6FE' };
  }
  if (role === 'RIVAL') {
    return slot === 'BODY'
      ? { main: '#0369A1', dark: '#0C4A6E', light: '#7DD3FC' }
      : { main: '#334155', dark: '#0F172A', light: '#94A3B8' };
  }
  if (slot === 'LEGS_BOOTS') {
    return { main: '#3B5998', dark: '#1E293B', light: '#93C5FD' };
  }
  return resolveOutfitPieceColors(null, fallbackType ?? 'fire');
}
