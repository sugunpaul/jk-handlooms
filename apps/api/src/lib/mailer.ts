/**
 * Delivers password-reset links.
 *
 * No email provider is configured yet, so the link is written to the server log.
 * Plug a transactional email service in here before going live.
 */
export async function sendPasswordResetEmail(email: string, resetUrl: string): Promise<void> {
  console.info(`[mailer] Password reset requested for ${email}. Reset link: ${resetUrl}`);
}
