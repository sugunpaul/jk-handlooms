/**
 * TESTING ONLY: browser-side OTP used when the API can't issue codes (no database / API
 * unreachable). It lets the mobile sign-in flow be tested end to end without a backend.
 *
 * The resulting "test user" exists only in this browser. It is NOT a server session, so
 * API calls that need a signed-in user (e.g. placing an order) will still be rejected.
 * Disable with NEXT_PUBLIC_OTP_TEST_MODE=false.
 */
import type { AuthUser } from "./api";

export const testOtpEnabled = () => process.env.NEXT_PUBLIC_OTP_TEST_MODE !== "false";

const STORAGE_KEY = "jk-test-user";
const MAX_ATTEMPTS = 5;
let pending: { phone: string; code: string; expiresAt: number; attempts: number } | null = null;

export function issueTestOtp(phone: string): string {
  const n = crypto.getRandomValues(new Uint32Array(1))[0]! % 1_000_000;
  const code = String(n).padStart(6, "0");
  pending = { phone, code, expiresAt: Date.now() + 5 * 60_000, attempts: 0 };
  return code;
}

export function verifyTestOtp(phone: string, code: string): AuthUser {
  if (!pending || pending.phone !== phone || Date.now() > pending.expiresAt) {
    throw new Error("This code has expired. Please request a new one.");
  }
  if (pending.code !== code) {
    pending.attempts += 1;
    const left = MAX_ATTEMPTS - pending.attempts;
    if (left <= 0) {
      pending = null;
      throw new Error("Too many incorrect attempts. Please request a new code.");
    }
    throw new Error(`Incorrect code. ${left} attempt${left === 1 ? "" : "s"} left.`);
  }
  pending = null;
  const user: AuthUser = { id: `test-${phone.replace(/\D/g, "")}`, email: "", fullName: "Test User", phone };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch {
    /* storage unavailable: stays signed in for this page view only */
  }
  return user;
}

export function readTestUser(): AuthUser | null {
  if (!testOtpEnabled()) return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function clearTestUser() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
