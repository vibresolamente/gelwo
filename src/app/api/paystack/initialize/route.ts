import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        error: "PAYSTACK_SECRET_KEY is not configured in Vercel Environment Variables.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const email = String(body.email || "").trim();
    const amountKES = Number(body.amountKES);
    const reference = String(body.reference || `GLW-PAY-${Date.now()}`).trim();
    const callbackUrl = body.callbackUrl
      ? String(body.callbackUrl)
      : `${req.nextUrl.origin}/products/checkout?paystack_ref=${encodeURIComponent(reference)}`;

    if (!email || !Number.isFinite(amountKES) || amountKES <= 0) {
      return NextResponse.json(
        { ok: false, error: "Valid email and positive KSh amount are required." },
        { status: 400 }
      );
    }

    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount: Math.round(amountKES * 100), // Paystack expects smallest currency unit (cents)
        currency: "KES",
        reference,
        callback_url: callbackUrl,
        channels: ["mobile_money", "card", "bank"],
        metadata: {
          order_ref: reference,
          customer_name: body.fullName || "",
          phone: body.phone || "",
        },
      }),
    });

    const data = await res.json();
    if (!res.ok || !data?.status || !data?.data?.authorization_url) {
      return NextResponse.json(
        { ok: false, error: data?.message || `Paystack error ${res.status}` },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      authorizationUrl: data.data.authorization_url,
      reference: data.data.reference,
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
