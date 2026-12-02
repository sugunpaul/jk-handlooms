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
import { sendPasswordResetEmail } from "../lib/mailer.js";
import { Session } from "../models/Session.js";
import { User } from "../models/User.js";

const RESET_TTL_MS = 60 * 60 * 1000;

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
  if (user) {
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
