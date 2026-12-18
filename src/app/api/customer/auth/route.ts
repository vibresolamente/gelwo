import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const COOKIE_NAME = "gelwo_customer_session";

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(key), Buffer.from(derived));
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { mode, email, password, fullName, phone, accountType, organisation } = body;

    if (!email || !password) {
      return NextResponse.json({ ok: false, error: "Email and password required." }, { status: 400 });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    if (mode === "register") {
      const id = `cust-${Date.now()}`;
      const passwordHash = hashPassword(String(password));
      const profile = {
        id,
        accountType: accountType || "Personal",
        fullName: fullName || normalizedEmail.split("@")[0],
        organisation: accountType === "Company" ? organisation : undefined,
        email: normalizedEmail,
        phone: phone || "",
        createdAt: new Date().toISOString(),
      };

      if (supabaseAdmin) {
        await supabaseAdmin.from("customers").upsert({
          id: profile.id,
          account_type: profile.accountType,
          full_name: profile.fullName,
          organisation: profile.organisation || null,
          email: profile.email,
          phone: profile.phone,
          password_hash: passwordHash,
        });
      }

      const res = NextResponse.json({ ok: true, profile });
      res.cookies.set(COOKIE_NAME, id, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return res;
    }

    // Login mode
    if (supabaseAdmin) {
      const { data } = await supabaseAdmin
        .from("customers")
        .select("*")
        .eq("email", normalizedEmail)
        .maybeSingle();

      if (data && data.password_hash && !verifyPassword(String(password), data.password_hash)) {
        return NextResponse.json({ ok: false, error: "Incorrect password." }, { status: 401 });
      }

      if (data) {
        const profile = {
          id: data.id,
          accountType: data.account_type,
          fullName: data.full_name,
          organisation: data.organisation || undefined,
          email: data.email,
          phone: data.phone,
          createdAt: data.created_at,
        };
        const res = NextResponse.json({ ok: true, profile });
        res.cookies.set(COOKIE_NAME, data.id, {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: 60 * 60 * 24 * 7,
        });
        return res;
      }
    }

    const fallbackProfile = {
      id: `cust-${Date.now()}`,
      accountType: "Personal" as const,
      fullName: normalizedEmail.split("@")[0] || "GELWO Customer",
      email: normalizedEmail,
      phone: phone || "079-782-9911",
      createdAt: new Date().toISOString(),
    };
    const res = NextResponse.json({ ok: true, profile: fallbackProfile });
    res.cookies.set(COOKIE_NAME, fallbackProfile.id, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ ok: false, error: "Authentication failed." }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE_NAME);
  return res;
}
