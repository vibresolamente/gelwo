"use client";

import { useState } from "react";
import { Scale, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatKES } from "@/data/company";

export default function CompareBar() {
  const { compareIds, catalogProducts, toggleCompare, clearCompare } = useStore();
  const [open, setOpen] = useState(false);

  const items = catalogProducts.filter((p) => compareIds.includes(p.id));
  if (items.length === 0) return null;

  return (
    <>
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-brand-navy text-white px-5 py-3 rounded-2xl shadow-2xl border border-white/15 flex items-center gap-4">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <Scale className="w-4 h-4 text-brand-emerald" />
          <span>Compare ({items.length}/3)</span>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="px-3.5 py-1.5 rounded-xl bg-brand-emerald text-brand-navy text-xs font-bold"
        >
          Compare Specs
        </button>
        <button
          type="button"
          onClick={clearCompare}
          className="text-xs text-slate-300 hover:text-white"
        >
          Clear
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display font-bold text-lg text-brand-navy">
                Side-by-Side Product Comparison
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {items.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-2xl bg-brand-cloud border border-slate-200 space-y-3 text-xs"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="font-display font-bold text-sm text-brand-navy">
                      {p.name}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCompare(p.id)}
                      className="text-slate-400 hover:text-brand-red"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="font-bold text-base text-brand-violet">
                    {p.priceKES !== null ? formatKES(p.priceKES) : "Quote Only"}
                  </div>
                  <div className="space-y-1 text-slate-600">
                    <div>Brand: <strong>{p.brand}</strong></div>
                    <div>Model: <strong>{p.model}</strong></div>
                    <div>Stock Qty: <strong>{p.stockQuantity ?? 0}</strong></div>
                    <div>Warranty: <strong>{p.warranty}</strong></div>
                  </div>
                  <div className="pt-2 border-t border-slate-200 space-y-1">
                    {p.specifications.map((s) => (
                      <div key={s.label}>
                        <span className="text-slate-500">{s.label}:</span>{" "}
                        <strong className="text-brand-navy">{s.value}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
