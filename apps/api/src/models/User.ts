import { Schema, model } from "mongoose";

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    // Customer profile fields.
    fullName: { type: String, default: "", trim: true },
    phone: { type: String, default: null },
    avatarUrl: { type: String, default: null },
    // Password recovery: only a SHA-256 hash of the emailed token is stored.
    resetTokenHash: { type: String, default: null, index: true },
    resetTokenExpiresAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export const User = model("User", userSchema);
