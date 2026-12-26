import { randomBytes, scrypt, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
const HASH_PREFIX = "scrypt";

/**
 * Hashes a password using Node.js built-in scrypt with a random 16-byte salt.
 * Format: `scrypt$<saltHex>$<derivedKeyHex>`
 */
export async function hashPassword(plainPassword: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH).toString("hex");
  const derivedKey = (await scryptAsync(
    plainPassword,
    salt,
    KEY_LENGTH,
  )) as Buffer;

  return `${HASH_PREFIX}$${salt}$${derivedKey.toString("hex")}`;
}

/**
 * Verifies a plaintext password against a stored scrypt hash using constant-time comparison.
 */
export async function verifyPassword(
  plainPassword: string,
  storedHash: string,
): Promise<boolean> {
  const parts = storedHash.split("$");
  if (parts.length !== 3) {
    return false;
  }

  const [prefix, salt, keyHex] = parts;
  if (prefix !== HASH_PREFIX || !salt || !keyHex) {
    return false;
  }

  const expectedKey = Buffer.from(keyHex, "hex");
  if (expectedKey.length !== KEY_LENGTH) {
    return false;
  }

  const derivedKey = (await scryptAsync(
    plainPassword,
    salt,
    KEY_LENGTH,
  )) as Buffer;

  return timingSafeEqual(expectedKey, derivedKey);
}
