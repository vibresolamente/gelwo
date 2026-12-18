"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ChevronRight,
  ShoppingBag,
  FileText,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Package,
  ArrowRight,
  Star,
  Heart,
} from "lucide-react";
import StoreHeaderStrip from "@/components/store/StoreHeaderStrip";
import { formatKES } from "@/data/company";
import { useStore } from "@/context/StoreContext";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const {
    addToCart,
    catalogProducts,
    productReviews,
    addProductReview,
    wishlistIds,
    toggleWishlist,
    customer,
  } = useStore();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [revName, setRevName] = useState(customer?.fullName || "");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");

  const product = catalogProducts.find((p) => p.id === params.id);

  if (!product) {
    return (
      <div className="bg-brand-cloud min-h-screen">
        <StoreHeaderStrip />
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-brand-navy">
            Product Not Found
          </h1>
          <p className="text-sm text-slate-600">
            The product you requested could not be found in the catalogue.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold"
          >
            Return to Store
          </Link>
        </div>
      </div>
    );
  }

  const relatedProducts = catalogProducts.filter(
    (p) => p.id !== product.id && p.categorySlug === product.categorySlug
  ).slice(0, 3);

  const fallbackRelated =
    relatedProducts.length > 0
      ? relatedProducts
      : catalogProducts.filter((p) => p.id !== product.id).slice(0, 3);

  const handleAdd = () => {
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 3000);
  };

  return (
    <div className="bg-brand-cloud min-h-screen">
      <StoreHeaderStrip />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
        >
          <Link href="/" className="hover:text-brand-violet">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/products" className="hover:text-brand-violet">
            Products / Store
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link
            href={`/products?category=${product.categorySlug}`}
            className="hover:text-brand-violet"
          >
            {product.categoryName}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-brand-navy font-semibold">{product.name}</span>
        </nav>

        {/* Product Main Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-10">
          {/* Visual / Gallery */}
          <div className="lg:col-span-5 space-y-4">
            {product.imageDataUrl ? (
              <div className="aspect-square rounded-2xl overflow-hidden border border-slate-200 bg-white flex items-center justify-center">
                <img
                  src={product.imageDataUrl}
                  alt={product.name}
                  className="w-full h-full object-contain p-4"
                />
              </div>
            ) : (
              <div className="aspect-square rounded-2xl bg-brand-navy text-white p-8 flex flex-col justify-between relative overflow-hidden">
                <div
                  className="absolute inset-0 bg-grid-pattern opacity-35"
                  aria-hidden="true"
                />
                <div className="relative flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-emerald-300">
                    {product.categoryName}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    {product.sku}
                  </span>
                </div>

                <div className="relative flex flex-col items-center justify-center text-center my-auto space-y-3">
                  <div className="w-20 h-20 rounded-2xl bg-brand-gradient flex items-center justify-center shadow-glow">
                    <Package className="w-10 h-10 text-white" />
                  </div>
                  <div className="font-display font-bold text-lg">
                    {product.brand} — {product.model}
                  </div>
                  <div className="text-xs text-slate-300 max-w-xs">
                    Verified supplier-sourced product
                  </div>
                </div>

                <div className="relative text-[11px] text-slate-300 border-t border-white/10 pt-3 flex items-center justify-between">
                  <span>Warranty: {product.warranty}</span>
                  <span className="text-brand-emerald font-semibold">KES Store</span>
                </div>
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-azure">
                  {product.categoryName} • {product.subcategory}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {product.supplierStatus}
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy">
                {product.name}
              </h1>
              <div className="text-xs text-slate-500">
                Brand: <strong>{product.brand}</strong> • Model:{" "}
                <strong>{product.model}</strong> • SKU:{" "}
                <strong>{product.sku}</strong>
              </div>
            </div>

            {/* Price & Supplier Confirmation Rule */}
            <div className="p-5 rounded-2xl bg-brand-cloud border border-slate-200/80 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {product.priceKES !== null
                      ? "Current Displayed Price (Indicative)"
                      : "Quotation Required"}
                  </div>
                  <div className="font-display text-3xl font-bold text-brand-navy mt-0.5">
                    {product.priceKES !== null
                      ? formatKES(product.priceKES)
                      : "Request Formal KSh Quote"}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 text-xs font-medium text-brand-navy">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-brand-azure" />
                    {product.fulfilmentEstimate}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 font-semibold">
                    Available Quantity: {product.stockQuantity ?? 0} units
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>Supplier-Fulfilled Notice:</strong> GELWO confirms
                supplier availability, current purchase price and lead time
                before treating your order as confirmed or requesting payment.
              </p>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">
              {product.description}
            </p>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {product.directOrderEnabled && product.priceKES !== null && (
                <>
                  <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="px-3.5 py-2.5 text-sm font-bold text-brand-navy hover:bg-slate-100 rounded-l-xl"
                    >
                      −
                    </button>
                    <span className="px-4 py-2.5 text-sm font-semibold text-brand-navy">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => q + 1)}
                      className="px-3.5 py-2.5 text-sm font-bold text-brand-navy hover:bg-slate-100 rounded-r-xl"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAdd}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-glow hover:opacity-95"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Add to Cart
                  </button>
                </>
              )}

              <Link
                href={`/products/quote?product=${encodeURIComponent(
                  product.name
                )}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-300 bg-white hover:border-brand-violet text-brand-navy hover:text-brand-violet text-sm font-semibold transition-colors"
              >
                <FileText className="w-4 h-4" />
                Request Custom Quotation
              </Link>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border text-xs font-semibold ${
                  wishlistIds.includes(product.id)
                    ? "bg-red-50 border-red-200 text-brand-red"
                    : "border-slate-300 bg-white text-slate-600 hover:text-brand-red"
                }`}
              >
                <Heart className="w-4 h-4" />
                {wishlistIds.includes(product.id) ? "Saved" : "Save"}
              </button>
            </div>

            {added && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-brand-emerald/40 flex items-center justify-between text-xs text-brand-navy">
                <span className="inline-flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-brand-emerald" />
                  Added {qty} × {product.name} to your cart.
                </span>
                <Link
                  href="/products/cart"
                  className="font-bold text-brand-violet hover:underline"
                >
                  Go to Cart →
                </Link>
              </div>
            )}

            {/* Specifications Table */}
            <div className="pt-4">
              <h2 className="font-display font-bold text-base text-brand-navy mb-3">
                Technical Specifications
              </h2>
              <div className="rounded-2xl border border-slate-200 overflow-hidden">
                <dl className="divide-y divide-slate-200">
                  {product.specifications.map((spec) => (
                    <div
                      key={spec.label}
                      className="px-4 py-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs sm:text-sm"
                    >
                      <dt className="font-semibold text-slate-500">
                        {spec.label}
                      </dt>
                      <dd className="sm:col-span-2 font-medium text-brand-navy">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                  <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs sm:text-sm bg-brand-cloud">
                    <dt className="font-semibold text-slate-500">Warranty</dt>
                    <dd className="sm:col-span-2 font-medium text-brand-navy inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-brand-emerald" />
                      {product.warranty}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Verified Customer Reviews */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-6">
          <h2 className="font-display text-xl font-bold text-brand-navy">
            Customer Reviews (
            {productReviews.filter((r) => r.productId === product.id).length})
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addProductReview(product.id, revName || "Verified Buyer", revRating, revComment);
              setRevComment("");
            }}
            className="grid grid-cols-1 sm:grid-cols-4 gap-3"
          >
            <input
              required
              value={revName}
              onChange={(e) => setRevName(e.target.value)}
              placeholder="Your Name"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <select
              value={revRating}
              onChange={(e) => setRevRating(Number(e.target.value))}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-brand-cloud text-xs"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} Star{n > 1 ? "s" : ""}
                </option>
              ))}
            </select>
            <input
              required
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="Share your experience with this product..."
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:col-span-2"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-brand-navy text-white text-xs font-semibold sm:w-fit"
            >
              Post Review
            </button>
          </form>

          <div className="space-y-3">
            {productReviews
              .filter((r) => r.productId === product.id)
              .map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-xl bg-brand-cloud border border-slate-200 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-brand-navy">
                      {rev.customerName}
                      {rev.verifiedPurchase && (
                        <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px]">
                          Verified Purchase
                        </span>
                      )}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      {rev.rating}/5
                    </span>
                  </div>
                  <p className="text-slate-600">{rev.comment}</p>
                </div>
              ))}
          </div>
        </div>

        {/* Related Products */}
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-brand-navy mb-5">
            Related Products
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {fallbackRelated.map((rel) => (
              <Link
                key={rel.id}
                href={`/products/${rel.id}`}
                className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-soft hover:border-brand-violet/50 transition-all flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-brand-azure">
                    {rel.categoryName}
                  </div>
                  <div className="font-display font-bold text-base text-brand-navy mt-1">
                    {rel.name}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-sm font-bold text-brand-navy">
                  <span>
                    {rel.priceKES !== null
                      ? formatKES(rel.priceKES)
                      : "Quote on Request"}
                  </span>
                  <span className="text-xs font-semibold text-brand-violet inline-flex items-center gap-1">
                    View <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
