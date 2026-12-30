"use client";

import { useState } from "react";
import Link from "next/link";
import {
  UserCheck,
  Package,
  FileText,
  Wrench,
  Receipt,
  RotateCcw,
  Bell,
  User,
  LogOut,
  Search,
  CheckCircle2,
  MapPin,
  Plus,
  Trash2,
  KeyRound,
  LayoutDashboard,
  Download,
  Send,
  Navigation,
  Heart,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { COMPANY, formatKES } from "@/data/company";
import { TRANSPORT_MODE_LABELS } from "@/data/delivery";
import LiveRouteMap from "@/components/maps/LiveRouteMap";
import {
  downloadOrderReceiptOrInvoice,
  downloadServiceReceiptOrInvoice,
} from "@/utils/receiptGenerator";

type AuthMode = "login" | "register" | "recover";
type PortalTab =
  | "overview"
  | "orders"
  | "quotes"
  | "services"
  | "returns"
  | "wishlist"
  | "support"
  | "profile";

export default function CustomerPortalPage() {
  const {
    customer,
    orders,
    quotes,
    serviceRequests,
    enquiries,
    savedAddresses,
    returnRequests,
    supportTickets,
    deliveryNotes,
    deliveryRecords,
    transportProviders,
    deleteDeliveryNote,
    customerMessages,
    wishlistIds,
    catalogProducts,
    toggleWishlist,
    addToCart,
    loginCustomer,
    logoutCustomer,
    updateCustomerProfile,
    addSavedAddress,
    removeSavedAddress,
    submitReturnRequest,
    submitSupportTicket,
    sendCustomerMessage,
    updateOrderStatus,
    updateServiceRequestStatus,
    deleteOrder,
    deleteQuote,
    deleteServiceRequest,
    deleteReturnRequest,
    submitQuote,
    acceptQuote,
    declineQuote,
  } = useStore();
  const [mpesaNotice, setMpesaNotice] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [qProducts, setQProducts] = useState("");
  const [qQty, setQQty] = useState("");
  const [qSpecs, setQSpecs] = useState("");
  const [qLoc, setQLoc] = useState("Kakamega");
  const [qDate, setQDate] = useState("");
  const [qSentRef, setQSentRef] = useState<string | null>(null);

  // Auth states
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [accountType, setAccountType] = useState<"Personal" | "Company">(
    "Personal"
  );
  const [fullName, setFullName] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [recoverNotice, setRecoverNotice] = useState<string | null>(null);

  // Guest order lookup
  const [lookupRef, setLookupRef] = useState("");
  const [lookupResult, setLookupResult] = useState<string | null>(null);

  // Dashboard active tab
  const [activeTab, setActiveTab] = useState<PortalTab>("overview");

  // Profile & address forms
  const [addrLabel, setAddrLabel] = useState("");
  const [addrCounty, setAddrCounty] = useState("Kakamega");
  const [addrTown, setAddrTown] = useState("");
  const [addrEstate, setAddrEstate] = useState("");
  const [addrStreet, setAddrStreet] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);

  // Return form
  const [retOrderRef, setRetOrderRef] = useState("");
  const [retProduct, setRetProduct] = useState("");
  const [retReason, setRetReason] = useState("Defective / Damaged Item");
  const [retDesc, setRetDesc] = useState("");
  const [retNotice, setRetNotice] = useState<string | null>(null);

  // Support ticket form
  const [supSubject, setSupSubject] = useState("");
  const [supMessage, setSupMessage] = useState("");
  const [supNotice, setSupNotice] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/customer/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "login", email, password, phone }),
      });
      const data = await res.json();
      if (res.ok && data.profile) {
        loginCustomer(data.profile);
        return;
      }
    } catch {
      // fallback below
    }
    loginCustomer({
      id: `cust-${Date.now()}`,
      accountType: "Personal",
      fullName: email.split("@")[0] || "GELWO Customer",
      email,
      phone: phone || "079-782-9911",
    });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/customer/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "register",
          accountType,
          fullName,
          organisation,
          email,
          phone,
          password,
        }),
      });
      const data = await res.json();
      if (res.ok && data.profile) {
        loginCustomer(data.profile);
        return;
      }
    } catch {
      // fallback below
    }
    loginCustomer({
      id: `cust-${Date.now()}`,
      accountType,
      fullName,
      organisation: accountType === "Company" ? organisation : undefined,
      email,
      phone,
    });
  };

  const handleDemoLogin = () => {
    loginCustomer({
      id: "cust-demo-01",
      accountType: "Company",
      fullName: "Demo Client",
      organisation: "Western Tech & Supplies Ltd",
      email: "client@gelwotech.example",
      phone: "0112 556 940",
    });
  };

  const handleGuestLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const ref = lookupRef.trim().toUpperCase();
    const foundOrder = orders.find((o) => o.orderRef.toUpperCase() === ref);
    if (foundOrder) {
      setLookupResult(
        `Order ${foundOrder.orderRef}: Status is "${foundOrder.status}" • Total: ${formatKES(
          foundOrder.totalKES
        )}`
      );
      return;
    }
    const foundQuote = quotes.find((q) => q.quoteRef.toUpperCase() === ref);
    if (foundQuote) {
      setLookupResult(
        `Quotation ${foundQuote.quoteRef}: Status is "${foundQuote.status}" • ${foundQuote.productsRequested}`
      );
      return;
    }
    setLookupResult(
      `No local order or quotation found for "${ref}". Check your reference or sign in.`
    );
  };

  if (!customer) {
    return (
      <div className="bg-brand-cloud min-h-screen py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-violet/10 text-brand-violet text-xs font-bold uppercase tracking-wider">
              <UserCheck className="w-3.5 h-3.5" />
              06. Customer Portal
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-brand-navy">
              Sign In or Create Your GELWO Account
            </h1>
            <p className="text-sm text-slate-600">
              Manage orders, track supplier confirmations, view KSh invoices
              &amp; quotations, and access support in one place.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Auth Card */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
                {(
                  [
                    { id: "login", label: "Sign In" },
                    { id: "register", label: "Create Account" },
                    { id: "recover", label: "Recover Password" },
                  ] as { id: AuthMode; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setAuthMode(tab.id);
                      setRecoverNotice(null);
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      authMode === tab.id
                        ? "bg-brand-gradient text-white shadow-sm"
                        : "bg-brand-cloud text-slate-700 hover:text-brand-violet"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {authMode === "login" && (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@organization.co.ke"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Password *
                    </label>
                    <input
                      required
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      className="px-6 py-3 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-glow"
                    >
                      Sign In to Portal
                    </button>
                    <button
                      type="button"
                      onClick={handleDemoLogin}
                      className="px-5 py-3 rounded-xl border border-slate-300 text-brand-navy text-xs font-semibold hover:border-brand-violet hover:text-brand-violet"
                    >
                      Quick Demo Sign-In
                    </button>
                  </div>
                </form>
              )}

              {authMode === "register" && (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {(["Personal", "Company"] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setAccountType(type)}
                        className={`p-3 rounded-xl border text-xs font-semibold ${
                          accountType === type
                            ? "border-brand-violet bg-brand-violet/5 text-brand-violet"
                            : "border-slate-200 text-slate-600"
                        }`}
                      >
                        {type} Account
                      </button>
                    ))}
                  </div>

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
                    {accountType === "Company" && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Company / Organisation *
                        </label>
                        <input
                          required
                          value={organisation}
                          onChange={(e) => setOrganisation(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Phone Number *
                      </label>
                      <input
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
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
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Create Password *
                    </label>
                    <input
                      required
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-glow"
                  >
                    Create Customer Account
                  </button>
                </form>
              )}

              {authMode === "recover" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setRecoverNotice(
                      `If an account exists for ${email}, password recovery instructions have been prepared.`
                    );
                  }}
                  className="space-y-4"
                >
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <KeyRound className="w-4 h-4 text-brand-violet" />
                    <span>
                      Enter your registered email to receive password reset
                      instructions.
                    </span>
                  </div>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Registered email address"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-brand-navy text-white text-sm font-semibold"
                  >
                    Send Recovery Link
                  </button>
                  {recoverNotice && (
                    <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 p-3 rounded-xl">
                      {recoverNotice}
                    </p>
                  )}
                </form>
              )}
            </div>

            {/* Guest Order & Quote Lookup */}
            <div className="lg:col-span-5 bg-brand-navy text-white rounded-3xl p-6 sm:p-8 space-y-5 shadow-soft">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-emerald">
                <Search className="w-4 h-4" />
                Guest Order &amp; Quote Lookup
              </div>
              <h2 className="font-display text-xl font-bold">
                Checked Out as a Guest?
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Enter your Order Reference (e.g.{" "}
                <span className="font-mono text-emerald-300">GLW-ORD-...</span>)
                or Quotation Reference (
                <span className="font-mono text-emerald-300">GLW-QT-...</span>)
                to view its live status.
              </p>

              <form onSubmit={handleGuestLookup} className="space-y-3">
                <input
                  required
                  value={lookupRef}
                  onChange={(e) => setLookupRef(e.target.value)}
                  placeholder="Enter GLW-ORD-XXXXXX or GLW-QT-XXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-brand-emerald text-brand-navy font-bold text-xs hover:opacity-95"
                >
                  Check Status
                </button>
              </form>

              {lookupResult && (
                <div className="p-3.5 rounded-xl bg-white/10 border border-white/15 text-xs text-slate-200">
                  {lookupResult}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: PortalTab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Dashboard", icon: LayoutDashboard },
    { id: "orders", label: `Orders (${orders.length})`, icon: Package },
    { id: "quotes", label: `Quotations (${quotes.length})`, icon: FileText },
    {
      id: "services",
      label: `Service Requests (${serviceRequests.length})`,
      icon: Wrench,
    },
    {
      id: "returns",
      label: `Returns (${returnRequests.length})`,
      icon: RotateCcw,
    },
    {
      id: "wishlist",
      label: `Wishlist (${wishlistIds.length})`,
      icon: Heart,
    },
    { id: "support", label: "Support & Alerts", icon: Bell },
    { id: "profile", label: "Profile & Addresses", icon: User },
  ];

  return (
    <div className="bg-brand-cloud min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Portal Header */}
        <div className="bg-brand-navy text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-emerald">
              {customer.accountType} Customer Portal
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Welcome, {customer.fullName}
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              {customer.organisation ? `${customer.organisation} • ` : ""}
              {customer.email} • {customer.phone}
            </p>
          </div>
          <button
            type="button"
            onClick={logoutCustomer}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold self-start"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 p-3 shadow-soft space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    active
                      ? "bg-brand-gradient text-white shadow-sm"
                      : "text-slate-700 hover:bg-brand-cloud hover:text-brand-violet"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Main Workspace */}
          <div className="lg:col-span-9 space-y-6">
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: "Total Orders", value: orders.length },
                    { label: "Quotations", value: quotes.length },
                    { label: "Service Requests", value: serviceRequests.length },
                    { label: "Enquiries & Tickets", value: enquiries.length + supportTickets.length },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft"
                    >
                      <div className="text-xs text-slate-500 font-medium">
                        {kpi.label}
                      </div>
                      <div className="font-display text-3xl font-bold text-brand-navy mt-1">
                        {kpi.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
                  <h2 className="font-display font-bold text-lg text-brand-navy">
                    Quick Actions
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      href="/products"
                      className="px-4 py-2.5 rounded-xl bg-brand-gradient text-white text-xs font-semibold"
                    >
                      Browse Products / Store
                    </Link>
                    <Link
                      href="/products/quote"
                      className="px-4 py-2.5 rounded-xl border border-slate-200 text-brand-navy text-xs font-semibold hover:border-brand-violet"
                    >
                      Request Product Quotation
                    </Link>
                    <Link
                      href="/services"
                      className="px-4 py-2.5 rounded-xl border border-slate-200 text-brand-navy text-xs font-semibold hover:border-brand-azure"
                    >
                      Request Professional Service
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "orders" && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
                <h2 className="font-display font-bold text-lg text-brand-navy">
                  My Orders &amp; Tracking
                </h2>
                {orders.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    No orders placed yet. Visit the{" "}
                    <Link
                      href="/products"
                      className="text-brand-violet font-semibold hover:underline"
                    >
                      Products / Store
                    </Link>{" "}
                    to place your first order.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {orders.map((ord) => (
                      <div
                        key={ord.orderRef}
                        className="p-4 rounded-xl bg-brand-cloud border border-slate-200 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono font-bold text-sm text-brand-violet">
                            {ord.orderRef}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                            {ord.status}
                          </span>
                        </div>
                        <div className="text-xs text-slate-600">
                          {ord.items.length} item(s) • {ord.fulfilmentMethod} •{" "}
                          {ord.paymentPreference}
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <div className="text-sm font-bold text-brand-navy">
                            Total: {formatKES(ord.totalKES)}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {ord.documentsApproved ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => downloadOrderReceiptOrInvoice(ord, "INVOICE")}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-brand-navy text-xs font-semibold hover:border-brand-violet"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  Invoice
                                </button>
                                <button
                                  type="button"
                                  onClick={() => downloadOrderReceiptOrInvoice(ord, "RECEIPT")}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-brand-navy text-xs font-semibold hover:border-brand-emerald"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  Receipt
                                </button>
                                <button
                                  type="button"
                                  onClick={() => downloadOrderReceiptOrInvoice(ord, "DELIVERY_NOTE")}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-brand-navy text-xs font-semibold hover:border-brand-azure"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  Delivery Note
                                </button>
                              </>
                            ) : (
                              <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-500 text-[11px] font-semibold">
                                Invoice / Receipt / Delivery Note awaiting Admin approval
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => deleteOrder(ord.orderRef)}
                              title="Delete order"
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-red-200 bg-white text-brand-red text-xs font-semibold hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                            {ord.status === "Awaiting customer approval" && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateOrderStatus(
                                    ord.orderRef,
                                    "Pending payment",
                                    "Customer"
                                  )
                                }
                                className="px-3.5 py-1.5 rounded-xl bg-brand-emerald text-brand-navy text-xs font-bold hover:opacity-95"
                              >
                                Approve Revised Price
                              </button>
                            )}
                            {ord.status === "Pending payment" && (
                              <span className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                                Payment: {ord.paymentPreference}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Admin-Uploaded Documents Linked to This Order */}
                        {deliveryNotes.filter(
                          (dn) =>
                            dn.orderRef === ord.orderRef ||
                            (!dn.orderRef &&
                              (dn.customerId === customer.id ||
                                dn.customerName.toLowerCase() === customer.fullName.toLowerCase()))
                        ).length > 0 && (
                          <div className="pt-2 border-t border-slate-200 space-y-1.5">
                            <div className="text-[11px] font-bold text-brand-navy">
                              Uploaded Documents from Admin:
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {deliveryNotes
                                .filter(
                                  (dn) =>
                                    dn.orderRef === ord.orderRef ||
                                    (!dn.orderRef &&
                                      (dn.customerId === customer.id ||
                                        dn.customerName.toLowerCase() === customer.fullName.toLowerCase()))
                                )
                                .map((dn) => (
                                  <div
                                    key={dn.id}
                                    className="inline-flex items-center gap-1 rounded-xl bg-brand-emerald text-brand-navy text-xs font-bold overflow-hidden"
                                  >
                                    <a
                                      href={dn.fileDataUrl}
                                      download={dn.fileName}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 hover:opacity-90"
                                    >
                                      <Download className="w-3.5 h-3.5" />
                                      {dn.docType}: {dn.fileName}
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => deleteDeliveryNote(dn.id)}
                                      title="Delete Document"
                                      className="px-2 py-1.5 bg-black/10 hover:bg-red-500 hover:text-white transition-colors"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))}
                            </div>
                          </div>
                        )}

                        {/* Live Map Order Tracking with Route Line (Origin -> Current -> Destination) */}
                        {ord.tracking && (
                          <div className="mt-3 pt-3 border-t border-slate-200 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="inline-flex items-center gap-1.5 font-bold text-brand-navy">
                                <Navigation className="w-3.5 h-3.5 text-brand-emerald" />
                                Live Order Tracking: {ord.tracking.label}
                              </span>
                              <a
                                href={`https://www.google.com/maps/dir/?api=1&origin=0.268965,34.750483&destination=${encodeURIComponent(
                                  `${ord.street}, ${ord.estate}, ${ord.town}, ${ord.county}`
                                )}&waypoints=${ord.tracking.lat},${ord.tracking.lng}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] font-bold text-brand-azure hover:underline"
                              >
                                Open Live Route in Google Maps →
                              </a>
                            </div>

                            {/* Visual Route Path Line */}
                            <div className="p-3 rounded-xl bg-white border border-slate-200">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
                                <div className="flex items-center gap-2">
                                  <span className="w-3 h-3 rounded-full bg-brand-violet shrink-0" />
                                  <div>
                                    <div className="font-bold text-brand-navy">Origin</div>
                                    <div className="text-slate-500">GELWO Kakamega Hub</div>
                                  </div>
                                </div>
                                <div className="hidden sm:block flex-1 h-1 mx-2 rounded-full bg-gradient-to-r from-brand-violet via-brand-emerald to-brand-azure" />
                                <div className="flex items-center gap-2">
                                  <span className="w-3.5 h-3.5 rounded-full bg-brand-emerald ring-4 ring-emerald-100 shrink-0" />
                                  <div>
                                    <div className="font-bold text-emerald-700">Current Location</div>
                                    <div className="text-slate-600">{ord.tracking.label}</div>
                                  </div>
                                </div>
                                <div className="hidden sm:block flex-1 h-1 mx-2 rounded-full bg-slate-200" />
                                <div className="flex items-center gap-2">
                                  <span className="w-3 h-3 rounded-full bg-brand-azure shrink-0" />
                                  <div>
                                    <div className="font-bold text-brand-navy">Destination</div>
                                    <div className="text-slate-500">{ord.town}, {ord.county}</div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {ord.tracking.note && (
                              <p className="text-xs text-slate-600">
                                Update Note: {ord.tracking.note}
                              </p>
                            )}
                            <LiveRouteMap
                              originLat={COMPANY.contact.gps.lat}
                              originLng={COMPANY.contact.gps.lng}
                              currentLat={ord.tracking.lat}
                              currentLng={ord.tracking.lng}
                              destLat={ord.deliveryLat}
                              destLng={ord.deliveryLng}
                              currentLabel={ord.tracking.label}
                            />
                            {(() => {
                              const rec = deliveryRecords.find((d) => d.orderRef === ord.orderRef);
                              if (!rec) return null;
                              const provider = rec.primaryProviderId
                                ? transportProviders.find((p) => p.id === rec.primaryProviderId)
                                : null;
                              return (
                                <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs space-y-1.5">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-bold text-brand-navy">
                                      Transport: {TRANSPORT_MODE_LABELS[rec.transportMode]}
                                    </span>
                                    <span className="px-2 py-0.5 rounded-full bg-brand-azure/10 text-brand-azure font-bold text-[10px]">
                                      {rec.milestone}
                                    </span>
                                  </div>
                                  {provider ? (
                                    <div className="text-slate-700">
                                      <strong>{provider.name}</strong> ({provider.providerType.replace("_", " ")}) •{" "}
                                      <a
                                        href={`tel:${provider.phone}`}
                                        className="font-semibold text-brand-violet hover:underline"
                                      >
                                        {provider.phone}
                                      </a>
                                      {provider.serviceAreas ? ` • ${provider.serviceAreas}` : ""}
                                    </div>
                                  ) : (
                                    <div className="text-slate-500">
                                      Transport provider assignment pending.
                                    </div>
                                  )}
                                  {rec.roadDistanceKm !== null && (
                                    <div className="text-[11px] text-slate-500">
                                      Road distance: {rec.roadDistanceKm} km
                                    </div>
                                  )}
                                  {rec.proofOfDeliveryNote && (
                                    <div className="text-[11px] text-emerald-700 font-semibold">
                                      Proof of Delivery: {rec.proofOfDeliveryNote}
                                    </div>
                                  )}
                                </div>
                              );
                            })()}
                          </div>
                        )}
                      </div>
                    ))}
                    {mpesaNotice && (
                      <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
                        {mpesaNotice}
                      </div>
                    )}
                  </div>
                )}

                {/* Service Orders Inside Orders Tab */}
                {serviceRequests.length > 0 && (
                  <div className="pt-6 border-t border-slate-200 space-y-4">
                    <h3 className="font-display font-bold text-base text-brand-navy">
                      My Service Orders ({serviceRequests.length})
                    </h3>
                    {serviceRequests.map((srv) => (
                      <div
                        key={srv.requestRef}
                        className="p-4 rounded-xl bg-brand-cloud border border-slate-200 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono font-bold text-sm text-brand-azure">
                            {srv.requestRef} — {srv.serviceTitle}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-800 border border-sky-200">
                              {srv.status}
                            </span>
                            <button
                              type="button"
                              onClick={() => deleteServiceRequest(srv.requestRef)}
                              title="Delete service request"
                              className="p-1 rounded-lg border border-red-200 bg-white text-brand-red hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="text-xs text-slate-600">
                          Site: {srv.siteLocation} • Date: {srv.preferredDate}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {srv.status === "Quoted" && (
                            <>
                              <button
                                type="button"
                                onClick={() => updateServiceRequestStatus(srv.requestRef, "Accepted")}
                                className="px-3 py-1.5 rounded-xl bg-brand-emerald text-brand-navy text-xs font-bold"
                              >
                                Accept Service Quote
                              </button>
                              <button
                                type="button"
                                onClick={() => updateServiceRequestStatus(srv.requestRef, "Declined")}
                                className="px-3 py-1.5 rounded-xl bg-red-50 text-brand-red border border-red-200 text-xs font-semibold"
                              >
                                Decline
                              </button>
                            </>
                          )}
                          {srv.documentsApproved ? (
                            <>
                              <button
                                type="button"
                                onClick={() => downloadServiceReceiptOrInvoice(srv, "INVOICE")}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-brand-navy text-xs font-semibold"
                              >
                                <Download className="w-3.5 h-3.5" />
                                Service Invoice
                              </button>
                              <button
                                type="button"
                                onClick={() => downloadServiceReceiptOrInvoice(srv, "RECEIPT")}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-brand-navy text-xs font-semibold"
                              >
                                <Download className="w-3.5 h-3.5" />
                                Service Receipt
                              </button>
                              <button
                                type="button"
                                onClick={() => downloadServiceReceiptOrInvoice(srv, "DELIVERY_NOTE")}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-brand-navy text-xs font-semibold"
                              >
                                <Download className="w-3.5 h-3.5" />
                                Service Delivery Note
                              </button>
                            </>
                          ) : (
                            <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-500 text-[11px] font-semibold">
                              Service Invoice / Receipt / Delivery Note awaiting Admin approval
                            </span>
                          )}
                        </div>

                        {deliveryNotes.filter((dn) => dn.orderRef === srv.requestRef).length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200">
                            {deliveryNotes
                              .filter((dn) => dn.orderRef === srv.requestRef)
                              .map((dn) => (
                                <a
                                  key={dn.id}
                                  href={dn.fileDataUrl}
                                  download={dn.fileName}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-emerald text-brand-navy text-xs font-bold"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  {dn.docType}: {dn.fileName}
                                </a>
                              ))}
                          </div>
                        )}

                        {srv.tracking && (
                          <div className="pt-2 border-t border-slate-200 space-y-2">
                            <div className="text-xs font-bold text-brand-navy flex items-center gap-1.5">
                              <Navigation className="w-3.5 h-3.5 text-brand-emerald" />
                              Technician Tracking: {srv.tracking.label}
                            </div>
                            <iframe
                              title={`Service Tracking ${srv.requestRef}`}
                              src={`https://maps.google.com/maps?q=${srv.tracking.lat},${srv.tracking.lng}&t=k&z=16&ie=UTF8&iwloc=&output=embed`}
                              className="w-full h-40 rounded-xl border border-slate-200"
                              loading="lazy"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "quotes" && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-5">
                <h2 className="font-display font-bold text-lg text-brand-navy">
                  My Quotations
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const created = submitQuote({
                      customerId: customer.id,
                      customerOrOrg: customer.organisation || customer.fullName,
                      contactPerson: customer.fullName,
                      phone: customer.phone,
                      email: customer.email,
                      productsRequested: qProducts,
                      quantities: qQty,
                      specifications: qSpecs,
                      deliveryLocation: qLoc,
                      expectedDate: qDate || new Date().toISOString().slice(0, 10),
                    });
                    setQSentRef(created.quoteRef);
                    setQProducts("");
                    setQQty("");
                    setQSpecs("");
                  }}
                  className="p-4 rounded-2xl bg-brand-cloud border border-slate-200 space-y-3"
                >
                  <div className="text-xs font-bold text-brand-violet">
                    Send New Quotation Request (Linked to Your Account)
                  </div>
                  {qSentRef && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                      Quotation Request <strong>{qSentRef}</strong> sent to GELWO Admin!
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      required
                      value={qProducts}
                      onChange={(e) => setQProducts(e.target.value)}
                      placeholder="Products / Services Needed"
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                    />
                    <input
                      required
                      value={qQty}
                      onChange={(e) => setQQty(e.target.value)}
                      placeholder="Quantities (e.g. 5 units)"
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                    />
                    <input
                      required
                      value={qLoc}
                      onChange={(e) => setQLoc(e.target.value)}
                      placeholder="Delivery Location"
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                    />
                    <input
                      required
                      type="date"
                      value={qDate}
                      onChange={(e) => setQDate(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                    />
                  </div>
                  <textarea
                    required
                    rows={2}
                    value={qSpecs}
                    onChange={(e) => setQSpecs(e.target.value)}
                    placeholder="Technical specifications & instructions..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-brand-gradient text-white text-xs font-semibold"
                  >
                    Submit Quotation Request
                  </button>
                </form>
                {quotes.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    No quotation requests yet.{" "}
                    <Link
                      href="/products/quote"
                      className="text-brand-violet font-semibold hover:underline"
                    >
                      Request a Quotation
                    </Link>
                  </p>
                ) : (
                  <div className="space-y-3">
                    {quotes.map((q) => (
                      <div
                        key={q.quoteRef}
                        className="p-4 rounded-xl bg-brand-cloud border border-slate-200 space-y-1"
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-mono font-bold text-sm text-brand-violet">
                            {q.quoteRef}
                          </span>
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-violet-50 text-brand-violet border border-violet-200">
                            {q.status}
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-brand-navy">
                          {q.productsRequested} ({q.quantities})
                        </div>
                        <div className="text-xs text-slate-600">
                          Delivery: {q.deliveryLocation} • Expected:{" "}
                          {q.expectedDate}
                        </div>
                        {q.quotedAmountKES !== undefined && (
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                              <span className="text-sm font-bold text-brand-navy">
                              Quoted Amount: {formatKES(q.quotedAmountKES)}
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {q.status === "Quoted - Awaiting Customer" && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => acceptQuote(q.quoteRef)}
                                    className="px-3.5 py-1.5 rounded-xl bg-brand-emerald text-brand-navy text-xs font-bold"
                                  >
                                    Accept Quotation
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => declineQuote(q.quoteRef)}
                                    className="px-3.5 py-1.5 rounded-xl bg-red-50 text-brand-red border border-red-200 text-xs font-semibold"
                                  >
                                    Decline
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => deleteQuote(q.quoteRef)}
                                title="Delete quotation"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-red-200 bg-white text-brand-red text-xs font-semibold hover:bg-red-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            </div>
                          </div>
                        )}
                        {q.quotationFileUrl && (
                          <div className="pt-2 flex flex-wrap items-center gap-2">
                            <a
                              href={q.quotationFileUrl}
                              download={q.quotationFileName || `${q.quoteRef}.html`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-navy text-white text-xs font-semibold"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Download Official Quotation ({q.quotationFileName || "Document"})
                            </a>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "services" && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
                <h2 className="font-display font-bold text-lg text-brand-navy">
                  My Service Requests
                </h2>
                {serviceRequests.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    No service requests submitted yet.{" "}
                    <Link
                      href="/services"
                      className="text-brand-azure font-semibold hover:underline"
                    >
                      Explore Services
                    </Link>
                  </p>
                ) : (
                  <div className="space-y-3">
                    {serviceRequests.map((srv) => (
                      <div
                        key={srv.requestRef}
                        className="p-4 rounded-xl bg-brand-cloud border border-slate-200 space-y-1"
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-mono font-bold text-sm text-brand-azure">
                            {srv.requestRef}
                          </span>
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
                            {srv.status}
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-brand-navy">
                          {srv.serviceTitle}
                        </div>
                        <div className="text-xs text-slate-600">
                          Site: {srv.siteLocation} • Preferred Date:{" "}
                          {srv.preferredDate}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "returns" && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-5">
                <h2 className="font-display font-bold text-lg text-brand-navy">
                  Returns &amp; Refund Requests
                </h2>
                {retNotice && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    {retNotice}
                  </div>
                )}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = submitReturnRequest({
                      orderRef: retOrderRef,
                      productName: retProduct,
                      reason: retReason,
                      description: retDesc,
                    });
                    setRetNotice(
                      `Return request ${res.returnRef} submitted for review.`
                    );
                    setRetOrderRef("");
                    setRetProduct("");
                    setRetDesc("");
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <input
                    required
                    value={retOrderRef}
                    onChange={(e) => setRetOrderRef(e.target.value)}
                    placeholder="Order Reference (GLW-ORD-...)"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    required
                    value={retProduct}
                    onChange={(e) => setRetProduct(e.target.value)}
                    placeholder="Product Name"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <select
                    value={retReason}
                    onChange={(e) => setRetReason(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-brand-cloud sm:col-span-2"
                  >
                    <option>Defective / Damaged Item</option>
                    <option>Wrong Item Supplied</option>
                    <option>Order Cancellation Before Dispatch</option>
                  </select>
                  <textarea
                    required
                    rows={2}
                    value={retDesc}
                    onChange={(e) => setRetDesc(e.target.value)}
                    placeholder="Describe the issue..."
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm sm:col-span-2"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-brand-navy text-white text-xs font-semibold sm:w-fit"
                  >
                    Submit Return Request
                  </button>
                </form>

                {returnRequests.length > 0 && (
                  <div className="space-y-2 pt-3 border-t border-slate-100">
                    {returnRequests.map((r) => (
                      <div
                        key={r.returnRef}
                        className="p-3 rounded-xl bg-brand-cloud text-xs flex items-center justify-between gap-2"
                      >
                        <span>
                          <strong>{r.returnRef}</strong> ({r.orderRef}) —{" "}
                          {r.productName}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-brand-violet">
                            {r.status}
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteReturnRequest(r.returnRef)}
                            title="Delete return request"
                            className="p-1 rounded-lg border border-red-200 bg-white text-brand-red hover:bg-red-50"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "wishlist" && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
                <h2 className="font-display font-bold text-lg text-brand-navy">
                  Saved Wishlist Items ({wishlistIds.length})
                </h2>
                {wishlistIds.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    No saved products yet. Click the heart icon on any product
                    in{" "}
                    <Link href="/products" className="text-brand-violet font-semibold hover:underline">
                      Products / Store
                    </Link>{" "}
                    to save it here.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {catalogProducts
                      .filter((p) => wishlistIds.includes(p.id))
                      .map((p) => (
                        <div
                          key={p.id}
                          className="p-4 rounded-xl bg-brand-cloud border border-slate-200 flex flex-col justify-between gap-3"
                        >
                          <div>
                            <div className="font-bold text-sm text-brand-navy">{p.name}</div>
                            <div className="text-xs text-brand-violet font-bold mt-1">
                              {p.priceKES !== null ? formatKES(p.priceKES) : "Quote Only"}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            {p.directOrderEnabled && p.priceKES !== null && (
                              <button
                                type="button"
                                onClick={() => addToCart(p, 1)}
                                className="px-3 py-1.5 rounded-lg bg-brand-navy text-white text-xs font-semibold"
                              >
                                Add to Cart
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => toggleWishlist(p.id)}
                              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "support" && (
              <div className="space-y-6">
                {/* Direct Customer <-> Admin Messaging */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
                  <h2 className="font-display font-bold text-lg text-brand-navy">
                    Direct Messages with GELWO Admin
                  </h2>
                  <div className="max-h-64 overflow-y-auto space-y-2.5 p-3 rounded-xl bg-brand-cloud border border-slate-200">
                    {customerMessages.filter((m) => m.customerId === customer.id).length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-6">
                        Start a conversation with GELWO Admin regarding your
                        orders, quotations or deliveries.
                      </p>
                    ) : (
                      customerMessages
                        .filter((m) => m.customerId === customer.id)
                        .map((msg) => (
                          <div
                            key={msg.id}
                            className={`p-3 rounded-xl text-xs max-w-[85%] ${
                              msg.sender === "customer"
                                ? "ml-auto bg-brand-navy text-white"
                                : "bg-white border border-slate-200 text-brand-navy"
                            }`}
                          >
                            <div className="font-bold text-[10px] opacity-75 mb-0.5">
                              {msg.sender === "customer" ? "You" : "GELWO Admin"} •{" "}
                              {new Date(msg.timestamp).toLocaleTimeString()}
                            </div>
                            <div>{msg.text}</div>
                          </div>
                        ))
                    )}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendCustomerMessage(
                        customer.id,
                        customer.fullName,
                        "customer",
                        chatInput
                      );
                      setChatInput("");
                    }}
                    className="flex gap-2"
                  >
                    <input
                      required
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Write a message to GELWO Admin..."
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-xs font-semibold"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Send
                    </button>
                  </form>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-5">
                  <h2 className="font-display font-bold text-lg text-brand-navy">
                    Support Tickets
                  </h2>
                {supNotice && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                    {supNotice}
                  </div>
                )}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const t = submitSupportTicket({
                      subject: supSubject,
                      message: supMessage,
                    });
                    setSupNotice(
                      `Support ticket ${t.ticketRef} opened. Our desk will reply shortly.`
                    );
                    setSupSubject("");
                    setSupMessage("");
                  }}
                  className="space-y-3"
                >
                  <input
                    required
                    value={supSubject}
                    onChange={(e) => setSupSubject(e.target.value)}
                    placeholder="Support Subject"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <textarea
                    required
                    rows={3}
                    value={supMessage}
                    onChange={(e) => setSupMessage(e.target.value)}
                    placeholder="How can our support team assist you?"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-xs font-semibold"
                  >
                    Send Support Message
                  </button>
                </form>

                {supportTickets.length > 0 && (
                  <div className="space-y-2 pt-3 border-t border-slate-100">
                    {supportTickets.map((t) => (
                      <div
                        key={t.ticketRef}
                        className="p-3 rounded-xl bg-brand-cloud text-xs flex justify-between"
                      >
                        <span>
                          <strong>{t.ticketRef}</strong> — {t.subject}
                        </span>
                        <span className="font-semibold text-brand-emerald">
                          {t.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                </div>
              </div>
            )}

            {activeTab === "profile" && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
                  <h2 className="font-display font-bold text-lg text-brand-navy">
                    Account Profile
                  </h2>
                  {profileSaved && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                      Profile updated.
                    </div>
                  )}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setProfileSaved(true);
                      setTimeout(() => setProfileSaved(false), 2500);
                    }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    <input
                      value={customer.fullName}
                      onChange={(e) =>
                        updateCustomerProfile({ fullName: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      placeholder="Full Name"
                    />
                    <input
                      value={customer.phone}
                      onChange={(e) =>
                        updateCustomerProfile({ phone: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      placeholder="Phone"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-brand-navy text-white text-xs font-semibold sm:w-fit"
                    >
                      Save Profile
                    </button>
                  </form>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
                  <h2 className="font-display font-bold text-lg text-brand-navy flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-brand-violet" />
                    Saved Delivery Addresses
                  </h2>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addSavedAddress({
                        label: addrLabel || "Office",
                        county: addrCounty,
                        town: addrTown,
                        estate: addrEstate,
                        street: addrStreet,
                      });
                      setAddrLabel("");
                      setAddrTown("");
                      setAddrEstate("");
                      setAddrStreet("");
                    }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    <input
                      required
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      placeholder="Label (e.g. Main Office)"
                      className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                    <input
                      required
                      value={addrCounty}
                      onChange={(e) => setAddrCounty(e.target.value)}
                      placeholder="County"
                      className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                    <input
                      required
                      value={addrTown}
                      onChange={(e) => setAddrTown(e.target.value)}
                      placeholder="Town"
                      className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                    <input
                      required
                      value={addrEstate}
                      onChange={(e) => setAddrEstate(e.target.value)}
                      placeholder="Estate / Area"
                      className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                    <input
                      required
                      value={addrStreet}
                      onChange={(e) => setAddrStreet(e.target.value)}
                      placeholder="Street / Building"
                      className="px-3 py-2 rounded-xl border border-slate-200 text-xs sm:col-span-2"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-gradient text-white text-xs font-semibold sm:w-fit"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Address
                    </button>
                  </form>

                  {savedAddresses.length > 0 && (
                    <div className="space-y-2 pt-2">
                      {savedAddresses.map((addr) => (
                        <div
                          key={addr.id}
                          className="p-3 rounded-xl bg-brand-cloud border border-slate-200 flex items-center justify-between text-xs"
                        >
                          <div>
                            <strong className="text-brand-navy">
                              {addr.label}:
                            </strong>{" "}
                            {addr.street}, {addr.estate}, {addr.town},{" "}
                            {addr.county}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeSavedAddress(addr.id)}
                            className="text-slate-400 hover:text-brand-red"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
