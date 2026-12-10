"use client";

import Link from "next/link";
import {
  ChevronRight,
  ArrowRight,
  CheckCircle2,
  ShoppingBag,
  Wrench,
} from "lucide-react";
import ServiceRequestForm from "@/components/services/ServiceRequestForm";
import { useStore } from "@/context/StoreContext";

export default function ServicesPage() {
  const { catalogServices } = useStore();

  return (
    <div className="bg-brand-cloud min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-navy text-white py-14 sm:py-20">
        <div
          className="absolute inset-0 bg-grid-pattern opacity-35 pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-slate-300"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-brand-emerald font-semibold">Services</span>
          </nav>

          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-semibold text-emerald-300">
              <Wrench className="w-3.5 h-3.5 text-brand-emerald" />
              {catalogServices.length} Specialized Service Divisions
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
              Professional Services &amp; Technical Execution
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Separate from purchasing equipment in our online Store, our
              Services division delivers skilled installation, software
              engineering, consultancy, branding, interior works and ongoing
              maintenance SLAs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 max-w-3xl">
            <div className="p-4 rounded-2xl bg-white/8 border border-brand-azure/40 flex items-start gap-3">
              <Wrench className="w-5 h-5 text-brand-emerald shrink-0 mt-0.5" />
              <div className="text-xs">
                <div className="font-bold text-white">
                  Requesting Professional Work (Here)
                </div>
                <p className="text-slate-300 mt-0.5">
                  Site surveys, installations, software builds, maintenance &amp;
                  facility services quoted in KSh.
                </p>
              </div>
            </div>
            <Link
              href="/products"
              className="p-4 rounded-2xl bg-white/8 border border-brand-violet/40 hover:bg-white/12 transition-colors flex items-start gap-3"
            >
              <ShoppingBag className="w-5 h-5 text-violet-300 shrink-0 mt-0.5" />
              <div className="text-xs">
                <div className="font-bold text-white">
                  Buying Equipment? Visit Products / Store →
                </div>
                <p className="text-slate-300 mt-0.5">
                  Order laptops, biometrics, solar kits, cables &amp; stationery
                  directly online.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Service Divisions Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-violet">
              Service Directory
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-brand-navy mt-1">
              Explore Every Service Category
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Select any service division below to view its full scope,
              sub-services, deliverables and request a quotation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {catalogServices.map((srv) => {
              const bar =
                srv.accent === "violet"
                  ? "from-brand-violet to-purple-400"
                  : srv.accent === "azure"
                  ? "from-brand-azure to-sky-400"
                  : "from-brand-emerald to-teal-400";

              return (
                <div
                  key={srv.slug}
                  id={srv.slug}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-soft overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className={`h-1.5 bg-gradient-to-r ${bar}`} />
                    {srv.imageDataUrl && (
                      <div className="h-44 w-full bg-slate-100 overflow-hidden border-b border-slate-100">
                        <img
                          src={srv.imageDataUrl}
                          alt={srv.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-6 sm:p-7 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-brand-violet">
                          Division {srv.number}{srv.categoryName ? ` • ${srv.categoryName}` : ""}
                        </span>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-brand-cloud border border-slate-200 text-slate-600">
                          {srv.engagementModel}
                        </span>
                      </div>

                      <h3 className="font-display font-bold text-xl text-brand-navy">
                        {srv.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {srv.overview}
                      </p>

                      <div className="space-y-1.5 pt-1">
                        {srv.subServices.slice(0, 3).map((sub) => (
                          <div
                            key={sub}
                            className="flex items-start gap-2 text-xs text-slate-700"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-brand-emerald shrink-0 mt-0.5" />
                            <span>{sub}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-6 sm:px-7 pb-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <Link
                      href={`/services/${srv.slug}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-navy hover:bg-brand-violet text-white text-xs font-semibold transition-colors"
                    >
                      View Service Details
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    {srv.relatedStoreCategory && (
                      <Link
                        href={srv.relatedStoreCategory.href}
                        className="text-xs font-semibold text-brand-azure hover:underline"
                      >
                        {srv.relatedStoreCategory.label} →
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="request-service" className="pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <ServiceRequestForm />
        </div>
      </section>
    </div>
  );
}
