"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, FileText } from "lucide-react";
import StoreHeaderStrip from "@/components/store/StoreHeaderStrip";
import { useStore, SubmittedQuote } from "@/context/StoreContext";

function QuoteFormContent() {
  const searchParams = useSearchParams();
  const prefilledProduct = searchParams.get("product") || "";
  const { submitQuote } = useStore();

  const [customerOrOrg, setCustomerOrOrg] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [productsRequested, setProductsRequested] = useState(prefilledProduct);
  const [quantities, setQuantities] = useState("");
  const [specifications, setSpecifications] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState("");
  const [expectedDate, setExpectedDate] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState<SubmittedQuote | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const quote = submitQuote({
      customerOrOrg,
      contactPerson,
      phone,
      email,
      productsRequested,
      quantities,
      specifications,
      deliveryLocation,
      expectedDate,
      notes: notes || undefined,
    });
    setSubmitted(quote);
  };

  if (submitted) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 sm:p-10 space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="w-4 h-4" />
            Quotation Request Received
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy">
            Reference: {submitted.quoteRef}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Our procurement team will check supplier availability and current
            Kenyan Shilling (KSh) pricing for{" "}
            <strong>{submitted.productsRequested}</strong> and respond to{" "}
            <strong>{submitted.email}</strong>.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/products"
              className="px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold"
            >
              Back to Store
            </Link>
            <Link
              href="/portal"
              className="px-5 py-2.5 rounded-xl border border-slate-300 text-brand-navy text-sm font-semibold"
            >
              View in Customer Portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8 space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-violet">
          <FileText className="w-4 h-4" />
          Bulk, Institutional &amp; Special Orders
        </span>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-brand-navy">
          Request a KSh Quotation
        </h1>
        <p className="text-sm text-slate-600">
          Request formal itemized pricing even on items with displayed
          indicative prices, or for bulk institutional procurement.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-10 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Customer / Organisation Name *
            </label>
            <input
              required
              value={customerOrOrg}
              onChange={(e) => setCustomerOrOrg(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Contact Person *
            </label>
            <input
              required
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Phone Number *
            </label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email Address *
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Product(s) Requested *
            </label>
            <input
              required
              value={productsRequested}
              onChange={(e) => setProductsRequested(e.target.value)}
              placeholder="e.g. HP ProBook Laptops, A4 Paper Reams"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Required Quantities *
            </label>
            <input
              required
              value={quantities}
              onChange={(e) => setQuantities(e.target.value)}
              placeholder="e.g. 10 units / 50 reams"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Technical Specifications *
          </label>
          <textarea
            required
            rows={3}
            value={specifications}
            onChange={(e) => setSpecifications(e.target.value)}
            placeholder="Specify brand, model, capacity, dimensions or quality grade..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Preferred Delivery Location *
            </label>
            <input
              required
              value={deliveryLocation}
              onChange={(e) => setDeliveryLocation(e.target.value)}
              placeholder="County / Town / Physical Site"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Expected Delivery Date *
            </label>
            <input
              required
              type="date"
              value={expectedDate}
              onChange={(e) => setExpectedDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Additional Instructions (Optional)
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <button
          type="submit"
          className="px-7 py-3.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-glow hover:opacity-95"
        >
          Submit Quotation Request
        </button>
      </form>
    </div>
  );
}

export default function QuotePage() {
  return (
    <div className="bg-brand-cloud min-h-screen">
      <StoreHeaderStrip />
      <Suspense
        fallback={
          <div className="py-20 text-center text-sm text-slate-500">
            Loading quotation form...
          </div>
        }
      >
        <QuoteFormContent />
      </Suspense>
    </div>
  );
}
