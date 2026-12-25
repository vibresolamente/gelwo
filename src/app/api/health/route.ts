import { NextResponse } from "next/server";

export async function GET() {
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  return NextResponse.json({
    status: "ok",
    service: "GELWO Technologies Web & Store API",
    currency: "KES",
    integrations: {
      database: supabaseConfigured ? "supabase-configured" : "local-prototype",
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || null,
      mpesaDaraja:
        process.env.MPESA_CONSUMER_KEY && process.env.MPESA_SHORTCODE
          ? "configured"
          : "awaiting-credentials",
    },
    timestamp: new Date().toISOString(),
  });
}
