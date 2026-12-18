"use client";

import { Suspense, useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ShoppingBag,
  FileText,
  ArrowRight,
  Tag,
  Building2,
  ShieldCheck,
  Clock,
  CheckCircle2,
  SlidersHorizontal,
  Phone,
  MessageCircle,
  Truck,
  RotateCcw,
  Heart,
  Scale,
} from "lucide-react";
import StoreHeaderStrip from "@/components/store/StoreHeaderStrip";
import CompareBar from "@/components/store/CompareModal";
import {
  ORDER_STATUS_WORKFLOW,
  StoreProduct,
} from "@/data/storeCatalog";
import { COMPANY, formatKES } from "@/data/company";
import { useStore } from "@/context/StoreContext";

function StoreContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";

  const {
    addToCart,
    catalogProducts,
    catalogCategories,
    wishlistIds,
    compareIds,
    toggleWishlist,
    toggleCompare,
    promoCodes,
  } = useStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [pricingMode, setPricingMode] = useState<"all" | "priced" | "quote">("all");
  const [maxPriceKES, setMaxPriceKES] = useState<number>(150000);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) setSelectedCategory(cat);
  }, [searchParams]);

  const brands = useMemo(
    () => ["all", ...Array.from(new Set(catalogProducts.map((p) => p.brand)))],
    [catalogProducts]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalogProducts.filter((p) => {
      if (selectedCategory !== "all" && p.categorySlug !== selectedCategory) {
        return false;
      }
      if (selectedBrand !== "all" && p.brand !== selectedBrand) {
        return false;
      }
      if (pricingMode === "priced" && p.priceKES === null) {
        return false;
      }
      if (pricingMode === "quote" && p.priceKES !== null) {
        return false;
      }
      if (p.priceKES !== null && p.priceKES > maxPriceKES) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        p.name,
        p.sku,
        p.categoryName,
        p.subcategory,
        p.brand,
        p.model,
        p.shortDescription,
        ...p.specifications.map((s) => `${s.label} ${s.value}`),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [catalogProducts, searchQuery, selectedCategory, selectedBrand, pricingMode, maxPriceKES]);

  const handleAddToCart = (product: StoreProduct) => {
    addToCart(product, 1);
    setAddedToast(`Added "${product.name}" to your cart.`);
    setTimeout(() => setAddedToast(null), 3500);
  };

  return (
    <div className="bg-brand-cloud min-h-screen">
      <StoreHeaderStrip
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Store Hero */}
      <section className="relative overflow-hidden bg-brand-navy text-white py-14 sm:py-18">
        <div
          className="absolute inset-0 bg-grid-pattern opacity-30 pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-emerald" />
              Supplier-Fulfilled Online Store • Default Currency: KES (KSh)
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
              Everything Your Business Needs, In One Store.
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              Explore quality products and practical solutions from GELWO
              Technologies. Browse our catalogue, compare prices and place your
              order online—with supplier availability and final KSh pricing
              confirmed before payment.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#catalogue"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-glow hover:opacity-95"
              >
                <ShoppingBag className="w-4 h-4" />
                Shop Products
              </a>
              <Link
                href="/products/quote"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-sm font-semibold"
              >
                <FileText className="w-4 h-4 text-brand-emerald" />
                Request a Quote
              </Link>
            </div>
          </div>

          {/* Special Offers / Campaign Card */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl bg-white/8 border border-brand-violet/40 p-6 space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-emerald">
                <Tag className="w-4 h-4" />
                Special Offer &amp; Bulk Savings
              </div>
              <h2 className="font-display font-bold text-lg text-white">
                Corporate &amp; Institutional Procurement Desk
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Ordering multiple laptops, stationery cartons, solar kits or
                biometric terminals? Request an itemized KSh quotation with LPO
                support.
              </p>
              <Link
                href="/products/quote"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 hover:underline"
              >
                Submit Bulk Quote Request <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category (7 Initial Categories) */}
      <section className="py-12 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-brand-violet">
                Shop by Category
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy mt-1">
                7 Core Product Categories
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className="text-xs font-semibold text-brand-azure hover:underline self-start"
            >
              Show All Categories
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {catalogCategories.filter((c) => c.active).map((cat) => {
              const active = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.slug);
                    document
                      .getElementById("catalogue")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`text-left p-5 rounded-2xl border transition-all ${
                    active
                      ? "bg-brand-navy text-white border-brand-violet shadow-glow"
                      : "bg-brand-cloud border-slate-200/80 hover:border-brand-violet/50 hover:bg-white"
                  }`}
                >
                  <div
                    className={`text-[11px] font-bold uppercase tracking-wider ${
                      active ? "text-brand-emerald" : "text-brand-violet"
                    }`}
                  >
                    Category 0{cat.sortOrder}
                  </div>
                  <div className="font-display font-bold text-base mt-1">
                    {cat.name}
                  </div>
                  <p
                    className={`text-xs mt-1.5 leading-relaxed ${
                      active ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {cat.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Catalogue + Filters */}
      <section id="catalogue" className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {addedToast && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-brand-emerald/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-brand-navy">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-emerald shrink-0" />
                <span>{addedToast}</span>
              </div>
              <Link
                href="/products/cart"
                className="text-xs font-bold text-brand-violet hover:underline"
              >
                View Cart &amp; Checkout →
              </Link>
            </div>
          )}

          {/* Filter Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 mb-8 shadow-soft">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-navy mb-4">
              <SlidersHorizontal className="w-4 h-4 text-brand-violet" />
              Filter &amp; Search Products
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-brand-cloud text-sm text-brand-navy"
                >
                  <option value="all">All Categories</option>
                  {catalogCategories.filter((c) => c.active).map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Brand
                </label>
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-brand-cloud text-sm text-brand-navy"
                >
                  {brands.map((b) => (
                    <option key={b} value={b}>
                      {b === "all" ? "All Brands" : b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Order / Pricing Type
                </label>
                <select
                  value={pricingMode}
                  onChange={(e) =>
                    setPricingMode(e.target.value as "all" | "priced" | "quote")
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-brand-cloud text-sm text-brand-navy"
                >
                  <option value="all">All Products</option>
                  <option value="priced">Displayed Price (KSh)</option>
                  <option value="quote">Quotation Only</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Max Price: {formatKES(maxPriceKES)}
                </label>
                <input
                  type="range"
                  min={15000}
                  max={150000}
                  step={5000}
                  value={maxPriceKES}
                  onChange={(e) => setMaxPriceKES(Number(e.target.value))}
                  className="w-full accent-brand-violet mt-2"
                />
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-brand-navy">
              Catalogue ({filteredProducts.length} products)
            </h2>
            <span className="text-xs text-slate-500">
              Indicative prices in KSh — confirmed with supplier before payment
            </span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
              <p className="text-slate-600 text-sm">
                No products matched your current filter. Try clearing filters or
                request a custom quotation.
              </p>
              <Link
                href="/products/quote"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-xs font-semibold"
              >
                Request Custom Quotation
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => {
                const topBar =
                  product.accent === "violet"
                    ? "from-brand-violet to-purple-400"
                    : product.accent === "azure"
                    ? "from-brand-azure to-sky-400"
                    : "from-brand-emerald to-teal-400";

                return (
                  <div
                    key={product.id}
                    className="bg-white rounded-2xl border border-slate-200/80 shadow-soft hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className={`h-2 bg-gradient-to-r ${topBar}`} />
                      {product.imageDataUrl && (
                        <div className="h-44 w-full bg-slate-100 overflow-hidden border-b border-slate-100">
                          <img
                            src={product.imageDataUrl}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-6 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-azure">
                            {product.categoryName}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                              product.supplierStatus === "Supplier Available"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : product.supplierStatus ===
                                  "Confirming with Supplier"
                                ? "bg-amber-50 text-amber-700 border border-amber-200"
                                : "bg-violet-50 text-brand-violet border border-violet-200"
                            }`}
                          >
                            {product.supplierStatus}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => toggleWishlist(product.id)}
                              title="Save to Wishlist"
                              className={`p-1.5 rounded-lg border ${
                                wishlistIds.includes(product.id)
                                  ? "bg-red-50 border-red-200 text-brand-red"
                                  : "border-slate-200 text-slate-400 hover:text-brand-red"
                              }`}
                            >
                              <Heart className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleCompare(product.id)}
                              title="Compare Specs"
                              className={`p-1.5 rounded-lg border ${
                                compareIds.includes(product.id)
                                  ? "bg-brand-violet/10 border-brand-violet text-brand-violet"
                                  : "border-slate-200 text-slate-400 hover:text-brand-violet"
                              }`}
                            >
                              <Scale className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <h3 className="font-display font-bold text-lg text-brand-navy leading-snug">
                            {product.name}
                          </h3>
                          <div className="text-xs text-slate-500 mt-1">
                            {product.brand} • Model: {product.model} • SKU:{" "}
                            {product.sku}
                          </div>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed">
                          {product.shortDescription}
                        </p>

                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-brand-azure shrink-0" />
                            Est. Fulfilment: {product.fulfilmentEstimate}
                          </span>
                          <span className="font-semibold text-brand-navy">
                            Qty: {product.stockQuantity ?? 0}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-4 border-t border-slate-100 space-y-3">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                            {product.priceKES !== null
                              ? "Indicative Price"
                              : "Pricing"}
                          </div>
                          <div className="font-display text-xl font-bold text-brand-navy">
                            {product.priceKES !== null
                              ? formatKES(product.priceKES)
                              : "Quote on Request"}
                          </div>
                        </div>
                        <Link
                          href={`/products/${product.id}`}
                          className="text-xs font-semibold text-brand-azure hover:underline"
                        >
                          View Details →
                        </Link>
                      </div>

                      <div className="flex gap-2">
                        {product.directOrderEnabled && product.priceKES !== null ? (
                          <button
                            type="button"
                            onClick={() => handleAddToCart(product)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-navy hover:bg-brand-violet text-white text-xs font-semibold transition-colors"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            Add to Cart
                          </button>
                        ) : null}
                        <Link
                          href={`/products/quote?product=${encodeURIComponent(
                            product.name
                          )}`}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-brand-violet text-brand-navy hover:text-brand-violet text-xs font-semibold transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Request Quote
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Bulk & Institutional Procurement + Supplier Fulfilment Workflow */}
      <section className="py-14 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="rounded-3xl bg-brand-navy text-white p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-emerald">
                <Building2 className="w-4 h-4" />
                Bulk &amp; Institutional Procurement
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Ordering for a School, Office, Clinic or Organisation?
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Submit one consolidated quotation request for multiple items,
                technical specifications and scheduled delivery. GELWO confirms
                supplier stock and issues formal KSh proforma invoices.
              </p>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <Link
                href="/products/quote"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand-gradient text-white font-semibold text-sm shadow-glow"
              >
                Request Institutional Quote
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Store Policies, Order Lifecycle & Support */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-brand-cloud border border-slate-200/80 space-y-3">
              <div className="flex items-center gap-2 text-brand-violet font-display font-bold text-base">
                <Truck className="w-5 h-5" />
                Supplier-Fulfilled Order Rule
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every order starts as{" "}
                <strong>Awaiting supplier confirmation</strong>. We verify
                supplier stock, current KSh price and lead time before
                requesting payment—protecting you from stockouts or price
                surprises.
              </p>
              <div className="text-[11px] text-slate-500">
                Supports {ORDER_STATUS_WORKFLOW.length} tracked order statuses
                from confirmation to delivery.
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-brand-cloud border border-slate-200/80 space-y-3">
              <div className="flex items-center gap-2 text-brand-azure font-display font-bold text-base">
                <RotateCcw className="w-5 h-5" />
                Returns, Cancellations &amp; Refunds
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Orders may be cancelled prior to supplier dispatch, or returned
                for defective/incorrect items via your Customer Portal or
                support desk with order reference and supporting photos.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-brand-cloud border border-slate-200/80 space-y-3">
              <div className="flex items-center gap-2 text-brand-emerald font-display font-bold text-base">
                <Phone className="w-5 h-5" />
                Store Customer Support
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Call <strong>{COMPANY.contact.primaryPhone}</strong> /{" "}
                <strong>{COMPANY.contact.secondaryPhone}</strong> or email{" "}
                <strong>{COMPANY.contact.email}</strong> (
                {COMPANY.contact.businessHours.summary}).
              </p>
              <a
                href={`https://wa.me/${COMPANY.contact.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-emerald hover:underline"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp {COMPANY.contact.whatsappDisplay}
              </a>
            </div>
          </div>
        </div>
      </section>
      <CompareBar />
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm text-slate-500">
          Loading GELWO Store...
        </div>
      }
    >
      <StoreContent />
    </Suspense>
  );
}
