"use client";

import Link from "next/link";
import { X, ShoppingCart, Trash2, ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatKES } from "@/data/company";

export default function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotalKES,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    updateQuantity,
    removeFromCart,
  } = useStore();

  if (!isCartDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-brand-navy text-white">
          <div className="flex items-center gap-2 font-display font-bold text-base">
            <ShoppingCart className="w-5 h-5 text-brand-emerald" />
            <span>Your Cart ({cartCount})</span>
          </div>
          <button
            type="button"
            onClick={() => setIsCartDrawerOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/10"
            aria-label="Close cart drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {cart.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <p className="text-sm text-slate-500">Your cart is empty.</p>
              <Link
                href="/products"
                onClick={() => setIsCartDrawerOpen(false)}
                className="inline-flex px-4 py-2 rounded-xl bg-brand-gradient text-white text-xs font-semibold"
              >
                Browse Store
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.productId}
                className="p-3.5 rounded-xl bg-brand-cloud border border-slate-200 space-y-2"
              >
                <div className="flex justify-between gap-2">
                  <div className="text-xs font-bold text-brand-navy">
                    {item.name}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId)}
                    className="text-slate-400 hover:text-brand-red"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="px-2.5 py-1 font-bold"
                    >
                      −
                    </button>
                    <span className="px-2.5 py-1 font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      className="px-2.5 py-1 font-bold"
                    >
                      +
                    </button>
                  </div>
                  <span className="font-display font-bold text-brand-navy">
                    {formatKES(item.unitPriceKES * item.quantity)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-slate-200 bg-brand-cloud space-y-3">
            <div className="flex justify-between items-baseline">
              <span className="text-xs font-semibold text-slate-600">
                Estimated Subtotal
              </span>
              <span className="font-display font-bold text-xl text-brand-violet">
                {formatKES(cartSubtotalKES)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/products/cart"
                onClick={() => setIsCartDrawerOpen(false)}
                className="py-2.5 rounded-xl border border-slate-300 bg-white text-center text-xs font-semibold text-brand-navy"
              >
                Full Cart
              </Link>
              <Link
                href="/products/checkout"
                onClick={() => setIsCartDrawerOpen(false)}
                className="py-2.5 rounded-xl bg-brand-gradient text-white text-center text-xs font-semibold inline-flex items-center justify-center gap-1"
              >
                Checkout <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
