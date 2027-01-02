import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json(
      { ok: false, error: "PAYSTACK_SECRET_KEY is not configured." },
      { status: 503 }
    );
  }

  const reference = req.nextUrl.searchParams.get("reference") || "";
  if (!reference) {
    return NextResponse.json({ ok: false, error: "Missing payment reference." }, { status: 400 });
  }

  try {
    const res = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${secretKey}`,
        },
        cache: "no-store",
      }
    );

    const data = await res.json();
    if (!res.ok || !data?.status) {
      return NextResponse.json(
        { ok: false, error: data?.message || "Payment verification failed." },
        { status: 502 }
      );
    }

    const txStatus = data?.data?.status;
    if (txStatus === "success" && supabaseAdmin) {
      await supabaseAdmin
        .from("orders")
        .update({ status: "Payment confirmed" })
        .eq("order_ref", reference);
    }

    return NextResponse.json({
      ok: true,
      paid: txStatus === "success",
      status: txStatus,
      amountKES: typeof data?.data?.amount === "number" ? data.data.amount / 100 : null,
      reference,
      channel: data?.data?.channel || null,
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
