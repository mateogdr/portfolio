import { Resend } from "resend";
import { NextResponse } from "next/server";
import { escapeHtml } from "@/lib/escape-html";
import { createRateLimiter } from "@/lib/rate-limit";

const resend = new Resend(process.env.RESEND_API_KEY);

const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 5000;
// Simple format check: no whitespace, angle brackets, quotes or extra @, one dot in the domain.
const EMAIL_PATTERN = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// Per visitor: a few messages are fine, a flood is not.
const perIpLimiter = createRateLimiter([
  { limit: 3, ms: 10 * MINUTE },
  { limit: 10, ms: DAY },
]);
// Across all visitors: protects the Resend quota if many IPs are used.
const globalLimiter = createRateLimiter([{ limit: 50, ms: HOUR }]);

function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return (
    forwarded?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

function tooManyRequests() {
  return NextResponse.json(
    { error: "Too many messages, please try again later" },
    { status: 429 },
  );
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const message =
      typeof body?.message === "string" ? body.message.trim() : "";

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    if (
      name.length > MAX_NAME_LENGTH ||
      email.length > MAX_EMAIL_LENGTH ||
      message.length > MAX_MESSAGE_LENGTH
    ) {
      return NextResponse.json(
        { error: "One or more fields are too long" },
        { status: 400 },
      );
    }

    if (!EMAIL_PATTERN.test(email)) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 },
      );
    }

    if (!perIpLimiter(getClientIp(req))) {
      return tooManyRequests();
    }
    if (!globalLimiter("global")) {
      return tooManyRequests();
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message);

    const { error } = await resend.emails.send({
      from: "Portfolio Contact <onboarding@resend.dev>",
      to: ["mategdr@gmail.com"],
      replyTo: email,
      subject: `Portfolio message from ${name.replace(/[\r\n]+/g, " ")}`,
      html: `
        <div style="font-family: -apple-system, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #fafafa; border-radius: 12px; border: 1px solid #e5e5e5;">
          <h2 style="margin: 0 0 20px; font-size: 18px; color: #111;">New message from your portfolio</h2>

          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e5e5; width: 80px; color: #737373; font-size: 13px;">Name</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e5e5; color: #111; font-size: 13px; font-weight: 500;">${safeName}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e5e5; color: #737373; font-size: 13px;">Email</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e5e5; font-size: 13px;">
                <a href="mailto:${safeEmail}" style="color: #111; text-decoration: underline;">${safeEmail}</a>
              </td>
            </tr>
          </table>

          <div style="margin-top: 20px;">
            <p style="margin: 0 0 8px; color: #737373; font-size: 13px;">Message</p>
            <div style="background: white; border: 1px solid #e5e5e5; border-radius: 8px; padding: 14px; font-size: 14px; color: #262626; line-height: 1.6; white-space: pre-wrap;">${safeMessage}</div>
          </div>

          <p style="margin: 20px 0 0; font-size: 12px; color: #a3a3a3;">
            Sent via mateogdr.dev · Reply directly to this email to respond to ${safeName}
          </p>
        </div>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json(
        { error: "Failed to send email" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Contact API error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
