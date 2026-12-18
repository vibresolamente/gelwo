"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  ShoppingBag,
  Wrench,
  CheckCircle2,
  Cpu,
  Code2,
  Zap,
  Sun,
  Palette,
  Compass,
  PackageCheck,
  PaintBucket,
  Trees,
  Building2,
  MapPin,
  Phone,
  MessageCircle,
  Quote,
  FileText,
  Layers,
} from "lucide-react";
import { COMPANY, formatKES } from "@/data/company";
import {
  FEATURED_PRODUCTS,
  MAIN_SERVICES,
  WHY_CHOOSE_GELWO,
  INDUSTRIES_SERVED,
  FEATURED_PROJECTS,
  ENGAGEMENT_STEPS,
  TESTIMONIALS,
  ServiceHighlight,
} from "@/data/homeContent";
import { PRODUCT_CATEGORIES } from "@/data/navigation";

const SERVICE_ICONS: Record<ServiceHighlight["iconName"], React.ElementType> = {
  Cpu,
  Code2,
  Zap,
  Sun,
  Palette,
  Compass,
  PackageCheck,
  PaintBucket,
  Trees,
  Wrench,
};

export function HeroSection() {
  const { adBanners } = useStore();
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    if (adBanners.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % adBanners.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [adBanners.length]);

  return (
    <section className="relative overflow-hidden bg-brand-navy text-white">
      {/* Left-to-Right Sliding Advertisement Background */}
      {adBanners.length > 0 && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
          <div
            className="flex h-full transition-transform duration-1000 ease-in-out"
            style={{
              width: `${adBanners.length * 100}%`,
              transform: `translateX(-${(slideIndex * 100) / adBanners.length}%)`,
            }}
          >
            {adBanners.map((ad) => (
              <div
                key={ad.id}
                className="h-full shrink-0 relative"
                style={{ width: `${100 / adBanners.length}%` }}
              >
                <img
                  src={ad.imageUrl}
                  alt={ad.title}
                  className="w-full h-full object-cover opacity-55"
                />
              </div>
            ))}
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-brand-navy/85 via-brand-navy/65 to-brand-navy/50" />
          {adBanners.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
              {adBanners.map((ad, idx) => (
                <span
                  key={ad.id}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === slideIndex ? "w-6 bg-brand-emerald" : "w-2 bg-white/40"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}
      {/* Decorative gradient orbs & grid */}
      <div
        className="absolute inset-0 bg-grid-pattern opacity-35 pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full bg-brand-violet/25 blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-36 -left-24 w-[440px] h-[440px] rounded-full bg-brand-azure/20 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-emerald-300">
              <Sparkles className="w-3.5 h-3.5 text-brand-emerald" />
              <span>{COMPANY.tagline}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.1]">
              Powering Your Business with{" "}
              <span className="bg-gradient-to-r from-violet-400 via-sky-400 to-emerald-300 bg-clip-text text-transparent">
                Technology, Supplies &amp; Engineering
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              {COMPANY.statement} From verified ICT, biometric, electrical and
              solar equipment in our store to turnkey professional installations
              and corporate procurement across Kenya.
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand-gradient text-white font-semibold text-sm shadow-glow hover:opacity-95 transition-all"
              >
                <ShoppingBag className="w-4 h-4" />
                Explore Products / Store
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition-all"
              >
                <Wrench className="w-4 h-4 text-brand-emerald" />
                Explore Professional Services
              </Link>
              <Link
                href="/contact#quote"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-emerald-300 hover:text-white transition-colors"
              >
                <FileText className="w-4 h-4" />
                Request KES Quotation
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-white/10">
              <div>
                <div className="font-display text-xl font-bold text-white">8+</div>
                <div className="text-xs text-slate-400">Product Categories</div>
              </div>
              <div>
                <div className="font-display text-xl font-bold text-white">10</div>
                <div className="text-xs text-slate-400">Service Divisions</div>
              </div>
              <div>
                <div className="font-display text-xl font-bold text-brand-emerald">
                  KES
                </div>
                <div className="text-xs text-slate-400">Transparent Billing</div>
              </div>
              <div>
                <div className="font-display text-xl font-bold text-white">
                  Kakamega
                </div>
                <div className="text-xs text-slate-400">Serving All Kenya</div>
              </div>
            </div>
          </div>

          {/* Right-hand interactive summary card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white/8 backdrop-blur-md border border-white/15 p-6 sm:p-8 shadow-2xl space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-emerald">
                  Two Clear Ways We Serve You
                </span>
                <ShieldCheck className="w-5 h-5 text-brand-azure" />
              </div>

              <div className="p-4 rounded-2xl bg-brand-navy/70 border border-brand-violet/35 space-y-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-brand-violet/25 flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4 text-violet-300" />
                  </div>
                  <h2 className="font-display font-semibold text-white text-base">
                    Products / Online Store
                  </h2>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Purchase ICT hardware, biometrics, solar kits, electrical
                  gear, stationery &amp; branded items priced in Kenyan
                  Shillings (KSh).
                </p>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-violet-300 hover:text-white"
                >
                  Browse Catalogue <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="p-4 rounded-2xl bg-brand-navy/70 border border-brand-azure/35 space-y-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-brand-azure/25 flex items-center justify-center">
                    <Wrench className="w-4 h-4 text-sky-300" />
                  </div>
                  <h2 className="font-display font-semibold text-white text-base">
                    Professional Services &amp; Works
                  </h2>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Commission certified technicians, software engineers, solar
                  installers, interior fit-outs, surveys &amp; maintenance SLAs.
                </p>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-300 hover:text-white"
                >
                  View Service Divisions <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="pt-1 flex items-center justify-between text-xs text-slate-300">
                <span>Need fast assistance?</span>
                <a
                  href={`https://wa.me/${COMPANY.contact.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-brand-emerald hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp {COMPANY.contact.whatsappDisplay}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function IntroSection() {
  return (
    <section className="py-16 sm:py-20 bg-white border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-violet">
              Brief Introduction
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-brand-navy leading-tight">
              A Dependable Multi-Disciplinary Partner Built for Modern
              Organizations
            </h2>
            <p className="text-slate-600 leading-relaxed">
              <strong>GELWO Technologies</strong> is a Kakamega-headquartered
              technology, procurement and engineering solutions provider serving
              businesses, schools, healthcare facilities, NGOs and public
              institutions across Kenya.
            </p>
            <p className="text-slate-600 leading-relaxed">
              We bridge the gap between genuine equipment supply and skilled
              execution—so whether you are purchasing verified hardware or
              commissioning a complete technical installation, every stage is
              documented, transparent and backed by local support.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-navy text-white text-sm font-semibold hover:bg-brand-violet transition-colors"
              >
                About GELWO Technologies
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/portal"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 text-brand-navy text-sm font-semibold hover:border-brand-violet hover:text-brand-violet transition-colors"
              >
                Access Customer Portal
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                title: "Verified Hardware & Supplies",
                desc: "Genuine ICT, biometric, solar, electrical & stationery stock.",
                color: "border-l-brand-violet",
              },
              {
                title: "Skilled Technical Execution",
                desc: "Certified installations, software builds & facility works.",
                color: "border-l-brand-azure",
              },
              {
                title: "KES Quotations & LPOs",
                desc: "Clear Kenyan Shilling pricing, formal invoices & receipts.",
                color: "border-l-brand-emerald",
              },
              {
                title: "Dedicated Customer Portal",
                desc: "Track orders, service requests, quotes & payments online.",
                color: "border-l-brand-red",
              },
            ].map((card) => (
              <div
                key={card.title}
                className={`p-5 rounded-2xl bg-brand-cloud border border-slate-200/80 border-l-4 ${card.color} shadow-soft`}
              >
                <h3 className="font-display font-bold text-brand-navy text-base">
                  {card.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FeaturedProductsSection() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [enquiryNotice, setEnquiryNotice] = useState<string | null>(null);

  const categories = ["All", ...Array.from(new Set(FEATURED_PRODUCTS.map((p) => p.category)))];

  const visibleProducts =
    selectedCategory === "All"
      ? FEATURED_PRODUCTS
      : FEATURED_PRODUCTS.filter((p) => p.category === selectedCategory);

  return (
    <section className="py-16 sm:py-20 bg-brand-cloud">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-azure">
              03. Products / Store Preview
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-brand-navy mt-1">
              Featured Products &amp; Equipment
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-2xl">
              Browse verified products available for direct purchase or bulk
              institutional quotation in Kenyan Shillings (KES).
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-brand-navy hover:border-brand-violet hover:text-brand-violet transition-colors self-start"
          >
            Open Full Store ({PRODUCT_CATEGORIES.length} Categories)
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? "bg-brand-gradient text-white shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:border-brand-violet hover:text-brand-violet"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {enquiryNotice && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-brand-emerald/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-brand-navy">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-emerald shrink-0" />
              <span>{enquiryNotice}</span>
            </div>
            <Link
              href="/contact#quote"
              className="text-xs font-bold text-brand-violet hover:underline shrink-0"
            >
              Proceed to Quotation Form →
            </Link>
          </div>
        )}

        {/* Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProducts.map((product) => {
            const accentBar =
              product.accent === "violet"
                ? "from-brand-violet to-purple-400"
                : product.accent === "azure"
                ? "from-brand-azure to-sky-400"
                : "from-brand-emerald to-teal-400";

            return (
              <div
                key={product.id}
                className="group bg-white rounded-2xl border border-slate-200/80 shadow-soft hover:shadow-lg transition-all overflow-hidden flex flex-col"
              >
                <div className={`h-2 bg-gradient-to-r ${accentBar}`} />
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-brand-azure">
                        {product.category}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                          product.availability === "In Stock"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {product.availability}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-lg text-brand-navy group-hover:text-brand-violet transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {product.shortSpec}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                        Unit Price
                      </div>
                      <div className="font-display text-xl font-bold text-brand-navy">
                        {product.priceKES !== null
                          ? formatKES(product.priceKES)
                          : "Quote on Request"}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setEnquiryNotice(
                          `Added "${product.name}" (${
                            product.priceKES ? formatKES(product.priceKES) : "Quote"
                          }) to your quick enquiry.`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-cloud hover:bg-brand-violet hover:text-white text-brand-navy text-xs font-semibold border border-slate-200 transition-colors"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Enquire / Order
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ServicesSection() {
  return (
    <section className="py-16 sm:py-20 bg-white border-y border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-violet">
              04. Professional Services
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-brand-navy mt-1">
              10 Specialized Service Divisions
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-2xl">
              Separate from our hardware store, our technical and operations
              teams deliver end-to-end professional work, installations and
              maintenance.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-glow hover:opacity-95 transition-all self-start"
          >
            Request a Service Quote
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {MAIN_SERVICES.map((service) => {
            const Icon = SERVICE_ICONS[service.iconName];
            return (
              <Link
                key={service.id}
                href={service.href}
                className="group p-5 rounded-2xl bg-brand-cloud border border-slate-200/80 hover:border-brand-violet/50 hover:bg-white hover:shadow-soft transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-brand-violet group-hover:bg-brand-gradient group-hover:text-white group-hover:border-transparent transition-all mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-sm text-brand-navy group-hover:text-brand-violet transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {service.summary}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-azure group-hover:translate-x-0.5 transition-transform">
                  Learn more <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function WhyChooseSection() {
  return (
    <section className="py-16 sm:py-20 bg-brand-navy text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-emerald">
            The GELWO Advantage
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold mt-2">
            Why Organizations Choose GELWO Technologies
          </h2>
          <p className="text-slate-300 text-sm sm:text-base mt-3">
            Built around reliability, technical competence, and transparent
            Kenyan Shilling procurement.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {WHY_CHOOSE_GELWO.map((item) => (
            <div
              key={item.title}
              className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-brand-violet/60 transition-colors space-y-3"
            >
              <span className="inline-block px-3 py-1 rounded-full bg-brand-violet/25 border border-brand-violet/40 text-xs font-bold text-emerald-300">
                {item.metric}
              </span>
              <h3 className="font-display font-bold text-lg text-white">
                {item.title}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function IndustriesAndProjectsSection() {
  return (
    <section className="py-16 sm:py-20 bg-brand-cloud">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Industries Served */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-azure">
              Who We Serve
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-brand-navy mt-1">
              Industries &amp; Sectors Served
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {INDUSTRIES_SERVED.map((ind) => (
              <div
                key={ind.name}
                className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-soft flex items-start gap-3.5"
              >
                <div className="w-9 h-9 rounded-xl bg-brand-violet/10 text-brand-violet flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm text-brand-navy">
                    {ind.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {ind.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Featured Projects / Work Samples */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-violet">
                Track Record
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-brand-navy mt-1">
                Featured Projects &amp; Work Samples
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-azure hover:underline"
            >
              Discuss a similar project <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURED_PROJECTS.map((proj) => (
              <div
                key={proj.id}
                className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-soft flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-brand-violet">
                      {proj.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <MapPin className="w-3 h-3 text-brand-emerald" />
                      {proj.location}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-brand-navy">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {proj.outcome}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs font-semibold text-brand-emerald">
                  <Layers className="w-3.5 h-3.5" />
                  Completed &amp; Verified
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function EngagementAndTestimonialsSection() {
  return (
    <section className="py-16 sm:py-20 bg-white border-t border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* How to Engage GELWO */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-violet">
              Simple Process
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-brand-navy mt-1">
              How to Engage GELWO
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ENGAGEMENT_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative p-6 rounded-2xl bg-brand-cloud border border-slate-200/80"
              >
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-brand-gradient text-white font-display font-bold text-sm mb-4 shadow-sm">
                  {item.step}
                </span>
                <h3 className="font-display font-bold text-base text-brand-navy">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Customer Testimonials */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-emerald">
              Client Feedback
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-brand-navy mt-1">
              Trusted by Institutions &amp; Enterprises
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.id}
                className="p-6 rounded-2xl bg-brand-cloud border border-slate-200/80 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <Quote className="w-6 h-6 text-brand-violet/40" />
                  <p className="text-sm text-slate-700 leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-200/70">
                  <div className="font-display font-bold text-sm text-brand-navy">
                    {t.author}
                  </div>
                  <div className="text-xs text-slate-500">
                    {t.role} • {t.organization}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CtaBannerSection() {
  return (
    <section className="py-16 bg-brand-cloud">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-brand-gradient p-8 sm:p-12 text-white shadow-glow">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-emerald-200">
                Ready to Get Started?
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-bold leading-tight">
                Request a Formal KES Quotation or Speak With Our Team Today
              </h2>
              <p className="text-sm sm:text-base text-white/90 max-w-2xl">
                Visit us at Old National Housing, Lwande Apartment, Door 52,
                along Kisumu–Kakamega Highway, or reach us directly between{" "}
                {COMPANY.contact.businessHours.summary}.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
              <Link
                href="/contact#quote"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-brand-navy font-bold text-sm hover:bg-brand-cloud transition-colors"
              >
                <FileText className="w-4 h-4 text-brand-violet" />
                Request Quotation
              </Link>
              <a
                href={`https://wa.me/${COMPANY.contact.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand-navy/90 text-white font-semibold text-sm hover:bg-brand-navy transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-brand-emerald" />
                WhatsApp {COMPANY.contact.whatsappDisplay}
              </a>
              <a
                href={`tel:${COMPANY.contact.primaryPhoneTel}`}
                className="inline-flex items-center justify-center gap-2 text-xs font-semibold text-white/90 hover:text-white pt-1"
              >
                <Phone className="w-3.5 h-3.5" />
                Call {COMPANY.contact.primaryPhone} / {COMPANY.contact.secondaryPhone}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
