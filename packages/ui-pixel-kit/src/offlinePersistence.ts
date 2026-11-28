/**
 * Bridge for syncing encrypted `.pkmsave` bytes to native OS storage
 * (e.g. PC Documents/PokemonAdventure/save.pkmsave via Tauri, or
 * Android Documents/PokemonAdventure/save.pkmsave via Capacitor Filesystem)
 * so that uninstalling & reinstalling the app preserves the player's save.
 */
export interface IExternalSaveMirror {
  readonly name: string;
  readSave(): Promise<Uint8Array | null>;
  writeSave(bytes: Uint8Array): Promise<void>;
}

let registeredMirror: IExternalSaveMirror | null = null;

export function registerExternalSaveMirror(mirror: IExternalSaveMirror | null): void {
  registeredMirror = mirror;
}

export function getExternalSaveMirror(): IExternalSaveMirror | null {
  return registeredMirror;
}
