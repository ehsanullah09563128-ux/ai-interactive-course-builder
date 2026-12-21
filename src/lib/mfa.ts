import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { Secret, TOTP } from "otpauth";

function key(): Buffer {
  const raw = process.env.MFA_ENCRYPTION_KEY;
  if (!raw || !/^[A-Za-z0-9+/]{43}=$/.test(raw)) throw new Error("MFA_ENCRYPTION_KEY must be a base64-encoded 32-byte key.");
  const decoded = Buffer.from(raw, "base64");
  if (decoded.length !== 32) throw new Error("Invalid MFA encryption key.");
  return decoded;
}

export function encryptMfaSecret(secret: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const encrypted = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64");
}
export function decryptMfaSecret(value: string): string {
  const raw = Buffer.from(value, "base64");
  if (raw.length < 29) throw new Error("Invalid encrypted MFA secret.");
  const cipher = createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
  cipher.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([cipher.update(raw.subarray(28)), cipher.final()]).toString("utf8");
}
export function newMfaSecret(): string {
  return new Secret({ size: 20 }).base32;
}
function totp(secret: string, email: string): TOTP {
  return new TOTP({ issuer: "QualCraft", label: email, algorithm: "SHA1", digits: 6, period: 30, secret: Secret.fromBase32(secret) });
}
export function mfaProvisioningUri(secret: string, email: string): string {
  return totp(secret, email).toString();
}
/** Return the matched time step; consumers must atomically reject replays. */
export function verifyMfaCode(secret: string, code: string, now = Date.now()): number | null {
  if (!/^\d{6}$/.test(code)) return null;
  const delta = totp(secret, "account").validate({ token: code, timestamp: now, window: 1 });
  return delta === null ? null : Math.floor(now / 30000) + delta;
}
