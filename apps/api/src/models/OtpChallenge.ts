import { Schema, model } from "mongoose";

/** A pending mobile-number verification. Only a hash of the code is stored. */
const otpChallengeSchema = new Schema(
  {
    phone: { type: String, required: true, unique: true },
    codeHash: { type: String, required: true },
    attempts: { type: Number, default: 0 },
    sentAt: { type: Date, required: true },
    // MongoDB removes the document automatically once this time passes.
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true },
);

export const OtpChallenge = model("OtpChallenge", otpChallengeSchema);
