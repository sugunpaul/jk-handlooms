import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { NextFunction, Request, Response } from "express";
import { Session } from "../models/Session.js";
import { User } from "../models/User.js";

const scrypt = promisify(scryptCallback) as (password: string, salt: Buffer, keylen: number) => Promise<Buffer>;

export const SESSION_COOKIE = "jk_session";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const KEY_LENGTH = 64;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, KEY_LENGTH);
  return `scrypt:${salt.toString("hex")}:${key.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string | null | undefined): Promise<boolean> {
  // Mobile (OTP) accounts have no password.
  if (!stored) return false;
  const [scheme, saltHex, keyHex] = stored.split(":");
  if (scheme !== "scrypt" || !saltHex || !keyHex) return false;
  const expected = Buffer.from(keyHex, "hex");
  const actual = await scrypt(password, Buffer.from(saltHex, "hex"), expected.length);
  return timingSafeEqual(actual, expected);
}

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
export const createToken = () => randomBytes(32).toString("base64url");

export function publicUser(user: {
  _id: unknown;
  email?: string | null;
  fullName?: string | null;
  phone?: string | null;
}) {
  return { id: String(user._id), email: user.email ?? "", fullName: user.fullName ?? "", phone: user.phone ?? null };
}

function readCookie(request: Request, name: string): string | undefined {
  const header = request.headers.cookie;
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    if (part.slice(0, index).trim() === name) return decodeURIComponent(part.slice(index + 1).trim());
  }
  return undefined;
}

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
});

export async function startSession(response: Response, userId: unknown) {
  const token = createToken();
  await Session.create({
    tokenHash: sha256(token),
    userId,
    expiresAt: new Date(Date.now() + SESSION_TTL_MS),
  });
  response.cookie(SESSION_COOKIE, token, { ...cookieOptions(), maxAge: SESSION_TTL_MS });
}

export async function endSession(request: Request, response: Response) {
  const token = readCookie(request, SESSION_COOKIE);
  if (token) await Session.deleteOne({ tokenHash: sha256(token) });
  response.clearCookie(SESSION_COOKIE, cookieOptions());
}

export async function currentUser(request: Request) {
  const token = readCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const session = await Session.findOne({ tokenHash: sha256(token), expiresAt: { $gt: new Date() } });
  if (!session) return null;
  return User.findById(session.userId);
}

export type SessionUser = NonNullable<Awaited<ReturnType<typeof currentUser>>>;

/** The signed-in user, available to handlers mounted behind `requireUser`. */
export const sessionUser = (response: Response) => response.locals["user"] as SessionUser;

/** Rejects requests without a valid session; otherwise exposes the user via `sessionUser(response)`. */
export async function requireUser(request: Request, response: Response, next: NextFunction) {
  const user = await currentUser(request);
  if (!user) {
    response.status(401).json({ error: "Please sign in to continue." });
    return;
  }
  response.locals["user"] = user;
  next();
}
