import { Schema, model } from "mongoose";

const userSchema = new Schema(
  {
    // Email accounts have an email + password; mobile (OTP) accounts may have neither.
    // `sparse` lets many users have no email/phone while keeping set values unique.
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true, default: undefined },
    passwordHash: { type: String, default: null },
    // Customer profile fields.
    fullName: { type: String, default: "", trim: true },
    // E.164 format, e.g. +919876543210.
    phone: { type: String, unique: true, sparse: true, default: undefined },
    phoneVerifiedAt: { type: Date, default: null },
    avatarUrl: { type: String, default: null },
    // Password recovery: only a SHA-256 hash of the emailed token is stored.
    resetTokenHash: { type: String, default: null, index: true },
    resetTokenExpiresAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export const User = model("User", userSchema);
