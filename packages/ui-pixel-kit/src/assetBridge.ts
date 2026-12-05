import { PixelAssetManager } from '@pokemon/pixel-engine';
import { pixelSfx } from './sfx';

let sharedManager: PixelAssetManager | null = null;
let loadStarted = false;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  for (const fn of listeners) {
    try {
      fn();
    } catch {
      // Ignore subscriber render errors
    }
  }
}

/**
 * Allows host apps (`client-pc` / `client-mobile`) to inject their existing
 * PixelAssetManager so UI thumbnails and overworld canvases share one sprite cache.
 */
export function setSharedAssetManager(manager: PixelAssetManager): void {
  sharedManager = manager;
  manager.onSpriteLoaded = notifyListeners;
  pixelSfx.setAssetResolvers({
    getBgmUrl: (track) => manager.getAudioBgmUrl(track),
    getCryUrl: (speciesId) => manager.getPokemonCryUrl(speciesId),
  });
  loadStarted = true;
  if (!manager.isLoaded && typeof window !== 'undefined') {
    manager
      .loadAll()
      .then(() => notifyListeners())
      .catch(() => notifyListeners());
  } else {
    notifyListeners();
  }
}

/**
 * Returns the shared PixelAssetManager, auto-initializing and loading
 * `/assets/packs/default/` once in browser environments.
 */
export function getSharedAssetManager(): PixelAssetManager {
  if (!sharedManager) {
    sharedManager = new PixelAssetManager('pixel_hd2d', '/assets/packs');
  }
  sharedManager.onSpriteLoaded = notifyListeners;
  if (!loadStarted && typeof window !== 'undefined' && typeof Image !== 'undefined') {
    loadStarted = true;
    sharedManager
      .loadAll()
      .then(() => notifyListeners())
      .catch(() => notifyListeners());
  }
  return sharedManager;
}

export function subscribeAssetReady(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
