"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ChevronRight,
  CheckCircle2,
  ArrowLeft,
  ShoppingBag,
  Layers,
} from "lucide-react";
import ServiceRequestForm from "@/components/services/ServiceRequestForm";
import { useStore } from "@/context/StoreContext";

export default function ServiceDetailPage() {
  const params = useParams<{ slug: string }>();
  const { catalogServices } = useStore();
  const srv = catalogServices.find((s) => s.slug === params.slug);

  if (!srv) {
    return (
      <div className="bg-brand-cloud min-h-screen py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-brand-navy">
          Service Not Found
        </h1>
        <Link
          href="/services"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold"
        >
          Return to Services
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-brand-cloud min-h-screen">
      <section className="bg-brand-navy text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-slate-300"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            <Link href="/services" className="hover:text-white">
              Services
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-brand-emerald font-semibold">
              {srv.title}
            </span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-emerald-300">
              Service Division {srv.number} • {srv.engagementModel}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold">
              {srv.title}
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {srv.overview}
            </p>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-6">
            {srv.imageDataUrl && (
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-soft">
                <img
                  src={srv.imageDataUrl}
                  alt={srv.title}
                  className="w-full h-56 object-cover"
                />
              </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
              <h2 className="font-display font-bold text-lg text-brand-navy">
                What Is Included (Sub-Services)
              </h2>
              <div className="space-y-2.5">
                {srv.subServices.map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-slate-700"
                  >
                    <CheckCircle2 className="w-4 h-4 text-brand-emerald shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
              <div className="flex items-center gap-2 text-brand-violet font-display font-bold text-base">
                <Layers className="w-5 h-5" />
                Key Deliverables
              </div>
              <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
                {srv.deliverables.map((del) => (
                  <li key={del}>{del}</li>
                ))}
              </ul>
            </div>

            {srv.relatedStoreCategory && (
              <div className="p-6 rounded-2xl bg-brand-navy text-white space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-emerald">
                  <ShoppingBag className="w-4 h-4" />
                  Need Equipment Only?
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  You can purchase hardware directly in our online Store or
                  bundle equipment supply with this service.
                </p>
                <Link
                  href={srv.relatedStoreCategory.href}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 hover:underline"
                >
                  {srv.relatedStoreCategory.label} →
                </Link>
              </div>
            )}

            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-azure hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to All Service Divisions
            </Link>
          </div>

          <div className="lg:col-span-7">
            <ServiceRequestForm defaultSlug={srv.slug} />
          </div>
        </div>
      </section>
    </div>
  );
}
