import { describe, expect, it, afterEach } from 'vitest';
import {
  OfflineGameClient,
  OfflineGameDatabase,
  OFFLINE_PLAYER_ID,
  decryptSaveBundle,
  encryptSaveBundle,
  registerExternalSaveMirror,
  type OfflineSaveBundle,
} from './index';
import { createDefaultProfile } from '@pokemon/shared';

describe('Offline Save Crypto & Hybrid Persistence', () => {
  afterEach(() => {
    registerExternalSaveMirror(null);
  });

  it('encrypts and decrypts .pkmsave bundle and rejects 1-byte tampering', async () => {
    const profile = createDefaultProfile(OFFLINE_PLAYER_ID, 'offline_trainer', 'Red Offline');
    profile.pokedollars = 9999;

    const bundle: OfflineSaveBundle = {
      version: 1,
      savedAt: new Date().toISOString(),
      profile,
      claimedRewards: ['offline_primary::MQ-01::tok1'],
      marketListings: [],
      guilds: [],
    };

    const encrypted = await encryptSaveBundle(bundle);
    expect(encrypted.byteLength).toBeGreaterThan(60);

    const decrypted = await decryptSaveBundle(encrypted);
    expect(decrypted.profile.display_name).toBe('Red Offline');
    expect(decrypted.profile.pokedollars).toBe(9999);
    expect(decrypted.claimedRewards).toEqual(['offline_primary::MQ-01::tok1']);

    // Flip 1 byte in ciphertext -> must reject
    const tampered = new Uint8Array(encrypted);
    tampered[tampered.length - 5] ^= 0xff;
    await expect(decryptSaveBundle(tampered)).rejects.toThrow(/hỏng|chỉnh sửa/i);

    // Corrupt magic header -> must reject
    const badHeader = new Uint8Array(encrypted);
    badHeader[0] = 0x00;
    await expect(decryptSaveBundle(badHeader)).rejects.toThrow(/Định dạng/i);
  });

  it('automatically restores save from external mirror after simulated reinstall', async () => {
    let externalBytes: Uint8Array | null = null;
    registerExternalSaveMirror({
      name: 'mock-documents-mirror',
      async readSave() {
        return externalBytes;
      },
      async writeSave(bytes) {
        externalBytes = new Uint8Array(bytes);
      },
    });

    const client1 = new OfflineGameClient(new OfflineGameDatabase());
    await client1.init();
    await client1.loginGuest({ display_name: 'Ash ReinstallTest' });
    await client1.chooseStarter('charmander');
    await client1.buyShopItem('potion', 3);
    await client1.db.flushNow();

    expect(externalBytes).not.toBeNull();

    // Simulate fresh reinstall: new OfflineGameDatabase with no IndexedDB data
    const client2 = new OfflineGameClient(new OfflineGameDatabase());
    const initRes = await client2.init();
    expect(initRes.restoredFromMirror).toBe(true);

    const restored = await client2.getProfile();
    expect(restored.profile.display_name).toBe('Ash ReinstallTest');
    expect(restored.profile.starter_choice).toBe('charmander');
    expect(restored.profile.party.length).toBe(1);
    expect(restored.profile.party[0].species_id).toBe(4);
    expect(restored.profile.inventory.potion).toBe(8);
  });

  it('supports full offline gameplay loop (wild encounter, AI PvP, AI Market, Guilds, Export/Import)', async () => {
    const client = new OfflineGameClient(new OfflineGameDatabase());
    await client.init();
    const auth = await client.loginGuest({ display_name: 'Solo Hero' });
    expect(auth.profile.id).toBe(OFFLINE_PLAYER_ID);

    const { profile: withStarter } = await client.chooseStarter('bulbasaur');
    expect(withStarter.party[0].species_id).toBe(1);

    const { listings } = await client.getMarket();
    expect(listings.length).toBeGreaterThan(0);

    const { guilds } = await client.getGuilds();
    expect(guilds.length).toBeGreaterThan(0);

    const { battle: wildBattle } = await client.triggerWildHttp();
    expect(wildBattle.status).toBe('ACTIVE');

    const { battle: pvpBattle } = await client.startPvp({ mode: 'PVP_RANKED' });
    expect(pvpBattle.mode).toBe('PVP_RANKED');

    const exported = await client.exportSaveBytes();
    const imported = await client.importSaveBytes(exported);
    expect(imported.display_name).toBe('Solo Hero');
    expect(imported.party[0].species_id).toBe(1);
  });
});
