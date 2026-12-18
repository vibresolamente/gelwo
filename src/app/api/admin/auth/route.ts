import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "gelwo_admin_session";

function getSecret() {
  return process.env.ADMIN_PASSWORD || "Gelwo@2026#Kakamega!99";
}

function signToken(email: string): string {
  const payload = `${email}|${Date.now()}`;
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
  return Buffer.from(`${payload}|${sig}`).toString("base64");
}

function verifyToken(token: string): string | null {
  try {
    const decoded = Buffer.from(token, "base64").toString("utf8");
    const [email, ts, sig] = decoded.split("|");
    if (!email || !ts || !sig) return null;
    const expected = crypto
      .createHmac("sha256", getSecret())
      .update(`${email}|${ts}`)
      .digest("hex");
    if (crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return email;
    }
    return null;
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  const email = token ? verifyToken(token) : null;
  if (!email) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, email });
}

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const expectedEmail = (process.env.ADMIN_EMAIL || "admin@gelwotech.co.ke").toLowerCase();
    const expectedPass = getSecret();

    if (
      typeof email === "string" &&
      typeof password === "string" &&
      email.trim().toLowerCase() === expectedEmail &&
      password === expectedPass
    ) {
      const res = NextResponse.json({ ok: true, email: expectedEmail });
      res.cookies.set(COOKIE_NAME, signToken(expectedEmail), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 8,
      });
      return res;
    }

    return NextResponse.json(
      { ok: false, error: "Invalid administrator email or password." },
      { status: 401 }
    );
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE_NAME);
  return res;
}
