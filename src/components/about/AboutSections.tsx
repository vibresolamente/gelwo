import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  Cpu,
  ShoppingBag,
  Wrench,
  Briefcase,
  ShieldCheck,
  Award,
  Lightbulb,
  Users,
  CheckCircle2,
  TrendingUp,
  Building2,
  Landmark,
  GraduationCap,
  HeartPulse,
  Factory,
  UserCheck,
  Globe2,
  MapPin,
  FileBadge2,
  Compass,
  Target,
  Eye,
  Phone,
  Mail,
  Clock,
} from "lucide-react";
import { COMPANY } from "@/data/company";
import {
  COMPANY_FACTS,
  BUSINESS_AREAS_LIST,
  WHO_WE_ARE_PILLARS,
  BUSINESS_DIVISIONS,
  MISSION_STATEMENT,
  VISION_STATEMENT,
  COMPANY_OBJECTIVES,
  CORE_VALUES,
  APPROACH_STEPS,
  WHY_CHOOSE_BENEFITS,
  TARGET_CUSTOMER_GROUPS,
  QUALITY_COMMITMENTS,
  IdentityPillar,
  CoreValue,
  CustomerGroup,
} from "@/data/aboutContent";

const PILLAR_ICONS: Record<IdentityPillar["iconName"], React.ElementType> = {
  Cpu,
  ShoppingBag,
  Wrench,
  Briefcase,
};

const VALUE_ICONS: Record<CoreValue["iconName"], React.ElementType> = {
  ShieldCheck,
  Award,
  Lightbulb,
  Users,
  CheckCircle2,
  TrendingUp,
};

const GROUP_ICONS: Record<CustomerGroup["iconName"], React.ElementType> = {
  Building2,
  Landmark,
  GraduationCap,
  HeartPulse,
  Factory,
  UserCheck,
};

