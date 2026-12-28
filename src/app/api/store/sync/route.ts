import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const ALLOWED_TABLES = new Set([
  "customers",
  "product_categories",
  "products",
  "service_categories",
  "services",
  "orders",
  "quotations",
  "service_requests",
  "delivery_notes",
  "customer_messages",
  "suppliers",
  "purchase_orders",
  "audit_logs",
  "promo_codes",
  "product_reviews",
  "ad_banners",
  "return_requests",
  "delivery_settings",
  "delivery_tariffs",
  "transport_providers",
  "delivery_records",
  "enquiries",
]);

export async function GET() {
  if (!supabaseAdmin) {
    return NextResponse.json({ connected: false });
  }

  try {
    const [
      customers,
      productCategories,
      products,
      serviceCategories,
      services,
      orders,
      quotations,
      serviceRequests,
      deliveryNotes,
      customerMessages,
      suppliers,
      purchaseOrders,
      auditLogs,
      promoCodes,
      productReviews,
      adBanners,
      returnRequests,
      deliverySettings,
      deliveryTariffs,
      transportProviders,
      deliveryRecords,
      enquiries,
    ] = await Promise.all([
      supabaseAdmin.from("customers").select("*"),
      supabaseAdmin.from("product_categories").select("*").order("sort_order"),
      supabaseAdmin.from("products").select("*"),
      supabaseAdmin.from("service_categories").select("*"),
      supabaseAdmin.from("services").select("*"),
      supabaseAdmin.from("orders").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("quotations").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("service_requests").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("delivery_notes").select("*").order("uploaded_at", { ascending: false }),
      supabaseAdmin.from("customer_messages").select("*").order("timestamp", { ascending: true }),
      supabaseAdmin.from("suppliers").select("*"),
      supabaseAdmin.from("purchase_orders").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("audit_logs").select("*").order("timestamp", { ascending: false }),
      supabaseAdmin.from("promo_codes").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("product_reviews").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("ad_banners").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("return_requests").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("delivery_settings").select("*"),
      supabaseAdmin.from("delivery_tariffs").select("*").order("sort_order"),
      supabaseAdmin.from("transport_providers").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("delivery_records").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("enquiries").select("*").order("created_at", { ascending: false }),
    ]);

    return NextResponse.json({
      connected: true,
      data: {
        customers: customers.data || [],
        productCategories: productCategories.data || [],
        products: products.data || [],
        serviceCategories: serviceCategories.data || [],
        services: services.data || [],
        orders: orders.data || [],
        quotations: quotations.data || [],
        serviceRequests: serviceRequests.data || [],
        deliveryNotes: deliveryNotes.data || [],
        customerMessages: customerMessages.data || [],
        suppliers: suppliers.data || [],
        purchaseOrders: purchaseOrders.data || [],
        auditLogs: auditLogs.data || [],
        promoCodes: promoCodes.data || [],
        productReviews: productReviews.data || [],
        adBanners: adBanners.data || [],
        returnRequests: returnRequests.data || [],
        deliverySettings: deliverySettings.data || [],
        deliveryTariffs: deliveryTariffs.data || [],
        transportProviders: transportProviders.data || [],
        deliveryRecords: deliveryRecords.data || [],
        enquiries: enquiries.data || [],
      },
    });
  } catch (err) {
    return NextResponse.json(
      { connected: false, error: String(err) },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!supabaseAdmin) {
    return NextResponse.json({ connected: false });
  }

  try {
    const { action, table, record, matchColumn, matchValue } = await req.json();
    if (!ALLOWED_TABLES.has(table)) {
      return NextResponse.json({ error: "Invalid table" }, { status: 400 });
    }

    const clientTable = supabaseAdmin.from(table) as unknown as {
      upsert: (val: unknown) => Promise<{ error: { message: string } | null }>;
      update: (val: unknown) => {
        eq: (col: string, val: unknown) => Promise<{ error: { message: string } | null }>;
      };
      delete: () => {
        eq: (col: string, val: unknown) => Promise<{ error: { message: string } | null }>;
      };
    };

    if (action === "upsert" && record) {
      // Ensure referenced category exists so legacy FK constraints never block product/service inserts
      if (table === "products" && record.category_slug) {
        await supabaseAdmin
          .from("product_categories")
          .upsert(
            {
              id: `cat-${String(record.category_slug)}`,
              slug: String(record.category_slug),
              name: String(record.category_name || record.category_slug),
              description: "",
              sort_order: 99,
              active: true,
            },
            { onConflict: "slug", ignoreDuplicates: true }
          );
      }
      if (table === "services" && record.category_slug) {
        await supabaseAdmin
          .from("service_categories")
          .upsert(
            {
              id: `scat-${String(record.category_slug)}`,
              slug: String(record.category_slug),
              name: String(record.category_name || record.category_slug),
              description: "",
            },
            { onConflict: "slug", ignoreDuplicates: true }
          );
      }

      const { error } = await clientTable.upsert(record);
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    if (action === "update" && record && matchColumn && matchValue !== undefined) {
      const { error } = await clientTable.update(record).eq(matchColumn, matchValue);
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    if (action === "delete" && matchColumn && matchValue !== undefined) {
      const { error } = await clientTable.delete().eq(matchColumn, matchValue);
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
