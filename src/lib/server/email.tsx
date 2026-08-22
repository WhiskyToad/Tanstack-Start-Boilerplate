import { render } from "@react-email/render";
import { Resend } from "resend";

import { assertProductionEmailEnv, serverEnv } from "~/lib/server/env";

type AuthEmailKind = "verification" | "password-reset";

export function getAuthEmailContent(kind: AuthEmailKind) {
  return kind === "verification"
    ? {
        heading: "Verify your email",
        copy: "Confirm your email address to finish setting up your TanStarter account.",
        action: "Verify email",
      }
    : {
        heading: "Reset your password",
        copy: "Use the secure link below to choose a new password for your account.",
        action: "Reset password",
      };
}

function AuthEmail({ kind, url }: { kind: AuthEmailKind; url: string }) {
  const { heading, copy, action } = getAuthEmailContent(kind);

  return (
    <html lang="en">
      <body style={{ background: "#f5f5f5", fontFamily: "Arial, sans-serif", margin: 0 }}>
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: 12,
            margin: "40px auto",
            maxWidth: 520,
            padding: 32,
          }}
        >
          <div style={{ color: "#4f46e5", fontSize: 14, fontWeight: 700 }}>
            TanStarter
          </div>
          <h1 style={{ color: "#171717", fontSize: 26, margin: "20px 0 12px" }}>
            {heading}
          </h1>
          <p style={{ color: "#525252", fontSize: 16, lineHeight: 1.6 }}>{copy}</p>
          <a
            href={url}
            style={{
              background: "#4f46e5",
              borderRadius: 8,
              color: "#ffffff",
              display: "inline-block",
              fontSize: 14,
              fontWeight: 700,
              margin: "16px 0",
              padding: "12px 18px",
              textDecoration: "none",
            }}
          >
            {action}
          </a>
          <p style={{ color: "#737373", fontSize: 13, lineHeight: 1.5 }}>
            If you did not request this, you can safely ignore this email.
          </p>
        </div>
      </body>
    </html>
  );
}

export async function sendAuthEmail(input: {
  kind: AuthEmailKind;
  to: string;
  url: string;
}) {
  assertProductionEmailEnv(serverEnv);

  if (!serverEnv.RESEND_API_KEY) {
    console.info("[auth-email:development]", {
      kind: input.kind,
      to: input.to,
      previewUrl: input.url,
    });
    return;
  }

  const resend = new Resend(serverEnv.RESEND_API_KEY);
  const html = await render(<AuthEmail kind={input.kind} url={input.url} />);
  const subject =
    input.kind === "verification" ? "Verify your email" : "Reset your password";
  const { error } = await resend.emails.send({
    from: serverEnv.EMAIL_FROM,
    to: input.to,
    subject,
    html,
  });

  if (error) throw new Error(`Unable to send authentication email: ${error.message}`);
}