export function AboutHeroSection() {
  return (
    <section className="relative overflow-hidden bg-brand-navy text-white">
      <div
        className="absolute inset-0 bg-grid-pattern opacity-35 pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -top-28 -right-28 w-[460px] h-[460px] rounded-full bg-brand-violet/25 blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-28 -left-24 w-[400px] h-[400px] rounded-full bg-brand-azure/20 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-slate-300 mb-6"
        >
          <Link href="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-brand-emerald font-semibold">About Us</span>
        </nav>

        <div className="max-w-3xl space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-semibold tracking-wider uppercase text-emerald-300">
            About GELWO Technologies • Est. 2022
          </span>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
            {COMPANY.tagline}
          </h1>

          <p className="text-base sm:text-lg text-slate-200 leading-relaxed">
            GELWO Technologies is a multi-sector solutions company focused on
            delivering technology, products, supplies and professional services
            that help individuals, businesses and institutions meet their
            operational needs.
          </p>

          <div className="pt-2 flex flex-wrap gap-3.5">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-glow hover:opacity-95 transition-all"
            >
              Explore Our Services
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-sm font-semibold transition-all"
            >
              Contact GELWO
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CompanyOverviewSection() {
  return (
    <section className="py-16 sm:py-20 bg-white border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Overview Narrative */}
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-violet">
              02. Company Overview
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-brand-navy leading-tight">
              Bringing Technology, Supplies &amp; Professional Services Under
              One Roof
            </h2>
            <p className="text-slate-600 leading-relaxed">
              <strong>GELWO Technologies</strong> is a registered business
              established in <strong>2022</strong>, operating from{" "}
              <strong>Kakamega County, Kenya</strong>. Rather than operating in
              a single narrow trade, GELWO brings together complementary
              capabilities under one dependable organisation so customers can
              obtain verified products and professional execution through one
              point of contact.
            </p>

            <div className="pt-2">
              <h3 className="font-display font-bold text-sm uppercase tracking-wider text-brand-navy mb-3">
                Our Integrated Business Areas Include:
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {BUSINESS_AREAS_LIST.map((area) => (
                  <div
                    key={area}
                    className="flex items-start gap-2 text-sm text-slate-700"
                  >
                    <CheckCircle2 className="w-4 h-4 text-brand-emerald shrink-0 mt-0.5" />
                    <span>{area}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Compact Company Facts Panel */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-brand-cloud border border-slate-200/90 shadow-soft overflow-hidden">
              <div className="bg-brand-navy px-6 py-4 text-white flex items-center justify-between">
                <span className="font-display font-bold text-base">
                  Company Facts
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-brand-emerald/20 text-emerald-300">
                  Verified Profile
                </span>
              </div>
              <dl className="divide-y divide-slate-200/80">
                {COMPANY_FACTS.map((fact) => (
                  <div
                    key={fact.label}
                    className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                  >
                    <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {fact.label}
                    </dt>
                    <dd className="text-sm font-semibold text-brand-navy sm:text-right">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function BackgroundAndWhoWeAreSection() {
  return (
    <section className="py-16 sm:py-20 bg-brand-cloud">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* 03. Our Background / Our Story */}
        <div className="rounded-3xl bg-white border border-slate-200/80 shadow-soft p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-4 space-y-3">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-azure">
              03. Our Background
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy">
              Built Around Practical Access &amp; Dependable Execution
            </h2>
          </div>
          <div className="lg:col-span-8 space-y-4 text-slate-600 leading-relaxed text-sm sm:text-base">
            <p>
              Established in <strong>2022</strong>, GELWO Technologies was built
              around the opportunity to connect technology, products, supplies
              and professional services within a single business.
            </p>
            <p>
              We recognise that individuals, businesses and institutions often
              require more than one type of product or service to meet their
              operational needs—from sourcing dependable hardware to installing,
              maintaining and supporting those systems.
            </p>
            <p>
              Our focus is on continuous improvement, practical innovation and
              customer satisfaction as we strengthen our capabilities and grow
              into a trusted multi-sector solutions partner across Kenya and
              into international markets.
            </p>
          </div>
        </div>

        {/* 04. Who We Are */}
        <div>
          <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-violet">
              04. Who We Are
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-brand-navy">
              Solutions-Oriented. Technology-Focused. Customer-Driven.
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              We are driven by the belief that appropriate technology, quality
              products and reliable professional services make a meaningful
              difference in how people and organisations operate.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHO_WE_ARE_PILLARS.map((pillar) => {
              const Icon = PILLAR_ICONS[pillar.iconName];
              return (
                <div
                  key={pillar.title}
                  className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-soft hover:border-brand-violet/50 transition-all space-y-3"
                >
                  <div className="w-11 h-11 rounded-xl bg-brand-gradient text-white flex items-center justify-center shadow-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-brand-navy">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhatWeDoSection() {
  return (
    <section className="py-16 sm:py-20 bg-white border-y border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-violet">
              05. What We Do
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-brand-navy mt-1">
              Our Major Business Divisions
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-2xl">
              Explore how each division connects verified equipment with
              specialized service delivery.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/products"
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-brand-navy hover:border-brand-violet hover:text-brand-violet transition-colors"
            >
              Visit Store
            </Link>
            <Link
              href="/services"
              className="px-4 py-2 rounded-xl bg-brand-navy text-white text-xs font-semibold hover:bg-brand-violet transition-colors"
            >
              All Services
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {BUSINESS_DIVISIONS.map((div) => {
            const topBar =
              div.accent === "violet"
                ? "from-brand-violet to-purple-400"
                : div.accent === "azure"
                ? "from-brand-azure to-sky-400"
                : "from-brand-emerald to-teal-400";
            return (
              <div
                key={div.title}
                className="group rounded-2xl bg-brand-cloud border border-slate-200/80 hover:bg-white hover:shadow-soft transition-all overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className={`h-1.5 bg-gradient-to-r ${topBar}`} />
                  <div className="p-6 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-brand-azure">
                      {div.focus}
                    </div>
                    <h3 className="font-display font-bold text-lg text-brand-navy group-hover:text-brand-violet transition-colors">
                      {div.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {div.description}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-5">
                  <Link
                    href={div.href}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-violet hover:underline"
                  >
                    Explore Solutions <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function MissionVisionValuesSection() {
  return (
    <section className="py-16 sm:py-20 bg-brand-navy text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* 06. Mission & Vision Side-by-Side */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-emerald">
              06. Direction &amp; Purpose
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold mt-1">
              Our Mission, Vision &amp; Objectives
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-8 rounded-2xl bg-white/8 border border-brand-violet/40 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-brand-violet/25 flex items-center justify-center text-violet-300">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-bold">Our Mission</h3>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {MISSION_STATEMENT}
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-white/8 border border-brand-azure/40 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-brand-azure/25 flex items-center justify-center text-sky-300">
                <Eye className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-bold">Our Vision</h3>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {VISION_STATEMENT}
              </p>
            </div>
          </div>

          {/* Objectives */}
          <div className="mt-6 p-6 sm:p-8 rounded-2xl bg-white/5 border border-white/10">
            <h3 className="font-display font-bold text-base uppercase tracking-wider text-brand-emerald mb-4">
              Company Objectives
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {COMPANY_OBJECTIVES.map((obj) => (
                <div key={obj} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-brand-emerald shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 07. Six Core Values */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-azure">
              07. Guiding Principles
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold mt-1">
              Our Core Values
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CORE_VALUES.map((val) => {
              const Icon = VALUE_ICONS[val.iconName];
              return (
                <div
                  key={val.title}
                  className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-brand-emerald/50 transition-colors space-y-2.5"
                >
                  <div className="w-9 h-9 rounded-lg bg-brand-emerald/20 text-brand-emerald flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-white">
                    {val.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {val.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ApproachAndWhyChooseSection() {
  return (
    <section className="py-16 sm:py-20 bg-brand-cloud">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* 08. Our Approach (Horizontal 6-step on desktop, vertical on mobile) */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-violet">
              08. Our Approach
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-brand-navy mt-1">
              How We Deliver Customer Solutions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {APPROACH_STEPS.map((item) => (
              <div
                key={item.step}
                className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-soft flex flex-col justify-between"
              >
                <div>
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-brand-gradient text-white font-display font-bold text-xs mb-3">
                    {item.step}
                  </span>
                  <h3 className="font-display font-bold text-base text-brand-navy">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 09. Why Choose GELWO Technologies */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-azure">
              09. Customer Benefits
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-brand-navy mt-1">
              Why Choose GELWO Technologies?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {WHY_CHOOSE_BENEFITS.map((b) => (
              <div
                key={b.title}
                className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-soft space-y-2"
              >
                <div className="flex items-center gap-2 text-brand-violet">
                  <Compass className="w-4 h-4" />
                  <h3 className="font-display font-bold text-base text-brand-navy">
                    {b.title}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {b.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ServeReachComplianceSection() {
  return (
    <section className="py-16 sm:py-20 bg-white border-y border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* 10. Who We Serve */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-violet">
              10. Target Sectors
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-brand-navy mt-1">
              Who We Serve
            </h2>
            <p className="text-slate-600 text-sm mt-2">
              Our products and services are structured to support a diverse
              range of organisations and individuals.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TARGET_CUSTOMER_GROUPS.map((group) => {
              const Icon = GROUP_ICONS[group.iconName];
              return (
                <div
                  key={group.name}
                  className="p-5 rounded-2xl bg-brand-cloud border border-slate-200/80 flex items-start gap-3.5"
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-brand-violet flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm text-brand-navy">
                      {group.name}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {group.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 11. Geographical Reach & 12. Certifications / Accreditations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-7 rounded-2xl bg-brand-cloud border border-slate-200/80 space-y-4">
            <div className="flex items-center gap-2.5 text-brand-azure">
              <Globe2 className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-widest">
                11. Geographical Reach
              </span>
            </div>
            <h3 className="font-display text-2xl font-bold text-brand-navy">
              Rooted in Kenya. Looking Beyond Borders.
            </h3>
            <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
              <p>
                <strong>Kenya:</strong> Headquartered in Kakamega County, GELWO
                Technologies serves customers across different counties and
                sectors in Kenya.
              </p>
              <p>
                <strong>International Markets (Expansion Ambition):</strong> As
                we grow our capabilities and digital reach, we are building
                toward engaging customers and partners beyond Kenya.
              </p>
            </div>
          </div>

          <div className="p-7 rounded-2xl bg-brand-cloud border border-slate-200/80 space-y-4">
            <div className="flex items-center gap-2.5 text-brand-violet">
              <FileBadge2 className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-widest">
                12. Certifications &amp; Accreditations
              </span>
            </div>
            <h3 className="font-display text-2xl font-bold text-brand-navy">
              Verified Documentation &amp; Compliance
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              We publish only verified credentials. Official business
              registration documents, professional licences, supplier
              registrations and industry certifications—along with issuing
              authorities, dates and validity status—will be displayed here as
              verified documentation is added.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-600">
              <ShieldCheck className="w-4 h-4 text-brand-emerald" />
              Registered Business • Established 2022
            </div>
          </div>
        </div>

        {/* 13. Quality & Commitment + Head Office Contact */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-emerald">
              13. Quality &amp; Commitment
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy">
              Our Operating Commitments to Every Customer
            </h2>
            <div className="space-y-2.5 pt-1">
              {QUALITY_COMMITMENTS.map((item) => (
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

          <div className="lg:col-span-5 space-y-4">
            <div className="p-6 rounded-2xl bg-brand-navy text-white space-y-4">
              <h3 className="font-display font-bold text-lg">
                Head Office &amp; Live 3D Location
              </h3>
              <div className="space-y-3 text-xs sm:text-sm text-slate-300">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-brand-violet shrink-0 mt-0.5" />
                  <div>
                    <p>{COMPANY.contact.physicalAddress}</p>
                    <p className="text-emerald-300 font-mono text-xs mt-1">
                      GPS: {COMPANY.contact.gps.display}
                    </p>
                    <p className="text-slate-400 mt-1">
                      {COMPANY.contact.postalAddress}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-brand-emerald shrink-0" />
                  <span>
                    {COMPANY.contact.primaryPhone} / {COMPANY.contact.secondaryPhone}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-brand-azure shrink-0" />
                  <span>{COMPANY.contact.email}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-brand-emerald shrink-0" />
                  <span>
                    {COMPANY.contact.businessHours.weekdays} •{" "}
                    {COMPANY.contact.businessHours.sunday}
                  </span>
                </div>
              </div>
              <a
                href={COMPANY.contact.gps.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-emerald text-brand-navy text-xs font-bold hover:opacity-95"
              >
                Open Live 3D Coordinates in Google Maps →
              </a>
            </div>

            {/* Live 3D Satellite Map */}
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-soft bg-white">
              <iframe
                title="GELWO Technologies Kakamega 3D Satellite Map"
                src={`https://maps.google.com/maps?q=${COMPANY.contact.gps.lat},${COMPANY.contact.gps.lng}&t=k&z=18&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-56 border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutCtaSection() {
  return (
    <section className="py-16 bg-brand-cloud">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-brand-gradient p-8 sm:p-12 text-white text-center space-y-6 shadow-glow">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-emerald-200">
            14. Let&apos;s Work Together
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold">
            LET&apos;S BUILD SOMETHING BETTER TOGETHER.
          </h2>
          <p className="text-sm sm:text-base text-white/90 max-w-2xl mx-auto">
            Whether you need technology solutions, quality products,
            professional services or reliable supplies, GELWO Technologies is
            ready to discuss your requirements.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-brand-navy font-bold text-sm hover:bg-brand-cloud transition-colors"
            >
              Explore Our Products
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-navy text-white font-semibold text-sm hover:bg-brand-navy/90 transition-colors"
            >
              Discover Our Services
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/40 text-white font-semibold text-sm hover:bg-white/10 transition-colors"
            >
              Contact Us <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
