/**
 * OTP delivery.
 *
 * TESTING ONLY: while `OTP_TEST_MODE` is on (the default), no SMS is sent and the
 * code is returned to the client so the flow can be tested without an SMS gateway.
 * Anyone who can call the API can then sign in as any mobile number, so turn it off
 * (`OTP_TEST_MODE=false`) and implement `sendOtpSms` before going live.
 */
export const otpTestMode = () => process.env.OTP_TEST_MODE !== "false";

export async function sendOtpSms(phone: string, code: string): Promise<void> {
  if (otpTestMode()) {
    console.log(`[otp:test-mode] ${phone} → ${code}`);
    return;
  }
  // Integrate an SMS provider here (e.g. MSG91, Twilio, AWS SNS) using `phone` and `code`.
  throw new Error("SMS delivery is not configured. Set OTP_TEST_MODE=true or implement sendOtpSms.");
}
