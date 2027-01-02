import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const platform = String(body.platform || "").toLowerCase();
    const caption = String(body.caption || "").trim();
    const hashtags = String(body.hashtags || "").trim();
    const cta = String(body.cta || "").trim();
    const imageUrl = body.imageUrl ? String(body.imageUrl).trim() : "";
    const paused = Boolean(body.paused);

    if (paused) {
      return NextResponse.json(
        { ok: false, error: "Publishing is blocked because Emergency Pause is active." },
        { status: 409 }
      );
    }

    if (!caption) {
      return NextResponse.json({ ok: false, error: "Caption is required." }, { status: 400 });
    }

    const fullText = [caption, cta, hashtags].filter(Boolean).join("\n\n");

    // 1. Facebook Page (Meta Graph API)
    if (platform === "facebook") {
      const pageId = process.env.META_PAGE_ID;
      const accessToken = process.env.META_PAGE_ACCESS_TOKEN;
      if (!pageId || !accessToken) {
        return NextResponse.json(
          {
            ok: false,
            configured: false,
            error: "Missing META_PAGE_ID or META_PAGE_ACCESS_TOKEN in Vercel Environment Variables.",
          },
          { status: 503 }
        );
      }

      const endpoint = imageUrl
        ? `https://graph.facebook.com/v20.0/${pageId}/photos`
        : `https://graph.facebook.com/v20.0/${pageId}/feed`;
      const payload = imageUrl
        ? { url: imageUrl, caption: fullText, access_token: accessToken }
        : { message: fullText, access_token: accessToken };

      const fbRes = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const fbData = await fbRes.json();
      if (!fbRes.ok) {
        return NextResponse.json(
          { ok: false, error: fbData?.error?.message || `Facebook API error ${fbRes.status}` },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true, externalId: fbData.id || fbData.post_id });
    }

    // 2. Instagram Business (Meta Graph API)
    if (platform === "instagram") {
      const igUserId = process.env.META_IG_USER_ID;
      const accessToken = process.env.META_PAGE_ACCESS_TOKEN;
      if (!igUserId || !accessToken) {
        return NextResponse.json(
          {
            ok: false,
            configured: false,
            error: "Missing META_IG_USER_ID or META_PAGE_ACCESS_TOKEN in Vercel Environment Variables.",
          },
          { status: 503 }
        );
      }
      if (!imageUrl) {
        return NextResponse.json(
          {
            ok: false,
            error: "Instagram publishing requires a public imageUrl. Upload a poster first.",
          },
          { status: 400 }
        );
      }

      const createRes = await fetch(`https://graph.facebook.com/v20.0/${igUserId}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_url: imageUrl,
          caption: fullText,
          access_token: accessToken,
        }),
      });
      const createData = await createRes.json();
      if (!createRes.ok || !createData?.id) {
        return NextResponse.json(
          { ok: false, error: createData?.error?.message || "Instagram media creation failed." },
          { status: 502 }
        );
      }

      const pubRes = await fetch(`https://graph.facebook.com/v20.0/${igUserId}/media_publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creation_id: createData.id,
          access_token: accessToken,
        }),
      });
      const pubData = await pubRes.json();
      if (!pubRes.ok) {
        return NextResponse.json(
          { ok: false, error: pubData?.error?.message || "Instagram publish failed." },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true, externalId: pubData.id });
    }

    // 3. LinkedIn (UGC Posts API)
    if (platform === "linkedin") {
      const liToken = process.env.LINKEDIN_ACCESS_TOKEN;
      const liAuthorUrn = process.env.LINKEDIN_AUTHOR_URN; // e.g. urn:li:organization:12345
      if (!liToken || !liAuthorUrn) {
        return NextResponse.json(
          {
            ok: false,
            configured: false,
            error: "Missing LINKEDIN_ACCESS_TOKEN or LINKEDIN_AUTHOR_URN in Vercel Environment Variables.",
          },
          { status: 503 }
        );
      }

      const liRes = await fetch("https://api.linkedin.com/v2/ugcPosts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${liToken}`,
          "X-Restli-Protocol-Version": "2.0.0",
        },
        body: JSON.stringify({
          author: liAuthorUrn,
          lifecycleState: "PUBLISHED",
          specificContent: {
            "com.linkedin.ugc.ShareContent": {
              shareCommentary: { text: fullText },
              shareMediaCategory: "NONE",
            },
          },
          visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" },
        }),
      });
      const liData = await liRes.json().catch(() => ({}));
      if (!liRes.ok) {
        return NextResponse.json(
          { ok: false, error: liData?.message || `LinkedIn API error ${liRes.status}` },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true, externalId: liData?.id || "linkedin-published" });
    }

    // 4. WhatsApp Business Cloud API (Approved Templates Only)
    if (platform === "whatsapp") {
      const waToken = process.env.WHATSAPP_ACCESS_TOKEN;
      const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
      if (!waToken || !waPhoneId) {
        return NextResponse.json(
          {
            ok: false,
            configured: false,
            error:
              "WhatsApp Status cannot be auto-posted via official API. For WhatsApp Business messaging, add WHATSAPP_ACCESS_TOKEN & WHATSAPP_PHONE_NUMBER_ID in Vercel.",
          },
          { status: 503 }
        );
      }
      const recipient = String(body.whatsappRecipient || "").trim();
      if (!recipient) {
        return NextResponse.json(
          { ok: false, error: "Recipient phone number (e.g. 2547XXXXXXXX) is required." },
          { status: 400 }
        );
      }
      const waRes = await fetch(`https://graph.facebook.com/v20.0/${waPhoneId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${waToken}`,
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: recipient,
          type: "text",
          text: { body: fullText },
        }),
      });
      const waData = await waRes.json();
      if (!waRes.ok) {
        return NextResponse.json(
          { ok: false, error: waData?.error?.message || `WhatsApp API error ${waRes.status}` },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true, externalId: waData?.messages?.[0]?.id });
    }

    // 5. TikTok (Content Posting API)
    if (platform === "tiktok") {
      return NextResponse.json(
        {
          ok: false,
          configured: false,
          error:
            "TikTok public auto-posting requires an approved TikTok Content Posting API OAuth app & video file. Use Copy Post for manual upload until approved.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({ ok: false, error: "Unsupported platform." }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
