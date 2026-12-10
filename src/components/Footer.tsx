import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  ArrowUpRight,
} from "lucide-react";
import { COMPANY } from "@/data/company";
import {
  MAIN_NAVIGATION,
  PRODUCT_CATEGORIES,
  SERVICE_CATEGORIES,
} from "@/data/navigation";

export default function Footer() {
  return (
    <footer className="bg-brand-navy text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center p-1 shadow-sm">
                <img
                  src="/gelwo-logo.svg"
                  alt="GELWO Technologies Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="font-display font-bold text-lg text-white leading-none">
                  {COMPANY.name}
                </div>
                <div className="text-[10px] font-semibold tracking-widest text-brand-emerald mt-1">
                  {COMPANY.tagline}
                </div>
              </div>
            </Link>

            <p className="text-sm text-slate-400 leading-relaxed">
              {COMPANY.statement} Delivering verified technology hardware,
              general supplies, solar &amp; electrical engineering, and
              professional services across Kenya.
            </p>

            {/* Social Links */}
            <div className="pt-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                Connect With Us
              </div>
              <div className="flex flex-wrap gap-2">
                {COMPANY.socials.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-brand-violet/30 border border-white/10 text-xs font-medium text-slate-200 transition-colors"
                  >
                    {social.name}
                    <ArrowUpRight className="w-3 h-3 text-slate-400" />
                  </a>
                ))}
                <a
                  href={`https://wa.me/${COMPANY.contact.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-emerald/20 hover:bg-brand-emerald/30 border border-brand-emerald/40 text-xs font-semibold text-emerald-300 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-display font-semibold text-white text-sm uppercase tracking-wider mb-4">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              {MAIN_NAVIGATION.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="hover:text-white transition-colors inline-flex items-center gap-2"
                  >
                    <span className="text-[11px] text-brand-violet font-semibold">
                      {item.number}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Top Products & Services */}
          <div className="lg:col-span-3">
            <h3 className="font-display font-semibold text-white text-sm uppercase tracking-wider mb-4">
              Solutions &amp; Catalog
            </h3>
            <ul className="space-y-2 text-sm">
              {PRODUCT_CATEGORIES.slice(0, 4).map((cat) => (
                <li key={cat.label}>
                  <Link
                    href={cat.href}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {cat.label}
                  </Link>
                </li>
              ))}
              {SERVICE_CATEGORIES.slice(0, 3).map((srv) => (
                <li key={srv.label}>
                  <Link
                    href={srv.href}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {srv.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Location */}
          <div className="lg:col-span-3 space-y-3 text-sm">
            <h3 className="font-display font-semibold text-white text-sm uppercase tracking-wider mb-4">
              Head Office
            </h3>
            <div className="flex items-start gap-2.5 text-slate-400">
              <MapPin className="w-4 h-4 text-brand-violet shrink-0 mt-0.5" />
              <div>
                <p>{COMPANY.contact.physicalAddress}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {COMPANY.contact.postalAddress}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-brand-emerald shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <a
                  href={`tel:${COMPANY.contact.primaryPhoneTel}`}
                  className="block hover:text-white transition-colors"
                >
                  {COMPANY.contact.primaryPhone}
                </a>
                <a
                  href={`tel:${COMPANY.contact.secondaryPhoneTel}`}
                  className="block hover:text-white transition-colors"
                >
                  {COMPANY.contact.secondaryPhone}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-brand-azure shrink-0" />
              <a
                href={`mailto:${COMPANY.contact.email}`}
                className="hover:text-white transition-colors"
              >
                {COMPANY.contact.email}
              </a>
            </div>

            <div className="flex items-start gap-2.5 text-slate-400">
              <Clock className="w-4 h-4 text-brand-emerald shrink-0 mt-0.5" />
              <div>
                <div>{COMPANY.contact.businessHours.weekdays}</div>
                <div className="text-xs text-slate-500">
                  {COMPANY.contact.businessHours.sunday}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {COMPANY.name}. All rights reserved.
            Default Currency: Kenyan Shillings (KES).{" "}
            <Link
              href="/admin"
              title="Staff Access"
              className="text-slate-500 hover:text-slate-300 transition-colors"
            >
              @
            </Link>
          </p>
          <div className="flex items-center gap-4">
            <Link href="/contact" className="hover:text-slate-300 transition-colors">
              Request Quotation
            </Link>
            <Link href="/portal" className="hover:text-slate-300 transition-colors">
              Customer Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
