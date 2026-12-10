"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  CheckCircle2,
  Send,
  FileText,
  ShoppingBag,
  Wrench,
  ExternalLink,
} from "lucide-react";
import { COMPANY } from "@/data/company";
import { STORE_PRODUCTS } from "@/data/storeCatalog";
import { SERVICE_DIVISIONS } from "@/data/servicesCatalog";
import { useStore, SubmittedEnquiry } from "@/context/StoreContext";

type FormTab =
  | "General Enquiry"
  | "Request for Quotation"
  | "Product Enquiry"
  | "Service Enquiry";

const FORM_TABS: { id: FormTab; label: string; icon: React.ElementType }[] = [
  { id: "General Enquiry", label: "General Enquiry", icon: Send },
  { id: "Request for Quotation", label: "Request for Quotation", icon: FileText },
  { id: "Product Enquiry", label: "Product Enquiry", icon: ShoppingBag },
  { id: "Service Enquiry", label: "Service Enquiry", icon: Wrench },
];

export default function ContactPage() {
  const { submitEnquiry } = useStore();
  const [activeTab, setActiveTab] = useState<FormTab>("General Enquiry");
  const [fullName, setFullName] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(STORE_PRODUCTS[0].name);
  const [selectedService, setSelectedService] = useState(SERVICE_DIVISIONS[0].title);
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState<SubmittedEnquiry | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash === "#quote") {
      setActiveTab("Request for Quotation");
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedSubject =
      activeTab === "Product Enquiry"
        ? `Product Enquiry: ${selectedProduct}`
        : activeTab === "Service Enquiry"
        ? `Service Enquiry: ${selectedService}`
        : subject || activeTab;

    const enq = submitEnquiry({
      type: activeTab,
      fullName,
      organisation: organisation || undefined,
      phone,
      email,
      subject: resolvedSubject,
      details,
    });
    setSubmitted(enq);
  };

  return (
    <div className="bg-brand-cloud min-h-screen">
      {/* Hero */}
      <section className="bg-brand-navy text-white py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-slate-300"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-brand-emerald font-semibold">
              Contact / Inquire
            </span>
          </nav>

          <h1 className="font-display text-3xl sm:text-5xl font-bold">
            Contact &amp; Inquire
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
            Reach GELWO Technologies in Kakamega County for general enquiries,
            formal KSh quotations, product sourcing or professional service
            assessments.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Contact Info + WhatsApp + Hours */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-soft space-y-5">
              <h2 className="font-display text-xl font-bold text-brand-navy">
                Head Office &amp; Direct Channels
              </h2>

              <div className="space-y-4 text-sm text-slate-700">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-brand-violet/10 text-brand-violet flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-brand-navy">
                      Physical &amp; Postal Address
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {COMPANY.contact.physicalAddress}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {COMPANY.contact.postalAddress}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-brand-emerald/15 text-brand-emerald flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-brand-navy">
                      Telephone Numbers
                    </div>
                    <div className="space-y-1 mt-0.5 text-xs">
                      <a
                        href={`tel:${COMPANY.contact.primaryPhoneTel}`}
                        className="block text-brand-azure font-semibold hover:underline"
                      >
                        {COMPANY.contact.primaryPhone}
                      </a>
                      <a
                        href={`tel:${COMPANY.contact.secondaryPhoneTel}`}
                        className="block text-brand-azure font-semibold hover:underline"
                      >
                        {COMPANY.contact.secondaryPhone}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-brand-azure/10 text-brand-azure flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-brand-navy">Email</div>
                    <a
                      href={`mailto:${COMPANY.contact.email}`}
                      className="text-xs text-brand-azure font-semibold hover:underline"
                    >
                      {COMPANY.contact.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-brand-violet/10 text-brand-violet flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-brand-navy">
                      Business Hours
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {COMPANY.contact.businessHours.weekdays}
                    </p>
                    <p className="text-xs text-slate-500">
                      {COMPANY.contact.businessHours.sunday}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href={`https://wa.me/${COMPANY.contact.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-emerald text-brand-navy font-bold text-sm hover:opacity-95 transition-opacity"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat on WhatsApp ({COMPANY.contact.whatsappDisplay})
                </a>
              </div>
            </div>

            {/* Google Maps Location */}
            <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-soft">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <span className="font-display font-bold text-sm text-brand-navy">
                  Live 3D Map ({COMPANY.contact.gps.display})
                </span>
                <a
                  href={COMPANY.contact.gps.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-azure hover:underline"
                >
                  Open Maps <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <iframe
                title="GELWO Technologies Location - Kakamega"
                src={`https://maps.google.com/maps?q=${COMPANY.contact.gps.lat},${COMPANY.contact.gps.lng}&t=k&z=18&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-64 border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Right: 4 Enquiry Forms */}
          <div id="quote" className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-soft space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-brand-navy">
                  Send Us an Enquiry
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Select the enquiry type below so your message reaches the
                  right team immediately.
                </p>
              </div>

              {/* 4 Form Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {FORM_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(tab.id);
                        setSubmitted(null);
                      }}
                      className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1.5 ${
                        active
                          ? "bg-brand-navy text-white border-brand-violet shadow-sm"
                          : "bg-brand-cloud text-slate-700 border-slate-200 hover:border-brand-violet/50"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 ${
                          active ? "text-brand-emerald" : "text-brand-violet"
                        }`}
                      />
                      <span className="text-xs font-semibold leading-tight">
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {submitted ? (
                <div className="p-6 rounded-2xl bg-emerald-50 border border-brand-emerald/40 space-y-3">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    {submitted.type} Received
                  </div>
                  <div className="font-display font-bold text-lg text-brand-navy">
                    Reference: {submitted.enquiryRef}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700">
                    Thank you, <strong>{submitted.fullName}</strong>. We have
                    logged your <strong>{submitted.subject}</strong> and will
                    respond via {submitted.email} or {submitted.phone}.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(null);
                      setDetails("");
                      setSubject("");
                    }}
                    className="px-4 py-2 rounded-xl bg-brand-navy text-white text-xs font-semibold"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Full Name *
                      </label>
                      <input
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Organisation (Optional)
                      </label>
                      <input
                        value={organisation}
                        onChange={(e) => setOrganisation(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Phone / WhatsApp *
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

                  {activeTab === "Product Enquiry" && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Select Product *
                      </label>
                      <select
                        value={selectedProduct}
                        onChange={(e) => setSelectedProduct(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-brand-cloud text-sm"
                      >
                        {STORE_PRODUCTS.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name} ({p.sku})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {activeTab === "Service Enquiry" && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Select Service Division *
                      </label>
                      <select
                        value={selectedService}
                        onChange={(e) => setSelectedService(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-brand-cloud text-sm"
                      >
                        {SERVICE_DIVISIONS.map((s) => (
                          <option key={s.slug} value={s.title}>
                            {s.number}. {s.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {(activeTab === "General Enquiry" ||
                    activeTab === "Request for Quotation") && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {activeTab === "Request for Quotation"
                          ? "Quotation Subject / Items Needed *"
                          : "Subject *"}
                      </label>
                      <input
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder={
                          activeTab === "Request for Quotation"
                            ? "e.g. 15 Laptops + Solar Backup Quote"
                            : "How can we help you?"
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Message / Specifications / Delivery Location *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="Share quantities, technical requirements, preferred timelines or questions..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-7 py-3.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-glow hover:opacity-95"
                  >
                    Submit {activeTab}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
