"use client";

import Link from "next/link";
import { Trash2, ArrowRight, ShoppingCart, ArrowLeft, ShieldCheck } from "lucide-react";
import StoreHeaderStrip from "@/components/store/StoreHeaderStrip";
import { useStore } from "@/context/StoreContext";
import { formatKES } from "@/data/company";

export default function CartPage() {
  const {
    cart,
    cartSubtotalKES,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useStore();

  const estimatedDeliveryKES = cart.length > 0 ? 500 : 0;
  const estimatedTotalKES = cartSubtotalKES + estimatedDeliveryKES;

  return (
    <div className="bg-brand-cloud min-h-screen">
      <StoreHeaderStrip />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy">
              Shopping Cart
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Review selected items before submitting your order for supplier
              confirmation.
            </p>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-brand-red hover:underline"
            >
              Clear Cart
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-4 shadow-soft">
            <div className="w-14 h-14 rounded-2xl bg-brand-cloud mx-auto flex items-center justify-center text-brand-violet">
              <ShoppingCart className="w-7 h-7" />
            </div>
            <h2 className="font-display text-xl font-bold text-brand-navy">
              Your cart is currently empty
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Browse our Store catalogue to add ICT hardware, solar kits,
              stationery or biometric equipment, or request a custom quotation.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-glow"
              >
                Browse Products
              </Link>
              <Link
                href="/products/quote"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-300 text-brand-navy text-sm font-semibold"
              >
                Request a Quote
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items */}
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.productId}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-brand-azure">
                      {item.categoryName} • SKU: {item.sku}
                    </div>
                    <Link
                      href={`/products/${item.productId}`}
                      className="font-display font-bold text-base text-brand-navy hover:text-brand-violet"
                    >
                      {item.name}
                    </Link>
                    <div className="text-xs text-slate-500">
                      Unit Price: {formatKES(item.unitPriceKES)} •{" "}
                      {item.fulfilmentEstimate}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="inline-flex items-center rounded-xl border border-slate-200">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity - 1)
                        }
                        className="px-3 py-1.5 text-sm font-bold text-brand-navy hover:bg-slate-100 rounded-l-xl"
                      >
                        −
                      </button>
                      <span className="px-3.5 py-1.5 text-sm font-semibold text-brand-navy">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity + 1)
                        }
                        className="px-3 py-1.5 text-sm font-bold text-brand-navy hover:bg-slate-100 rounded-r-xl"
                      >
                        +
                      </button>
                    </div>

                    <div className="text-right min-w-[110px]">
                      <div className="font-display font-bold text-base text-brand-navy">
                        {formatKES(item.unitPriceKES * item.quantity)}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId)}
                      className="p-2 rounded-lg text-slate-400 hover:text-brand-red hover:bg-red-50 transition-colors"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-xs font-semibold text-brand-azure hover:underline pt-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Continue Shopping
              </Link>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-5">
              <h2 className="font-display font-bold text-lg text-brand-navy">
                Estimated Order Summary
              </h2>

              <div className="space-y-2.5 text-sm border-b border-slate-100 pb-4">
                <div className="flex justify-between text-slate-600">
                  <span>Products Subtotal</span>
                  <span className="font-semibold text-brand-navy">
                    {formatKES(cartSubtotalKES)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Est. Delivery Charge (Configurable)</span>
                  <span className="font-semibold text-brand-navy">
                    {formatKES(estimatedDeliveryKES)}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-baseline">
                <span className="font-display font-bold text-base text-brand-navy">
                  Estimated Total
                </span>
                <span className="font-display font-bold text-2xl text-brand-violet">
                  {formatKES(estimatedTotalKES)}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-brand-cloud border border-slate-200 text-xs text-slate-600 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-emerald shrink-0 mt-0.5" />
                <span>
                  Payment is only initiated after GELWO confirms supplier
                  availability and final KSh pricing.
                </span>
              </div>

              <Link
                href="/products/checkout"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-glow hover:opacity-95"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
