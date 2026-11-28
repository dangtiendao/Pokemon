---
name: pokemon-pixel-asset-pipeline
description: Guides creation, replacement, and optimization of HD-Pixel Art assets (16x16 tiles, 480x270 canvas, 5-layer Trainer Paper-Doll, 181 Pokemon sprites with Shiny Palette-Swap LUTs, Anchor Points for 18 COS-* accessories, and Dual PC/Mobile delivery).
---

# HD-Pixel Art Asset Pipeline Skill

## Standards (`docs/plan/08_pixel_art_and_pc_mobile_parallel_plan.md`)
- **Virtual Resolution**: `480x270` px (16:9). Always render with `Nearest-Neighbor` (`imageSmoothingEnabled = false`, CSS `image-rendering: pixelated`).
- **Tile Size**: `16x16` px.
- **Trainer Overworld**: `16x24` px composed dynamically from 5 Paper-Doll layers (`base`, `legs_boots`, `body`, `head`, `accessory_cloak`).
- **Pokemon Sprites**: Battle `64x64` / `96x96` / `128x128` px; Overworld Follower `32x32` / `48x48` px.
- **Shiny Variants**: Generated dynamically at runtime using `palettes_shiny.json` Palette-Swap LUT (zero duplicate spritesheets!).
- **Cosmetics (`COS-*`)**: Attached dynamically via `pokemon_anchors.json` (`head`, `neck`, `aura` coordinates).

## Hot-Swapping Custom Art Packs Later
1. Run `npm run generate:assets` to regenerate the built-in procedural HD-Pixel Art pack into `apps/client-pc/public/assets/packs/default/` and `apps/client-mobile/public/assets/packs/default/`.
2. To replace with custom Aseprite/hand-drawn art later, drop replacement PNG spritesheets matching the manifest filenames into `public/assets/packs/<pack-name>/` and switch `VITE_ASSET_PACK=<pack-name>` without changing any engine code.
