"use client";

import { useEffect, useState } from "react";
import {
  ShieldAlert,
  LayoutDashboard,
  Package,
  Truck,
  FileText,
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
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ORDER_STATUS_WORKFLOW, OrderStatus } from "@/data/storeCatalog";
import { COMPANY, formatKES } from "@/data/company";
import { downloadBlankQuotationForm } from "@/utils/receiptGenerator";

type AdminTab =
  | "dashboard"
  | "customers"
  | "orders"
  | "suppliers"
  | "catalogue"
  | "services"
  | "requests"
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
    sendDeliveryNote,
    sendCustomerMessage,
    addSupplier,
    createPurchaseOrder,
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

  // Selected customer for account view / chat / delivery note
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
    customers[0]?.id || ""
  );
  const [adminChatText, setAdminChatText] = useState("");
  const [dnDocType, setDnDocType] = useState<"DELIVERY_NOTE" | "INVOICE" | "RECEIPT">("DELIVERY_NOTE");
  const [dnOrderRef, setDnOrderRef] = useState("");
  const [dnNotes, setDnNotes] = useState("");
  const [dnFile, setDnFile] = useState<{ name: string; dataUrl: string } | null>(
    null
  );
  const [dnSentNotice, setDnSentNotice] = useState<string | null>(null);
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [editingSrvSlug, setEditingSrvSlug] = useState<string | null>(null);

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
  const [poSupplier, setPoSupplier] = useState(suppliers[0]?.name || "");
  const [poOrderRef, setPoOrderRef] = useState("");
  const [poItems, setPoItems] = useState("");
  const [poCost, setPoCost] = useState("");

  // Product Category & Detailed Product forms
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

  const navTabs: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "customers", label: `Customers (${customers.length})`, icon: Users },
    { id: "orders", label: `Orders & Map (${orders.length})`, icon: Package },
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
      id: "suppliers",
      label: `Suppliers & POs (${purchaseOrders.length})`,
      icon: Truck,
    },
    {
      id: "requests",
      label: `RFQs & Requests (${quotes.length + serviceRequests.length})`,
      icon: FileText,
    },
    { id: "audit", label: `Audit Logs (${auditLogs.length})`, icon: History },
  ];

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

        {/* Dashboard */}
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
                  <span className="text-slate-500">
                    M-Pesa Safaricom Daraja:
                  </span>{" "}
                  <strong className="text-brand-violet">
                    {healthInfo?.mpesaDaraja || "awaiting-credentials"}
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
                {catalogProducts.filter((p) => (p.stockQuantity ?? 0) <= 3).length === 0 ? (
                  <p className="text-xs text-slate-500">All products have healthy stock levels.</p>
                ) : (
                  <div className="space-y-2">
                    {catalogProducts
                      .filter((p) => (p.stockQuantity ?? 0) <= 3)
                      .map((p) => (
                        <div
                          key={p.id}
                          className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs flex justify-between items-center"
                        >
                          <span className="font-semibold text-brand-navy">{p.name}</span>
                          <span className="font-bold text-amber-800">Qty: {p.stockQuantity ?? 0}</span>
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
                  Export KES sales orders or current inventory stock levels for accounting.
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

            {/* Promo Codes Manager */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
              <div className="flex items-center gap-2 font-display font-bold text-base text-brand-navy">
                <Tag className="w-4 h-4 text-brand-violet" />
                Promo Codes &amp; Flash Deals ({promoCodes.length})
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addPromoCode(promoCodeInput, promoTypeInput, Number(promoValueInput) || 0);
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
                  onChange={(e) => setPromoTypeInput(e.target.value as "KES" | "PERCENT")}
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
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs w-28"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-gradient text-white text-xs font-semibold"
                >
                  + Create Promo Code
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

            {/* Home Page Media Advertisement Banners */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
              <div className="flex items-center gap-2 font-display font-bold text-base text-brand-navy">
                <Upload className="w-4 h-4 text-brand-azure" />
                Home Page Media Advertisement Pictures ({adBanners.length})
              </div>
              <p className="text-xs text-slate-600">
                Upload advertisement images here — they appear on the Home page
                Hero background transitioning smoothly from left to right.
              </p>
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
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {adBanners.map((b) => (
                    <div key={b.id} className="rounded-xl border border-slate-200 overflow-hidden bg-brand-cloud text-xs">
                      <img src={b.imageUrl} alt={b.title} className="w-full h-24 object-cover" />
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
        )}

        {/* Customers Tab: Individual Account Buttons, Delivery Note Upload, Chat, Deletion */}
        {activeTab === "customers" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft space-y-3">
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

                        {/* Individual Customer Account Buttons */}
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
                            Delete Account
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Selected Customer Workspace */}
            <div className="lg:col-span-7 space-y-6">
              {selectedCustomer ? (
                <>
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="font-display font-bold text-lg text-brand-navy">
                          Account: {selectedCustomer.fullName}
                        </h3>
                        <p className="text-xs text-slate-500">
                          ID: {selectedCustomer.id} • {selectedCustomer.email} •{" "}
                          {selectedCustomer.phone}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => downloadBlankQuotationForm(selectedCustomer)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-azure text-white text-xs font-semibold hover:opacity-95"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download Blank Quotation Form
                      </button>
                    </div>

                    {/* Linked Orders & Quotes */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-xl bg-brand-cloud border border-slate-200">
                        <div className="font-bold text-brand-navy mb-1">
                          Linked Orders (
                          {
                            orders.filter(
                              (o) =>
                                o.customerId === selectedCustomer.id ||
                                o.email.toLowerCase() ===
                                  selectedCustomer.email.toLowerCase()
                            ).length
                          }
                          )
                        </div>
                        {orders
                          .filter(
                            (o) =>
                              o.customerId === selectedCustomer.id ||
                              o.email.toLowerCase() ===
                                selectedCustomer.email.toLowerCase()
                          )
                          .map((o) => (
                            <div key={o.orderRef} className="font-mono text-brand-violet">
                              {o.orderRef} — {o.status}
                            </div>
                          ))}
                      </div>
                      <div className="p-3 rounded-xl bg-brand-cloud border border-slate-200 space-y-2">
                        <div className="font-bold text-brand-navy mb-1">
                          Linked RFQs &amp; Quotations (
                          {
                            quotes.filter(
                              (q) =>
                                q.customerId === selectedCustomer.id ||
                                q.email.toLowerCase() ===
                                  selectedCustomer.email.toLowerCase()
                            ).length
                          }
                          )
                        </div>
                        {quotes
                          .filter(
                            (q) =>
                              q.customerId === selectedCustomer.id ||
                              q.email.toLowerCase() ===
                                selectedCustomer.email.toLowerCase()
                          )
                          .map((q) => (
                            <div key={q.quoteRef} className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1.5">
                              <div className="font-mono text-brand-azure font-bold">
                                {q.quoteRef} — {q.status}
                              </div>
                              <div className="text-[11px] text-slate-600">
                                <strong>Items:</strong> {q.productsRequested} ({q.quantities})<br />
                                <strong>Specs:</strong> {q.specifications}<br />
                                <strong>Delivery:</strong> {q.deliveryLocation} • <strong>Date:</strong> {q.expectedDate}
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => downloadBlankQuotationForm(selectedCustomer, q.quoteRef, q)}
                                  className="px-2 py-1 rounded bg-slate-100 text-brand-navy text-[10px] font-semibold"
                                >
                                  Blank Form
                                </button>
                                <label className="px-2 py-1 rounded bg-brand-emerald text-brand-navy text-[10px] font-bold cursor-pointer">
                                  Upload Filled Quote
                                  <input
                                    type="file"
                                    className="hidden"
                                    onChange={async (e) => {
                                      const f = e.target.files?.[0];
                                      if (!f) return;
                                      const url = await uploadToStorage(f, "customer-documents", selectedCustomer.id);
                                      uploadQuoteDocument(q.quoteRef, f.name, url);
                                    }}
                                  />
                                </label>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>

                    {/* Upload Delivery Note to Specific Customer Account */}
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
                      className="pt-3 border-t border-slate-100 space-y-3"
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
                          {orders
                            .filter(
                              (o) =>
                                o.customerId === selectedCustomer.id ||
                                o.email.toLowerCase() === selectedCustomer.email.toLowerCase()
                            )
                            .map((o) => (
                              <option key={o.orderRef} value={o.orderRef}>
                                Product Order: {o.orderRef}
                              </option>
                            ))}
                          {serviceRequests
                            .filter(
                              (s) =>
                                s.customerId === selectedCustomer.id ||
                                s.email.toLowerCase() === selectedCustomer.email.toLowerCase()
                            )
                            .map((s) => (
                              <option key={s.requestRef} value={s.requestRef}>
                                Service Order: {s.requestRef}
                              </option>
                            ))}
                        </select>
                        <input
                          value={dnNotes}
                          onChange={(e) => setDnNotes(e.target.value)}
                          placeholder="Note (e.g. Dispatched via courier)"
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
                            const dataUrl = await uploadToStorage(f, "customer-documents", selectedCustomer.id);
                            setDnFile({ name: f.name, dataUrl });
                          }}
                          className="text-xs text-slate-600"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-brand-emerald text-brand-navy text-xs font-bold"
                        >
                          Send Delivery Note
                        </button>
                      </div>
                      {deliveryNotes.filter(
                        (n) =>
                          n.customerId === selectedCustomer.id ||
                          n.customerName.toLowerCase() === selectedCustomer.fullName.toLowerCase()
                      ).length > 0 && (
                        <div className="pt-2 space-y-1.5">
                          <div className="text-[11px] font-bold text-slate-600">
                            Sent Documents (Downloadable):
                          </div>
                          {deliveryNotes
                            .filter(
                              (n) =>
                                n.customerId === selectedCustomer.id ||
                                n.customerName.toLowerCase() === selectedCustomer.fullName.toLowerCase()
                            )
                            .map((n) => (
                              <div
                                key={n.id}
                                className="flex items-center justify-between gap-2 p-2 rounded-lg bg-brand-cloud border border-slate-200 text-[11px]"
                              >
                                <span>
                                  <strong>{n.docType}</strong> {n.noteRef} — {n.fileName}
                                </span>
                                <a
                                  href={n.fileDataUrl}
                                  download={n.fileName}
                                  className="px-2.5 py-1 rounded-md bg-brand-navy text-white font-semibold"
                                >
                                  Download
                                </a>
                              </div>
                            ))}
                        </div>
                      )}
                    </form>
                  </div>

                  {/* Direct Admin <-> Customer Communication */}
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

        {/* Orders & Live Map Tracking Updater */}
        {activeTab === "orders" && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
            <h2 className="font-display font-bold text-lg text-brand-navy">
              Customer &amp; Guest Orders + Live Map Tracking
            </h2>
            {orders.length === 0 ? (
              <p className="text-sm text-slate-600">
                No orders yet. Place a test order in /products/checkout to
                manage supplier confirmation and live GPS tracking here.
              </p>
            ) : (
              <div className="space-y-4">
                {orders.map((ord) => {
                  const draft = trackingDrafts[ord.orderRef] || {
                    lat: String(ord.tracking?.lat ?? COMPANY.contact.gps.lat),
                    lng: String(ord.tracking?.lng ?? COMPANY.contact.gps.lng),
                    label:
                      ord.tracking?.label ||
                      "GELWO Kakamega Dispatch Hub",
                    note: ord.tracking?.note || "",
                  };
                  return (
                    <div
                      key={ord.orderRef}
                      className="p-5 rounded-2xl bg-brand-cloud border border-slate-200 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono font-bold text-sm text-brand-violet">
                            {ord.orderRef}
                          </span>
                          <span className="text-xs text-slate-500 ml-2">
                            ({ord.customerType}) • {ord.fullName} • {ord.phone}
                          </span>
                          {ord.deliveryLat !== undefined && ord.deliveryLng !== undefined && (
                            <div className="text-[11px] text-brand-azure font-mono mt-0.5">
                              Pinned Customer Destination: {ord.deliveryLat.toFixed(6)}, {ord.deliveryLng.toFixed(6)} ({ord.town}, {ord.county})
                            </div>
                          )}
                        </div>
                        <div className="font-display font-bold text-base text-brand-navy">
                          {formatKES(ord.totalKES)}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <label className="text-xs font-semibold text-slate-600">
                          Status:
                        </label>
                        <select
                          value={ord.status}
                          onChange={(e) =>
                            updateOrderStatus(
                              ord.orderRef,
                              e.target.value as OrderStatus,
                              adminEmail || "Admin"
                            )
                          }
                          className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-brand-navy"
                        >
                          {ORDER_STATUS_WORKFLOW.map((s) => (
                            <option key={s.status} value={s.status}>
                              {s.status}
                            </option>
                          ))}
                        </select>
                        {ord.status === "Awaiting supplier confirmation" && (
                          <button
                            type="button"
                            onClick={() =>
                              updateOrderStatus(
                                ord.orderRef,
                                "Pending payment",
                                adminEmail || "Admin"
                              )
                            }
                            className="px-3 py-1.5 rounded-xl bg-brand-emerald text-brand-navy text-xs font-bold"
                          >
                            Confirm Supplier &amp; Request Payment
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            approveOrderDocuments(ord.orderRef, !ord.documentsApproved)
                          }
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                            ord.documentsApproved
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                              : "bg-brand-navy text-white"
                          }`}
                        >
                          {ord.documentsApproved
                            ? "✓ Docs Approved for Customer"
                            : "Approve Invoice, Receipt & Delivery Note"}
                        </button>
                      </div>

                      {/* Live Map Tracking Controls */}
                      <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-brand-azure">
                          <Navigation className="w-3.5 h-3.5" />
                          Update Live Order Map Location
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
                            placeholder="Latitude"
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
                            placeholder="Longitude"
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
                            placeholder="Location Label"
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
                            placeholder="Tracking note for customer..."
                            className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateOrderTracking(ord.orderRef, {
                                lat: Number(draft.lat) || COMPANY.contact.gps.lat,
                                lng: Number(draft.lng) || COMPANY.contact.gps.lng,
                                label: draft.label,
                                note: draft.note,
                              })
                            }
                            className="px-4 py-1.5 rounded-lg bg-brand-navy text-white text-xs font-semibold"
                          >
                            Save Live Map Location
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Products & Product Categories (Add with Picture Upload & Delete) */}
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

            {/* Detailed Product Creation with File Upload */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <h2 className="font-display font-bold text-lg text-brand-navy">
                Add Detailed Product (with Picture Upload)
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
                    placeholder="Available Qty (e.g. 10)"
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <input
                    value={newProdTracking}
                    onChange={(e) => setNewProdTracking(e.target.value)}
                    placeholder="Tracking Number (e.g. TRK-GLW-001)"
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
                          const url = await uploadToStorage(f, "product-media", "products");
                          setNewProdImg(url);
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
                    {catalogProducts.map((p) => (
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
                          {p.priceKES !== null
                            ? formatKES(p.priceKES)
                            : "Quote Only"}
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

        {/* Services & Service Categories (Add with Picture Upload & Delete) */}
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
                Add Detailed Service (with Picture Upload)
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
                    required
                    rows={2}
                    value={newSrvSubServices}
                    onChange={(e) => setNewSrvSubServices(e.target.value)}
                    placeholder="Sub-services (one per line)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <textarea
                    required
                    rows={2}
                    value={newSrvDeliverables}
                    onChange={(e) => setNewSrvDeliverables(e.target.value)}
                    placeholder="Deliverables (one per line)"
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
                          const url = await uploadToStorage(f, "product-media", "services");
                          setNewSrvImg(url);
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
                {catalogServices.map((srv) => (
                  <div
                    key={srv.slug}
                    className="p-3.5 rounded-xl bg-brand-cloud border border-slate-200 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <strong className="text-brand-navy">
                        {srv.number}. {srv.title}
                      </strong>{" "}
                      <span className="text-slate-500">
                        ({srv.engagementModel})
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSrvSlug(srv.slug);
                          setNewSrvTitle(srv.title);
                          setNewSrvCatSlug(srv.categorySlug || serviceCategories[0]?.slug || "");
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

            {/* Home Page Media Advertisement Banners */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
              <div className="flex items-center gap-2 font-display font-bold text-base text-brand-navy">
                <Upload className="w-4 h-4 text-brand-azure" />
                Home Page Media Advertisement Pictures ({adBanners.length})
              </div>
              <p className="text-xs text-slate-600">
                Upload advertisement images here — they appear on the Home page
                Hero background transitioning smoothly from left to right.
              </p>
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
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {adBanners.map((b) => (
                    <div key={b.id} className="rounded-xl border border-slate-200 overflow-hidden bg-brand-cloud text-xs">
                      <img src={b.imageUrl} alt={b.title} className="w-full h-24 object-cover" />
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
        )}

        {/* Suppliers & Purchase Orders */}
        {activeTab === "suppliers" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
              <h2 className="font-display font-bold text-lg text-brand-navy">
                Registered Suppliers ({suppliers.length})
              </h2>
              <div className="space-y-2.5">
                {suppliers.map((s) => (
                  <div
                    key={s.id}
                    className="p-3.5 rounded-xl bg-brand-cloud border border-slate-200 text-xs space-y-1"
                  >
                    <div className="font-bold text-brand-navy">{s.name}</div>
                    <div className="text-slate-600">
                      {s.category} • Lead: {s.leadTimeDays}
                    </div>
                    <div className="text-slate-500">
                      {s.phone} • {s.email}
                    </div>
                  </div>
                ))}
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
                  Add New Supplier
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
                  Register Supplier
                </button>
              </form>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
              <h2 className="font-display font-bold text-lg text-brand-navy">
                Supplier Purchase Orders ({purchaseOrders.length})
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  createPurchaseOrder({
                    supplierName: poSupplier || suppliers[0]?.name || "Supplier",
                    orderRef: poOrderRef,
                    itemsSummary: poItems,
                    costKES: Number(poCost) || 0,
                  });
                  setPoOrderRef("");
                  setPoItems("");
                  setPoCost("");
                }}
                className="space-y-2.5"
              >
                <select
                  value={poSupplier}
                  onChange={(e) => setPoSupplier(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-brand-cloud text-xs"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <input
                  required
                  value={poOrderRef}
                  onChange={(e) => setPoOrderRef(e.target.value)}
                  placeholder="Linked Customer Order Ref (GLW-ORD-...)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  required
                  value={poItems}
                  onChange={(e) => setPoItems(e.target.value)}
                  placeholder="Items & Quantities"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  required
                  type="number"
                  value={poCost}
                  onChange={(e) => setPoCost(e.target.value)}
                  placeholder="Supplier Cost (KES)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-gradient text-white text-xs font-semibold"
                >
                  Issue Supplier Purchase Order
                </button>
              </form>

              {purchaseOrders.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-slate-100">
                  {purchaseOrders.map((po) => (
                    <div
                      key={po.poRef}
                      className="p-3 rounded-xl bg-brand-cloud text-xs space-y-0.5"
                    >
                      <div className="flex justify-between font-bold text-brand-navy">
                        <span className="font-mono text-brand-violet">
                          {po.poRef}
                        </span>
                        <span>{formatKES(po.costKES)}</span>
                      </div>
                      <div className="text-slate-600">
                        {po.supplierName} • Order: {po.orderRef}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* RFQs Linked to Customer Accounts + Services + Enquiries + Returns */}
        {activeTab === "requests" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-3">
              <h2 className="font-display font-bold text-base text-brand-navy">
                Quotation Requests Linked to Customers ({quotes.length})
              </h2>
              {quotes.map((q) => {
                const linkedCust = customers.find(
                  (c) =>
                    c.id === q.customerId ||
                    c.email.toLowerCase() === q.email.toLowerCase()
                );
                return (
                  <div
                    key={q.quoteRef}
                    className="p-3.5 rounded-xl bg-brand-cloud border border-slate-200 text-xs space-y-2"
                  >
                    <div>
                      <strong className="font-mono text-brand-violet">
                        {q.quoteRef}
                      </strong>{" "}
                      — {q.customerOrOrg} ({q.productsRequested}) •{" "}
                      <span className="font-semibold">{q.status}</span>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      Linked Account:{" "}
                      {linkedCust ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCustomerId(linkedCust.id);
                            setActiveTab("customers");
                          }}
                          className="font-bold text-brand-azure hover:underline"
                        >
                          {linkedCust.fullName} ({linkedCust.email}) →
                        </button>
                      ) : (
                        <span>Guest ({q.email})</span>
                      )}
                    </div>
                    <div className="flex gap-2">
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
                        className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs w-32"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const val = Number(quoteAmounts[q.quoteRef]);
                          if (val > 0) respondToQuote(q.quoteRef, val);
                        }}
                        className="px-3 py-1 rounded-lg bg-brand-navy text-white text-[11px] font-semibold"
                      >
                        Send KSh Quote
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-3">
              <h2 className="font-display font-bold text-base text-brand-navy">
                Service Orders &amp; Requests ({serviceRequests.length})
              </h2>
              {serviceRequests.map((s) => (
                <div
                  key={s.requestRef}
                  className="p-3 rounded-xl bg-brand-cloud border border-slate-200 text-xs space-y-2"
                >
                  <div>
                    <strong className="font-mono text-brand-azure">
                      {s.requestRef}
                    </strong>{" "}
                    — {s.serviceTitle} ({s.customerOrOrg})
                    {s.siteLat !== undefined && s.siteLng !== undefined && (
                      <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                        Site GPS: {s.siteLat.toFixed(6)}, {s.siteLng.toFixed(6)} ({s.siteLocation})
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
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
                      onClick={() => approveServiceDocuments(s.requestRef, !s.documentsApproved)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                        s.documentsApproved
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : "bg-brand-navy text-white"
                      }`}
                    >
                      {s.documentsApproved
                        ? "✓ Service Docs Approved"
                        : "Approve Invoice, Receipt & Delivery Note"}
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

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-3">
              <h2 className="font-display font-bold text-base text-brand-navy">
                Contact Enquiries ({enquiries.length})
              </h2>
              {enquiries.map((e) => (
                <div
                  key={e.enquiryRef}
                  className="p-3 rounded-xl bg-brand-cloud text-xs"
                >
                  <strong className="font-mono text-brand-navy">
                    {e.enquiryRef}
                  </strong>{" "}
                  — {e.type}: {e.subject} ({e.fullName})
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-3">
              <h2 className="font-display font-bold text-base text-brand-navy">
                Return Requests ({returnRequests.length})
              </h2>
              {returnRequests.map((r) => (
                <div
                  key={r.returnRef}
                  className="p-3 rounded-xl bg-brand-cloud text-xs"
                >
                  <strong className="font-mono text-brand-red">
                    {r.returnRef}
                  </strong>{" "}
                  — {r.orderRef}: {r.productName}
                </div>
              ))}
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
