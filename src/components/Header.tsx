"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Menu,
  X,
  UserCheck,
  ArrowUpRight,
  ShoppingCart,
} from "lucide-react";
import { MAIN_NAVIGATION, NavItem } from "@/data/navigation";
import { COMPANY } from "@/data/company";
import { useStore } from "@/context/StoreContext";

export default function Header() {
  const pathname = usePathname();
  const { cartCount, setIsCartDrawerOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 py-3 gap-2 sm:gap-4 min-w-0">
          {/* Brand Logo — Always returns to Home */}
          <Link
            href="/"
            className="flex items-center gap-2 sm:gap-3 group min-w-0 shrink"
            aria-label="GELWO Technologies Home"
          >
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform p-1 shrink-0">
              <img
                src="/gelwo-logo.svg"
                alt="GELWO Technologies Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-display font-bold text-sm sm:text-lg tracking-tight text-brand-navy leading-none truncate">
                {COMPANY.name}
              </span>
              <span className="hidden sm:block text-[9px] lg:text-[10px] font-semibold tracking-wide text-brand-violet mt-1 truncate max-w-[260px] xl:max-w-none">
                {COMPANY.tagline}
              </span>
            </div>
          </Link>

          {/* Desktop Horizontal Navigation (6 Official Tabs) */}
          <nav
            className="hidden lg:flex items-center gap-1"
            aria-label="Main navigation"
          >
            {MAIN_NAVIGATION.map((item: NavItem) => {
              const active = isActive(item.href);

              if (item.isPortal) {
                return (
                  <div key={item.id} className="flex items-center gap-2 ml-2">
                    <button
                      type="button"
                      onClick={() => setIsCartDrawerOpen(true)}
                      className="relative inline-flex items-center justify-center p-2.5 rounded-xl border border-slate-200 text-brand-navy hover:border-brand-violet hover:text-brand-violet transition-colors"
                      aria-label="Open Shopping Cart"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      {cartCount > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-emerald text-brand-navy text-[10px] font-bold flex items-center justify-center">
                          {cartCount}
                        </span>
                      )}
                    </button>
                    <Link
                      href={item.href}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-gradient shadow-glow hover:opacity-95 transition-all ${
                        active ? "ring-2 ring-brand-violet ring-offset-2" : ""
                      }`}
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>{item.label}</span>
                    </Link>
                  </div>
                );
              }

              const hasDropdown = Boolean(item.dropdown && item.dropdown.length > 0);

              return (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => hasDropdown && setOpenDropdown(item.id)}
                  onMouseLeave={() => hasDropdown && setOpenDropdown(null)}
                >
                  <Link
                    href={item.href}
                    className={`relative inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                      active
                        ? "text-brand-violet bg-brand-violet/8"
                        : "text-slate-700 hover:text-brand-violet hover:bg-slate-100/80"
                    }`}
                  >
                    <span>{item.label}</span>
                    {hasDropdown && (
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          openDropdown === item.id ? "rotate-180" : ""
                        }`}
                      />
                    )}
                    {active && (
                      <span
                        className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-brand-gradient"
                        aria-hidden="true"
                      />
                    )}
                  </Link>

                  {/* Dropdown Menu for Products / Store & Services */}
                  {hasDropdown && openDropdown === item.id && (
                    <div className="absolute left-0 top-full pt-2 w-[540px] z-50">
                      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-4">
                        <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-100">
                          <span className="text-xs font-bold uppercase tracking-wider text-brand-violet">
                            {item.label} Categories
                          </span>
                          <Link
                            href={item.href}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-azure hover:underline"
                          >
                            View All <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {item.dropdown?.map((sub) => (
                            <Link
                              key={sub.label}
                              href={sub.href}
                              onClick={() => setOpenDropdown(null)}
                              className="group p-2.5 rounded-xl hover:bg-brand-cloud transition-colors"
                            >
                              <div className="text-xs font-semibold text-brand-navy group-hover:text-brand-violet transition-colors">
                                {sub.label}
                              </div>
                              {sub.description && (
                                <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                                  {sub.description}
                                </div>
                              )}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Mobile Cart & Menu Toggle */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              href="/products/cart"
              className="relative inline-flex items-center justify-center p-2.5 rounded-xl border border-slate-200 text-brand-navy hover:bg-slate-100 transition-colors"
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-brand-emerald text-white text-[11px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex items-center justify-center p-2.5 rounded-xl border border-slate-200 text-brand-navy hover:bg-slate-100 transition-colors"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Collapsible Menu Preserving All 6 Destinations */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white max-h-[82vh] overflow-y-auto">
          <nav
            className="px-4 py-4 space-y-1.5"
            aria-label="Mobile navigation"
          >
            {MAIN_NAVIGATION.map((item) => {
              const active = isActive(item.href);
              const hasDropdown = Boolean(item.dropdown && item.dropdown.length > 0);
              const isExpanded = mobileExpanded === item.id;

              if (item.isPortal) {
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="mt-3 flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl text-sm font-semibold text-white bg-brand-gradient shadow-glow"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              }

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-100 overflow-hidden"
                >
                  <div className="flex items-center justify-between">
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex-1 flex items-center gap-2.5 px-3.5 py-3 text-sm font-semibold ${
                        active
                          ? "text-brand-violet bg-brand-violet/8"
                          : "text-brand-navy"
                      }`}
                    >
                      <span className="text-[11px] font-bold text-slate-400">
                        {item.number}
                      </span>
                      <span>{item.label}</span>
                    </Link>

                    {hasDropdown && (
                      <button
                        type="button"
                        onClick={() =>
                          setMobileExpanded(isExpanded ? null : item.id)
                        }
                        className="px-3.5 py-3 text-slate-500 hover:text-brand-violet"
                        aria-label={`Toggle ${item.label} categories`}
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  {hasDropdown && isExpanded && (
                    <div className="bg-brand-cloud px-3.5 py-2 space-y-1 border-t border-slate-100">
                      {item.dropdown?.map((sub) => (
                        <Link
                          key={sub.label}
                          href={sub.href}
                          onClick={() => setMobileOpen(false)}
                          className="block py-1.5 text-xs font-medium text-slate-700 hover:text-brand-violet"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
