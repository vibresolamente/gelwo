import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const bucket = String(formData.get("bucket") || "product-media");
    const folder = String(formData.get("folder") || "uploads");

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (supabaseAdmin) {
      try {
        await supabaseAdmin.storage.createBucket(bucket, { public: true }).catch(() => {});
        const safeName = `${folder}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const { error } = await supabaseAdmin.storage
          .from(bucket)
          .upload(safeName, buffer, { contentType: file.type || "application/octet-stream", upsert: true });

        if (!error) {
          const { data } = supabaseAdmin.storage.from(bucket).getPublicUrl(safeName);
          return NextResponse.json({ ok: true, url: data.publicUrl, storage: "supabase" });
        }
      } catch {
        // fallback below
      }
    }

    const base64 = buffer.toString("base64");
    const dataUrl = `data:${file.type || "application/octet-stream"};base64,${base64}`;
    return NextResponse.json({ ok: true, url: dataUrl, storage: "inline-fallback" });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
