import type { GuildInfo, MarketListing, PlayerProfile } from '@pokemon/shared';

export interface OfflineSaveBundle {
  version: 1;
  savedAt: string;
  profile: PlayerProfile;
  claimedRewards: string[];
  marketListings: Array<MarketListing & { active: boolean }>;
  guilds: GuildInfo[];
}

const MAGIC = new Uint8Array([0x50, 0x4b, 0x4d, 0x53, 0x41, 0x56, 0x45, 0x31]); // "PKMSAVE1"
const IV_LEN = 12;
const HMAC_LEN = 32;
const HEADER_LEN = MAGIC.length + IV_LEN + HMAC_LEN;

// App-scoped key material for obfuscated offline save encryption & integrity verification.
const APP_AES_KEY_RAW = new Uint8Array([
  0x4b, 0x91, 0x2c, 0xe7, 0x18, 0x63, 0xaf, 0x05,
  0x72, 0xd4, 0x39, 0x8e, 0xc0, 0x51, 0x1a, 0xf6,
  0x99, 0x0d, 0x44, 0xbc, 0x27, 0x7e, 0x83, 0x15,
  0x6a, 0xf0, 0x3b, 0x58, 0xd9, 0x12, 0x4e, 0xa7,
]);

const APP_HMAC_KEY_RAW = new Uint8Array([
  0x88, 0x14, 0x7a, 0xc3, 0x5f, 0x29, 0xe1, 0x40,
  0xb6, 0x0e, 0x95, 0x32, 0x6d, 0xa8, 0x17, 0xf4,
  0x3c, 0x81, 0xd2, 0x49, 0x7b, 0x20, 0x54, 0xe9,
  0x06, 0xbf, 0x61, 0x9d, 0x38, 0x73, 0xc5, 0x1f,
]);

function getSubtle(): SubtleCrypto {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('Web Crypto API is unavailable in this environment.');
  }
  return subtle;
}

async function importKeys(): Promise<{ aesKey: CryptoKey; hmacKey: CryptoKey }> {
  const subtle = getSubtle();
  const [aesKey, hmacKey] = await Promise.all([
    subtle.importKey('raw', APP_AES_KEY_RAW, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']),
    subtle.importKey('raw', APP_HMAC_KEY_RAW, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']),
  ]);
  return { aesKey, hmacKey };
}

export async function encryptSaveBundle(bundle: OfflineSaveBundle): Promise<Uint8Array> {
  const { aesKey, hmacKey } = await importKeys();
  const subtle = getSubtle();
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_LEN));
  const plaintext = new TextEncoder().encode(JSON.stringify(bundle));

  const ciphertextBuf = await subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: MAGIC },
    aesKey,
    plaintext,
  );
  const ciphertext = new Uint8Array(ciphertextBuf);

  const macInput = new Uint8Array(MAGIC.length + IV_LEN + ciphertext.length);
  macInput.set(MAGIC, 0);
  macInput.set(iv, MAGIC.length);
  macInput.set(ciphertext, MAGIC.length + IV_LEN);

  const hmacBuf = await subtle.sign('HMAC', hmacKey, macInput);
  const hmac = new Uint8Array(hmacBuf);

  const out = new Uint8Array(HEADER_LEN + ciphertext.length);
  out.set(MAGIC, 0);
  out.set(iv, MAGIC.length);
  out.set(hmac, MAGIC.length + IV_LEN);
  out.set(ciphertext, HEADER_LEN);
  return out;
}

export async function decryptSaveBundle(bytes: Uint8Array): Promise<OfflineSaveBundle> {
  if (bytes.length <= HEADER_LEN) {
    throw new Error('File save không hợp lệ hoặc quá ngắn.');
  }
  for (let i = 0; i < MAGIC.length; i += 1) {
    if (bytes[i] !== MAGIC[i]) {
      throw new Error('Định dạng file save không đúng (.pkmsave).');
    }
  }

  const iv = bytes.slice(MAGIC.length, MAGIC.length + IV_LEN);
  const hmac = bytes.slice(MAGIC.length + IV_LEN, HEADER_LEN);
  const ciphertext = bytes.slice(HEADER_LEN);

  const { aesKey, hmacKey } = await importKeys();
  const subtle = getSubtle();

  const macInput = new Uint8Array(MAGIC.length + IV_LEN + ciphertext.length);
  macInput.set(MAGIC, 0);
  macInput.set(iv, MAGIC.length);
  macInput.set(ciphertext, MAGIC.length + IV_LEN);

  const validMac = await subtle.verify('HMAC', hmacKey, hmac, macInput);
  if (!validMac) {
    throw new Error('File save bị hỏng hoặc đã bị chỉnh sửa trái phép.');
  }

  let plaintextBuf: ArrayBuffer;
  try {
    plaintextBuf = await subtle.decrypt(
      { name: 'AES-GCM', iv, additionalData: MAGIC },
      aesKey,
      ciphertext,
    );
  } catch {
    throw new Error('Không thể giải mã file save (.pkmsave).');
  }

  const parsed = JSON.parse(new TextDecoder().decode(plaintextBuf)) as OfflineSaveBundle;
  if (!parsed || parsed.version !== 1 || !parsed.profile || !parsed.profile.id) {
    throw new Error('Dữ liệu trong file save không hợp lệ.');
  }
  return parsed;
}
