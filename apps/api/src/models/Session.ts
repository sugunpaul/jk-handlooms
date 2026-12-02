import { Schema, model } from "mongoose";

const sessionSchema = new Schema({
  // SHA-256 hash of the opaque token held in the browser's httpOnly cookie.
  tokenHash: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  // MongoDB's TTL monitor removes sessions once they expire.
  expiresAt: { type: Date, required: true, expires: 0 },
  createdAt: { type: Date, default: Date.now },
});

export const Session = model("Session", sessionSchema);
