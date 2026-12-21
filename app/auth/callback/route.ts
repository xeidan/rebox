import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { sendEmail } from "@/lib/email/send-email";
import { welcomeEmail } from "@/lib/email/templates";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next");

  const destination =
    next === "/reset-password" ? "/reset-password" : "/account";

  if (!code) {
    return NextResponse.redirect(
      new URL("/login?error=confirmation_failed", request.url)
    );
  }

  const supabase = await createClient();

  const { data, error } =
    await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    console.error("REBOX auth callback failed:", error?.message);

    return NextResponse.redirect(
      new URL("/login?error=confirmation_failed", request.url)
    );
  }

  const user = data.user;

  // Password recovery must not trigger a welcome email.
  if (destination === "/reset-password") {
    return NextResponse.redirect(new URL(destination, request.url));
  }

  try {
    if (!user.email) {
      throw new Error("Confirmed user has no email address.");
    }

    const claimedAt = new Date().toISOString();

    const { data: claimedProfile, error: claimError } =
      await supabaseAdmin
        .from("users")
        .update({ welcome_email_sent_at: claimedAt })
        .eq("auth_user_id", user.id)
        .is("welcome_email_sent_at", null)
        .select("id, full_name")
        .maybeSingle();

    if (claimError) throw claimError;

    if (claimedProfile) {
      const metadata = user.user_metadata || {};

      const metadataName = [
        metadata.first_name,
        metadata.last_name,
      ]
        .filter(
          (part): part is string =>
            typeof part === "string" && part.trim().length > 0
        )
        .join(" ");

      const customerName =
        claimedProfile.full_name?.trim() || metadataName || "there";

      try {
        const email = welcomeEmail(customerName);

        await sendEmail({
          to: user.email,
          subject: email.subject,
          html: email.html,
          text: email.text,
        });

        console.info("REBOX welcome email sent:", user.id);
      } catch (deliveryError) {
        console.error("REBOX welcome email delivery failed:", deliveryError);

        const { error: resetError } = await supabaseAdmin
          .from("users")
          .update({ welcome_email_sent_at: null })
          .eq("auth_user_id", user.id)
          .eq("welcome_email_sent_at", claimedAt);

        if (resetError) {
          console.error(
            "REBOX welcome email retry reset failed:",
            resetError.message
          );
        }
      }
    }
  } catch (emailError) {
    console.error("REBOX welcome email processing failed:", emailError);
  }

  return NextResponse.redirect(new URL("/account", request.url));
}
