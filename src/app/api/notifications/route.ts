import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { channel, to, subject, message, eventType } = await req.json();
    if (!to || !message) {
      return NextResponse.json({ ok: false, error: "Recipient and message required" }, { status: 400 });
    }

    // Optional Resend email integration when RESEND_API_KEY is configured
    if (channel === "email" && process.env.RESEND_API_KEY) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "GELWO Technologies <onboarding@resend.dev>",
          to: [to],
          subject: subject || "GELWO Technologies Update",
          text: message,
        }),
      }).catch(() => {});
    }

    return NextResponse.json({
      ok: true,
      eventType: eventType || "notification",
      channel: channel || "email",
      to,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
