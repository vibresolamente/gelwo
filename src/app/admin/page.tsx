"use client";

import { useEffect, useState } from "react";
import {
  ShieldAlert,
  LayoutDashboard,
  Truck,
  Layers,
  History,
  LogOut,
  Plus,
  Server,
  Users,
  Trash2,
  Send,
  Upload,
  Navigation,
  MessageSquare,
  AlertTriangle,
  Tag,
  Download,
  Bell,
  MapPin,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ORDER_STATUS_WORKFLOW, OrderStatus } from "@/data/storeCatalog";
import { COMPANY, formatKES } from "@/data/company";
import { downloadBlankQuotationForm } from "@/utils/receiptGenerator";
import DeliveryManagementTab from "@/components/admin/DeliveryManagementTab";
import MarketingHubTab from "@/components/admin/MarketingHubTab";

type AdminTab =
  | "dashboard"
  | "customers"
  | "catalogue"
  | "services"
  | "delivery"
  | "marketing"
  | "suppliers"
  | "audit";

async function uploadToStorage(
  file: File,
  bucket: "product-media" | "customer-documents",
  folder: string
): Promise<string> {
  try {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("bucket", bucket);
    fd.append("folder", folder);
    const res = await fetch("/api/storage/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (data?.ok && data?.url) return data.url;
  } catch {
    // fallback below
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AdminPortalPage() {
  const {
    orders,
    quotes,
    serviceRequests,
    enquiries,
    returnRequests,
    customers,
    deliveryNotes,
    customerMessages,
    supplierMessages,
    suppliers,
    purchaseOrders,
    auditLogs,
    catalogProducts,
    catalogCategories,
    catalogServices,
    serviceCategories,
    updateOrderStatus,
    updateOrderTracking,
    approveOrderDocuments,
    deleteCustomerAccount,
    deleteOrder,
    deleteQuote,
    deleteServiceRequest,
    deleteReturnRequest,
    respondToEnquiry,
    deleteEnquiry,
    sendDeliveryNote,
    deleteDeliveryNote,
    sendCustomerMessage,
    sendSupplierMessage,
    updateReturnStatus,
    addSupplier,
    deleteSupplier,
    toggleSupplierActive,
    createPurchaseOrder,
    updatePurchaseOrderStatus,
    respondToQuote,
    uploadQuoteDocument,
    updateServiceRequestStatus,
    updateServiceRequestTracking,
    approveServiceDocuments,
    addCatalogProduct,
    editCatalogProduct,
    restockCatalogProduct,
    deleteCatalogProduct,
    addCatalogCategory,
    deleteCatalogCategory,
    toggleCatalogCategoryActive,
    addCatalogService,
    editCatalogService,
    deleteCatalogService,
    addServiceCategory,
    deleteServiceCategory,
    promoCodes,
    addPromoCode,
    togglePromoCode,
    deletePromoCode,
    adBanners,
    addAdBanner,
    deleteAdBanner,
  } = useStore();

  const [isAdminAuthed, setIsAdminAuthed] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPass, setAdminPass] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [healthInfo, setHealthInfo] = useState<{
    database?: string;
    mpesaDaraja?: string;
  } | null>(null);

  // Selected Customer & Supplier Accounts
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
    customers[0]?.id || ""
  );
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>(
    suppliers[0]?.id || ""
  );

  const [adminChatText, setAdminChatText] = useState("");
  const [supplierChatText, setSupplierChatText] = useState("");
  const [dnDocType, setDnDocType] = useState<
    "DELIVERY_NOTE" | "INVOICE" | "RECEIPT"
  >("DELIVERY_NOTE");
  const [dnOrderRef, setDnOrderRef] = useState("");
  const [dnNotes, setDnNotes] = useState("");
  const [dnFile, setDnFile] = useState<{ name: string; dataUrl: string } | null>(
    null
  );
  const [dnSentNotice, setDnSentNotice] = useState<string | null>(null);

  // Live Order Tracking state per orderRef
  const [trackingDrafts, setTrackingDrafts] = useState<
    Record<string, { lat: string; lng: string; label: string; note: string }>
  >({});

  // Supplier & PO forms
  const [supName, setSupName] = useState("");
  const [supCategory, setSupCategory] = useState("");
  const [supPhone, setSupPhone] = useState("");
  const [supEmail, setSupEmail] = useState("");
  const [supLead, setSupLead] = useState("2–4 Days");
  const [poOrderRef, setPoOrderRef] = useState("");
  const [poItems, setPoItems] = useState("");
  const [poCost, setPoCost] = useState("");

  // Product Category & Detailed Product forms
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newProdSku, setNewProdSku] = useState("");
  const [newProdName, setNewProdName] = useState("");
  const [newProdCat, setNewProdCat] = useState(
    catalogCategories[0]?.slug || "ict-equipment"
  );
  const [newProdBrand, setNewProdBrand] = useState("");
  const [newProdModel, setNewProdModel] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdStock, setNewProdStock] = useState("10");
  const [newProdTracking, setNewProdTracking] = useState("");
  const [newProdWarranty, setNewProdWarranty] = useState("12 Months Warranty");
  const [newProdFulfilment, setNewProdFulfilment] = useState("2–4 Business Days");
  const [newProdDesc, setNewProdDesc] = useState("");
  const [newProdSpecs, setNewProdSpecs] = useState("");
  const [newProdImg, setNewProdImg] = useState<string>("");
  const [uploadingProdImg, setUploadingProdImg] = useState(false);

  // Service Category & Detailed Service forms
  const [editingSrvSlug, setEditingSrvSlug] = useState<string | null>(null);
  const [newSrvCatName, setNewSrvCatName] = useState("");
  const [newSrvCatDesc, setNewSrvCatDesc] = useState("");
  const [newSrvTitle, setNewSrvTitle] = useState("");
  const [newSrvCatSlug, setNewSrvCatSlug] = useState(
    serviceCategories[0]?.slug || "technology-digital"
  );
  const [newSrvEngagement, setNewSrvEngagement] = useState(
    "Site Survey + Itemized KSh Quotation"
  );
  const [newSrvOverview, setNewSrvOverview] = useState("");
  const [newSrvSubServices, setNewSrvSubServices] = useState("");
  const [newSrvDeliverables, setNewSrvDeliverables] = useState("");
  const [newSrvImg, setNewSrvImg] = useState<string>("");
  const [uploadingSrvImg, setUploadingSrvImg] = useState(false);

  const [quoteAmounts, setQuoteAmounts] = useState<Record<string, string>>({});
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [promoTypeInput, setPromoTypeInput] = useState<"KES" | "PERCENT">("KES");
  const [promoValueInput, setPromoValueInput] = useState("500");
  const [adTitle, setAdTitle] = useState("");
  const [adImg, setAdImg] = useState("");
  const [uploadingAdImg, setUploadingAdImg] = useState(false);
  const [enquiryReplies, setEnquiryReplies] = useState<Record<string, string>>({});
  const [prodAdminSearch, setProdAdminSearch] = useState("");
  const [srvAdminSearch, setSrvAdminSearch] = useState("");

  // Dismissed Customer Activity Notifications (persisted in localStorage)
  const [dismissedNotifs, setDismissedNotifs] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem("gelwo_dismissed_notifications_v1");
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const dismissNotification = (key: string) => {
    setDismissedNotifs((prev) => {
      if (prev.includes(key)) return prev;
      const next = [...prev, key];
      try {
        localStorage.setItem("gelwo_dismissed_notifications_v1", JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const clearAllNotifications = (keys: string[]) => {
    setDismissedNotifs((prev) => {
      const next = Array.from(new Set([...prev, ...keys]));
      try {
        localStorage.setItem("gelwo_dismissed_notifications_v1", JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    if (!isAdminAuthed) return;
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => setHealthInfo(d.integrations || null))
      .catch(() => setHealthInfo(null));
  }, [isAdminAuthed]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: adminEmail, password: adminPass }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setIsAdminAuthed(true);
      } else {
        setAuthError(data.error || "Invalid administrator credentials.");
      }
    } catch {
      setAuthError("Unable to verify administrator credentials.");
    }
  };

  if (!isAdminAuthed) {
    return (
      <div className="bg-brand-navy min-h-screen flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="space-y-2 text-center">
            <div className="w-12 h-12 rounded-2xl bg-brand-gradient text-white flex items-center justify-center mx-auto shadow-glow">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-bold text-brand-navy">
              GELWO Admin Portal
            </h1>
            <p className="text-xs text-slate-500">
              Restricted to authorised GELWO Technologies staff. Hidden from
              public navigation.
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Administrator Email
              </label>
              <input
                required
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@gelwotech.co.ke"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <input
                required
                type="password"
                value={adminPass}
                onChange={(e) => setAdminPass(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-glow"
            >
              Sign In to Admin Console
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totalOrdersKES = orders.reduce((sum, o) => sum + o.totalKES, 0);
  const pendingConfirmations = orders.filter(
    (o) => o.status === "Awaiting supplier confirmation"
  ).length;

  const selectedCustomer =
    customers.find((c) => c.id === selectedCustomerId) || customers[0] || null;
  const selectedSupplier =
    suppliers.find((s) => s.id === selectedSupplierId) || suppliers[0] || null;

  const openCustomerAccount = (customerId?: string, email?: string) => {
    const match = customers.find(
      (c) =>
        (customerId && c.id === customerId) ||
        (email && c.email.toLowerCase() === email.toLowerCase())
    );
    if (match) {
      setSelectedCustomerId(match.id);
    }
    setActiveTab("customers");
  };

  // Build unified live Admin Notifications feed
  const notifications = [
    ...quotes.map((q) => ({
      id: q.quoteRef,
      type: "Quotation Request",
      title: `${q.quoteRef} — ${q.productsRequested} (${q.quantities})`,
      who: q.customerOrOrg,
      customerId: q.customerId,
      email: q.email,
      status: q.status,
      time: q.createdAt,
    })),
    ...orders.map((o) => ({
      id: o.orderRef,
      type: "Product Order",
      title: `${o.orderRef} — ${formatKES(o.totalKES)}`,
      who: o.fullName,
      customerId: o.customerId,
      email: o.email,
      status: o.status,
      time: o.createdAt,
    })),
    ...serviceRequests.map((s) => ({
      id: s.requestRef,
      type: "Service Order",
      title: `${s.requestRef} — ${s.serviceTitle}`,
      who: s.customerOrOrg,
      customerId: s.customerId,
      email: s.email,
      status: s.status,
      time: s.createdAt,
    })),
    ...customerMessages
      .filter((m) => m.sender === "customer")
      .map((m) => ({
        id: m.id,
        type: "Customer Message",
        title: m.text,
        who: m.customerName,
        customerId: m.customerId,
        email: undefined,
        status: "Unread / Active",
        time: m.timestamp,
      })),
    ...enquiries.map((e) => ({
      id: e.enquiryRef,
      type: e.type,
      title: `${e.enquiryRef} — ${e.subject}`,
      who: e.fullName,
      customerId: undefined,
      email: e.email,
      status: e.status,
      time: e.createdAt,
    })),
  ].filter((n) => !dismissedNotifs.includes(`${n.type}-${n.id}`))
   .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

  const navTabs: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    {
      id: "dashboard",
      label: `Dashboard & Alerts (${notifications.length})`,
      icon: LayoutDashboard,
    },
    {
      id: "customers",
      label: `Customer Accounts (${customers.length})`,
      icon: Users,
    },
    {
      id: "catalogue",
      label: `Products (${catalogProducts.length})`,
      icon: Layers,
    },
    {
      id: "services",
      label: `Services (${catalogServices.length})`,
      icon: Layers,
    },
    {
      id: "delivery",
      label: "Delivery & Pricing",
      icon: Truck,
    },
    {
      id: "marketing",
      label: "Marketing Hub",
      icon: LayoutDashboard,
    },
    {
      id: "suppliers",
      label: `Supplier Accounts (${suppliers.length})`,
      icon: Truck,
    },
    { id: "audit", label: `Audit Logs (${auditLogs.length})`, icon: History },
  ];

  // Filtered records for selectedCustomer
  const custMatches = (cid?: string, email?: string) => {
    if (!selectedCustomer) return false;
    return (
      cid === selectedCustomer.id ||
      (email && email.toLowerCase() === selectedCustomer.email.toLowerCase())
    );
  };

  const custOrders = orders.filter((o) => custMatches(o.customerId, o.email));
  const custServices = serviceRequests.filter((s) =>
    custMatches(s.customerId, s.email)
  );
  const custQuotes = quotes.filter((q) => custMatches(q.customerId, q.email));
  const custEnquiries = enquiries.filter((e) => custMatches(undefined, e.email));
  const custReturns = returnRequests.filter(
    (r) =>
      custMatches(r.customerId, r.customerEmail) ||
      custOrders.some((o) => o.orderRef === r.orderRef)
  );

  return (
    <div className="bg-brand-cloud min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Bar */}
        <div className="bg-brand-navy text-white rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-emerald">
              Protected Administrator Console
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-0.5">
              GELWO Store &amp; Operations Management
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setIsAdminAuthed(false)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold self-start"
          >
            <LogOut className="w-4 h-4" />
            Lock Admin
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {navTabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? "bg-brand-gradient text-white shadow-sm"
                    : "bg-white text-slate-700 border border-slate-200 hover:border-brand-violet"
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Dashboard + Live Notifications */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Customer Accounts", value: customers.length },
                { label: "Total Orders", value: orders.length },
                { label: "Order Volume (KES)", value: formatKES(totalOrdersKES) },
                {
                  label: "Awaiting Supplier Confirm",
                  value: pendingConfirmations,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft"
                >
                  <div className="text-xs text-slate-500">{stat.label}</div>
                  <div className="font-display text-2xl font-bold text-brand-navy mt-1">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Live Operations & Analytics Graphs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
                <div className="font-display font-bold text-base text-brand-navy">
                  Inventory Stock by Category (Live Units)
                </div>
                <div className="space-y-2.5">
                  {catalogCategories.slice(0, 7).map((cat) => {
                    const catQty = catalogProducts
                      .filter((p) => p.categorySlug === cat.slug)
                      .reduce((sum, p) => sum + (p.stockQuantity ?? 0), 0);
                    const pct = Math.min(100, Math.round((catQty / 100) * 100));
                    return (
                      <div key={cat.id} className="space-y-1 text-xs">
                        <div className="flex justify-between font-semibold text-slate-700">
                          <span>{cat.name}</span>
                          <span className="text-brand-violet">{catQty} units</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-brand-cloud overflow-hidden">
                          <div
                            className="h-full rounded-full bg-brand-gradient transition-all duration-500"
                            style={{ width: `${Math.max(4, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
                <div className="font-display font-bold text-base text-brand-navy">
                  Operations Pipeline &amp; Financial Flow
                </div>
                <div className="space-y-2.5 text-xs">
                  {[
                    { label: "Product Orders", count: orders.length, color: "bg-brand-violet" },
                    { label: "Service Orders", count: serviceRequests.length, color: "bg-brand-azure" },
                    { label: "Quotation Requests", count: quotes.length, color: "bg-brand-emerald" },
                    { label: "Enquiries (All)", count: enquiries.length, color: "bg-pink-500" },
                    { label: "Supplier Purchase Orders", count: purchaseOrders.length, color: "bg-amber-500" },
                    { label: "Customer Messages", count: customerMessages.length, color: "bg-slate-700" },
                  ].map((row) => {
                    const maxCount = Math.max(
                      1,
                      orders.length,
                      serviceRequests.length,
                      quotes.length,
                      enquiries.length,
                      purchaseOrders.length,
                      customerMessages.length
                    );
                    const w = Math.round((row.count / maxCount) * 100);
                    return (
                      <div key={row.label} className="space-y-1">
                        <div className="flex justify-between font-semibold text-slate-700">
                          <span>{row.label}</span>
                          <span>{row.count}</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-brand-cloud overflow-hidden">
                          <div
                            className={`h-full rounded-full ${row.color} transition-all duration-500`}
                            style={{ width: `${Math.max(6, w)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                {/* Visual Financial Flow Bar Chart */}
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Financial Flow Graph (KSh)
                  </div>
                  {(() => {
                    const orderRev = orders.reduce((s, o) => s + (o.subtotalKES || 0), 0);
                    const deliveryFees = orders.reduce((s, o) => s + (o.deliveryFeeKES || 0), 0);
                    const poSpend = purchaseOrders.reduce((s, p) => s + (p.costKES || 0), 0);
                    const maxAmt = Math.max(1, orderRev, deliveryFees, poSpend);
                    const bars = [
                      { label: "Orders", value: orderRev, color: "bg-brand-violet" },
                      { label: "Delivery", value: deliveryFees, color: "bg-brand-emerald" },
                      { label: "PO Spend", value: poSpend, color: "bg-amber-500" },
                    ];
                    return (
                      <div className="grid grid-cols-3 gap-3 items-end h-28 pt-2">
                        {bars.map((b) => {
                          const h = Math.max(8, Math.round((b.value / maxAmt) * 100));
                          return (
                            <div key={b.label} className="flex flex-col items-center gap-1 h-full justify-end">
                              <span className="text-[10px] font-bold text-brand-navy truncate max-w-full">
                                {formatKES(b.value)}
                              </span>
                              <div className="w-full max-w-[56px] bg-brand-cloud rounded-t-lg overflow-hidden h-16 flex items-end">
                                <div
                                  className={`w-full ${b.color} rounded-t-lg transition-all duration-500`}
                                  style={{ height: `${h}%` }}
                                />
                              </div>
                              <span className="text-[10px] font-semibold text-slate-500">
                                {b.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
                <div className="pt-2 border-t border-slate-100 flex justify-between text-xs">
                  <span className="text-slate-500">Total Supplier PO Spend:</span>
                  <strong className="text-brand-navy">
                    {formatKES(purchaseOrders.reduce((s, p) => s + p.costKES, 0))}
                  </strong>
                </div>
              </div>
            </div>

            {/* All Enquiries (Registered & Guest) */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display font-bold text-base text-brand-navy">
                  <MessageSquare className="w-4 h-4 text-brand-azure" />
                  All Customer &amp; Guest Enquiries ({enquiries.length})
                </div>
                <span className="text-[11px] text-slate-500">
                  Shows every enquiry whether or not the sender has an account
                </span>
              </div>
              {enquiries.length === 0 ? (
                <p className="text-xs text-slate-500">No enquiries submitted yet.</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {enquiries.map((e) => (
                    <div
                      key={e.enquiryRef}
                      className={`p-3.5 rounded-xl border text-xs space-y-2 ${
                        e.resolved
                          ? "bg-emerald-50/60 border-emerald-200"
                          : "bg-brand-cloud border-slate-200"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <strong className="font-mono text-brand-violet">{e.enquiryRef}</strong>
                            <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold">
                              {e.type}
                            </span>
                            <strong className="text-brand-navy">{e.fullName}</strong>
                            <span className="text-slate-500">
                              ({e.email} • {e.phone})
                            </span>
                          </div>
                          <div className="font-semibold text-brand-navy">{e.subject}</div>
                          <div className="text-slate-700 break-words">{e.details}</div>
                          {e.adminResponse && (
                            <div className="text-emerald-800 bg-white border border-emerald-200 rounded-lg px-2.5 py-1 mt-1">
                              <strong>Admin Response:</strong> {e.adminResponse}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(e.resolved)}
                              onChange={(ev) =>
                                respondToEnquiry(
                                  e.enquiryRef,
                                  enquiryReplies[e.enquiryRef] ?? e.adminResponse ?? "",
                                  ev.target.checked
                                )
                              }
                              className="accent-brand-emerald"
                            />
                            {e.resolved ? "Resolved ✓" : "Mark Solved"}
                          </label>
                          <button
                            type="button"
                            onClick={() => deleteEnquiry(e.enquiryRef)}
                            title="Delete enquiry"
                            className="p-1.5 rounded-lg border border-red-200 bg-white text-brand-red hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <input
                          value={enquiryReplies[e.enquiryRef] ?? ""}
                          onChange={(ev) =>
                            setEnquiryReplies((prev) => ({
                              ...prev,
                              [e.enquiryRef]: ev.target.value,
                            }))
                          }
                          placeholder="Type response to this enquiry..."
                          className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const msg = (enquiryReplies[e.enquiryRef] || "").trim();
                            if (!msg) return;
                            respondToEnquiry(e.enquiryRef, msg, Boolean(e.resolved));
                            setEnquiryReplies((prev) => ({ ...prev, [e.enquiryRef]: "" }));
                          }}
                          className="px-3.5 py-1.5 rounded-lg bg-brand-navy text-white text-xs font-semibold hover:bg-brand-violet"
                        >
                          Save Response
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Live Admin Notifications Center */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display font-bold text-base text-brand-navy">
                  <Bell className="w-4 h-4 text-brand-violet" />
                  Customer Activity Notifications ({notifications.length})
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[11px] text-slate-500">
                    Click to open Customer Account or delete notification
                  </span>
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        clearAllNotifications(notifications.map((n) => `${n.type}-${n.id}`))
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 border border-red-200 text-brand-red text-[11px] font-semibold hover:bg-red-100"
                    >
                      <Trash2 className="w-3 h-3" />
                      Clear All
                    </button>
                  )}
                </div>
              </div>
              {notifications.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No customer requests, orders, or messages yet.
                </p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {notifications.map((n) => {
                    const notifKey = `${n.type}-${n.id}`;
                    return (
                      <div
                        key={notifKey}
                        className="p-3.5 rounded-xl bg-brand-cloud border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded-md bg-brand-violet/10 text-brand-violet font-bold text-[10px]">
                              {n.type}
                            </span>
                            <strong className="text-brand-navy">{n.who}</strong>
                            <span className="text-slate-500">
                              • {n.status} • {new Date(n.time).toLocaleString()}
                            </span>
                          </div>
                          <div className="text-slate-700 break-words">{n.title}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                          <button
                            type="button"
                            onClick={() => openCustomerAccount(n.customerId, n.email)}
                            className="px-3.5 py-1.5 rounded-xl bg-brand-navy text-white text-[11px] font-semibold hover:bg-brand-violet"
                          >
                            Go to Customer Account →
                          </button>
                          <button
                            type="button"
                            onClick={() => dismissNotification(notifKey)}
                            title="Delete notification"
                            aria-label="Delete notification"
                            className="p-1.5 rounded-xl border border-red-200 bg-white text-brand-red hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-3">
              <div className="flex items-center gap-2 font-display font-bold text-base text-brand-navy">
                <Server className="w-4 h-4 text-brand-violet" />
                Backend &amp; Payment Integration Status (/api/health)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-brand-cloud border border-slate-200">
                  <span className="text-slate-500">Database Layer:</span>{" "}
                  <strong className="text-brand-navy">
                    {healthInfo?.database || "local-prototype"}
                  </strong>
                </div>
                <div className="p-4 rounded-xl bg-brand-cloud border border-slate-200">
                  <span className="text-slate-500">Payment Terms:</span>{" "}
                  <strong className="text-brand-violet">
                    Cash on Delivery &amp; KCB Acc 1335480404
                  </strong>
                </div>
              </div>
            </div>

            {/* Low-Stock Alerts & CSV Financial/Inventory Export */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-3">
                <div className="flex items-center gap-2 font-display font-bold text-base text-brand-navy">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  Low-Stock Alerts (Qty ≤ 3)
                </div>
                {catalogProducts.filter((p) => (p.stockQuantity ?? 0) <= 3).length ===
                0 ? (
                  <p className="text-xs text-slate-500">
                    All products have healthy stock levels.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {catalogProducts
                      .filter((p) => (p.stockQuantity ?? 0) <= 3)
                      .map((p) => (
                        <div
                          key={p.id}
                          className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs flex justify-between items-center"
                        >
                          <span className="font-semibold text-brand-navy">
                            {p.name}
                          </span>
                          <span className="font-bold text-amber-800">
                            Qty: {p.stockQuantity ?? 0}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-3">
                <div className="flex items-center gap-2 font-display font-bold text-base text-brand-navy">
                  <Download className="w-4 h-4 text-brand-emerald" />
                  Financial &amp; Inventory Reports (CSV)
                </div>
                <p className="text-xs text-slate-600">
                  Export KES sales orders or current inventory stock levels for
                  accounting.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const rows = [
                        ["OrderRef", "Customer", "Phone", "TotalKES", "Payment", "Status"],
                        ...orders.map((o) => [
                          o.orderRef,
                          o.fullName,
                          o.phone,
                          String(o.totalKES),
                          o.paymentPreference,
                          o.status,
                        ]),
                      ];
                      const csv = rows.map((r) => r.join(",")).join("\n");
                      const blob = new Blob([csv], { type: "text/csv" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "gelwo-sales-report.csv";
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="px-4 py-2 rounded-xl bg-brand-navy text-white text-xs font-semibold"
                  >
                    Export Sales CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const rows = [
                        ["SKU", "TrackingNumber", "Product", "Category", "StockQty", "PriceKES"],
                        ...catalogProducts.map((p) => [
                          p.sku,
                          p.trackingNumber || "",
                          `"${p.name}"`,
                          p.categoryName,
                          String(p.stockQuantity ?? 0),
                          String(p.priceKES ?? "Quote"),
                        ]),
                      ];
                      const csv = rows.map((r) => r.join(",")).join("\n");
                      const blob = new Blob([csv], { type: "text/csv" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "gelwo-inventory-report.csv";
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-brand-navy text-xs font-semibold"
                  >
                    Export Inventory CSV
                  </button>
                </div>
              </div>
            </div>

            {/* Promo Codes & Home Media Ads */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
                <div className="flex items-center gap-2 font-display font-bold text-base text-brand-navy">
                  <Tag className="w-4 h-4 text-brand-violet" />
                  Promo Codes &amp; Flash Deals ({promoCodes.length})
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addPromoCode(
                      promoCodeInput,
                      promoTypeInput,
                      Number(promoValueInput) || 0
                    );
                    setPromoCodeInput("");
                  }}
                  className="flex flex-wrap gap-2"
                >
                  <input
                    required
                    value={promoCodeInput}
                    onChange={(e) => setPromoCodeInput(e.target.value)}
                    placeholder="Code (e.g. SOLAR2000)"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs uppercase"
                  />
                  <select
                    value={promoTypeInput}
                    onChange={(e) =>
                      setPromoTypeInput(e.target.value as "KES" | "PERCENT")
                    }
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-brand-cloud text-xs"
                  >
                    <option value="KES">Fixed KSh</option>
                    <option value="PERCENT">Percentage %</option>
                  </select>
                  <input
                    required
                    type="number"
                    value={promoValueInput}
                    onChange={(e) => setPromoValueInput(e.target.value)}
                    placeholder="Value"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs w-24"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-brand-gradient text-white text-xs font-semibold"
                  >
                    + Create
                  </button>
                </form>
                <div className="flex flex-wrap gap-2">
                  {promoCodes.map((pc) => (
                    <div
                      key={pc.id}
                      className="px-3 py-2 rounded-xl bg-brand-cloud border border-slate-200 text-xs flex items-center gap-2"
                    >
                      <strong className="font-mono text-brand-violet">{pc.code}</strong>
                      <span>
                        ({pc.discountType === "PERCENT" ? `${pc.discountValue}%` : formatKES(pc.discountValue)})
                      </span>
                      <button
                        type="button"
                        onClick={() => togglePromoCode(pc.id)}
                        className="text-[11px] font-semibold text-brand-azure"
                      >
                        {pc.active ? "Active" : "Paused"}
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePromoCode(pc.id)}
                        className="text-[11px] text-brand-red"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
                <div className="flex items-center gap-2 font-display font-bold text-base text-brand-navy">
                  <Upload className="w-4 h-4 text-brand-azure" />
                  Home Page Media Advertisement Slideshow ({adBanners.length})
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!adImg) return;
                    addAdBanner(adTitle || "GELWO Featured Offer", adImg);
                    setAdTitle("");
                    setAdImg("");
                  }}
                  className="flex flex-wrap items-center gap-2.5"
                >
                  <input
                    required
                    value={adTitle}
                    onChange={(e) => setAdTitle(e.target.value)}
                    placeholder="Advertisement Title"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    required
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setUploadingAdImg(true);
                      setAdImg(await uploadToStorage(f, "product-media", "ads"));
                      setUploadingAdImg(false);
                    }}
                    className="text-xs"
                  />
                  <button
                    type="submit"
                    disabled={uploadingAdImg || !adImg}
                    className="px-4 py-2 rounded-xl bg-brand-gradient text-white text-xs font-semibold disabled:opacity-50"
                  >
                    {uploadingAdImg ? "Uploading..." : "+ Publish Ad Banner"}
                  </button>
                </form>
                {adBanners.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {adBanners.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-xl border border-slate-200 overflow-hidden bg-brand-cloud text-xs"
                      >
                        <img
                          src={b.imageUrl}
                          alt={b.title}
                          className="w-full h-20 object-cover"
                        />
                        <div className="p-2 flex items-center justify-between gap-1">
                          <span className="truncate font-semibold">{b.title}</span>
                          <button
                            type="button"
                            onClick={() => deleteAdBanner(b.id)}
                            className="text-brand-red font-bold"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Customer Accounts Command Center (Orders + Fixed Maps + Services + RFQs + Enquiries + Returns + Docs + Chat) */}
        {activeTab === "customers" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Customer List */}
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft space-y-3">
              <h2 className="font-display font-bold text-lg text-brand-navy">
                Customer Accounts ({customers.length})
              </h2>
              {customers.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No registered customer accounts yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {customers.map((c) => {
                    const isSelected = selectedCustomer?.id === c.id;
                    return (
                      <div
                        key={c.id}
                        className={`p-4 rounded-xl border space-y-2.5 ${
                          isSelected
                            ? "border-brand-violet bg-brand-violet/5"
                            : "border-slate-200 bg-brand-cloud"
                        }`}
                      >
                        <div>
                          <div className="font-bold text-sm text-brand-navy">
                            {c.fullName}{" "}
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                              {c.accountType}
                            </span>
                          </div>
                          <div className="text-xs text-slate-600">
                            {c.email} • {c.phone}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedCustomerId(c.id)}
                            className="px-2.5 py-1 rounded-lg bg-brand-navy text-white text-[11px] font-semibold"
                          >
                            Open Account
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCustomerAccount(c.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 text-brand-red border border-red-200 text-[11px] font-semibold hover:bg-red-100"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Selected Customer Full Account Workspace */}
            <div className="lg:col-span-8 space-y-6">
              {selectedCustomer ? (
                <>
                  {/* Account Header */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display font-bold text-xl text-brand-navy">
                        {selectedCustomer.fullName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        ID: {selectedCustomer.id} • {selectedCustomer.email} •{" "}
                        {selectedCustomer.phone}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadBlankQuotationForm(selectedCustomer)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-azure text-white text-xs font-semibold hover:opacity-95"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download Blank Quotation Form
                    </button>
                  </div>

                  {/* 1. Customer's Product Orders & Permanently Fixed Delivery Map */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
                    <h4 className="font-display font-bold text-base text-brand-navy">
                      Product Orders &amp; Live Delivery Maps ({custOrders.length})
                    </h4>
                    {custOrders.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        No product orders for this customer yet.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {custOrders.map((ord) => {
                          const draft = trackingDrafts[ord.orderRef] || {
                            lat: String(
                              ord.tracking?.lat ??
                                ord.deliveryLat ??
                                COMPANY.contact.gps.lat
                            ),
                            lng: String(
                              ord.tracking?.lng ??
                                ord.deliveryLng ??
                                COMPANY.contact.gps.lng
                            ),
                            label:
                              ord.tracking?.label ||
                              "GELWO Kakamega Dispatch Hub",
                            note: ord.tracking?.note || "",
                          };
                          const destLat = ord.deliveryLat ?? COMPANY.contact.gps.lat;
                          const destLng = ord.deliveryLng ?? COMPANY.contact.gps.lng;
                          return (
                            <div
                              key={ord.orderRef}
                              className="p-4 rounded-2xl bg-brand-cloud border border-slate-200 space-y-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <span className="font-mono font-bold text-sm text-brand-violet">
                                    {ord.orderRef}
                                  </span>
                                  <span className="text-xs text-slate-600 ml-2">
                                    {ord.paymentPreference} •{" "}
                                    <strong>{formatKES(ord.totalKES)}</strong>
                                  </span>
                                </div>
                                <select
                                  value={ord.status}
                                  onChange={(e) =>
                                    updateOrderStatus(
                                      ord.orderRef,
                                      e.target.value as OrderStatus,
                                      adminEmail || "Admin"
                                    )
                                  }
                                  className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold"
                                >
                                  {ORDER_STATUS_WORKFLOW.map((s) => (
                                    <option key={s.status} value={s.status}>
                                      {s.status}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              {/* Ordered Items Breakdown */}
                              <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1 text-xs">
                                <div className="font-bold text-brand-navy">
                                  Items Ordered ({ord.items.length}):
                                </div>
                                {ord.items.map((item) => (
                                  <div
                                    key={item.productId}
                                    className="flex justify-between text-slate-700"
                                  >
                                    <span>
                                      {item.quantity} × {item.name}{" "}
                                      <span className="font-mono text-[10px] text-slate-400">
                                        ({item.sku})
                                      </span>
                                    </span>
                                    <span className="font-semibold">
                                      {formatKES(item.unitPriceKES * item.quantity)}
                                    </span>
                                  </div>
                                ))}
                              </div>

                              {/* Permanently Fixed Customer Delivery Point */}
                              <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                  <span className="inline-flex items-center gap-1.5 font-bold text-brand-navy">
                                    <MapPin className="w-3.5 h-3.5 text-brand-violet" />
                                    Fixed Customer Delivery Point: {ord.street}, {ord.estate}, {ord.town}, {ord.county}
                                  </span>
                                  <span className="font-mono text-[11px] text-brand-azure">
                                    {destLat.toFixed(6)}, {destLng.toFixed(6)}
                                  </span>
                                </div>
                                <iframe
                                  title={`Fixed Destination ${ord.orderRef}`}
                                  src={`https://maps.google.com/maps?q=${destLat},${destLng}&t=k&z=16&ie=UTF8&iwloc=&output=embed`}
                                  className="w-full h-36 rounded-lg border border-slate-200"
                                  loading="lazy"
                                />
                              </div>

                              {/* Live Delivery Progress Updater */}
                              <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
                                <div className="flex items-center gap-1.5 text-xs font-bold text-brand-azure">
                                  <Navigation className="w-3.5 h-3.5" />
                                  Update Delivery Progress Coordinates
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                                  <input
                                    value={draft.lat}
                                    onChange={(e) =>
                                      setTrackingDrafts((p) => ({
                                        ...p,
                                        [ord.orderRef]: { ...draft, lat: e.target.value },
                                      }))
                                    }
                                    placeholder="Current Lat"
                                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono"
                                  />
                                  <input
                                    value={draft.lng}
                                    onChange={(e) =>
                                      setTrackingDrafts((p) => ({
                                        ...p,
                                        [ord.orderRef]: { ...draft, lng: e.target.value },
                                      }))
                                    }
                                    placeholder="Current Lng"
                                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono"
                                  />
                                  <input
                                    value={draft.label}
                                    onChange={(e) =>
                                      setTrackingDrafts((p) => ({
                                        ...p,
                                        [ord.orderRef]: { ...draft, label: e.target.value },
                                      }))
                                    }
                                    placeholder="Progress Label (e.g. Out for Delivery)"
                                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs sm:col-span-2"
                                  />
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  <input
                                    value={draft.note}
                                    onChange={(e) =>
                                      setTrackingDrafts((p) => ({
                                        ...p,
                                        [ord.orderRef]: { ...draft, note: e.target.value },
                                      }))
                                    }
                                    placeholder="Progress note for customer..."
                                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateOrderTracking(ord.orderRef, {
                                        lat: Number(draft.lat) || destLat,
                                        lng: Number(draft.lng) || destLng,
                                        label: draft.label,
                                        note: draft.note,
                                      })
                                    }
                                    className="px-3.5 py-1.5 rounded-lg bg-brand-navy text-white text-xs font-semibold"
                                  >
                                    Update Progress Map
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      approveOrderDocuments(
                                        ord.orderRef,
                                        !ord.documentsApproved
                                      )
                                    }
                                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${
                                      ord.documentsApproved
                                        ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                        : "bg-brand-emerald text-brand-navy"
                                    }`}
                                  >
                                    {ord.documentsApproved
                                      ? "✓ Invoice/Receipt/DN Approved"
                                      : "Approve Invoice, Receipt & DN"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteOrder(ord.orderRef)}
                                    title="Delete order"
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 bg-white text-brand-red text-xs font-semibold hover:bg-red-50"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    Delete Order
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* 2. Customer's Service Orders & Requests */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-3">
                    <h4 className="font-display font-bold text-base text-brand-navy">
                      Service Orders &amp; Requests ({custServices.length})
                    </h4>
                    {custServices.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        No service orders for this customer yet.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {custServices.map((s) => (
                          <div
                            key={s.requestRef}
                            className="p-3.5 rounded-xl bg-brand-cloud border border-slate-200 text-xs space-y-2"
                          >
                            <div>
                              <strong className="font-mono text-brand-azure">
                                {s.requestRef}
                              </strong>{" "}
                              — {s.serviceTitle} ({s.siteLocation})
                              <div className="text-[11px] text-slate-700 mt-1">
                                <strong>Scope Requested:</strong> {s.scopeDescription} •{" "}
                                <strong>Preferred Date:</strong> {s.preferredDate}
                              </div>
                              {s.siteLat !== undefined && s.siteLng !== undefined && (
                                <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                                  Pinned Site GPS: {s.siteLat.toFixed(6)}, {s.siteLng.toFixed(6)}
                                </div>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <select
                                value={s.status}
                                onChange={(e) =>
                                  updateServiceRequestStatus(
                                    s.requestRef,
                                    e.target.value as typeof s.status
                                  )
                                }
                                className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                              >
                                <option value="Pending Technical Assessment">Pending Technical Assessment</option>
                                <option value="Quoted">Quoted</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                              <button
                                type="button"
                                onClick={() =>
                                  approveServiceDocuments(s.requestRef, !s.documentsApproved)
                                }
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                                  s.documentsApproved
                                    ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                    : "bg-brand-navy text-white"
                                }`}
                              >
                                {s.documentsApproved
                                  ? "✓ Service Docs Approved"
                                  : "Approve Service Invoice, Receipt & DN"}
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteServiceRequest(s.requestRef)}
                                title="Delete service request"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 bg-white text-brand-red text-[11px] font-semibold hover:bg-red-50"
                              >
                                <Trash2 className="w-3 h-3" />
                                Delete
                              </button>
                              {s.siteLat !== undefined && s.siteLng !== undefined && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateServiceRequestTracking(s.requestRef, {
                                      lat: s.siteLat!,
                                      lng: s.siteLng!,
                                      label: `Technician On-Site at ${s.siteLocation}`,
                                    })
                                  }
                                  className="px-2.5 py-1 rounded-lg bg-brand-azure text-white text-[11px] font-semibold"
                                >
                                  Mark Technician On-Site
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 3. Customer's Quotation Requests (RFQs) + Blank Form + Filled Quote Upload */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-3">
                    <h4 className="font-display font-bold text-base text-brand-navy">
                      Quotation Requests (RFQs) ({custQuotes.length})
                    </h4>
                    {custQuotes.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        No quotation requests from this customer yet.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {custQuotes.map((q) => (
                          <div
                            key={q.quoteRef}
                            className="p-3.5 rounded-xl bg-brand-cloud border border-slate-200 space-y-2 text-xs"
                          >
                            <div className="font-mono text-brand-azure font-bold">
                              {q.quoteRef} — {q.status}
                            </div>
                            <div className="text-slate-700">
                              <strong>Items:</strong> {q.productsRequested} ({q.quantities})<br />
                              <strong>Specs:</strong> {q.specifications}<br />
                              <strong>Delivery:</strong> {q.deliveryLocation} • <strong>Date:</strong> {q.expectedDate}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() =>
                                  downloadBlankQuotationForm(selectedCustomer, q.quoteRef, q)
                                }
                                className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-brand-navy text-[11px] font-semibold"
                              >
                                1. Download Blank Form
                              </button>
                              <input
                                type="number"
                                placeholder="Quote KSh"
                                value={quoteAmounts[q.quoteRef] || ""}
                                onChange={(e) =>
                                  setQuoteAmounts((prev) => ({
                                    ...prev,
                                    [q.quoteRef]: e.target.value,
                                  }))
                                }
                                className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs w-28"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const val = Number(quoteAmounts[q.quoteRef]);
                                  if (val > 0) respondToQuote(q.quoteRef, val);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-brand-navy text-white text-[11px] font-semibold"
                              >
                                Send KSh Amount
                              </button>
                              <label className="px-3 py-1.5 rounded-lg bg-brand-emerald text-brand-navy text-[11px] font-bold cursor-pointer">
                                2. Upload &amp; Send Quotation Doc
                                <input
                                  type="file"
                                  accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.html"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const f = e.target.files?.[0];
                                    if (!f) return;
                                    const url = await uploadToStorage(
                                      f,
                                      "customer-documents",
                                      selectedCustomer.id
                                    );
                                    uploadQuoteDocument(q.quoteRef, f.name, url);
                                  }}
                                />
                              </label>
                              {q.quotationFileUrl && (
                                <a
                                  href={q.quotationFileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold"
                                >
                                  ✓ Sent: {q.quotationFileName || "Document"}
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => deleteQuote(q.quoteRef)}
                                title="Delete quotation"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 bg-white text-brand-red text-[11px] font-semibold hover:bg-red-50"
                              >
                                <Trash2 className="w-3 h-3" />
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 4. Customer's Contact Enquiries & Return Requests */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-3">
                    <h4 className="font-display font-bold text-base text-brand-navy">
                      Return Requests ({custReturns.length}) &amp; Contact Enquiries ({custEnquiries.length})
                    </h4>
                    {custReturns.length === 0 && custEnquiries.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        No return requests or contact enquiries for this customer yet.
                      </p>
                    ) : (
                      <>
                        {custReturns.map((r) => (
                          <div
                            key={r.returnRef}
                            className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs flex flex-wrap items-center justify-between gap-2"
                          >
                            <div>
                              <strong className="text-brand-red">{r.returnRef}</strong> ({r.orderRef}) — {r.productName}: {r.reason}
                              <div className="text-[11px] text-slate-600 mt-0.5">{r.description}</div>
                            </div>
                            <div className="flex items-center gap-2">
                              <select
                                value={r.status}
                                onChange={(e) =>
                                  updateReturnStatus(
                                    r.returnRef,
                                    e.target.value as typeof r.status
                                  )
                                }
                                className="px-2.5 py-1 rounded-lg border border-red-200 bg-white text-xs font-semibold"
                              >
                                <option value="Under Review">Under Review</option>
                                <option value="Approved">Approved</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Refunded">Refunded</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => deleteReturnRequest(r.returnRef)}
                                title="Delete return request"
                                className="p-1.5 rounded-lg border border-red-200 bg-white text-brand-red hover:bg-red-100"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                        {custEnquiries.map((e) => (
                          <div key={e.enquiryRef} className="p-3 rounded-xl bg-brand-cloud text-xs">
                            <strong>{e.enquiryRef}</strong> ({e.type}) — {e.subject}: {e.details}
                          </div>
                        ))}
                      </>
                    )}
                  </div>

                  {/* 5. Upload & Send Invoice / Receipt / Delivery Note */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-3">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!dnFile) return;
                        const sent = sendDeliveryNote({
                          docType: dnDocType,
                          customerId: selectedCustomer.id,
                          customerName: selectedCustomer.fullName,
                          orderRef: dnOrderRef || undefined,
                          fileName: dnFile.name,
                          fileDataUrl: dnFile.dataUrl,
                          notes: dnNotes || undefined,
                        });
                        setDnSentNotice(
                          `${dnDocType} ${sent.noteRef} ("${dnFile.name}") sent to ${selectedCustomer.fullName}.`
                        );
                        setDnFile(null);
                        setDnOrderRef("");
                        setDnNotes("");
                      }}
                      className="space-y-3"
                    >
                      <div className="flex items-center gap-2 text-xs font-bold text-brand-violet">
                        <Upload className="w-4 h-4" />
                        Upload &amp; Send Receipt / Invoice / Delivery Note to {selectedCustomer.fullName}
                      </div>
                      {dnSentNotice && (
                        <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                          {dnSentNotice}
                        </div>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <select
                          value={dnDocType}
                          onChange={(e) =>
                            setDnDocType(
                              e.target.value as "DELIVERY_NOTE" | "INVOICE" | "RECEIPT"
                            )
                          }
                          className="px-3 py-2 rounded-xl border border-slate-200 bg-brand-cloud text-xs font-semibold"
                        >
                          <option value="DELIVERY_NOTE">Delivery Note</option>
                          <option value="INVOICE">Invoice</option>
                          <option value="RECEIPT">Receipt</option>
                        </select>
                        <select
                          value={dnOrderRef}
                          onChange={(e) => setDnOrderRef(e.target.value)}
                          className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                        >
                          <option value="">General Account Document (All Orders)</option>
                          {custOrders.map((o) => (
                            <option key={o.orderRef} value={o.orderRef}>
                              Product Order: {o.orderRef}
                            </option>
                          ))}
                          {custServices.map((s) => (
                            <option key={s.requestRef} value={s.requestRef}>
                              Service Order: {s.requestRef}
                            </option>
                          ))}
                        </select>
                        <input
                          value={dnNotes}
                          onChange={(e) => setDnNotes(e.target.value)}
                          placeholder="Note (e.g. Dispatched)"
                          className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <input
                          required
                          type="file"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const dataUrl = await uploadToStorage(
                              f,
                              "customer-documents",
                              selectedCustomer.id
                            );
                            setDnFile({ name: f.name, dataUrl });
                          }}
                          className="text-xs text-slate-600"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-brand-emerald text-brand-navy text-xs font-bold"
                        >
                          Send Document
                        </button>
                      </div>
                    </form>
                    {deliveryNotes.filter((n) => custMatches(n.customerId, undefined))
                      .length > 0 && (
                      <div className="pt-2 space-y-1.5">
                        <div className="text-[11px] font-bold text-slate-600">
                          Sent Documents (Downloadable):
                        </div>
                        {deliveryNotes
                          .filter((n) => custMatches(n.customerId, undefined))
                          .map((n) => (
                            <div
                              key={n.id}
                              className="flex items-center justify-between gap-2 p-2 rounded-lg bg-brand-cloud border border-slate-200 text-[11px]"
                            >
                              <span>
                                <strong>{n.docType}</strong> {n.noteRef} — {n.fileName}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <a
                                  href={n.fileDataUrl}
                                  download={n.fileName}
                                  className="px-2.5 py-1 rounded-md bg-brand-navy text-white font-semibold"
                                >
                                  Download
                                </a>
                                <button
                                  type="button"
                                  onClick={() => deleteDeliveryNote(n.id)}
                                  className="px-2 py-1 rounded-md bg-red-50 text-brand-red font-semibold"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  {/* 6. Direct Admin <-> Customer Chat */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-3">
                    <div className="flex items-center gap-2 font-display font-bold text-base text-brand-navy">
                      <MessageSquare className="w-4 h-4 text-brand-azure" />
                      Direct Chat with {selectedCustomer.fullName}
                    </div>
                    <div className="max-h-52 overflow-y-auto space-y-2 p-3 rounded-xl bg-brand-cloud border border-slate-200">
                      {customerMessages.filter(
                        (m) => m.customerId === selectedCustomer.id
                      ).length === 0 ? (
                        <p className="text-xs text-slate-500 text-center py-4">
                          No messages with this customer yet.
                        </p>
                      ) : (
                        customerMessages
                          .filter((m) => m.customerId === selectedCustomer.id)
                          .map((msg) => (
                            <div
                              key={msg.id}
                              className={`p-2.5 rounded-xl text-xs max-w-[85%] ${
                                msg.sender === "admin"
                                  ? "ml-auto bg-brand-navy text-white"
                                  : "bg-white border border-slate-200 text-brand-navy"
                              }`}
                            >
                              <div className="font-bold text-[10px] opacity-75">
                                {msg.sender === "admin"
                                  ? "Admin"
                                  : selectedCustomer.fullName}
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
                          selectedCustomer.id,
                          selectedCustomer.fullName,
                          "admin",
                          adminChatText
                        );
                        setAdminChatText("");
                      }}
                      className="flex gap-2"
                    >
                      <input
                        required
                        value={adminChatText}
                        onChange={(e) => setAdminChatText(e.target.value)}
                        placeholder={`Message ${selectedCustomer.fullName}...`}
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-brand-gradient text-white text-xs font-semibold"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Reply
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">
                  Select a customer account on the left.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Products & Product Categories */}
        {activeTab === "catalogue" && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-6">
            <div>
              <h2 className="font-display font-bold text-lg text-brand-navy mb-3">
                Product Categories ({catalogCategories.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                {catalogCategories.map((c) => (
                  <div
                    key={c.id}
                    className="p-3.5 rounded-xl bg-brand-cloud border border-slate-200 text-xs flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-brand-navy">{c.name}</div>
                      <div className="text-slate-500 mt-0.5">Slug: {c.slug}</div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleCatalogCategoryActive(c.id)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-semibold ${
                          c.active
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {c.active ? "Active" : "Inactive"}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCatalogCategory(c.id)}
                        className="px-2 py-1 rounded-lg bg-red-50 text-brand-red text-[11px] font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addCatalogCategory(newCatName, newCatDesc);
                  setNewCatName("");
                  setNewCatDesc("");
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New Product Category Name"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  required
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Category Description"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs flex-1 min-w-[200px]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-navy text-white text-xs font-semibold"
                >
                  + Create Category
                </button>
              </form>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-4">
              <h2 className="font-display font-bold text-lg text-brand-navy">
                Add / Edit Detailed Product (with Picture Upload)
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const catObj = catalogCategories.find(
                    (c) => c.slug === newProdCat
                  );
                  const specs = newProdSpecs
                    .split("\n")
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .map((line) => {
                      const [label, ...rest] = line.split(":");
                      return {
                        label: label?.trim() || "Spec",
                        value: rest.join(":").trim() || line,
                      };
                    });
                  if (editingProdId) {
                    editCatalogProduct(editingProdId, {
                      sku: newProdSku,
                      name: newProdName,
                      categorySlug: newProdCat,
                      categoryName: catObj?.name || "General Supplies",
                      brand: newProdBrand || "Verified Brand",
                      model: newProdModel || "Standard",
                      priceKES: newProdPrice ? Number(newProdPrice) : null,
                      directOrderEnabled: Boolean(newProdPrice),
                      stockQuantity: Number(newProdStock) || 0,
                      trackingNumber: newProdTracking || `TRK-${newProdSku}`,
                      fulfilmentEstimate: newProdFulfilment,
                      warranty: newProdWarranty,
                      shortDescription: newProdDesc.slice(0, 120),
                      description: newProdDesc,
                      ...(newProdImg ? { imageDataUrl: newProdImg } : {}),
                    });
                    setEditingProdId(null);
                  } else {
                    addCatalogProduct({
                      sku: newProdSku,
                      name: newProdName,
                      categorySlug: newProdCat,
                      categoryName: catObj?.name || "General Supplies",
                      subcategory: catObj?.name || "Standard",
                      brand: newProdBrand || "Verified Brand",
                      model: newProdModel || "Standard",
                      priceKES: newProdPrice ? Number(newProdPrice) : null,
                      isIndicativePrice: true,
                      directOrderEnabled: Boolean(newProdPrice),
                      quoteEnabled: true,
                      supplierStatus: "Supplier Available",
                      fulfilmentEstimate: newProdFulfilment,
                      warranty: newProdWarranty,
                      stockQuantity: Number(newProdStock) || 0,
                      trackingNumber: newProdTracking || `TRK-${newProdSku}`,
                      shortDescription: newProdDesc.slice(0, 120),
                      description: newProdDesc,
                      specifications:
                        specs.length > 0
                          ? specs
                          : [{ label: "SKU", value: newProdSku }],
                      imageDataUrl: newProdImg || undefined,
                      accent: "violet",
                    });
                  }
                  setNewProdSku("");
                  setNewProdName("");
                  setNewProdBrand("");
                  setNewProdModel("");
                  setNewProdPrice("");
                  setNewProdStock("10");
                  setNewProdTracking("");
                  setNewProdDesc("");
                  setNewProdSpecs("");
                  setNewProdImg("");
                }}
                className="p-4 rounded-2xl bg-brand-cloud border border-slate-200 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    required
                    value={newProdSku}
                    onChange={(e) => setNewProdSku(e.target.value)}
                    placeholder="SKU (e.g. GLW-ICT-099)"
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <input
                    required
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    placeholder="Full Product Name"
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:col-span-2"
                  />
                  <select
                    value={newProdCat}
                    onChange={(e) => setNewProdCat(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  >
                    {catalogCategories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    value={newProdBrand}
                    onChange={(e) => setNewProdBrand(e.target.value)}
                    placeholder="Brand"
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <input
                    value={newProdModel}
                    onChange={(e) => setNewProdModel(e.target.value)}
                    placeholder="Model"
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <input
                    type="number"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    placeholder="Price KSh (blank = Quote Only)"
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <input
                    type="number"
                    value={newProdStock}
                    onChange={(e) => setNewProdStock(e.target.value)}
                    placeholder="Available Qty"
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <input
                    value={newProdTracking}
                    onChange={(e) => setNewProdTracking(e.target.value)}
                    placeholder="Tracking Number"
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <input
                    value={newProdWarranty}
                    onChange={(e) => setNewProdWarranty(e.target.value)}
                    placeholder="Warranty"
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <input
                    value={newProdFulfilment}
                    onChange={(e) => setNewProdFulfilment(e.target.value)}
                    placeholder="Fulfilment Estimate"
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:col-span-2"
                  />
                </div>
                <textarea
                  required
                  rows={2}
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  placeholder="Detailed product overview & description..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <textarea
                  rows={2}
                  value={newProdSpecs}
                  onChange={(e) => setNewProdSpecs(e.target.value)}
                  placeholder="Technical specs (one per line, e.g. RAM: 16GB DDR4)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <label className="text-xs text-slate-600 flex items-center gap-2">
                      <span className="font-semibold">Upload Product Picture:</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          setUploadingProdImg(true);
                          setNewProdImg(await uploadToStorage(f, "product-media", "products"));
                          setUploadingProdImg(false);
                        }}
                        className="text-xs"
                      />
                    </label>
                    {uploadingProdImg && (
                      <span className="text-xs text-brand-violet font-semibold">Uploading...</span>
                    )}
                    {newProdImg && !uploadingProdImg && (
                      <img
                        src={newProdImg}
                        alt="Preview"
                        className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                      />
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={uploadingProdImg}
                    className="px-5 py-2 rounded-xl bg-brand-gradient text-white text-xs font-semibold disabled:opacity-50"
                  >
                    {uploadingProdImg
                      ? "Uploading Picture..."
                      : editingProdId
                      ? "Save Product Changes"
                      : "+ Publish Product"}
                  </button>
                </div>
              </form>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="py-2 pr-4">SKU / Tracking</th>
                      <th className="py-2 pr-4">Product</th>
                      <th className="py-2 pr-4">Qty</th>
                      <th className="py-2 pr-4">Price</th>
                      <th className="py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[...catalogProducts]
                      .filter((p) => {
                        const q = prodAdminSearch.trim().toLowerCase();
                        if (!q) return true;
                        return `${p.name} ${p.sku} ${p.categoryName} ${p.brand}`
                          .toLowerCase()
                          .includes(q);
                      })
                      .sort((a, b) => a.name.localeCompare(b.name))
                      .map((p) => (
                      <tr key={p.id}>
                        <td className="py-2.5 pr-4 font-mono">
                          <div>{p.sku}</div>
                          <div className="text-[10px] text-slate-500">{p.trackingNumber}</div>
                        </td>
                        <td className="py-2.5 pr-4 font-semibold text-brand-navy">
                          {p.name}
                        </td>
                        <td className="py-2.5 pr-4">
                          <span className="font-bold">{p.stockQuantity ?? 0}</span>
                          <button
                            type="button"
                            onClick={() => restockCatalogProduct(p.id, 5)}
                            className="ml-2 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold"
                          >
                            +5
                          </button>
                        </td>
                        <td className="py-2.5 pr-4">
                          {p.priceKES !== null ? formatKES(p.priceKES) : "Quote Only"}
                        </td>
                        <td className="py-2.5 flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProdId(p.id);
                              setNewProdSku(p.sku);
                              setNewProdName(p.name);
                              setNewProdCat(p.categorySlug);
                              setNewProdBrand(p.brand);
                              setNewProdModel(p.model);
                              setNewProdPrice(p.priceKES !== null ? String(p.priceKES) : "");
                              setNewProdStock(String(p.stockQuantity ?? 0));
                              setNewProdTracking(p.trackingNumber || "");
                              setNewProdWarranty(p.warranty);
                              setNewProdFulfilment(p.fulfilmentEstimate);
                              setNewProdDesc(p.description);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-brand-cloud border border-slate-200 text-brand-navy text-[11px] font-semibold"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCatalogProduct(p.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 text-brand-red text-[11px] font-semibold"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Services & Service Categories */}
        {activeTab === "services" && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-6">
            <div>
              <h2 className="font-display font-bold text-lg text-brand-navy mb-3">
                Service Categories ({serviceCategories.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                {serviceCategories.map((c) => (
                  <div
                    key={c.id}
                    className="p-3.5 rounded-xl bg-brand-cloud border border-slate-200 text-xs flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-brand-navy">{c.name}</div>
                      <div className="text-slate-500 mt-0.5">{c.description}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteServiceCategory(c.id)}
                      className="px-2 py-1 rounded-lg bg-red-50 text-brand-red text-[11px] font-semibold w-fit"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addServiceCategory(newSrvCatName, newSrvCatDesc);
                  setNewSrvCatName("");
                  setNewSrvCatDesc("");
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  required
                  value={newSrvCatName}
                  onChange={(e) => setNewSrvCatName(e.target.value)}
                  placeholder="New Service Category Name"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  required
                  value={newSrvCatDesc}
                  onChange={(e) => setNewSrvCatDesc(e.target.value)}
                  placeholder="Description"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs flex-1 min-w-[200px]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-navy text-white text-xs font-semibold"
                >
                  + Create Service Category
                </button>
              </form>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-4">
              <h2 className="font-display font-bold text-lg text-brand-navy">
                Add / Edit Detailed Service (with Picture Upload)
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const slug = newSrvTitle
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/(^-|-$)/g, "");
                  const catObj = serviceCategories.find(
                    (c) => c.slug === newSrvCatSlug
                  );
                  if (editingSrvSlug) {
                    editCatalogService(editingSrvSlug, {
                      title: newSrvTitle,
                      categorySlug: newSrvCatSlug,
                      categoryName: catObj?.name,
                      shortSummary: newSrvOverview.slice(0, 120),
                      overview: newSrvOverview,
                      subServices: newSrvSubServices
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                      deliverables: newSrvDeliverables
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                      engagementModel: newSrvEngagement,
                      ...(newSrvImg ? { imageDataUrl: newSrvImg } : {}),
                    });
                    setEditingSrvSlug(null);
                  } else {
                    addCatalogService({
                      slug: `${slug}-${Date.now().toString().slice(-3)}`,
                      number: String(catalogServices.length + 1).padStart(2, "0"),
                      title: newSrvTitle,
                      categorySlug: newSrvCatSlug,
                      categoryName: catObj?.name,
                      shortSummary: newSrvOverview.slice(0, 120),
                      overview: newSrvOverview,
                      subServices: newSrvSubServices
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                      deliverables: newSrvDeliverables
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                      engagementModel: newSrvEngagement,
                      imageDataUrl: newSrvImg || undefined,
                      accent: "azure",
                    });
                  }
                  setNewSrvTitle("");
                  setNewSrvOverview("");
                  setNewSrvSubServices("");
                  setNewSrvDeliverables("");
                  setNewSrvImg("");
                }}
                className="p-4 rounded-2xl bg-brand-cloud border border-slate-200 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    required
                    value={newSrvTitle}
                    onChange={(e) => setNewSrvTitle(e.target.value)}
                    placeholder="Service Title"
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <select
                    value={newSrvCatSlug}
                    onChange={(e) => setNewSrvCatSlug(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  >
                    {serviceCategories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    value={newSrvEngagement}
                    onChange={(e) => setNewSrvEngagement(e.target.value)}
                    placeholder="Engagement / Pricing Model"
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                </div>
                <textarea
                  required
                  rows={2}
                  value={newSrvOverview}
                  onChange={(e) => setNewSrvOverview(e.target.value)}
                  placeholder="Detailed service overview..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <textarea
                    rows={2}
                    value={newSrvSubServices}
                    onChange={(e) => setNewSrvSubServices(e.target.value)}
                    placeholder="Sub-services (one per line, optional)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <textarea
                    rows={2}
                    value={newSrvDeliverables}
                    onChange={(e) => setNewSrvDeliverables(e.target.value)}
                    placeholder="Deliverables (one per line, optional)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <label className="text-xs text-slate-600 flex items-center gap-2">
                      <span className="font-semibold">Upload Service Picture:</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          setUploadingSrvImg(true);
                          setNewSrvImg(await uploadToStorage(f, "product-media", "services"));
                          setUploadingSrvImg(false);
                        }}
                        className="text-xs"
                      />
                    </label>
                    {uploadingSrvImg && (
                      <span className="text-xs text-brand-violet font-semibold">Uploading...</span>
                    )}
                    {newSrvImg && !uploadingSrvImg && (
                      <img
                        src={newSrvImg}
                        alt="Preview"
                        className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                      />
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={uploadingSrvImg}
                    className="px-5 py-2 rounded-xl bg-brand-gradient text-white text-xs font-semibold disabled:opacity-50"
                  >
                    {uploadingSrvImg
                      ? "Uploading Picture..."
                      : editingSrvSlug
                      ? "Save Service Changes"
                      : "+ Publish Service"}
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                <input
                  value={srvAdminSearch}
                  onChange={(e) => setSrvAdminSearch(e.target.value)}
                  placeholder="Search services (A–Z SEO quick locate)..."
                  className="w-full sm:w-80 px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                />
                {[...catalogServices]
                  .filter((srv) => {
                    const q = srvAdminSearch.trim().toLowerCase();
                    if (!q) return true;
                    return `${srv.title} ${srv.categoryName || ""} ${srv.overview}`
                      .toLowerCase()
                      .includes(q);
                  })
                  .sort((a, b) => a.title.localeCompare(b.title))
                  .map((srv) => (
                  <div
                    key={srv.slug}
                    className="p-3.5 rounded-xl bg-brand-cloud border border-slate-200 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <strong className="text-brand-navy">
                        {srv.number}. {srv.title}
                      </strong>{" "}
                      <span className="text-slate-500">({srv.engagementModel})</span>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSrvSlug(srv.slug);
                          setNewSrvTitle(srv.title);
                          setNewSrvCatSlug(
                            srv.categorySlug || serviceCategories[0]?.slug || ""
                          );
                          setNewSrvEngagement(srv.engagementModel);
                          setNewSrvOverview(srv.overview);
                          setNewSrvSubServices(srv.subServices.join("\n"));
                          setNewSrvDeliverables(srv.deliverables.join("\n"));
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-brand-navy text-[11px] font-semibold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCatalogService(srv.slug)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 text-brand-red text-[11px] font-semibold"
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Active Supplier Accounts with Access Buttons & PO Operations */}
        {activeTab === "delivery" && <DeliveryManagementTab />}

        {activeTab === "marketing" && <MarketingHubTab />}

        {activeTab === "suppliers" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
              <h2 className="font-display font-bold text-lg text-brand-navy">
                Supplier Accounts ({suppliers.length})
              </h2>
              <div className="space-y-2.5">
                {suppliers.map((s) => {
                  const isSelected = selectedSupplier?.id === s.id;
                  return (
                    <div
                      key={s.id}
                      className={`p-4 rounded-xl border text-xs space-y-2 ${
                        isSelected
                          ? "border-brand-violet bg-brand-violet/5"
                          : "border-slate-200 bg-brand-cloud"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <strong className="text-sm text-brand-navy">{s.name}</strong>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            s.active
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {s.active ? "Active" : "Paused"}
                        </span>
                      </div>
                      <div className="text-slate-600">
                        {s.category} • Lead: {s.leadTimeDays}
                      </div>
                      <div className="text-slate-500">
                        {s.phone} • {s.email}
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setSelectedSupplierId(s.id)}
                          className="px-2.5 py-1 rounded-lg bg-brand-navy text-white text-[11px] font-semibold"
                        >
                          Open Supplier Account
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSupplierActive(s.id)}
                          className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-brand-navy text-[11px] font-semibold"
                        >
                          {s.active ? "Pause" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSupplier(s.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 text-brand-red border border-red-200 text-[11px] font-semibold"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addSupplier({
                    name: supName,
                    category: supCategory,
                    phone: supPhone,
                    email: supEmail,
                    leadTimeDays: supLead,
                    active: true,
                  });
                  setSupName("");
                  setSupCategory("");
                  setSupPhone("");
                  setSupEmail("");
                }}
                className="pt-4 border-t border-slate-100 space-y-2.5"
              >
                <div className="text-xs font-bold text-brand-violet">
                  Register New Supplier Account
                </div>
                <input
                  required
                  value={supName}
                  onChange={(e) => setSupName(e.target.value)}
                  placeholder="Supplier Name"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  required
                  value={supCategory}
                  onChange={(e) => setSupCategory(e.target.value)}
                  placeholder="Category Supplied"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    value={supPhone}
                    onChange={(e) => setSupPhone(e.target.value)}
                    placeholder="Phone"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    required
                    type="email"
                    value={supEmail}
                    onChange={(e) => setSupEmail(e.target.value)}
                    placeholder="Email"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-navy text-white text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create Supplier Account
                </button>
              </form>
            </div>

            {/* Selected Supplier Account Workspace */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-5">
              {selectedSupplier ? (
                <>
                  <div className="border-b border-slate-100 pb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display font-bold text-lg text-brand-navy">
                        Supplier Account: {selectedSupplier.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {selectedSupplier.category} • {selectedSupplier.phone} •{" "}
                        {selectedSupplier.email}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] uppercase text-slate-400 font-bold">
                        Total PO Spend
                      </div>
                      <div className="font-display font-bold text-base text-brand-violet">
                        {formatKES(
                          purchaseOrders
                            .filter((p) => p.supplierName === selectedSupplier.name)
                            .reduce((s, p) => s + p.costKES, 0)
                        )}
                      </div>
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      createPurchaseOrder({
                        supplierName: selectedSupplier.name,
                        orderRef: poOrderRef,
                        itemsSummary: poItems,
                        costKES: Number(poCost) || 0,
                      });
                      setPoOrderRef("");
                      setPoItems("");
                      setPoCost("");
                    }}
                    className="p-4 rounded-xl bg-brand-cloud border border-slate-200 space-y-2.5"
                  >
                    <div className="text-xs font-bold text-brand-navy">
                      Issue Purchase Order to {selectedSupplier.name}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        required
                        value={poOrderRef}
                        onChange={(e) => setPoOrderRef(e.target.value)}
                        placeholder="Customer Order Ref (GLW-ORD-...)"
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                      />
                      <input
                        required
                        type="number"
                        value={poCost}
                        onChange={(e) => setPoCost(e.target.value)}
                        placeholder="Supplier Cost (KES)"
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                      />
                    </div>
                    <input
                      required
                      value={poItems}
                      onChange={(e) => setPoItems(e.target.value)}
                      placeholder="Items & Quantities to Source"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-brand-gradient text-white text-xs font-semibold"
                    >
                      Issue Supplier Purchase Order
                    </button>
                  </form>

                  <div className="space-y-2.5">
                    <h4 className="font-display font-bold text-sm text-brand-navy">
                      Purchase Orders &amp; Fulfilment Records (
                      {
                        purchaseOrders.filter(
                          (p) => p.supplierName === selectedSupplier.name
                        ).length
                      }
                      )
                    </h4>
                    {purchaseOrders
                      .filter((p) => p.supplierName === selectedSupplier.name)
                      .map((po) => (
                        <div
                          key={po.poRef}
                          className="p-3.5 rounded-xl bg-brand-cloud border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2"
                        >
                          <div>
                            <strong className="font-mono text-brand-violet">
                              {po.poRef}
                            </strong>{" "}
                            • Order: {po.orderRef} • {po.itemsSummary} (
                            <strong>{formatKES(po.costKES)}</strong>)
                          </div>
                          <select
                            value={po.status}
                            onChange={(e) =>
                              updatePurchaseOrderStatus(
                                po.poRef,
                                e.target.value as typeof po.status
                              )
                            }
                            className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                          >
                            <option value="Issued">Issued</option>
                            <option value="Confirmed by Supplier">
                              Confirmed by Supplier
                            </option>
                            <option value="Received">Received</option>
                          </select>
                        </div>
                      ))}
                  </div>

                  {/* Direct Admin <-> Supplier Communication */}
                  <div className="pt-4 border-t border-slate-100 space-y-2.5">
                    <div className="flex items-center gap-2 font-display font-bold text-sm text-brand-navy">
                      <MessageSquare className="w-4 h-4 text-brand-azure" />
                      Supplier Communication Log ({selectedSupplier.name})
                    </div>
                    <div className="max-h-40 overflow-y-auto space-y-1.5 p-3 rounded-xl bg-brand-cloud border border-slate-200">
                      {supplierMessages.filter((m) => m.supplierId === selectedSupplier.id).length === 0 ? (
                        <p className="text-xs text-slate-500 text-center py-3">
                          No messages logged with this supplier yet.
                        </p>
                      ) : (
                        supplierMessages
                          .filter((m) => m.supplierId === selectedSupplier.id)
                          .map((m) => (
                            <div
                              key={m.id}
                              className="p-2 rounded-lg bg-white border border-slate-200 text-xs"
                            >
                              <span className="font-bold text-brand-navy">
                                {m.sender === "admin" ? "GELWO Admin" : selectedSupplier.name}:
                              </span>{" "}
                              {m.text}
                            </div>
                          ))
                      )}
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        sendSupplierMessage(
                          selectedSupplier.id,
                          selectedSupplier.name,
                          "admin",
                          supplierChatText
                        );
                        setSupplierChatText("");
                      }}
                      className="flex gap-2"
                    >
                      <input
                        required
                        value={supplierChatText}
                        onChange={(e) => setSupplierChatText(e.target.value)}
                        placeholder={`Send PO / stock message to ${selectedSupplier.name}...`}
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-brand-navy text-white text-xs font-semibold"
                      >
                        Send
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <p className="text-sm text-slate-500">
                  Select a supplier account on the left.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Audit Logs */}
        {activeTab === "audit" && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-3">
            <h2 className="font-display font-bold text-lg text-brand-navy">
              Administrative Audit Logs
            </h2>
            {auditLogs.length === 0 ? (
              <p className="text-sm text-slate-600">
                No administrative actions recorded yet.
              </p>
            ) : (
              <div className="space-y-2">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-brand-cloud text-xs flex flex-wrap justify-between gap-2"
                  >
                    <span>
                      <strong>{log.staff}</strong> — {log.action} (
                      <span className="font-mono">{log.target}</span>)
                    </span>
                    <span className="text-slate-500">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
