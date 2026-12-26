import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const fromLat = Number(body.fromLat);
    const fromLng = Number(body.fromLng);
    const toLat = Number(body.toLat);
    const toLng = Number(body.toLng);

    if (
      !Number.isFinite(fromLat) ||
      !Number.isFinite(fromLng) ||
      !Number.isFinite(toLat) ||
      !Number.isFinite(toLng)
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: "Invalid coordinates provided. Manual quotation required.",
        },
        { status: 400 }
      );
    }

    // Call OSRM public driving router for actual ROAD distance (never straight-line)
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=false`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    try {
      const res = await fetch(osrmUrl, {
        signal: controller.signal,
        headers: { "User-Agent": "GELWO-Technologies-Delivery-Router/1.0" },
        cache: "no-store",
      });
      clearTimeout(timeout);

      if (!res.ok) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Road-routing service is temporarily unavailable. Manual quotation required.",
          },
          { status: 502 }
        );
      }

      const data = await res.json();
      const route = data?.routes?.[0];
      if (!route || typeof route.distance !== "number") {
        return NextResponse.json(
          {
            ok: false,
            error:
              "No drivable road route found between HQ and destination. Manual quotation required.",
          },
          { status: 404 }
        );
      }

      const distanceKm = Number((route.distance / 1000).toFixed(2));
      const durationMinutes =
        typeof route.duration === "number"
          ? Math.max(1, Math.round(route.duration / 60))
          : null;

      return NextResponse.json({
        ok: true,
        distanceKm,
        durationMinutes,
        provider: "OSRM Road Routing",
      });
    } catch {
      clearTimeout(timeout);
      return NextResponse.json(
        {
          ok: false,
          error:
            "Unable to reach road-routing service. Please request a manual delivery quotation.",
        },
        { status: 504 }
      );
    }
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
