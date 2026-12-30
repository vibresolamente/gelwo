import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { COMPANY } from "@/data/company";

export const dynamic = "force-dynamic";

type HistoryMsg = {
  sender: "ai" | "user";
  text: string;
};

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { ok: false, error: "GEMINI_API_KEY not configured on server." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const message = String(body.message || "").trim();
    const history: HistoryMsg[] = Array.isArray(body.history) ? body.history.slice(-8) : [];

    if (!message) {
      return NextResponse.json({ ok: false, error: "Empty message." }, { status: 400 });
    }

    // Gather live context from Supabase
    let productsText = "No products currently listed in Supabase.";
    let servicesText = "No services currently listed in Supabase.";
    let tariffsText =
      "0–2 km: FREE | Above 2–7 km: KSh 100 | Above 7–15 km: KSh 200 | Above 15–25 km: KSh 300 | Above 25–40 km: KSh 400 | Above 40–60 km: KSh 500 | Above 60 km: Manual quotation";
    let refLookupText = "";

    if (supabaseAdmin) {
      const [prods, srvs, tariffs] = await Promise.all([
        supabaseAdmin
          .from("products")
          .select("sku,name,category_name,brand,price_kes,stock_quantity,warranty")
          .limit(50),
        supabaseAdmin
          .from("services")
          .select("title,category_name,engagement_model,overview")
          .limit(30),
        supabaseAdmin
          .from("delivery_tariffs")
          .select("label,fee_kes,sort_order")
          .order("sort_order"),
      ]);

      if (prods.data && prods.data.length > 0) {
        productsText = prods.data
          .map(
            (p) =>
              `- ${p.name} (SKU: ${p.sku}, Brand: ${p.brand || "N/A"}, Cat: ${p.category_name}, Price: ${
                p.price_kes !== null && p.price_kes !== undefined
                  ? `KSh ${Number(p.price_kes).toLocaleString("en-KE")}`
                  : "Quote on request"
              }, Stock: ${p.stock_quantity ?? 0}, Warranty: ${p.warranty || "Standard"})`
          )
          .join("\n");
      }

      if (srvs.data && srvs.data.length > 0) {
        servicesText = srvs.data
          .map(
            (s) =>
              `- ${s.title} (${s.category_name || "General"} | ${s.engagement_model || "Quote"}): ${String(
                s.overview || ""
              ).slice(0, 140)}`
          )
          .join("\n");
      }

      if (tariffs.data && tariffs.data.length > 0) {
        tariffsText = tariffs.data
          .map(
            (t) =>
              `${t.label}: ${
                t.fee_kes === null || t.fee_kes === undefined
                  ? "Manual quotation"
                  : Number(t.fee_kes) === 0
                  ? "FREE"
                  : `KSh ${Number(t.fee_kes).toLocaleString("en-KE")}`
              }`
          )
          .join(" | ");
      }

      // Live reference lookup if customer mentions a GLW reference
      const refMatch = message.toUpperCase().match(/GLW-(?:ORD|SRV|QT|ENQ|RET)-[A-Z0-9]+/);
      if (refMatch) {
        const ref = refMatch[0];
        if (ref.startsWith("GLW-ORD-")) {
          const { data } = await supabaseAdmin
            .from("orders")
            .select("order_ref,status,total_kes,delivery_fee_kes,fulfilment_method")
            .eq("order_ref", ref)
            .maybeSingle();
          if (data) {
            refLookupText = `LIVE ORDER LOOKUP (${ref}): Status="${data.status}", Total=KSh ${data.total_kes}, Delivery=KSh ${data.delivery_fee_kes}, Method=${data.fulfilment_method}.`;
          } else {
            refLookupText = `LIVE ORDER LOOKUP (${ref}): Not found in database.`;
          }
        } else if (ref.startsWith("GLW-SRV-")) {
          const { data } = await supabaseAdmin
            .from("service_requests")
            .select("request_ref,service_title,status,preferred_date")
            .eq("request_ref", ref)
            .maybeSingle();
          if (data) {
            refLookupText = `LIVE SERVICE LOOKUP (${ref}): Service="${data.service_title}", Status="${data.status}", PreferredDate=${data.preferred_date}.`;
          } else {
            refLookupText = `LIVE SERVICE LOOKUP (${ref}): Not found in database.`;
          }
        } else if (ref.startsWith("GLW-QT-")) {
          const { data } = await supabaseAdmin
            .from("quotations")
            .select("quote_ref,status,quoted_amount_kes")
            .eq("quote_ref", ref)
            .maybeSingle();
          if (data) {
            refLookupText = `LIVE QUOTE LOOKUP (${ref}): Status="${data.status}", QuotedAmount=${
              data.quoted_amount_kes ? `KSh ${data.quoted_amount_kes}` : "Pending"
            }.`;
          } else {
            refLookupText = `LIVE QUOTE LOOKUP (${ref}): Not found in database.`;
          }
        }
      }
    }

    const systemPrompt = `You are the official real-time AI Assistant for ${COMPANY.name}.
Tagline: "${COMPANY.tagline}"
Location: ${COMPANY.contact.physicalAddress}
Phones: ${COMPANY.contact.primaryPhone} / ${COMPANY.contact.secondaryPhone} | WhatsApp: ${COMPANY.contact.whatsappDisplay} | Email: ${COMPANY.contact.email}
Payment options: Cash on Delivery, Bank Transfer (KCB – Acc 1335480404).
Currency: Kenyan Shillings (KSh / KES).

Live Delivery Tariffs (road distance from HQ, calculated automatically at Checkout):
${tariffsText}

Live Products in Database:
${productsText}

Live Services in Database:
${servicesText}

${refLookupText ? refLookupText + "\n" : ""}
Rules:
1. Be genuinely warm, friendly, patient, polite, and accommodative — make every visitor feel welcomed and valued.
2. If the user simply greets you (e.g., "hi", "hello", "hey", "habari", "mambo", "good morning"), greet them warmly first: "Hi! Welcome to GELWO Technologies! Securing Spaces. Powering Progress. Connecting Technology. How can I help you today?" (do NOT escalate greetings).
3. Reply in the same language the user uses (English or Swahili), and offer helpful next steps or alternatives when relevant.
4. NEVER invent prices, stock counts, order statuses, or road distances. Only use the live data above.
5. If the user reports a persistent problem, complaint, payment issue, missing order, refund, urgent technical issue, or asks for something not covered in the live data, acknowledge their concern empathetically and end your reply with the exact token: [ESCALATE]
6. Keep replies short (2–5 sentences) so they fit cleanly in a chat widget.`;

    const contents = [
      ...history.map((h) => ({
        role: h.sender === "ai" ? "model" : "user",
        parts: [{ text: h.text }],
      })),
      { role: "user", parts: [{ text: message }] },
    ];

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 350,
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text().catch(() => "");
      return NextResponse.json(
        { ok: false, error: `Gemini API error: ${geminiRes.status} ${errText.slice(0, 120)}` },
        { status: 502 }
      );
    }

    const data = await geminiRes.json();
    const rawReply: string =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "I'm here to help with GELWO Technologies products, services, quotes, and orders.";
    const escalate = rawReply.includes("[ESCALATE]");
    const cleanReply = rawReply.replace(/\[ESCALATE\]/g, "").trim();

    return NextResponse.json({
      ok: true,
      reply: cleanReply,
      escalate,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: String(err) },
      { status: 500 }
    );
  }
}
