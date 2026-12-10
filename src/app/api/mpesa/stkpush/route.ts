import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderRef, phone, amountKES } = body ?? {};

    if (!orderRef || !phone || typeof amountKES !== "number" || amountKES <= 0) {
      return NextResponse.json(
        { error: "Valid orderRef, phone, and positive amountKES are required." },
        { status: 400 }
      );
    }

    const darajaConfigured = Boolean(
      process.env.MPESA_CONSUMER_KEY &&
        process.env.MPESA_CONSUMER_SECRET &&
        process.env.MPESA_SHORTCODE &&
        process.env.MPESA_PASSKEY
    );

    if (!darajaConfigured) {
      return NextResponse.json(
        {
          status: "awaiting-daraja-credentials",
          message:
            "M-Pesa Daraja credentials are not yet configured in environment variables. Server-side verification will activate once merchant credentials are added.",
          orderRef,
          amountKES,
        },
        { status: 202 }
      );
    }

    // Production Safaricom Daraja STK Push call goes here after OAuth token exchange.
    return NextResponse.json({
      status: "initiated",
      orderRef,
      amountKES,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
