import { Router } from "express";
import { z } from "zod";
import {
  createToken,
  currentUser,
  endSession,
  hashPassword,
  publicUser,
  sha256,
  startSession,
  verifyPassword,
} from "../lib/auth.js";
import { randomInt, timingSafeEqual } from "node:crypto";
import { sendPasswordResetEmail } from "../lib/mailer.js";
import { otpTestMode, sendOtpSms } from "../lib/sms.js";
import { OtpChallenge } from "../models/OtpChallenge.js";
import { Session } from "../models/Session.js";
import { User } from "../models/User.js";

const RESET_TTL_MS = 60 * 60 * 1000;
const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_RESEND_MS = 30 * 1000;
const OTP_MAX_ATTEMPTS = 5;

// Supported country codes and their mobile-number rules (keep in sync with apps/web/src/lib/phone.ts).
const PHONE_RULES: Record<string, RegExp> = {
  "+91": /^[6-9]\d{9}$/, // India
  "+1": /^[2-9]\d{9}$/, // US / Canada
  "+44": /^7\d{9}$/, // UK
  "+971": /^5\d{8}$/, // UAE
  "+65": /^[89]\d{7}$/, // Singapore
  "+61": /^4\d{8}$/, // Australia
};
const otpRequestSchema = z.object({
  countryCode: z.enum(Object.keys(PHONE_RULES) as [string, ...string[]]).default("+91"),
  phone: z.string().trim(),
});
const otpVerifySchema = otpRequestSchema.extend({
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"),
});
const toE164 = (countryCode: string, phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return PHONE_RULES[countryCode]?.test(digits) ? `${countryCode}${digits}` : null;
};

const email = z.string().trim().toLowerCase().email("Enter a valid email").max(255);
const password = z.string().min(8, "Password must be at least 8 characters").max(200);

const registerSchema = z.object({ fullName: z.string().trim().max(100).default(""), email, password });
const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password") });
const forgotSchema = z.object({ email });
const resetSchema = z.object({ token: z.string().min(1), password });

export const authRouter = Router();

authRouter.post("/register", async (request, response) => {
  const parsed = registerSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid details." });
    return;
  }
  const { fullName, email: address, password: plain } = parsed.data;
  if (await User.exists({ email: address })) {
    response.status(409).json({ error: "An account with this email already exists." });
    return;
  }
  const user = await User.create({ email: address, fullName, passwordHash: await hashPassword(plain) });
  await startSession(response, user._id);
  response.status(201).json({ user: publicUser(user) });
});

authRouter.post("/login", async (request, response) => {
  const parsed = loginSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid details." });
    return;
  }
  const user = await User.findOne({ email: parsed.data.email });
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    response.status(401).json({ error: "Invalid login credentials." });
    return;
  }
  await startSession(response, user._id);
  response.json({ user: publicUser(user) });
});

/**
 * Mobile sign-in / sign-up, step 1: send a 6-digit code.
 * In test mode the code is also returned as `testOtp` (see lib/sms.ts).
 */
authRouter.post("/otp/request", async (request, response) => {
  const parsed = otpRequestSchema.safeParse(request.body);
  const phone = parsed.success ? toE164(parsed.data.countryCode, parsed.data.phone) : null;
  if (!phone) {
    response.status(400).json({ error: "Enter a valid mobile number for the selected country." });
    return;
  }

  const existing = await OtpChallenge.findOne({ phone });
  const waitMs = existing ? existing.sentAt.getTime() + OTP_RESEND_MS - Date.now() : 0;
  if (waitMs > 0) {
    const seconds = Math.ceil(waitMs / 1000);
    response.status(429).json({ error: `Please wait ${seconds}s before requesting a new code.`, resendIn: seconds });
    return;
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const now = new Date();
  await OtpChallenge.findOneAndUpdate(
    { phone },
    { phone, codeHash: sha256(`${phone}:${code}`), attempts: 0, sentAt: now, expiresAt: new Date(now.getTime() + OTP_TTL_MS) },
    { upsert: true },
  );
  await sendOtpSms(phone, code);

  response.json({
    ok: true,
    expiresIn: OTP_TTL_MS / 1000,
    resendIn: OTP_RESEND_MS / 1000,
    ...(otpTestMode() ? { testOtp: code } : {}),
  });
});

/** Mobile sign-in / sign-up, step 2: check the code, then sign in (creating the account if new). */
authRouter.post("/otp/verify", async (request, response) => {
  const parsed = otpVerifySchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid details." });
    return;
  }
  const phone = toE164(parsed.data.countryCode, parsed.data.phone);
  const challenge = phone ? await OtpChallenge.findOne({ phone }) : null;
  if (!phone || !challenge || challenge.expiresAt.getTime() < Date.now()) {
    response.status(400).json({ error: "This code has expired. Please request a new one." });
    return;
  }
  if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
    await challenge.deleteOne();
    response.status(429).json({ error: "Too many incorrect attempts. Please request a new code." });
    return;
  }

  const expected = Buffer.from(challenge.codeHash, "hex");
  const actual = Buffer.from(sha256(`${phone}:${parsed.data.code}`), "hex");
  if (!timingSafeEqual(expected, actual)) {
    challenge.attempts += 1;
    await challenge.save();
    const left = OTP_MAX_ATTEMPTS - challenge.attempts;
    response.status(400).json({
      error: left > 0 ? `Incorrect code. ${left} attempt${left === 1 ? "" : "s"} left.` : "Too many incorrect attempts. Please request a new code.",
    });
    return;
  }

  await challenge.deleteOne();
  let user = await User.findOne({ phone });
  const isNew = !user;
  if (!user) user = await User.create({ phone, phoneVerifiedAt: new Date() });
  else if (!user.phoneVerifiedAt) {
    user.phoneVerifiedAt = new Date();
    await user.save();
  }
  await startSession(response, user._id);
  response.status(isNew ? 201 : 200).json({ user: publicUser(user), isNew });
});

authRouter.post("/logout", async (request, response) => {
  await endSession(request, response);
  response.json({ ok: true });
});

authRouter.get("/me", async (request, response) => {
  const user = await currentUser(request);
  if (!user) {
    response.status(401).json({ error: "Not signed in." });
    return;
  }
  response.json({ user: publicUser(user) });
});

authRouter.post("/forgot-password", async (request, response) => {
  const parsed = forgotSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: parsed.error.issues[0]?.message ?? "Enter a valid email." });
    return;
  }
  const user = await User.findOne({ email: parsed.data.email });
  // Respond identically whether or not the account exists, so emails can't be enumerated.
  if (user?.email) {
    const token = createToken();
    user.resetTokenHash = sha256(token);
    user.resetTokenExpiresAt = new Date(Date.now() + RESET_TTL_MS);
    await user.save();
    const origin = process.env.FRONTEND_ORIGIN || "http://localhost:3000";
    await sendPasswordResetEmail(user.email, `${origin}/reset-password?token=${encodeURIComponent(token)}`);
  }
  response.json({ ok: true });
});

authRouter.post("/reset-password", async (request, response) => {
  const parsed = resetSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid request." });
    return;
  }
  const user = await User.findOne({
    resetTokenHash: sha256(parsed.data.token),
    resetTokenExpiresAt: { $gt: new Date() },
  });
  if (!user) {
    response.status(400).json({ error: "This reset link is invalid or has expired." });
    return;
  }
  user.passwordHash = await hashPassword(parsed.data.password);
  user.resetTokenHash = null;
  user.resetTokenExpiresAt = null;
  await user.save();
  // Sign out every existing session after a password change.
  await Session.deleteMany({ userId: user._id });
  response.json({ ok: true });
});
