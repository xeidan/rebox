function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://rebox.ng"
).replace(/\/$/, "");

const LOGO_URL =
  "https://dahlqmbcazlotvybyykx.supabase.co/storage/v1/object/public/branding/rebox-logo.png";

function emailLayout(content: string) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>REBOX</title>
</head>
<body style="margin:0;padding:0;background:#f5f4f8;font-family:Arial,Helvetica,sans-serif;color:#211832;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f5f4f8;padding:36px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:580px;background:#ffffff;border:1px solid #ebe7f1;border-radius:18px;overflow:hidden;">
          <tr>
            <td style="padding:26px 32px;background:#ffffff;border-bottom:1px solid #f0edf5;">
              <img src="${LOGO_URL}" width="132" alt="REBOX" style="display:block;width:132px;height:auto;border:0;">
            </td>
          </tr>
          <tr>
            <td style="padding:38px 32px 34px;">
              ${content}
            </td>
          </tr>
          <tr>
            <td style="padding:22px 32px;background:#faf9fc;border-top:1px solid #eeeaf4;">
              <p style="margin:0;color:#777184;font-size:12px;line-height:1.7;">
                REBOX — Better devices. Better decisions.<br>
                This is an automated message. Please do not reply directly.
              </p>
              <p style="margin:12px 0 0;font-size:12px;">
                <a href="${SITE_URL}" style="color:#6b50c9;text-decoration:none;">Visit REBOX</a>
              </p>
            </td>
          </tr>
        </table>
        <p style="margin:18px 0 0;color:#a09aaa;font-size:11px;">
          © ${new Date().getFullYear()} REBOX. All rights reserved.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function emailButton(label: string, url: string) {
  return `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:28px;">
    <tr>
      <td bgcolor="#6b50c9" style="border-radius:10px;">
        <a href="${escapeHtml(url)}" style="display:inline-block;padding:15px 24px;color:#ffffff;font-size:14px;font-weight:bold;text-decoration:none;border-radius:10px;">
          ${escapeHtml(label)}
        </a>
      </td>
    </tr>
  </table>`;
}

export function welcomeEmail(name: string) {
  const safeName = escapeHtml(name.trim() || "there");

  return {
    subject: "Welcome to REBOX",
    html: emailLayout(`
      <p style="margin:0 0 12px;color:#6b50c9;font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;">
        WELCOME ABOARD
      </p>
      <h1 style="margin:0 0 18px;color:#211832;font-size:29px;line-height:1.25;letter-spacing:-0.7px;">
        Welcome to REBOX, ${safeName}.
      </h1>
      <p style="margin:0;color:#6f6a7a;font-size:15px;line-height:1.8;">
        Your account is ready. You can now explore devices, manage your account and keep track of your orders in one place.
      </p>
      ${emailButton("Explore REBOX", SITE_URL + "/account")}
      <p style="margin:30px 0 0;color:#898394;font-size:13px;line-height:1.7;">
        Thank you for joining us. We are glad to have you here.
      </p>
    `),
    text: `Welcome to REBOX, ${name || "there"}. Your account is ready. Visit ${SITE_URL}/account`,
  };
}
