import "server-only";
import { resend, emailSender } from "@/lib/email/resend";

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: SendEmailInput) {
  const { data, error } = await resend.emails.send({
    from: emailSender,
    to,
    subject,
    html,
    ...(text ? { text } : {}),
  });

  if (error) {
    console.error("REBOX email delivery failed:", error.message);
    throw new Error("Email delivery failed.");
  }

  return data;
}
