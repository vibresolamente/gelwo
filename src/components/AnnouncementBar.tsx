"use client";

import Link from "next/link";
import { Phone, Clock, Sparkles, ArrowRight } from "lucide-react";
import { COMPANY } from "@/data/company";

export default function AnnouncementBar() {
  return (
    <div className="bg-brand-navy text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-col lg:flex-row items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-center lg:text-left">
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-violet/25 border border-brand-violet/40 px-2 py-0.5 text-[11px] font-semibold text-emerald-300 shrink-0">
            <Sparkles className="w-3 h-3 text-brand-emerald" />
            KES Store &amp; Services
          </span>
          <p className="text-slate-200 leading-snug">
            {COMPANY.announcement}
          </p>
        </div>

        <div className="hidden md:flex items-center gap-4 shrink-0 text-slate-300">
          <a
            href={`tel:${COMPANY.contact.primaryPhoneTel}`}
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-brand-emerald" />
            <span>{COMPANY.contact.primaryPhone} / {COMPANY.contact.secondaryPhone}</span>
          </a>
          <span className="text-white/20">|</span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-brand-azure" />
            <span>{COMPANY.contact.businessHours.summary}</span>
          </span>
          <Link
            href="/contact#quote"
            className="inline-flex items-center gap-1 font-semibold text-brand-emerald hover:text-emerald-300 transition-colors"
          >
            Request Quote <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
