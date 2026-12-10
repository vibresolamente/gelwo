import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const expectedEmail = (process.env.ADMIN_EMAIL || "admin@gelwotech.co.ke").toLowerCase();
    const expectedPass = process.env.ADMIN_PASSWORD || "Gelwo@2026#Kakamega!99";

    if (
      typeof email === "string" &&
      typeof password === "string" &&
      email.trim().toLowerCase() === expectedEmail &&
      password === expectedPass
    ) {
      return NextResponse.json({ ok: true, email: expectedEmail });
    }

    return NextResponse.json(
      { ok: false, error: "Invalid administrator email or password." },
      { status: 401 }
    );
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
}
