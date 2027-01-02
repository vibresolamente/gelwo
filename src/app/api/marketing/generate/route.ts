import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { COMPANY } from "@/data/company";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { ok: false, error: "GEMINI_API_KEY is not configured." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const objective = String(body.objective || "Brand awareness");
    const targetAudience = String(body.targetAudience || "Kakamega & Kenyan Businesses");
    const itemName = String(body.itemName || COMPANY.name);
    const itemDetails = String(body.itemDetails || "");
    const platforms: string[] = Array.isArray(body.platforms) && body.platforms.length > 0
      ? body.platforms
      : ["instagram", "facebook", "whatsapp", "linkedin", "tiktok"];

    // Pull live products & services context from Supabase so AI never invents prices
    let liveContext = "";
    if (supabaseAdmin) {
      const [prods, srvs] = await Promise.all([
        supabaseAdmin.from("products").select("name,price_kes,stock_quantity,brand").limit(20),
        supabaseAdmin.from("services").select("title,category_name,engagement_model").limit(20),
      ]);
      const pList = (prods.data || [])
        .map((p) => `${p.name} (${p.price_kes ? `KSh ${p.price_kes}` : "Quote"}, Stock: ${p.stock_quantity ?? 0})`)
        .join(", ");
      const sList = (srvs.data || [])
        .map((s) => `${s.title} (${s.engagement_model || "Quote"})`)
        .join(", ");
      liveContext = `Verified Products: ${pList || "None listed"}\nVerified Services: ${sList || "None listed"}`;
    }

    const prompt = `You are the AI Marketing Department for ${COMPANY.name} ("${COMPANY.tagline}"), based in Kakamega County, Kenya.
Contact: ${COMPANY.contact.primaryPhone} / WhatsApp ${COMPANY.contact.whatsappDisplay} | Website: https://gelwohq.co.ke
${liveContext}

Create ONE unique marketing post draft for EACH of these platforms: ${platforms.join(", ")}.
Campaign focus: ${itemName}
Extra verified details: ${itemDetails || "Use only verified facts above."}
Objective: ${objective}
Target Audience: ${targetAudience}

STRICT RULES:
- NEVER invent product prices, discounts, certifications, testimonials, or stock counts.
- If a price is not listed above, invite customers to request a quote instead of guessing.
- Tailor tone & format to each platform (e.g. concise for WhatsApp status, script hook for TikTok, professional for LinkedIn, engaging for Instagram/Facebook).
- Return ONLY valid JSON array with this exact shape:
[
  {
    "platform": "instagram",
    "contentType": "post",
    "title": "Short title",
    "caption": "Ready-to-publish copy",
    "hashtags": "#GELWOTechnologies #Kakamega ...",
    "cta": "Call to action",
    "visualPrompt": "Brief poster/graphic design instruction using purple, blue, green, white brand accents"
  }
]`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1600,
          },
        }),
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: `Gemini error ${res.status}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const raw: string = data?.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    const items = jsonMatch ? JSON.parse(jsonMatch[0]) : [];

    return NextResponse.json({ ok: true, items });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
