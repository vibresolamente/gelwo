"use client";

import { useMemo, useState } from "react";
import {
  MapPin,
  Truck,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  BarChart3,
  Settings,
  Save,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatKES } from "@/data/company";
import LocationPickerMap from "@/components/maps/LocationPickerMap";
import {
  computeDeliveryFinancials,
  DELIVERY_MILESTONES,
  DeliveryMilestone,
  DeliveryRecord,
  DeliveryTariffTier,
  TRANSPORT_MODE_LABELS,
  TransportMode,
  TransportProviderType,
} from "@/data/delivery";

export default function DeliveryManagementTab() {
  const {
    deliveryHQ,
    deliveryTariffs,
    transportProviders,
    deliveryRecords,
    updateDeliveryHQ,
    saveDeliveryTariffs,
    addTransportProvider,
    deleteTransportProvider,
    upsertDeliveryRecord,
    deleteDeliveryRecord,
  } = useStore();

  const [hqAddress, setHqAddress] = useState(deliveryHQ.address);
  const [hqLat, setHqLat] = useState(deliveryHQ.lat);
  const [hqLng, setHqLng] = useState(deliveryHQ.lng);
  const [hqSaved, setHqSaved] = useState(false);

  const [tariffDrafts, setTariffDrafts] = useState<DeliveryTariffTier[]>(deliveryTariffs);
  const [tariffsSaved, setTariffsSaved] = useState(false);

  const [tpName, setTpName] = useState("");
  const [tpType, setTpType] = useState<TransportProviderType>("boda_boda");
  const [tpPhone, setTpPhone] = useState("");
  const [tpAreas, setTpAreas] = useState("");
  const [tpFare, setTpFare] = useState("100");

  const [reportPeriod, setReportPeriod] = useState<"daily" | "weekly" | "monthly">("daily");

  const filteredReportRecords = useMemo(() => {
    const now = Date.now();
    const windowMs =
      reportPeriod === "daily"
        ? 24 * 60 * 60 * 1000
        : reportPeriod === "weekly"
        ? 7 * 24 * 60 * 60 * 1000
        : 30 * 24 * 60 * 60 * 1000;
    return deliveryRecords.filter((r) => now - new Date(r.createdAt).getTime() <= windowMs);
  }, [deliveryRecords, reportPeriod]);

  const reportStats = useMemo(() => {
    let totalDeliveries = filteredReportRecords.length;
    let freeDeliveries = 0;
    let feesCollected = 0;
    let actualExpenses = 0;
    let bodaExpenditure = 0;
    let matatuExpenditure = 0;
    let surplus = 0;
    let shortfall = 0;
    let outstanding = 0;
    const providerCounts: Record<string, { name: string; count: number; delivered: number }> = {};

    for (const r of filteredReportRecords) {
      const f = computeDeliveryFinancials(r);
      if (f.effectiveCustomerFeeKES === 0) freeDeliveries += 1;
      feesCollected += f.effectiveCustomerFeeKES;
      actualExpenses += f.totalActualCostKES;
      bodaExpenditure += (Number(r.bodaCostKES) || 0) + (Number(r.finalMileCostKES) || 0);
      matatuExpenditure += Number(r.matatuCostKES) || 0;
      if (f.surplusOrShortfallKES >= 0) surplus += f.surplusOrShortfallKES;
      else shortfall += Math.abs(f.surplusOrShortfallKES);
      if (r.milestone !== "Delivered") outstanding += 1;

      if (r.primaryProviderId) {
        const prov = transportProviders.find((p) => p.id === r.primaryProviderId);
        const key = r.primaryProviderId;
        if (!providerCounts[key]) {
          providerCounts[key] = { name: prov?.name || key, count: 0, delivered: 0 };
        }
        providerCounts[key].count += 1;
        if (r.milestone === "Delivered") providerCounts[key].delivered += 1;
      }
    }

    return {
      totalDeliveries,
      freeDeliveries,
      feesCollected,
      actualExpenses,
      bodaExpenditure,
      matatuExpenditure,
      surplus,
      shortfall,
      outstanding,
      providerPerf: Object.values(providerCounts),
    };
  }, [filteredReportRecords, transportProviders]);

  const updateRecordField = (r: DeliveryRecord, patch: Partial<DeliveryRecord>) => {
    upsertDeliveryRecord({
      ...r,
      ...patch,
      deliveredAt:
        patch.milestone === "Delivered"
          ? r.deliveredAt || new Date().toISOString()
          : r.deliveredAt,
    });
  };

  return (
    <div className="space-y-6">
      {/* 1. HQ Configuration */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-display font-bold text-lg text-brand-navy flex items-center gap-2">
            <MapPin className="w-5 h-5 text-brand-violet" />
            1. Official GELWO HQ Configuration
          </h3>
          {hqSaved && (
            <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved to Supabase
            </span>
          )}
        </div>
        <input
          value={hqAddress}
          onChange={(e) => setHqAddress(e.target.value)}
          placeholder="Official HQ Address"
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
        />
        <LocationPickerMap
          lat={hqLat}
          lng={hqLng}
          onChange={(lat, lng) => {
            setHqLat(lat);
            setHqLng(lng);
          }}
          label="Pin Exact GELWO HQ Starting Location"
        />
        <button
          type="button"
          onClick={() => {
            updateDeliveryHQ({ address: hqAddress, lat: hqLat, lng: hqLng });
            setHqSaved(true);
            setTimeout(() => setHqSaved(false), 3000);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-xs font-semibold"
        >
          <Save className="w-3.5 h-3.5" />
          Save HQ Position
        </button>
      </div>

      {/* 2. Editable Delivery Tariff Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-display font-bold text-lg text-brand-navy flex items-center gap-2">
            <Settings className="w-5 h-5 text-brand-azure" />
            2. Editable Road-Distance Delivery Tariffs
          </h3>
          {tariffsSaved && (
            <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Tariffs Saved
            </span>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3">Label</th>
                <th className="py-2 pr-3">Min (km)</th>
                <th className="py-2 pr-3">Max (km, blank = ∞)</th>
                <th className="py-2 pr-3">Fee KSh (blank = Manual Quote)</th>
              </tr>
            </thead>
            <tbody>
              {tariffDrafts.map((t, idx) => (
                <tr key={t.id} className="border-b border-slate-100">
                  <td className="py-2 pr-3">
                    <input
                      value={t.label}
                      onChange={(e) =>
                        setTariffDrafts((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, label: e.target.value } : row))
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 w-36"
                    />
                  </td>
                  <td className="py-2 pr-3">
                    <input
                      type="number"
                      value={t.minKm}
                      onChange={(e) =>
                        setTariffDrafts((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, minKm: Number(e.target.value) } : row
                          )
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 w-20"
                    />
                  </td>
                  <td className="py-2 pr-3">
                    <input
                      type="number"
                      placeholder="∞"
                      value={t.maxKm ?? ""}
                      onChange={(e) =>
                        setTariffDrafts((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? { ...row, maxKm: e.target.value === "" ? null : Number(e.target.value) }
                              : row
                          )
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 w-20"
                    />
                  </td>
                  <td className="py-2 pr-3">
                    <input
                      type="number"
                      placeholder="Manual Quote"
                      value={t.feeKES ?? ""}
                      onChange={(e) =>
                        setTariffDrafts((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? { ...row, feeKES: e.target.value === "" ? null : Number(e.target.value) }
                              : row
                          )
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 w-28"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          onClick={() => {
            saveDeliveryTariffs(tariffDrafts);
            setTariffsSaved(true);
            setTimeout(() => setTariffsSaved(false), 3000);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-navy text-white text-xs font-semibold hover:bg-brand-violet"
        >
          <Save className="w-3.5 h-3.5" />
          Save Tariff Table
        </button>
      </div>

      {/* 3. Transport Providers */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
        <h3 className="font-display font-bold text-lg text-brand-navy flex items-center gap-2">
          <Truck className="w-5 h-5 text-brand-emerald" />
          3. Transport Providers ({transportProviders.length})
        </h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!tpName.trim() || !tpPhone.trim()) return;
            addTransportProvider({
              name: tpName.trim(),
              providerType: tpType,
              phone: tpPhone.trim(),
              serviceAreas: tpAreas.trim(),
              agreedFareKES: Number(tpFare) || 0,
              active: true,
            });
            setTpName("");
            setTpPhone("");
            setTpAreas("");
            setTpFare("100");
          }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5"
        >
          <input
            required
            value={tpName}
            onChange={(e) => setTpName(e.target.value)}
            placeholder="Provider / Rider Name"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
          <select
            value={tpType}
            onChange={(e) => setTpType(e.target.value as TransportProviderType)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
          >
            <option value="boda_boda">Boda Boda Rider</option>
            <option value="matatu_parcel">Matatu Parcel Operator</option>
            <option value="courier">Courier Service</option>
          </select>
          <input
            required
            value={tpPhone}
            onChange={(e) => setTpPhone(e.target.value)}
            placeholder="Phone Number"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
          <input
            value={tpAreas}
            onChange={(e) => setTpAreas(e.target.value)}
            placeholder="Service Areas (e.g. Kakamega–Kisumu)"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
          <input
            type="number"
            value={tpFare}
            onChange={(e) => setTpFare(e.target.value)}
            placeholder="Agreed Fare (KSh)"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-brand-gradient text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> Add Provider
          </button>
        </form>

        {transportProviders.length > 0 && (
          <div className="space-y-2">
            {transportProviders.map((tp) => (
              <div
                key={tp.id}
                className="p-3 rounded-xl bg-brand-cloud border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <strong className="text-brand-navy">{tp.name}</strong>{" "}
                  <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-semibold">
                    {tp.providerType.replace("_", " ")}
                  </span>{" "}
                  • {tp.phone} • {tp.serviceAreas || "General"} • Agreed:{" "}
                  <strong>{formatKES(tp.agreedFareKES)}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => deleteTransportProvider(tp.id)}
                  className="p-1.5 rounded-lg border border-red-200 bg-white text-brand-red hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Delivery Reports */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display font-bold text-lg text-brand-navy flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-brand-violet" />
            4. Delivery Financial &amp; Operations Reports
          </h3>
          <div className="flex gap-1.5">
            {(["daily", "weekly", "monthly"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setReportPeriod(p)}
                className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                  reportPeriod === p
                    ? "bg-brand-navy text-white"
                    : "bg-brand-cloud border border-slate-200 text-slate-600"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
          {[
            { label: "Total Deliveries", value: reportStats.totalDeliveries },
            { label: "Free (GELWO-Funded)", value: reportStats.freeDeliveries },
            { label: "Fees Collected", value: formatKES(reportStats.feesCollected) },
            { label: "Actual Transport Cost", value: formatKES(reportStats.actualExpenses) },
            { label: "Boda Boda Spend", value: formatKES(reportStats.bodaExpenditure) },
            { label: "Matatu Spend", value: formatKES(reportStats.matatuExpenditure) },
            { label: "Delivery Surplus", value: formatKES(reportStats.surplus) },
            { label: "Delivery Shortfall", value: formatKES(reportStats.shortfall) },
            { label: "Outstanding Deliveries", value: reportStats.outstanding },
          ].map((stat) => (
            <div key={stat.label} className="p-3 rounded-xl bg-brand-cloud border border-slate-200">
              <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                {stat.label}
              </div>
              <div className="font-display font-bold text-base text-brand-navy mt-1">
                {stat.value}
              </div>
            </div>
          ))}
        </div>
        {reportStats.providerPerf.length > 0 && (
          <div className="pt-2 border-t border-slate-100 text-xs space-y-1">
            <div className="font-semibold text-brand-navy">Provider Performance:</div>
            <div className="flex flex-wrap gap-2">
              {reportStats.providerPerf.map((pp) => (
                <span
                  key={pp.name}
                  className="px-2.5 py-1 rounded-lg bg-brand-cloud border border-slate-200"
                >
                  {pp.name}: {pp.delivered}/{pp.count} delivered
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 5. Active Delivery Records & Financial Protection */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
        <h3 className="font-display font-bold text-lg text-brand-navy">
          5. Order Delivery Assignments, Costs &amp; Tracking ({deliveryRecords.length})
        </h3>
        {deliveryRecords.length === 0 ? (
          <p className="text-xs text-slate-500">
            No delivery orders yet. Orders placed via Checkout will appear here automatically.
          </p>
        ) : (
          <div className="space-y-4">
            {deliveryRecords.map((r) => {
              const fin = computeDeliveryFinancials(r);
              return (
                <div
                  key={r.orderRef}
                  className={`p-4 rounded-2xl border text-xs space-y-3 ${
                    fin.exceedsTariffFlag && !r.dispatchApproved
                      ? "bg-red-50/60 border-red-300"
                      : "bg-brand-cloud border-slate-200"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <strong className="font-mono text-brand-violet">{r.orderRef}</strong> —{" "}
                      <strong>{r.customerName}</strong> ({r.destinationAddress})
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        Road Distance:{" "}
                        <strong>
                          {r.roadDistanceKm !== null ? `${r.roadDistanceKm} km` : "Unavailable / Manual"}
                        </strong>{" "}
                        • Customer Fee: <strong>{formatKES(fin.effectiveCustomerFeeKES)}</strong> •
                        Actual Cost: <strong>{formatKES(fin.totalActualCostKES)}</strong> •{" "}
                        <span
                          className={
                            fin.surplusOrShortfallKES >= 0
                              ? "text-emerald-700 font-bold"
                              : "text-brand-red font-bold"
                          }
                        >
                          {fin.surplusOrShortfallKES >= 0 ? "Surplus" : "Shortfall"}:{" "}
                          {formatKES(Math.abs(fin.surplusOrShortfallKES))}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {fin.isGelwoFundedFreeDelivery && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                          GELWO-Funded Free Delivery
                        </span>
                      )}
                      {fin.exceedsTariffFlag && !r.dispatchApproved && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-brand-red text-[10px] font-bold">
                          <AlertTriangle className="w-3 h-3" /> Hold: Admin Review Required
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteDeliveryRecord(r.orderRef)}
                        title="Delete delivery record"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 bg-white text-brand-red text-[10px] font-bold hover:bg-red-50"
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    <select
                      value={r.transportMode}
                      onChange={(e) =>
                        updateRecordField(r, { transportMode: e.target.value as TransportMode })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    >
                      {Object.entries(TRANSPORT_MODE_LABELS).map(([k, lbl]) => (
                        <option key={k} value={k}>
                          {lbl}
                        </option>
                      ))}
                    </select>
                    <select
                      value={r.primaryProviderId || ""}
                      onChange={(e) =>
                        updateRecordField(r, { primaryProviderId: e.target.value || null })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    >
                      <option value="">Assign Primary Provider...</option>
                      {transportProviders.map((tp) => (
                        <option key={tp.id} value={tp.id}>
                          {tp.name} ({tp.providerType.replace("_", " ")})
                        </option>
                      ))}
                    </select>
                    <select
                      value={r.milestone}
                      onChange={(e) =>
                        updateRecordField(r, { milestone: e.target.value as DeliveryMilestone })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                    >
                      {DELIVERY_MILESTONES.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        updateRecordField(r, { dispatchApproved: !r.dispatchApproved })
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                        r.dispatchApproved
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : "bg-brand-navy text-white"
                      }`}
                    >
                      {r.dispatchApproved ? "✓ Dispatch Approved" : "Approve Dispatch"}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    <input
                      type="number"
                      placeholder="Boda Cost"
                      value={r.bodaCostKES}
                      onChange={(e) =>
                        updateRecordField(r, { bodaCostKES: Number(e.target.value) || 0 })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Matatu Cost"
                      value={r.matatuCostKES}
                      onChange={(e) =>
                        updateRecordField(r, { matatuCostKES: Number(e.target.value) || 0 })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Collection/Handling"
                      value={r.collectionHandlingKES}
                      onChange={(e) =>
                        updateRecordField(r, {
                          collectionHandlingKES: Number(e.target.value) || 0,
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Final-Mile Cost"
                      value={r.finalMileCostKES}
                      onChange={(e) =>
                        updateRecordField(r, { finalMileCostKES: Number(e.target.value) || 0 })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Revised Quote KSh"
                      value={r.revisedQuoteKES ?? ""}
                      onChange={(e) =>
                        updateRecordField(r, {
                          revisedQuoteKES: e.target.value === "" ? null : Number(e.target.value),
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-brand-violet/40 bg-white text-xs"
                    />
                  </div>
                  <input
                    placeholder="Proof of Delivery note (recipient name, time, M-Pesa/waybill ref)..."
                    value={r.proofOfDeliveryNote || ""}
                    onChange={(e) =>
                      updateRecordField(r, { proofOfDeliveryNote: e.target.value })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
