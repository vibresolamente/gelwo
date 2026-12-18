"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Wrench } from "lucide-react";
import LocationPickerMap from "@/components/maps/LocationPickerMap";
import { useStore, SubmittedServiceRequest } from "@/context/StoreContext";

interface ServiceRequestFormProps {
  defaultSlug?: string;
}

export default function ServiceRequestForm({
  defaultSlug,
}: ServiceRequestFormProps) {
  const { submitServiceRequest, catalogServices } = useStore();
  const [selectedSlug, setSelectedSlug] = useState(
    defaultSlug || catalogServices[0]?.slug || "ict-solutions"
  );
  const [customerOrOrg, setCustomerOrOrg] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [siteLocation, setSiteLocation] = useState("");
  const [siteLat, setSiteLat] = useState(0.268965);
  const [siteLng, setSiteLng] = useState(34.750483);
  const [preferredDate, setPreferredDate] = useState("");
  const [scopeDescription, setScopeDescription] = useState("");
  const [submitted, setSubmitted] = useState<SubmittedServiceRequest | null>(
    null
  );

  const selectedService =
    catalogServices.find((s) => s.slug === selectedSlug) || catalogServices[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitServiceRequest({
      serviceSlug: selectedService.slug,
      serviceTitle: selectedService.title,
      customerOrOrg,
      contactPerson,
      phone,
      email,
      siteLocation,
      siteLat,
      siteLng,
      preferredDate,
      scopeDescription,
    });
    setSubmitted(res);
  };

  if (submitted) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700">
          <CheckCircle2 className="w-4 h-4" />
          Service Request Recorded — {submitted.status}
        </div>
        <h3 className="font-display text-2xl font-bold text-brand-navy">
          Reference: {submitted.requestRef}
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          Thank you, <strong>{submitted.contactPerson}</strong>. Our{" "}
          <strong>{submitted.serviceTitle}</strong> team will review your
          requirements and contact you via <strong>{submitted.email}</strong> or{" "}
          <strong>{submitted.phone}</strong> to arrange any site assessment and
          issue an itemized KSh quotation.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              setSubmitted(null);
              setScopeDescription("");
            }}
            className="px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-xs font-semibold"
          >
            Submit Another Service Request
          </button>
          <Link
            href="/portal"
            className="px-5 py-2.5 rounded-xl border border-slate-300 text-brand-navy text-xs font-semibold"
          >
            Track in Customer Portal
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-5"
    >
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-violet">
          <Wrench className="w-4 h-4" />
          Request Professional Service / Site Assessment
        </div>
        <h3 className="font-display text-xl sm:text-2xl font-bold text-brand-navy">
          Service Quotation Request (KES)
        </h3>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Service Division *
        </label>
        <select
          value={selectedSlug}
          onChange={(e) => setSelectedSlug(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-brand-cloud text-sm text-brand-navy"
        >
          {catalogServices.map((srv) => (
            <option key={srv.slug} value={srv.slug}>
              {srv.number}. {srv.title}
            </option>
          ))}
        </select>
      </div>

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
            Project / Site Location *
          </label>
          <input
            required
            value={siteLocation}
            onChange={(e) => setSiteLocation(e.target.value)}
            placeholder="County, Town, Premises"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Preferred Start / Assessment Date *
          </label>
          <input
            required
            type="date"
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Scope of Work &amp; Technical Requirements *
        </label>
        <textarea
          required
          rows={3}
          value={scopeDescription}
          onChange={(e) => setScopeDescription(e.target.value)}
          placeholder="Describe the work required, site size, timelines or deliverables..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
        />
      </div>

      <LocationPickerMap
        lat={siteLat}
        lng={siteLng}
        onChange={(la, ln) => {
          setSiteLat(la);
          setSiteLng(ln);
        }}
        label="Pin Exact Service Site Coordinates on Map"
      />

      <button
        type="submit"
        className="px-7 py-3.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-glow hover:opacity-95"
      >
        Submit Service Request
      </button>
    </form>
  );
}
