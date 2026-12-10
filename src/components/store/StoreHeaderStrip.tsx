"use client";

import Link from "next/link";
import { Search, ShoppingCart, FileText, User } from "lucide-react";
import { STORE_ANNOUNCEMENT } from "@/data/storeCatalog";
import { useStore } from "@/context/StoreContext";

interface StoreHeaderStripProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
}

export default function StoreHeaderStrip({
  searchQuery = "",
  onSearchChange,
}: StoreHeaderStripProps) {
  const { cartCount } = useStore();

  return (
    <div className="bg-white border-b border-slate-200/80">
      {/* Store Announcement Strip */}
      <div className="bg-brand-gradient text-white text-center px-4 py-2 text-xs font-medium">
        {STORE_ANNOUNCEMENT}
      </div>

      {/* Store Utility Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1">
          <Link
            href="/products"
            className="font-display font-bold text-sm text-brand-navy whitespace-nowrap"
          >
            GELWO <span className="text-brand-violet">Store</span>
          </Link>

          {onSearchChange ? (
            <div className="relative flex-1 max-w-xl">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search products, brands, models, SKUs or specifications..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-brand-cloud border border-slate-200 text-sm text-brand-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-violet/40 focus:border-brand-violet"
              />
            </div>
          ) : (
            <Link
              href="/products"
              className="text-xs font-semibold text-brand-azure hover:underline"
            >
              ← Back to Store Catalogue
            </Link>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/products/quote"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-brand-navy hover:border-brand-violet hover:text-brand-violet transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-brand-violet" />
            Request a Quote
          </Link>

          <Link
            href="/portal"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:border-brand-azure hover:text-brand-azure transition-colors"
          >
            <User className="w-3.5 h-3.5" />
            Sign In / Account
          </Link>

          <Link
            href="/products/cart"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-navy text-white text-xs font-semibold hover:bg-brand-violet transition-colors"
          >
            <ShoppingCart className="w-4 h-4 text-brand-emerald" />
            <span>Cart</span>
            <span className="px-1.5 py-0.5 rounded-full bg-brand-emerald text-brand-navy font-bold text-[11px]">
              {cartCount}
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
