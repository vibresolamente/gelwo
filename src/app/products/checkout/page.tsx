"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ShieldCheck, ArrowRight } from "lucide-react";
import StoreHeaderStrip from "@/components/store/StoreHeaderStrip";
import LocationPickerMap from "@/components/maps/LocationPickerMap";
import { useStore, SubmittedOrder } from "@/context/StoreContext";
import { formatKES } from "@/data/company";
import { lookupTariffForDistance } from "@/data/delivery";

export default function CheckoutPage() {
  const {
    cart,
    cartSubtotalKES,
    placeOrder,
    promoCodes,
    customer,
    deliveryHQ,
    deliveryTariffs,
    upsertDeliveryRecord,
  } = useStore();
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [customerType, setCustomerType] = useState<"guest" | "registered">(
    "guest"
  );
  const [fulfilmentMethod, setFulfilmentMethod] = useState<
    "delivery" | "collection"
  >("delivery");
  const [paymentPreference, setPaymentPreference] = useState<
    | "Cash on Delivery"
    | "Bank Transfer (KCB – Acc 1335480404)"
    | "Paystack (M-Pesa & Card)"
  >("Paystack (M-Pesa & Card)");
  const [paying, setPaying] = useState(false);
  const [paystackVerified, setPaystackVerified] = useState<{
    paid: boolean;
    reference: string;
    amountKES?: number | null;
    channel?: string | null;
  } | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [county, setCounty] = useState("Kakamega");
  const [town, setTown] = useState("");
  const [estate, setEstate] = useState("");
  const [street, setStreet] = useState("");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [deliveryLat, setDeliveryLat] = useState(deliveryHQ.lat);
  const [deliveryLng, setDeliveryLng] = useState(deliveryHQ.lng);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [routeStatus, setRouteStatus] = useState<
    "IDLE" | "LOADING" | "CALCULATED" | "UNAVAILABLE"
  >("IDLE");
  const [routeError, setRouteError] = useState<string | null>(null);

  const [submittedOrder, setSubmittedOrder] = useState<SubmittedOrder | null>(
    null
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("paystack_ref") || params.get("reference");
    if (!ref) return;
    fetch(`/api/paystack/verify?reference=${encodeURIComponent(ref)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.ok) {
          setPaystackVerified({
            paid: Boolean(data.paid),
            reference: ref,
            amountKES: data.amountKES,
            channel: data.channel,
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (fulfilmentMethod === "collection") {
      setDistanceKm(0);
      setRouteStatus("CALCULATED");
      setRouteError(null);
      return;
    }

    let cancelled = false;
    setRouteStatus("LOADING");
    setRouteError(null);

    fetch("/api/delivery/route", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fromLat: deliveryHQ.lat,
        fromLng: deliveryHQ.lng,
        toLat: deliveryLat,
        toLng: deliveryLng,
      }),
    })
      .then((r) => r.json())
      .then((res) => {
        if (cancelled) return;
        if (res?.ok && typeof res.distanceKm === "number") {
          setDistanceKm(res.distanceKm);
          setRouteStatus("CALCULATED");
          setRouteError(null);
        } else {
          setDistanceKm(null);
          setRouteStatus("UNAVAILABLE");
          setRouteError(
            res?.error || "Road distance unavailable. Manual delivery quotation required."
          );
        }
      })
      .catch(() => {
        if (cancelled) return;
        setDistanceKm(null);
        setRouteStatus("UNAVAILABLE");
        setRouteError("Unable to reach road-routing service. Manual delivery quotation required.");
      });

    return () => {
      cancelled = true;
    };
  }, [deliveryHQ.lat, deliveryHQ.lng, deliveryLat, deliveryLng, fulfilmentMethod]);

  const tariffLookup =
    fulfilmentMethod === "delivery" && routeStatus === "CALCULATED" && distanceKm !== null
      ? lookupTariffForDistance(distanceKm, deliveryTariffs)
      : { tier: null, feeKES: 0, manualQuoteRequired: fulfilmentMethod === "delivery" && routeStatus !== "CALCULATED" };

  const manualQuoteRequired =
    fulfilmentMethod === "delivery" &&
    (routeStatus === "UNAVAILABLE" || tariffLookup.manualQuoteRequired);

  const deliveryFeeKES =
    cart.length === 0 || fulfilmentMethod === "collection" || manualQuoteRequired
      ? 0
      : tariffLookup.feeKES ?? 0;

  const activePromo = promoCodes.find(
    (p) => p.active && p.code === appliedPromoCode
  );
  const discountKES = activePromo
    ? activePromo.discountType === "PERCENT"
      ? Math.round((cartSubtotalKES * activePromo.discountValue) / 100)
      : activePromo.discountValue
    : 0;
  const totalKES = Math.max(0, cartSubtotalKES + deliveryFeeKES - discountKES);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (cart.length === 0) {
      setFormError("Your cart is empty. Please add a product first.");
      return;
    }
    if (!acceptedTerms) {
      setFormError("Please check the Terms & Conditions box before submitting your order.");
      return;
    }

    const order = placeOrder({
      customerId: customer?.id,
      customerType: customer ? "registered" : customerType,
      fullName,
      phone,
      email,
      organisation: organisation || undefined,
      county,
      town,
      estate,
      street,
      deliveryInstructions: deliveryInstructions || undefined,
      fulfilmentMethod,
      paymentPreference,
      deliveryLat,
      deliveryLng,
      roadDistanceKm: distanceKm,
      manualDeliveryQuote: manualQuoteRequired,
      items: cart,
      subtotalKES: cartSubtotalKES,
      deliveryFeeKES,
      totalKES,
    });

    if (fulfilmentMethod === "delivery") {
      upsertDeliveryRecord({
        orderRef: order.orderRef,
        customerName: fullName,
        destinationAddress: `${street}, ${estate}, ${town}, ${county}`,
        destinationLat: deliveryLat,
        destinationLng: deliveryLng,
        roadDistanceKm: distanceKm,
        routeStatus:
          routeStatus === "CALCULATED"
            ? manualQuoteRequired
              ? "MANUAL_QUOTATION"
              : "CALCULATED"
            : "UNAVAILABLE",
        customerDeliveryFeeKES: deliveryFeeKES,
        manualQuoteRequired,
        revisedQuoteKES: null,
        transportMode:
          distanceKm !== null && distanceKm > 15 ? "matatu_parcel" : "boda_local",
        primaryProviderId: null,
        finalMileProviderId: null,
        bodaCostKES: 0,
        matatuCostKES: 0,
        collectionHandlingKES: 0,
        finalMileCostKES: 0,
        dispatchApproved: !manualQuoteRequired,
        milestone: "Pending Review",
        createdAt: order.createdAt,
      });
    }

    if (paymentPreference === "Paystack (M-Pesa & Card)" && totalKES > 0) {
      setPaying(true);
      fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          amountKES: totalKES,
          reference: order.orderRef,
          fullName,
          phone,
        }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data?.ok && data.authorizationUrl) {
            window.location.href = data.authorizationUrl;
            return;
          }
          setPaying(false);
          setFormError(
            data?.error ||
              "Paystack is not configured yet. Your order has been saved — add PAYSTACK_SECRET_KEY in Vercel to enable instant M-Pesa & Card payment."
          );
          setSubmittedOrder(order);
        })
        .catch(() => {
          setPaying(false);
          setSubmittedOrder(order);
        });
      return;
    }

    setSubmittedOrder(order);
  };

  if (paystackVerified) {
    return (
      <div className="bg-brand-cloud min-h-screen">
        <StoreHeaderStrip />
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 sm:p-10 space-y-5 text-center">
            <div
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold ${
                paystackVerified.paid
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                  : "bg-amber-50 border border-amber-200 text-amber-800"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {paystackVerified.paid ? "Payment Confirmed via Paystack!" : "Payment Pending / Incomplete"}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy">
              Order Ref: {paystackVerified.reference}
            </h1>
            {paystackVerified.amountKES && (
              <p className="text-sm text-slate-600">
                Amount: <strong>{formatKES(paystackVerified.amountKES)}</strong>
                {paystackVerified.channel ? ` • Paid via ${paystackVerified.channel}` : ""}
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/portal"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold"
              >
                Track in Customer Portal <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/products"
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-brand-navy text-sm font-semibold"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (submittedOrder) {
    return (
      <div className="bg-brand-cloud min-h-screen">
        <StoreHeaderStrip />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 sm:p-10 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              Order Recorded — {submittedOrder.status}
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy">
                Thank You, {submittedOrder.fullName}!
              </h1>
              <p className="text-sm text-slate-600">
                Order Reference:{" "}
                <strong className="text-brand-violet font-mono">
                  {submittedOrder.orderRef}
                </strong>
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-brand-cloud border border-slate-200 space-y-2 text-xs sm:text-sm text-slate-700">
              <p className="font-semibold text-brand-navy">
                What happens next (Supplier-Fulfilled Workflow):
              </p>
              <ol className="list-decimal pl-5 space-y-1">
                <li>
                  GELWO checks availability, current KSh price and lead time with
                  our supplier.
                </li>
                <li>
                  Once confirmed (or if a revised price needs your approval),
                  you receive an update via {submittedOrder.email} /{" "}
                  {submittedOrder.phone}.
                </li>
                <li>
                  Payment via <strong>{submittedOrder.paymentPreference}</strong>{" "}
                  is initiated only after final amount confirmation.
                </li>
              </ol>
            </div>

            <div className="border-t border-slate-100 pt-4 flex justify-between items-center text-sm">
              <span className="text-slate-600">Estimated Order Total:</span>
              <span className="font-display font-bold text-xl text-brand-navy">
                {formatKES(submittedOrder.totalKES)}
              </span>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold"
              >
                Continue Shopping
              </Link>
              <Link
                href="/portal"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 text-brand-navy text-sm font-semibold"
              >
                Track in Customer Portal <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-brand-cloud min-h-screen">
      <StoreHeaderStrip />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy mb-2">
          Checkout
        </h1>
        <p className="text-sm text-slate-600 mb-8">
          Complete your order as a Guest or Registered Customer. No payment is
          charged until GELWO confirms supplier availability.
        </p>

        {cart.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
            <p className="text-sm text-slate-600">
              Your cart is empty. Add products before checking out.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold"
            >
              Browse Store
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left Form */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-soft space-y-6">
              {/* Guest vs Registered Toggle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setCustomerType("guest")}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    customerType === "guest"
                      ? "border-brand-violet bg-brand-violet/5"
                      : "border-slate-200"
                  }`}
                >
                  <div className="font-display font-bold text-sm text-brand-navy">
                    Guest Checkout
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    No account required — receive an order reference link
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setCustomerType("registered")}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    customerType === "registered"
                      ? "border-brand-violet bg-brand-violet/5"
                      : "border-slate-200"
                  }`}
                >
                  <div className="font-display font-bold text-sm text-brand-navy">
                    Customer Account Checkout
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Link order to your Customer Portal &amp; order history
                  </div>
                </button>
              </div>

              {/* Contact Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number (M-Pesa / Contact) *
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 07XX XXX XXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Organisation Name (Optional)
                  </label>
                  <input
                    value={organisation}
                    onChange={(e) => setOrganisation(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              {/* Delivery / Collection */}
              <div className="space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy">
                  Delivery or Collection Preference
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFulfilmentMethod("delivery")}
                    className={`p-3.5 rounded-xl border text-left text-xs font-semibold ${
                      fulfilmentMethod === "delivery"
                        ? "border-brand-azure bg-brand-azure/5 text-brand-navy"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    Delivery to Address ({formatKES(500)} est.)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfilmentMethod("collection")}
                    className={`p-3.5 rounded-xl border text-left text-xs font-semibold ${
                      fulfilmentMethod === "collection"
                        ? "border-brand-azure bg-brand-azure/5 text-brand-navy"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    Physical Collection — Kakamega Office (KSh 0)
                  </button>
                </div>
              </div>

              {/* Address Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    County *
                  </label>
                  <input
                    required
                    value={county}
                    onChange={(e) => setCounty(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Town *
                  </label>
                  <input
                    required
                    value={town}
                    onChange={(e) => setTown(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Estate / Area *
                  </label>
                  <input
                    required
                    value={estate}
                    onChange={(e) => setEstate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Street / Building *
                  </label>
                  <input
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Delivery Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <LocationPickerMap
                lat={deliveryLat}
                lng={deliveryLng}
                onChange={(la, ln) => {
                  setDeliveryLat(la);
                  setDeliveryLng(ln);
                }}
                label="Select Exact Delivery Place & Coordinates on Map"
              />

              {/* Preferred Payment Method */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-navy mb-2">
                  Preferred Payment Method (Initiated After Confirmation)
                </label>
                <select
                  value={paymentPreference}
                  onChange={(e) =>
                    setPaymentPreference(
                      e.target.value as typeof paymentPreference
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-brand-cloud"
                >
                  <option value="Paystack (M-Pesa & Card)">
                    Paystack — M-Pesa STK Push &amp; Visa/Mastercard (Instant)
                  </option>
                  <option value="Cash on Delivery">
                    Cash on Delivery (Pay upon delivery/collection)
                  </option>
                  <option value="Bank Transfer (KCB – Acc 1335480404)">
                    Bank Transfer — Kenya Commercial Bank (KCB) Account: 1335480404
                  </option>
                </select>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => {
                    setAcceptedTerms(e.target.checked);
                    if (e.target.checked) setFormError(null);
                  }}
                  className="mt-0.5 w-4 h-4 accent-brand-violet shrink-0"
                />
                <span>
                  I accept GELWO Technologies&apos; Store Terms, Privacy,
                  Delivery &amp; Returns Policy, and understand that supplier
                  availability and final KSh price will be confirmed before
                  payment.
                </span>
              </label>
            </div>

            {/* Right Summary */}
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-5">
              <h2 className="font-display font-bold text-lg text-brand-navy">
                Order Summary
              </h2>
              <div className="space-y-2.5 text-xs border-b border-slate-100 pb-4">
                {cart.map((item) => (
                  <div
                    key={item.productId}
                    className="flex justify-between gap-2 text-slate-700"
                  >
                    <span>
                      {item.quantity} × {item.name}
                    </span>
                    <span className="font-semibold shrink-0">
                      {formatKES(item.unitPriceKES * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatKES(cartSubtotalKES)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Distance (Road)</span>
                  <span className="font-semibold text-brand-navy">
                    {fulfilmentMethod === "collection"
                      ? "Self-Collection"
                      : routeStatus === "LOADING"
                      ? "Calculating..."
                      : distanceKm !== null
                      ? `${distanceKm.toFixed(2)} km`
                      : "Unavailable"}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Method</span>
                  <span className="font-semibold text-brand-navy">
                    {fulfilmentMethod === "collection"
                      ? "HQ Self-Collection"
                      : manualQuoteRequired
                      ? "Manual Quotation"
                      : distanceKm !== null && distanceKm > 15
                      ? "Matatu Parcel"
                      : "Boda Boda (Local)"}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Charge</span>
                  <span
                    className={
                      manualQuoteRequired
                        ? "text-amber-700 font-semibold"
                        : deliveryFeeKES === 0
                        ? "text-emerald-700 font-semibold"
                        : "font-semibold"
                    }
                  >
                    {manualQuoteRequired
                      ? "Manual Quote"
                      : deliveryFeeKES === 0
                      ? "FREE"
                      : formatKES(deliveryFeeKES)}
                  </span>
                </div>
                {routeError && fulfilmentMethod === "delivery" && (
                  <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2 leading-snug">
                    {routeError}
                  </p>
                )}
                {discountKES > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Promo ({appliedPromoCode})</span>
                    <span>− {formatKES(discountKES)}</span>
                  </div>
                )}
                <div className="flex gap-2 pt-2">
                  <input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (e.g. GELWO1000)"
                    className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs uppercase"
                  />
                  <button
                    type="button"
                    onClick={() => setAppliedPromoCode(promoInput.trim().toUpperCase())}
                    className="px-3 py-1.5 rounded-xl bg-brand-navy text-white text-xs font-semibold"
                  >
                    Apply
                  </button>
                </div>
                <div className="flex justify-between font-display font-bold text-lg text-brand-navy pt-2 border-t border-slate-100">
                  <span>Payable (Upon Confirmation)</span>
                  <span className="text-brand-violet">
                    {formatKES(totalKES)}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-brand-cloud text-[11px] text-slate-600 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-emerald shrink-0 mt-0.5" />
                <span>
                  Order status will start as{" "}
                  <strong>Awaiting supplier confirmation</strong>.
                </span>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-brand-red">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={paying}
                className="w-full py-3.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-glow hover:opacity-95 disabled:opacity-60"
              >
                {paying
                  ? "Redirecting to Paystack..."
                  : paymentPreference === "Paystack (M-Pesa & Card)"
                  ? `Pay ${formatKES(totalKES)} with M-Pesa / Card`
                  : "Submit Order for Confirmation"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
