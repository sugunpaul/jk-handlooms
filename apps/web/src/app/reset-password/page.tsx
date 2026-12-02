import { pageMetadata } from "@/lib/seo";
import { ResetPasswordForm } from "./ResetPasswordForm";

export const metadata = pageMetadata({
  title: "Reset Password — JK Handlooms",
  description: "Set a new password for your JK Handlooms account.",
  ogDescription: "Securely reset your account password.",
  path: "/reset-password",
});

export default function Page() {
  return <ResetPasswordForm />;
}
