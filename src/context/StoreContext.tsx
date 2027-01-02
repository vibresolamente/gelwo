"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  OrderStatus,
  STORE_CATEGORIES,
  STORE_PRODUCTS,
  StoreCategory,
  StoreProduct,
} from "@/data/storeCatalog";
import {
  INITIAL_SERVICE_CATEGORIES,
  SERVICE_DIVISIONS,
  ServiceCategory,
  ServiceDivision,
} from "@/data/servicesCatalog";
import { COMPANY } from "@/data/company";
import {
  DEFAULT_HQ_CONFIG,
  DeliveryHQConfig,
  DeliveryRecord,
  DeliveryTariffTier,
  INITIAL_DELIVERY_TARIFFS,
  TransportProvider,
} from "@/data/delivery";

export interface CartItem {
  productId: string;
  sku: string;
  name: string;
  categoryName: string;
  unitPriceKES: number;
  quantity: number;
  fulfilmentEstimate: string;
}

export interface OrderTracking {
  lat: number;
  lng: number;
  label: string;
  note?: string;
  updatedAt: string;
}

export interface SubmittedOrder {
  orderRef: string;
  createdAt: string;
  customerId?: string;
  customerType: "guest" | "registered";
  fullName: string;
  phone: string;
  email: string;
  organisation?: string;
  county: string;
  town: string;
  estate: string;
  street: string;
  deliveryInstructions?: string;
  fulfilmentMethod: "delivery" | "collection";
  paymentPreference:
    | "Cash on Delivery"
    | "Bank Transfer (KCB – Acc 1335480404)"
    | "Paystack (M-Pesa & Card)";
  deliveryLat?: number;
  deliveryLng?: number;
  roadDistanceKm?: number | null;
  manualDeliveryQuote?: boolean;
  items: CartItem[];
  subtotalKES: number;
  deliveryFeeKES: number;
  totalKES: number;
  status: OrderStatus;
  tracking?: OrderTracking;
  documentsApproved?: boolean;
}

export interface SubmittedQuote {
  quoteRef: string;
  createdAt: string;
  customerId?: string;
  customerOrOrg: string;
  contactPerson: string;
  phone: string;
  email: string;
  productsRequested: string;
  quantities: string;
  specifications: string;
  deliveryLocation: string;
  expectedDate: string;
  notes?: string;
  quotedAmountKES?: number;
  quotationFileName?: string;
  quotationFileUrl?: string;
  status: "Pending Admin Review" | "Quoted - Awaiting Customer" | "Accepted" | "Declined";
}

export type ServiceRequestStatus =
  | "Pending Technical Assessment"
  | "Quoted"
  | "Accepted"
  | "Declined"
  | "In Progress"
  | "Completed"
  | "Cancelled";

export interface SubmittedServiceRequest {
  requestRef: string;
  createdAt: string;
  customerId?: string;
  serviceSlug: string;
  serviceTitle: string;
  customerOrOrg: string;
  contactPerson: string;
  phone: string;
  email: string;
  siteLocation: string;
  siteLat?: number;
  siteLng?: number;
  preferredDate: string;
  scopeDescription: string;
  status: ServiceRequestStatus;
  tracking?: OrderTracking;
  documentsApproved?: boolean;
}

export interface SubmittedEnquiry {
  enquiryRef: string;
  createdAt: string;
  type: "General Enquiry" | "Request for Quotation" | "Product Enquiry" | "Service Enquiry";
  fullName: string;
  organisation?: string;
  phone: string;
  email: string;
  subject: string;
  details: string;
  status: "Received" | "Resolved";
  adminResponse?: string;
  resolved?: boolean;
}

export interface CustomerProfile {
  id: string;
  accountType: "Personal" | "Company";
  fullName: string;
  organisation?: string;
  email: string;
  phone: string;
  createdAt?: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  county: string;
  town: string;
  estate: string;
  street: string;
}

export interface ReturnRequest {
  returnRef: string;
  createdAt: string;
  customerId?: string;
  customerEmail?: string;
  orderRef: string;
  productName: string;
  reason: string;
  description: string;
  status: "Under Review" | "Approved" | "Rejected" | "Refunded";
}

export interface SupportTicket {
  ticketRef: string;
  createdAt: string;
  subject: string;
  message: string;
  status: "Open";
}

export interface DeliveryNoteRecord {
  id: string;
  noteRef: string;
  docType: "INVOICE" | "RECEIPT" | "DELIVERY_NOTE";
  customerId: string;
  customerName: string;
  orderRef?: string;
  fileName: string;
  fileDataUrl: string;
  notes?: string;
  uploadedAt: string;
}

export interface CustomerMessage {
  id: string;
  customerId: string;
  customerName: string;
  sender: "customer" | "admin";
  text: string;
  timestamp: string;
}

export interface SupplierMessage {
  id: string;
  supplierId: string;
  supplierName: string;
  sender: "admin" | "supplier";
  text: string;
  timestamp: string;
}

export interface SupplierRecord {
  id: string;
  name: string;
  category: string;
  phone: string;
  email: string;
  leadTimeDays: string;
  active: boolean;
}

export interface PurchaseOrderRecord {
  poRef: string;
  createdAt: string;
  supplierName: string;
  orderRef: string;
  itemsSummary: string;
  costKES: number;
  status: "Issued" | "Confirmed by Supplier" | "Received";
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  staff: string;
  action: string;
  target: string;
}

export interface PromoCodeRecord {
  id: string;
  code: string;
  discountType: "KES" | "PERCENT";
  discountValue: number;
  active: boolean;
  createdAt: string;
}

export interface AdBannerRecord {
  id: string;
  title: string;
  imageUrl: string;
  createdAt: string;
}

export interface ProductReviewRecord {
  id: string;
  productId: string;
  customerName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotalKES: number;
  orders: SubmittedOrder[];
  quotes: SubmittedQuote[];
  serviceRequests: SubmittedServiceRequest[];
  enquiries: SubmittedEnquiry[];
  customer: CustomerProfile | null;
  customers: CustomerProfile[];
  savedAddresses: SavedAddress[];
  returnRequests: ReturnRequest[];
  supportTickets: SupportTicket[];
  deliveryNotes: DeliveryNoteRecord[];
  customerMessages: CustomerMessage[];
  supplierMessages: SupplierMessage[];
  suppliers: SupplierRecord[];
  purchaseOrders: PurchaseOrderRecord[];
  auditLogs: AuditLogEntry[];
  catalogProducts: StoreProduct[];
  catalogCategories: StoreCategory[];
  catalogServices: ServiceDivision[];
  serviceCategories: ServiceCategory[];
  wishlistIds: string[];
  compareIds: string[];
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  promoCodes: PromoCodeRecord[];
  productReviews: ProductReviewRecord[];
  adBanners: AdBannerRecord[];
  deliveryHQ: DeliveryHQConfig;
  deliveryTariffs: DeliveryTariffTier[];
  transportProviders: TransportProvider[];
  deliveryRecords: DeliveryRecord[];
  updateDeliveryHQ: (hq: Omit<DeliveryHQConfig, "id">) => void;
  saveDeliveryTariffs: (tariffs: DeliveryTariffTier[]) => void;
  addTransportProvider: (provider: Omit<TransportProvider, "id" | "createdAt">) => void;
  updateTransportProvider: (id: string, updates: Partial<TransportProvider>) => void;
  deleteTransportProvider: (id: string) => void;
  upsertDeliveryRecord: (record: DeliveryRecord) => void;
  deleteDeliveryRecord: (orderRef: string) => void;
  addAdBanner: (title: string, imageUrl: string) => void;
  deleteAdBanner: (id: string) => void;
  toggleWishlist: (productId: string) => void;
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
  addPromoCode: (code: string, discountType: "KES" | "PERCENT", discountValue: number) => void;
  togglePromoCode: (id: string) => void;
  deletePromoCode: (id: string) => void;
  addProductReview: (productId: string, customerName: string, rating: number, comment: string) => void;
  addToCart: (product: StoreProduct, qty?: number) => void;
  updateQuantity: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  placeOrder: (
    orderData: Omit<SubmittedOrder, "orderRef" | "createdAt" | "status">
  ) => SubmittedOrder;
  updateOrderStatus: (
    orderRef: string,
    status: OrderStatus,
    staff?: string,
    revisedTotalKES?: number
  ) => void;
  updateOrderTracking: (
    orderRef: string,
    tracking: Omit<OrderTracking, "updatedAt">
  ) => void;
  approveOrderDocuments: (orderRef: string, approved: boolean) => void;
  submitQuote: (
    quoteData: Omit<SubmittedQuote, "quoteRef" | "createdAt" | "status">
  ) => SubmittedQuote;
  respondToQuote: (quoteRef: string, quotedAmountKES: number) => void;
  uploadQuoteDocument: (quoteRef: string, fileName: string, fileUrl: string) => void;
  acceptQuote: (quoteRef: string) => void;
  declineQuote: (quoteRef: string) => void;
  submitServiceRequest: (
    reqData: Omit<SubmittedServiceRequest, "requestRef" | "createdAt" | "status">
  ) => SubmittedServiceRequest;
  updateServiceRequestStatus: (
    requestRef: string,
    status: ServiceRequestStatus
  ) => void;
  updateServiceRequestTracking: (
    requestRef: string,
    tracking: Omit<OrderTracking, "updatedAt">
  ) => void;
  approveServiceDocuments: (requestRef: string, approved: boolean) => void;
  updateReturnStatus: (returnRef: string, status: ReturnRequest["status"]) => void;
  sendSupplierMessage: (
    supplierId: string,
    supplierName: string,
    sender: "admin" | "supplier",
    text: string
  ) => void;
  submitEnquiry: (
    enqData: Omit<SubmittedEnquiry, "enquiryRef" | "createdAt" | "status">
  ) => SubmittedEnquiry;
  respondToEnquiry: (
    enquiryRef: string,
    adminResponse: string,
    resolved: boolean
  ) => void;
  deleteEnquiry: (enquiryRef: string) => void;
  loginCustomer: (profile: CustomerProfile) => void;
  logoutCustomer: () => void;
  updateCustomerProfile: (updates: Partial<CustomerProfile>) => void;
  deleteCustomerAccount: (customerId: string) => void;
  deleteOrder: (orderRef: string) => void;
  deleteQuote: (quoteRef: string) => void;
  deleteServiceRequest: (requestRef: string) => void;
  deleteReturnRequest: (returnRef: string) => void;
  addSavedAddress: (addr: Omit<SavedAddress, "id">) => void;
  removeSavedAddress: (id: string) => void;
  submitReturnRequest: (
    ret: Omit<ReturnRequest, "returnRef" | "createdAt" | "status">
  ) => ReturnRequest;
  submitSupportTicket: (
    ticket: Omit<SupportTicket, "ticketRef" | "createdAt" | "status">
  ) => SupportTicket;
  sendDeliveryNote: (
    note: Omit<DeliveryNoteRecord, "id" | "noteRef" | "uploadedAt">
  ) => DeliveryNoteRecord;
  deleteDeliveryNote: (id: string) => void;
  sendCustomerMessage: (
    customerId: string,
    customerName: string,
    sender: "customer" | "admin",
    text: string
  ) => void;
  addSupplier: (supplier: Omit<SupplierRecord, "id">) => void;
  deleteSupplier: (supplierId: string) => void;
  toggleSupplierActive: (supplierId: string) => void;
  createPurchaseOrder: (
    po: Omit<PurchaseOrderRecord, "poRef" | "createdAt" | "status">
  ) => PurchaseOrderRecord;
  updatePurchaseOrderStatus: (
    poRef: string,
    status: PurchaseOrderRecord["status"]
  ) => void;
  addCatalogProduct: (product: Omit<StoreProduct, "id">) => void;
  editCatalogProduct: (productId: string, updates: Partial<StoreProduct>) => void;
  restockCatalogProduct: (productId: string, addQty: number) => void;
  deleteCatalogProduct: (productId: string) => void;
  updateCatalogProductPrice: (productId: string, priceKES: number | null) => void;
  addCatalogCategory: (name: string, description: string) => void;
  deleteCatalogCategory: (categoryId: string) => void;
  toggleCatalogCategoryActive: (categoryId: string) => void;
  addCatalogService: (service: ServiceDivision) => void;
  editCatalogService: (slug: string, updates: Partial<ServiceDivision>) => void;
  deleteCatalogService: (slug: string) => void;
  addServiceCategory: (name: string, description: string) => void;
  deleteServiceCategory: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_KEY = "gelwo_store_cart_v1";
const ORDERS_KEY = "gelwo_store_orders_v1";
const QUOTES_KEY = "gelwo_store_quotes_v1";
const SERVICES_KEY = "gelwo_service_requests_v1";
const ENQUIRIES_KEY = "gelwo_enquiries_v1";
const CUSTOMER_KEY = "gelwo_customer_profile_v1";
const CUSTOMERS_KEY = "gelwo_customers_registry_v1";
const ADDRESSES_KEY = "gelwo_customer_addresses_v1";
const RETURNS_KEY = "gelwo_customer_returns_v1";
const TICKETS_KEY = "gelwo_customer_tickets_v1";
const DELIVERY_NOTES_KEY = "gelwo_delivery_notes_v1";
const MESSAGES_KEY = "gelwo_customer_messages_v1";
const SUPPLIERS_KEY = "gelwo_admin_suppliers_v1";
const POS_KEY = "gelwo_admin_pos_v1";
const AUDIT_KEY = "gelwo_admin_audit_v1";
const PRODUCTS_KEY = "gelwo_catalog_products_v1";
const CATEGORIES_KEY = "gelwo_catalog_categories_v1";
const CATALOG_SERVICES_KEY = "gelwo_catalog_services_v1";
const SERVICE_CATEGORIES_KEY = "gelwo_service_categories_v1";
const WISHLIST_KEY = "gelwo_wishlist_v1";
const PROMOS_KEY = "gelwo_promo_codes_v1";
const REVIEWS_KEY = "gelwo_product_reviews_v1";
const AD_BANNERS_KEY = "gelwo_ad_banners_v1";
const DELIVERY_HQ_KEY = "gelwo_delivery_hq_v1";
const DELIVERY_TARIFFS_KEY = "gelwo_delivery_tariffs_v1";
const TRANSPORT_PROVIDERS_KEY = "gelwo_transport_providers_v1";
const DELIVERY_RECORDS_KEY = "gelwo_delivery_records_v1";

const DEFAULT_PROMOS: PromoCodeRecord[] = [
  {
    id: "promo-1",
    code: "GELWO1000",
    discountType: "KES",
    discountValue: 1000,
    active: true,
    createdAt: "2026-01-01T08:00:00.000Z",
  },
];

const DEFAULT_CUSTOMERS: CustomerProfile[] = [
  {
    id: "cust-demo-01",
    accountType: "Company",
    fullName: "Demo Client",
    organisation: "Western Tech & Supplies Ltd",
    email: "client@gelwotech.example",
    phone: "0112 556 940",
    createdAt: "2026-01-10T09:00:00.000Z",
  },
];

const DEFAULT_SUPPLIERS: SupplierRecord[] = [
  {
    id: "sup-1",
    name: "Nairobi ICT & Biometrics Distributors",
    category: "ICT & Biometric Equipment",
    phone: "+254 700 111 222",
    email: "sales@ictdist.example",
    leadTimeDays: "2–4 Days",
    active: true,
  },
  {
    id: "sup-2",
    name: "Rift Solar & Electrical Wholesalers",
    category: "Solar & Electrical Equipment",
    phone: "+254 700 333 444",
    email: "orders@riftsolar.example",
    leadTimeDays: "3–5 Days",
    active: true,
  },
  {
    id: "sup-3",
    name: "Western Stationery & General Supplies",
    category: "Office Stationery & General Supplies",
    phone: "+254 700 555 666",
    email: "supply@westernstationery.example",
    leadTimeDays: "1–3 Days",
    active: true,
  },
];

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<SubmittedOrder[]>([]);
  const [quotes, setQuotes] = useState<SubmittedQuote[]>([]);
  const [serviceRequests, setServiceRequests] = useState<SubmittedServiceRequest[]>([]);
  const [enquiries, setEnquiries] = useState<SubmittedEnquiry[]>([]);
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [customers, setCustomers] = useState<CustomerProfile[]>(DEFAULT_CUSTOMERS);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [returnRequests, setReturnRequests] = useState<ReturnRequest[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [deliveryNotes, setDeliveryNotes] = useState<DeliveryNoteRecord[]>([]);
  const [customerMessages, setCustomerMessages] = useState<CustomerMessage[]>([]);
  const [supplierMessages, setSupplierMessages] = useState<SupplierMessage[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>(DEFAULT_SUPPLIERS);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrderRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<StoreProduct[]>(STORE_PRODUCTS);
  const [catalogCategories, setCatalogCategories] = useState<StoreCategory[]>(STORE_CATEGORIES);
  const [catalogServices, setCatalogServices] = useState<ServiceDivision[]>(SERVICE_DIVISIONS);
  const [serviceCategories, setServiceCategories] = useState<ServiceCategory[]>(
    INITIAL_SERVICE_CATEGORIES
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [promoCodes, setPromoCodes] = useState<PromoCodeRecord[]>(DEFAULT_PROMOS);
  const [productReviews, setProductReviews] = useState<ProductReviewRecord[]>([]);
  const [adBanners, setAdBanners] = useState<AdBannerRecord[]>([]);
  const [deliveryHQ, setDeliveryHQ] = useState<DeliveryHQConfig>(DEFAULT_HQ_CONFIG);
  const [deliveryTariffs, setDeliveryTariffs] = useState<DeliveryTariffTier[]>(
    INITIAL_DELIVERY_TARIFFS
  );
  const [transportProviders, setTransportProviders] = useState<TransportProvider[]>([]);
  const [deliveryRecords, setDeliveryRecords] = useState<DeliveryRecord[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const load = <T,>(key: string, setter: (val: T) => void) => {
        const raw = localStorage.getItem(key);
        if (raw) setter(JSON.parse(raw));
      };
      load(CART_KEY, setCart);
      load(ORDERS_KEY, setOrders);
      load(QUOTES_KEY, setQuotes);
      load(SERVICES_KEY, setServiceRequests);
      load(ENQUIRIES_KEY, setEnquiries);
      load(CUSTOMER_KEY, setCustomer);
      load(CUSTOMERS_KEY, setCustomers);
      load(ADDRESSES_KEY, setSavedAddresses);
      load(RETURNS_KEY, setReturnRequests);
      load(TICKETS_KEY, setSupportTickets);
      load(DELIVERY_NOTES_KEY, setDeliveryNotes);
      load(MESSAGES_KEY, setCustomerMessages);
      load(SUPPLIERS_KEY, setSuppliers);
      load(POS_KEY, setPurchaseOrders);
      load(AUDIT_KEY, setAuditLogs);
      load(PRODUCTS_KEY, setCatalogProducts);
      load(CATEGORIES_KEY, setCatalogCategories);
      load(CATALOG_SERVICES_KEY, setCatalogServices);
      load(SERVICE_CATEGORIES_KEY, setServiceCategories);
      load(WISHLIST_KEY, setWishlistIds);
      load(PROMOS_KEY, setPromoCodes);
      load(REVIEWS_KEY, setProductReviews);
      load(AD_BANNERS_KEY, setAdBanners);
      load(DELIVERY_HQ_KEY, setDeliveryHQ);
      load(DELIVERY_TARIFFS_KEY, setDeliveryTariffs);
      load(TRANSPORT_PROVIDERS_KEY, setTransportProviders);
      load(DELIVERY_RECORDS_KEY, setDeliveryRecords);
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // Two-way Supabase hydration on mount + 5s live polling for real-time Admin <-> Customer sync
  const fetchFromSupabase = () => {
    fetch("/api/store/sync", { cache: "no-store" })
      .then((r) => r.json())
      .then((res) => {
        if (!res?.connected || !res?.data) return;
        const d = res.data;
        if (Array.isArray(d.customers)) {
          setCustomers(
            d.customers.map((c: Record<string, unknown>) => ({
              id: String(c.id),
              accountType: (c.account_type as "Personal" | "Company") || "Personal",
              fullName: String(c.full_name),
              organisation: c.organisation ? String(c.organisation) : undefined,
              email: String(c.email),
              phone: String(c.phone),
              createdAt: c.created_at ? String(c.created_at) : undefined,
            }))
          );
        }
        if (Array.isArray(d.orders)) {
          setOrders(
            d.orders.map((o: Record<string, unknown>) => ({
              orderRef: String(o.order_ref),
              createdAt: String(o.created_at),
              customerId: o.customer_id ? String(o.customer_id) : undefined,
              customerType: (o.customer_type as "guest" | "registered") || "guest",
              fullName: String(o.full_name),
              phone: String(o.phone),
              email: String(o.email),
              organisation: o.organisation ? String(o.organisation) : undefined,
              county: String(o.county),
              town: String(o.town),
              estate: String(o.estate),
              street: String(o.street),
              fulfilmentMethod: (o.fulfilment_method as "delivery" | "collection") || "delivery",
              paymentPreference: o.payment_preference as SubmittedOrder["paymentPreference"],
              items: (o.items as CartItem[]) || [],
              subtotalKES: Number(o.subtotal_kes) || 0,
              deliveryFeeKES: Number(o.delivery_fee_kes) || 0,
              totalKES: Number(o.total_kes) || 0,
              status: o.status as OrderStatus,
              tracking: (o.tracking as OrderTracking) || undefined,
              documentsApproved: Boolean(o.documents_approved),
              deliveryLat: o.delivery_lat ? Number(o.delivery_lat) : undefined,
              deliveryLng: o.delivery_lng ? Number(o.delivery_lng) : undefined,
            }))
          );
        }
        if (Array.isArray(d.productCategories)) {
          setCatalogCategories(
            d.productCategories.map((c: Record<string, unknown>) => ({
              id: String(c.id),
              slug: String(c.slug),
              name: String(c.name),
              description: String(c.description || ""),
              accent: "violet",
              sortOrder: Number(c.sort_order ?? 1),
              active: Boolean(c.active ?? true),
            }))
          );
        }
        if (Array.isArray(d.serviceCategories)) {
          setServiceCategories(
            d.serviceCategories.map((c: Record<string, unknown>) => ({
              id: String(c.id),
              slug: String(c.slug),
              name: String(c.name),
              description: String(c.description || ""),
            }))
          );
        }
        if (Array.isArray(d.products)) {
          setCatalogProducts(
            d.products.map((p: Record<string, unknown>) => ({
              id: String(p.id),
              sku: String(p.sku),
              name: String(p.name),
              categorySlug: String(p.category_slug || "general-supplies"),
              categoryName: String(p.category_name || "General Supplies"),
              subcategory: String(p.category_name || "Standard"),
              brand: String(p.brand || "Verified Brand"),
              model: String(p.model || "Standard"),
              priceKES: p.price_kes !== null && p.price_kes !== undefined ? Number(p.price_kes) : null,
              isIndicativePrice: Boolean(p.is_indicative_price ?? true),
              directOrderEnabled: Boolean(p.direct_order_enabled ?? true),
              quoteEnabled: Boolean(p.quote_enabled ?? true),
              supplierStatus: (p.supplier_status as StoreProduct["supplierStatus"]) || "Supplier Available",
              fulfilmentEstimate: String(p.fulfilment_estimate || "2–4 Business Days"),
              warranty: String(p.warranty || "12 Months Warranty"),
              stockQuantity: Number(p.stock_quantity ?? 0),
              trackingNumber: String(p.tracking_number || ""),
              shortDescription: String(p.description || "").slice(0, 120),
              description: String(p.description || ""),
              specifications: (p.specifications as { label: string; value: string }[]) || [],
              imageDataUrl: p.image_data_url ? String(p.image_data_url) : undefined,
              accent: "violet",
            }))
          );
        }
        if (Array.isArray(d.services)) {
          setCatalogServices(
            d.services.map((s: Record<string, unknown>) => ({
              slug: String(s.slug),
              number: String(s.number || "01"),
              title: String(s.title),
              categorySlug: s.category_slug ? String(s.category_slug) : undefined,
              categoryName: s.category_name ? String(s.category_name) : undefined,
              shortSummary: String(s.overview || "").slice(0, 120),
              overview: String(s.overview || ""),
              subServices: (s.sub_services as string[]) || [],
              deliverables: (s.deliverables as string[]) || [],
              engagementModel: String(s.engagement_model || "Custom KSh Quote"),
              imageDataUrl: s.image_data_url ? String(s.image_data_url) : undefined,
              accent: "azure",
            }))
          );
        }
        if (Array.isArray(d.promoCodes)) {
          setPromoCodes(
            d.promoCodes.map((p: Record<string, unknown>) => ({
              id: String(p.id),
              code: String(p.code),
              discountType: (p.discount_type as "KES" | "PERCENT") || "KES",
              discountValue: Number(p.discount_value) || 0,
              active: Boolean(p.active),
              createdAt: String(p.created_at),
            }))
          );
        }
        if (Array.isArray(d.quotations)) {
          setQuotes(
            d.quotations.map((q: Record<string, unknown>) => ({
              quoteRef: String(q.quote_ref),
              createdAt: String(q.created_at),
              customerId: q.customer_id ? String(q.customer_id) : undefined,
              customerOrOrg: String(q.customer_or_org),
              contactPerson: String(q.contact_person),
              phone: String(q.phone),
              email: String(q.email),
              productsRequested: String(q.products_requested),
              quantities: String(q.quantities),
              specifications: String(q.specifications),
              deliveryLocation: String(q.delivery_location),
              expectedDate: String(q.expected_date),
              quotedAmountKES: q.quoted_amount_kes ? Number(q.quoted_amount_kes) : undefined,
              quotationFileName: q.quotation_file_name ? String(q.quotation_file_name) : undefined,
              quotationFileUrl: q.quotation_file_url ? String(q.quotation_file_url) : undefined,
              status: (q.status as SubmittedQuote["status"]) || "Pending Admin Review",
            }))
          );
        }
        if (Array.isArray(d.returnRequests)) {
          setReturnRequests(
            d.returnRequests.map((r: Record<string, unknown>) => ({
              returnRef: String(r.return_ref),
              createdAt: String(r.created_at),
              customerId: r.customer_id ? String(r.customer_id) : undefined,
              customerEmail: r.customer_email ? String(r.customer_email) : undefined,
              orderRef: String(r.order_ref),
              productName: String(r.product_name),
              reason: String(r.reason),
              description: String(r.description),
              status: (r.status as ReturnRequest["status"]) || "Under Review",
            }))
          );
        }
        if (Array.isArray(d.serviceRequests)) {
          setServiceRequests(
            d.serviceRequests.map((s: Record<string, unknown>) => ({
              requestRef: String(s.request_ref),
              createdAt: String(s.created_at),
              customerId: s.customer_id ? String(s.customer_id) : undefined,
              serviceSlug: String(s.service_slug),
              serviceTitle: String(s.service_title),
              customerOrOrg: String(s.customer_or_org),
              contactPerson: String(s.contact_person),
              phone: String(s.phone),
              email: String(s.email),
              siteLocation: String(s.site_location),
              siteLat: s.site_lat ? Number(s.site_lat) : undefined,
              siteLng: s.site_lng ? Number(s.site_lng) : undefined,
              preferredDate: String(s.preferred_date),
              scopeDescription: String(s.scope_description),
              status: (s.status as ServiceRequestStatus) || "Pending Technical Assessment",
              tracking: (s.tracking as OrderTracking) || undefined,
              documentsApproved: Boolean(s.documents_approved),
            }))
          );
        }
        if (Array.isArray(d.customerMessages)) {
          setCustomerMessages(
            d.customerMessages.map((m: Record<string, unknown>) => ({
              id: String(m.id),
              customerId: String(m.customer_id || ""),
              customerName: String(m.customer_name || ""),
              sender: (m.sender as "customer" | "admin") || "customer",
              text: String(m.text || ""),
              timestamp: String(m.timestamp || new Date().toISOString()),
            }))
          );
        }
        if (Array.isArray(d.deliveryNotes)) {
          setDeliveryNotes(
            d.deliveryNotes.map((dn: Record<string, unknown>) => ({
              id: String(dn.id),
              noteRef: String(dn.note_ref),
              docType: (dn.doc_type as DeliveryNoteRecord["docType"]) || "DELIVERY_NOTE",
              customerId: String(dn.customer_id || ""),
              customerName: String(dn.customer_name || ""),
              orderRef: dn.order_ref ? String(dn.order_ref) : undefined,
              fileName: String(dn.file_name || "document"),
              fileDataUrl: String(dn.file_data_url || ""),
              notes: dn.notes ? String(dn.notes) : undefined,
              uploadedAt: String(dn.uploaded_at || new Date().toISOString()),
            }))
          );
        }
        if (Array.isArray(d.adBanners)) {
          setAdBanners(
            d.adBanners.map((b: Record<string, unknown>) => ({
              id: String(b.id),
              title: String(b.title),
              imageUrl: String(b.image_url),
              createdAt: String(b.created_at),
            }))
          );
        }
        if (Array.isArray(d.productReviews)) {
          setProductReviews(
            d.productReviews.map((r: Record<string, unknown>) => ({
              id: String(r.id),
              productId: String(r.product_id),
              customerName: String(r.customer_name),
              rating: Number(r.rating) || 5,
              comment: String(r.comment),
              verifiedPurchase: Boolean(r.verified_purchase),
              createdAt: String(r.created_at),
            }))
          );
        }
        if (Array.isArray(d.deliverySettings) && d.deliverySettings.length > 0) {
          const hq = d.deliverySettings[0] as Record<string, unknown>;
          setDeliveryHQ({
            id: String(hq.id || "main-hq"),
            address: String(hq.address || DEFAULT_HQ_CONFIG.address),
            lat: Number(hq.lat ?? DEFAULT_HQ_CONFIG.lat),
            lng: Number(hq.lng ?? DEFAULT_HQ_CONFIG.lng),
            updatedAt: hq.updated_at ? String(hq.updated_at) : undefined,
          });
        }
        if (Array.isArray(d.deliveryTariffs) && d.deliveryTariffs.length > 0) {
          setDeliveryTariffs(
            d.deliveryTariffs.map((t: Record<string, unknown>) => ({
              id: String(t.id),
              minKm: Number(t.min_km ?? 0),
              maxKm: t.max_km !== null && t.max_km !== undefined ? Number(t.max_km) : null,
              feeKES: t.fee_kes !== null && t.fee_kes !== undefined ? Number(t.fee_kes) : null,
              label: String(t.label || ""),
              sortOrder: Number(t.sort_order ?? 1),
            }))
          );
        }
        if (Array.isArray(d.transportProviders)) {
          setTransportProviders(
            d.transportProviders.map((tp: Record<string, unknown>) => ({
              id: String(tp.id),
              name: String(tp.name),
              providerType:
                (tp.provider_type as TransportProvider["providerType"]) || "boda_boda",
              phone: String(tp.phone || ""),
              serviceAreas: String(tp.service_areas || ""),
              agreedFareKES: Number(tp.agreed_fare_kes ?? 0),
              active: Boolean(tp.active ?? true),
              createdAt: tp.created_at ? String(tp.created_at) : undefined,
            }))
          );
        }
        if (Array.isArray(d.enquiries)) {
          setEnquiries(
            d.enquiries.map((e: Record<string, unknown>) => ({
              enquiryRef: String(e.enquiry_ref),
              createdAt: String(e.created_at || new Date().toISOString()),
              type: (e.type as SubmittedEnquiry["type"]) || "General Enquiry",
              fullName: String(e.full_name || ""),
              email: String(e.email || ""),
              phone: String(e.phone || ""),
              subject: String(e.subject || ""),
              details: String(e.details || ""),
              status: (e.status as SubmittedEnquiry["status"]) || "Received",
              adminResponse: e.admin_response ? String(e.admin_response) : undefined,
              resolved: Boolean(e.resolved),
            }))
          );
        }
        if (Array.isArray(d.deliveryRecords)) {
          setDeliveryRecords(
            d.deliveryRecords.map((dr: Record<string, unknown>) => ({
              orderRef: String(dr.order_ref),
              customerName: String(dr.customer_name || ""),
              destinationAddress: String(dr.destination_address || ""),
              destinationLat: Number(dr.destination_lat ?? 0),
              destinationLng: Number(dr.destination_lng ?? 0),
              roadDistanceKm:
                dr.road_distance_km !== null && dr.road_distance_km !== undefined
                  ? Number(dr.road_distance_km)
                  : null,
              routeStatus:
                (dr.route_status as DeliveryRecord["routeStatus"]) || "UNAVAILABLE",
              customerDeliveryFeeKES: Number(dr.customer_delivery_fee_kes ?? 0),
              manualQuoteRequired: Boolean(dr.manual_quote_required),
              revisedQuoteKES:
                dr.revised_quote_kes !== null && dr.revised_quote_kes !== undefined
                  ? Number(dr.revised_quote_kes)
                  : null,
              transportMode:
                (dr.transport_mode as DeliveryRecord["transportMode"]) || "boda_local",
              primaryProviderId: dr.primary_provider_id
                ? String(dr.primary_provider_id)
                : null,
              finalMileProviderId: dr.final_mile_provider_id
                ? String(dr.final_mile_provider_id)
                : null,
              bodaCostKES: Number(dr.boda_cost_kes ?? 0),
              matatuCostKES: Number(dr.matatu_cost_kes ?? 0),
              collectionHandlingKES: Number(dr.collection_handling_kes ?? 0),
              finalMileCostKES: Number(dr.final_mile_cost_kes ?? 0),
              dispatchApproved: Boolean(dr.dispatch_approved),
              milestone:
                (dr.milestone as DeliveryRecord["milestone"]) || "Pending Review",
              proofOfDeliveryNote: dr.proof_of_delivery_note
                ? String(dr.proof_of_delivery_note)
                : undefined,
              deliveredAt: dr.delivered_at ? String(dr.delivered_at) : null,
              createdAt: String(dr.created_at || new Date().toISOString()),
              updatedAt: dr.updated_at ? String(dr.updated_at) : undefined,
            }))
          );
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchFromSupabase();
    const interval = setInterval(fetchFromSupabase, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
      localStorage.setItem(QUOTES_KEY, JSON.stringify(quotes));
      localStorage.setItem(SERVICES_KEY, JSON.stringify(serviceRequests));
      localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(enquiries));
      if (customer) {
        localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
      } else {
        localStorage.removeItem(CUSTOMER_KEY);
      }
      localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers));
      localStorage.setItem(ADDRESSES_KEY, JSON.stringify(savedAddresses));
      localStorage.setItem(RETURNS_KEY, JSON.stringify(returnRequests));
      localStorage.setItem(TICKETS_KEY, JSON.stringify(supportTickets));
      localStorage.setItem(DELIVERY_NOTES_KEY, JSON.stringify(deliveryNotes));
      localStorage.setItem(MESSAGES_KEY, JSON.stringify(customerMessages));
      localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(suppliers));
      localStorage.setItem(POS_KEY, JSON.stringify(purchaseOrders));
      localStorage.setItem(AUDIT_KEY, JSON.stringify(auditLogs));
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(catalogProducts));
      localStorage.setItem(CATEGORIES_KEY, JSON.stringify(catalogCategories));
      localStorage.setItem(CATALOG_SERVICES_KEY, JSON.stringify(catalogServices));
      localStorage.setItem(SERVICE_CATEGORIES_KEY, JSON.stringify(serviceCategories));
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistIds));
      localStorage.setItem(PROMOS_KEY, JSON.stringify(promoCodes));
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(productReviews));
      localStorage.setItem(AD_BANNERS_KEY, JSON.stringify(adBanners));
      localStorage.setItem(DELIVERY_HQ_KEY, JSON.stringify(deliveryHQ));
      localStorage.setItem(DELIVERY_TARIFFS_KEY, JSON.stringify(deliveryTariffs));
      localStorage.setItem(TRANSPORT_PROVIDERS_KEY, JSON.stringify(transportProviders));
      localStorage.setItem(DELIVERY_RECORDS_KEY, JSON.stringify(deliveryRecords));
    } catch {
      // ignore storage quota errors
    }
  }, [
    cart,
    orders,
    quotes,
    serviceRequests,
    enquiries,
    customer,
    customers,
    savedAddresses,
    returnRequests,
    supportTickets,
    deliveryNotes,
    customerMessages,
    suppliers,
    purchaseOrders,
    auditLogs,
    catalogProducts,
    catalogCategories,
    catalogServices,
    serviceCategories,
    wishlistIds,
    promoCodes,
    productReviews,
    adBanners,
    hydrated,
  ]);

  const syncToSupabase = (
    action: "upsert" | "update" | "delete",
    table: string,
    payload: Record<string, unknown>
  ) => {
    fetch("/api/store/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, table, ...payload }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.text().catch(() => "");
          console.error(`[Supabase Sync Error] ${action} ${table}:`, res.status, err);
        }
      })
      .catch((err) => {
        console.error(`[Supabase Sync Network Error] ${action} ${table}:`, err);
      });
  };

  const addAudit = (staff: string, action: string, target: string) => {
    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toISOString(),
        staff,
        action,
        target,
      },
      ...prev,
    ]);
  };

  const addToCart = (product: StoreProduct, qty = 1) => {
    if (product.priceKES === null || product.priceKES === undefined || product.priceKES <= 0) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          categoryName: product.categoryName,
          unitPriceKES: product.priceKES!,
          quantity: qty,
          fulfilmentEstimate: product.fulfilmentEstimate,
        },
      ];
    });
    setIsCartDrawerOpen(true);
  };

  const updateQuantity = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity: qty } : i))
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  };

  const clearCart = () => setCart([]);

  const placeOrder = (
    orderData: Omit<SubmittedOrder, "orderRef" | "createdAt" | "status">
  ): SubmittedOrder => {
    const newOrder: SubmittedOrder = {
      ...orderData,
      customerId: orderData.customerId || customer?.id,
      orderRef: `GLW-ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      status: "Awaiting supplier confirmation",
      tracking: {
        lat: COMPANY.contact.gps.lat,
        lng: COMPANY.contact.gps.lng,
        label: "GELWO Kakamega Dispatch Hub (Awaiting Supplier Confirmation)",
        updatedAt: new Date().toISOString(),
      },
    };
    setOrders((prev) => [newOrder, ...prev]);
    // Automatically subtract purchased quantity from available stock
    setCatalogProducts((prev) =>
      prev.map((p) => {
        const ordered = newOrder.items.find((i) => i.productId === p.id);
        if (!ordered) return p;
        return {
          ...p,
          stockQuantity: Math.max(0, (p.stockQuantity ?? 0) - ordered.quantity),
        };
      })
    );
    syncToSupabase("upsert", "orders", {
      record: {
        order_ref: newOrder.orderRef,
        customer_id: newOrder.customerId || null,
        customer_type: newOrder.customerType,
        full_name: newOrder.fullName,
        phone: newOrder.phone,
        email: newOrder.email,
        organisation: newOrder.organisation || null,
        county: newOrder.county,
        town: newOrder.town,
        estate: newOrder.estate,
        street: newOrder.street,
        fulfilment_method: newOrder.fulfilmentMethod,
        payment_preference: newOrder.paymentPreference,
        items: newOrder.items,
        subtotal_kes: newOrder.subtotalKES,
        delivery_fee_kes: newOrder.deliveryFeeKES,
        total_kes: newOrder.totalKES,
        status: newOrder.status,
        tracking: newOrder.tracking || null,
        documents_approved: false,
        delivery_lat: newOrder.deliveryLat ?? null,
        delivery_lng: newOrder.deliveryLng ?? null,
      },
    });
    setCart([]);
    return newOrder;
  };

  const updateOrderStatus = (
    orderRef: string,
    status: OrderStatus,
    staff = "Admin",
    revisedTotalKES?: number
  ) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.orderRef !== orderRef) return o;
        const updated = {
          ...o,
          status,
          totalKES: revisedTotalKES !== undefined ? revisedTotalKES : o.totalKES,
        };
        syncToSupabase("upsert", "orders", {
          record: {
            order_ref: updated.orderRef,
            customer_id: updated.customerId || null,
            customer_type: updated.customerType,
            full_name: updated.fullName,
            phone: updated.phone,
            email: updated.email,
            organisation: updated.organisation || null,
            county: updated.county,
            town: updated.town,
            estate: updated.estate,
            street: updated.street,
            fulfilment_method: updated.fulfilmentMethod,
            payment_preference: updated.paymentPreference,
            items: updated.items,
            subtotal_kes: updated.subtotalKES,
            delivery_fee_kes: updated.deliveryFeeKES,
            total_kes: updated.totalKES,
            status: updated.status,
            tracking: updated.tracking || null,
          },
        });
        return updated;
      })
    );
    addAudit(staff, `Updated order status to "${status}"`, orderRef);
  };

  const updateOrderTracking = (
    orderRef: string,
    tracking: Omit<OrderTracking, "updatedAt">
  ) => {
    const updatedTracking: OrderTracking = {
      ...tracking,
      updatedAt: new Date().toISOString(),
    };
    setOrders((prev) =>
      prev.map((o) => {
        if (o.orderRef !== orderRef) return o;
        const updated = { ...o, tracking: updatedTracking };
        syncToSupabase("upsert", "orders", {
          record: {
            order_ref: updated.orderRef,
            customer_id: updated.customerId || null,
            customer_type: updated.customerType,
            full_name: updated.fullName,
            phone: updated.phone,
            email: updated.email,
            organisation: updated.organisation || null,
            county: updated.county,
            town: updated.town,
            estate: updated.estate,
            street: updated.street,
            fulfilment_method: updated.fulfilmentMethod,
            payment_preference: updated.paymentPreference,
            items: updated.items,
            subtotal_kes: updated.subtotalKES,
            delivery_fee_kes: updated.deliveryFeeKES,
            total_kes: updated.totalKES,
            status: updated.status,
            tracking: updatedTracking,
          },
        });
        return updated;
      })
    );
    addAudit("Admin", `Updated live map tracking: ${tracking.label}`, orderRef);
  };

  const submitQuote = (
    quoteData: Omit<SubmittedQuote, "quoteRef" | "createdAt" | "status">
  ): SubmittedQuote => {
    const matchedCustomer =
      customer ||
      customers.find(
        (c) => c.email.toLowerCase() === quoteData.email.toLowerCase()
      );
    const newQuote: SubmittedQuote = {
      ...quoteData,
      customerId: quoteData.customerId || matchedCustomer?.id,
      quoteRef: `GLW-QT-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      status: "Pending Admin Review",
    };
    setQuotes((prev) => [newQuote, ...prev]);
    syncToSupabase("upsert", "quotations", {
      record: {
        quote_ref: newQuote.quoteRef,
        customer_id: newQuote.customerId || null,
        customer_or_org: newQuote.customerOrOrg,
        contact_person: newQuote.contactPerson,
        phone: newQuote.phone,
        email: newQuote.email,
        products_requested: newQuote.productsRequested,
        quantities: newQuote.quantities,
        specifications: newQuote.specifications,
        delivery_location: newQuote.deliveryLocation,
        expected_date: newQuote.expectedDate,
        status: newQuote.status,
      },
    });
    return newQuote;
  };

  const respondToQuote = (quoteRef: string, quotedAmountKES: number) => {
    setQuotes((prev) =>
      prev.map((q) => {
        if (q.quoteRef !== quoteRef) return q;
        const updated = { ...q, quotedAmountKES, status: "Quoted - Awaiting Customer" as const };
        syncToSupabase("update", "quotations", {
          matchColumn: "quote_ref",
          matchValue: updated.quoteRef,
          record: {
            quoted_amount_kes: updated.quotedAmountKES,
            status: updated.status,
          },
        });
        return updated;
      })
    );
    addAudit("Admin", `Sent KSh ${quotedAmountKES.toLocaleString("en-KE")} quote`, quoteRef);
  };

  const acceptQuote = (quoteRef: string) => {
    setQuotes((prev) =>
      prev.map((q) => {
        if (q.quoteRef !== quoteRef) return q;
        syncToSupabase("update", "quotations", {
          matchColumn: "quote_ref",
          matchValue: q.quoteRef,
          record: { status: "Accepted" },
        });
        return { ...q, status: "Accepted" };
      })
    );
    addAudit("Customer", "Accepted quotation", quoteRef);
  };

  const declineQuote = (quoteRef: string) => {
    setQuotes((prev) =>
      prev.map((q) => {
        if (q.quoteRef !== quoteRef) return q;
        syncToSupabase("update", "quotations", {
          matchColumn: "quote_ref",
          matchValue: q.quoteRef,
          record: { status: "Declined" },
        });
        return { ...q, status: "Declined" };
      })
    );
    addAudit("Customer", "Declined quotation", quoteRef);
  };

  const approveOrderDocuments = (orderRef: string, approved: boolean) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.orderRef !== orderRef) return o;
        syncToSupabase("update", "orders", {
          matchColumn: "order_ref",
          matchValue: o.orderRef,
          record: { documents_approved: approved },
        });
        return { ...o, documentsApproved: approved };
      })
    );
    addAudit(
      "Admin",
      approved ? "Approved Invoice, Receipt & Delivery Note" : "Revoked document approval",
      orderRef
    );
  };

  const uploadQuoteDocument = (
    quoteRef: string,
    fileName: string,
    fileUrl: string
  ) => {
    setQuotes((prev) =>
      prev.map((q) => {
        if (q.quoteRef !== quoteRef) return q;
        const updated = {
          ...q,
          quotationFileName: fileName,
          quotationFileUrl: fileUrl,
          status: "Quoted - Awaiting Customer" as const,
        };
        syncToSupabase("update", "quotations", {
          matchColumn: "quote_ref",
          matchValue: updated.quoteRef,
          record: {
            quotation_file_name: fileName,
            quotation_file_url: fileUrl,
            status: updated.status,
          },
        });
        return updated;
      })
    );
    addAudit("Admin", `Uploaded quotation document "${fileName}"`, quoteRef);
  };

  const submitServiceRequest = (
    reqData: Omit<SubmittedServiceRequest, "requestRef" | "createdAt" | "status">
  ): SubmittedServiceRequest => {
    const newReq: SubmittedServiceRequest = {
      ...reqData,
      customerId: reqData.customerId || customer?.id,
      requestRef: `GLW-SRV-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      status: "Pending Technical Assessment",
      tracking: {
        lat: COMPANY.contact.gps.lat,
        lng: COMPANY.contact.gps.lng,
        label: "GELWO Technical Hub (Assessment Scheduled)",
        updatedAt: new Date().toISOString(),
      },
    };
    setServiceRequests((prev) => [newReq, ...prev]);
    syncToSupabase("upsert", "service_requests", {
      record: {
        request_ref: newReq.requestRef,
        customer_id: newReq.customerId || null,
        service_slug: newReq.serviceSlug,
        service_title: newReq.serviceTitle,
        customer_or_org: newReq.customerOrOrg,
        contact_person: newReq.contactPerson,
        phone: newReq.phone,
        email: newReq.email,
        site_location: newReq.siteLocation,
        site_lat: newReq.siteLat ?? null,
        site_lng: newReq.siteLng ?? null,
        preferred_date: newReq.preferredDate,
        scope_description: newReq.scopeDescription,
        status: newReq.status,
        tracking: newReq.tracking || null,
        documents_approved: false,
      },
    });
    return newReq;
  };

  const updateServiceRequestStatus = (
    requestRef: string,
    status: ServiceRequestStatus
  ) => {
    setServiceRequests((prev) =>
      prev.map((s) => {
        if (s.requestRef !== requestRef) return s;
        syncToSupabase("update", "service_requests", {
          matchColumn: "request_ref",
          matchValue: s.requestRef,
          record: { status },
        });
        return { ...s, status };
      })
    );
    addAudit("Admin", `Updated service request status to "${status}"`, requestRef);
  };

  const updateServiceRequestTracking = (
    requestRef: string,
    tracking: Omit<OrderTracking, "updatedAt">
  ) => {
    const updatedTracking: OrderTracking = {
      ...tracking,
      updatedAt: new Date().toISOString(),
    };
    setServiceRequests((prev) =>
      prev.map((s) => {
        if (s.requestRef !== requestRef) return s;
        syncToSupabase("update", "service_requests", {
          matchColumn: "request_ref",
          matchValue: s.requestRef,
          record: { tracking: updatedTracking },
        });
        return { ...s, tracking: updatedTracking };
      })
    );
    addAudit("Admin", `Updated service live tracking: ${tracking.label}`, requestRef);
  };

  const approveServiceDocuments = (requestRef: string, approved: boolean) => {
    setServiceRequests((prev) =>
      prev.map((s) => {
        if (s.requestRef !== requestRef) return s;
        syncToSupabase("update", "service_requests", {
          matchColumn: "request_ref",
          matchValue: s.requestRef,
          record: { documents_approved: approved },
        });
        return { ...s, documentsApproved: approved };
      })
    );
    addAudit("Admin", approved ? "Approved Service Docs" : "Revoked Service Docs", requestRef);
  };

  const submitEnquiry = (
    enqData: Omit<SubmittedEnquiry, "enquiryRef" | "createdAt" | "status">
  ): SubmittedEnquiry => {
    const newEnq: SubmittedEnquiry = {
      ...enqData,
      enquiryRef: `GLW-ENQ-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      status: "Received",
      resolved: false,
    };
    setEnquiries((prev) => [newEnq, ...prev]);
    syncToSupabase("upsert", "enquiries", {
      record: {
        enquiry_ref: newEnq.enquiryRef,
        type: newEnq.type,
        full_name: newEnq.fullName,
        email: newEnq.email,
        phone: newEnq.phone,
        subject: newEnq.subject,
        details: newEnq.details,
        status: newEnq.status,
        resolved: false,
      },
    });
    return newEnq;
  };

  const respondToEnquiry = (
    enquiryRef: string,
    adminResponse: string,
    resolved: boolean
  ) => {
    const status = resolved ? "Resolved" : "Received";
    setEnquiries((prev) =>
      prev.map((e) =>
        e.enquiryRef === enquiryRef ? { ...e, adminResponse, resolved, status } : e
      )
    );
    syncToSupabase("update", "enquiries", {
      matchColumn: "enquiry_ref",
      matchValue: enquiryRef,
      record: { admin_response: adminResponse, resolved, status },
    });
    addAudit(
      "Admin",
      resolved ? "Resolved enquiry" : "Responded to enquiry",
      enquiryRef
    );
  };

  const deleteEnquiry = (enquiryRef: string) => {
    setEnquiries((prev) => prev.filter((e) => e.enquiryRef !== enquiryRef));
    syncToSupabase("delete", "enquiries", {
      matchColumn: "enquiry_ref",
      matchValue: enquiryRef,
    });
    addAudit("Admin", "Deleted enquiry", enquiryRef);
  };

  const loginCustomer = (profile: CustomerProfile) => {
    const withDate = {
      ...profile,
      createdAt: profile.createdAt || new Date().toISOString(),
    };
    setCustomer(withDate);
    setCustomers((prev) => {
      const exists = prev.some(
        (c) =>
          c.id === withDate.id ||
          c.email.toLowerCase() === withDate.email.toLowerCase()
      );
      if (exists) {
        return prev.map((c) =>
          c.email.toLowerCase() === withDate.email.toLowerCase() ? withDate : c
        );
      }
      return [withDate, ...prev];
    });
    syncToSupabase("upsert", "customers", {
      record: {
        id: withDate.id,
        account_type: withDate.accountType,
        full_name: withDate.fullName,
        organisation: withDate.organisation || null,
        email: withDate.email,
        phone: withDate.phone,
      },
    });
  };

  const logoutCustomer = () => setCustomer(null);

  const updateCustomerProfile = (updates: Partial<CustomerProfile>) => {
    setCustomer((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      setCustomers((list) =>
        list.map((c) => (c.id === updated.id ? updated : c))
      );
      return updated;
    });
  };

  const deleteCustomerAccount = (customerId: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== customerId));
    syncToSupabase("delete", "customers", { matchColumn: "id", matchValue: customerId });
    if (customer?.id === customerId) {
      setCustomer(null);
    }
    addAudit("Admin", "Deleted customer account", customerId);
  };

  const deleteOrder = (orderRef: string) => {
    setOrders((prev) => prev.filter((o) => o.orderRef !== orderRef));
    syncToSupabase("delete", "orders", { matchColumn: "order_ref", matchValue: orderRef });
    addAudit("User", "Deleted order", orderRef);
  };

  const deleteQuote = (quoteRef: string) => {
    setQuotes((prev) => prev.filter((q) => q.quoteRef !== quoteRef));
    syncToSupabase("delete", "quotations", { matchColumn: "quote_ref", matchValue: quoteRef });
    addAudit("User", "Deleted quotation", quoteRef);
  };

  const deleteServiceRequest = (requestRef: string) => {
    setServiceRequests((prev) => prev.filter((s) => s.requestRef !== requestRef));
    syncToSupabase("delete", "service_requests", { matchColumn: "request_ref", matchValue: requestRef });
    addAudit("User", "Deleted service request", requestRef);
  };

  const deleteReturnRequest = (returnRef: string) => {
    setReturnRequests((prev) => prev.filter((r) => r.returnRef !== returnRef));
    syncToSupabase("delete", "return_requests", { matchColumn: "return_ref", matchValue: returnRef });
    addAudit("User", "Deleted return request", returnRef);
  };

  const addSavedAddress = (addr: Omit<SavedAddress, "id">) => {
    setSavedAddresses((prev) => [...prev, { ...addr, id: `addr-${Date.now()}` }]);
  };

  const removeSavedAddress = (id: string) => {
    setSavedAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  const submitReturnRequest = (
    ret: Omit<ReturnRequest, "returnRef" | "createdAt" | "status">
  ): ReturnRequest => {
    const newRet: ReturnRequest = {
      ...ret,
      customerId: ret.customerId || customer?.id,
      customerEmail: ret.customerEmail || customer?.email,
      returnRef: `GLW-RET-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      status: "Under Review",
    };
    setReturnRequests((prev) => [newRet, ...prev]);
    syncToSupabase("upsert", "return_requests", {
      record: {
        return_ref: newRet.returnRef,
        customer_id: newRet.customerId || null,
        customer_email: newRet.customerEmail || null,
        order_ref: newRet.orderRef,
        product_name: newRet.productName,
        reason: newRet.reason,
        description: newRet.description,
        status: newRet.status,
      },
    });
    return newRet;
  };

  const updateReturnStatus = (
    returnRef: string,
    status: ReturnRequest["status"]
  ) => {
    setReturnRequests((prev) =>
      prev.map((r) => {
        if (r.returnRef !== returnRef) return r;
        syncToSupabase("upsert", "return_requests", {
          record: {
            return_ref: r.returnRef,
            customer_id: r.customerId || null,
            customer_email: r.customerEmail || null,
            order_ref: r.orderRef,
            product_name: r.productName,
            reason: r.reason,
            description: r.description,
            status,
          },
        });
        return { ...r, status };
      })
    );
    addAudit("Admin", `Updated return status to "${status}"`, returnRef);
  };

  const sendSupplierMessage = (
    supplierId: string,
    supplierName: string,
    sender: "admin" | "supplier",
    text: string
  ) => {
    if (!text.trim()) return;
    setSupplierMessages((prev) => [
      ...prev,
      {
        id: `smsg-${Date.now()}`,
        supplierId,
        supplierName,
        sender,
        text: text.trim(),
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  const submitSupportTicket = (
    ticket: Omit<SupportTicket, "ticketRef" | "createdAt" | "status">
  ): SupportTicket => {
    const newTicket: SupportTicket = {
      ...ticket,
      ticketRef: `GLW-SUP-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      status: "Open",
    };
    setSupportTickets((prev) => [newTicket, ...prev]);
    return newTicket;
  };

  const sendDeliveryNote = (
    note: Omit<DeliveryNoteRecord, "id" | "noteRef" | "uploadedAt">
  ): DeliveryNoteRecord => {
    const newNote: DeliveryNoteRecord = {
      ...note,
      id: `dn-${Date.now()}`,
      noteRef: `GLW-DN-${Math.floor(100000 + Math.random() * 900000)}`,
      uploadedAt: new Date().toISOString(),
    };
    setDeliveryNotes((prev) => [newNote, ...prev]);
    syncToSupabase("upsert", "delivery_notes", {
      record: {
        id: newNote.id,
        note_ref: newNote.noteRef,
        doc_type: newNote.docType,
        customer_id: newNote.customerId,
        customer_name: newNote.customerName,
        order_ref: newNote.orderRef || null,
        file_name: newNote.fileName,
        file_data_url: newNote.fileDataUrl,
        notes: newNote.notes || null,
      },
    });
    addAudit("Admin", `Sent ${newNote.docType} to ${note.customerName}`, newNote.noteRef);
    return newNote;
  };

  const deleteDeliveryNote = (id: string) => {
    setDeliveryNotes((prev) => prev.filter((n) => n.id !== id));
    syncToSupabase("delete", "delivery_notes", { matchColumn: "id", matchValue: id });
    addAudit("User", "Deleted document", id);
  };

  const sendCustomerMessage = (
    customerId: string,
    customerName: string,
    sender: "customer" | "admin",
    text: string
  ) => {
    if (!text.trim()) return;
    const msg: CustomerMessage = {
      id: `msg-${Date.now()}`,
      customerId,
      customerName,
      sender,
      text: text.trim(),
      timestamp: new Date().toISOString(),
    };
    setCustomerMessages((prev) => [...prev, msg]);
    syncToSupabase("upsert", "customer_messages", {
      record: {
        id: msg.id,
        customer_id: msg.customerId,
        customer_name: msg.customerName,
        sender: msg.sender,
        text: msg.text,
        timestamp: msg.timestamp,
      },
    });
  };

  const addSupplier = (supplier: Omit<SupplierRecord, "id">) => {
    const id = `sup-${Date.now()}`;
    const created = { ...supplier, id };
    setSuppliers((prev) => [created, ...prev]);
    syncToSupabase("upsert", "suppliers", {
      record: {
        id: created.id,
        name: created.name,
        category: created.category,
        phone: created.phone,
        email: created.email,
        lead_time_days: created.leadTimeDays,
        active: created.active,
      },
    });
    addAudit("Admin", `Added supplier "${supplier.name}"`, id);
  };

  const deleteSupplier = (supplierId: string) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== supplierId));
    syncToSupabase("delete", "suppliers", { matchColumn: "id", matchValue: supplierId });
    addAudit("Admin", "Deleted supplier account", supplierId);
  };

  const toggleSupplierActive = (supplierId: string) => {
    setSuppliers((prev) =>
      prev.map((s) => (s.id === supplierId ? { ...s, active: !s.active } : s))
    );
    addAudit("Admin", "Toggled supplier active status", supplierId);
  };

  const createPurchaseOrder = (
    po: Omit<PurchaseOrderRecord, "poRef" | "createdAt" | "status">
  ): PurchaseOrderRecord => {
    const newPo: PurchaseOrderRecord = {
      ...po,
      poRef: `GLW-PO-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      status: "Issued",
    };
    setPurchaseOrders((prev) => [newPo, ...prev]);
    addAudit("Admin", `Issued Supplier PO to ${po.supplierName}`, newPo.poRef);
    return newPo;
  };

  const updatePurchaseOrderStatus = (
    poRef: string,
    status: PurchaseOrderRecord["status"]
  ) => {
    setPurchaseOrders((prev) =>
      prev.map((po) => (po.poRef === poRef ? { ...po, status } : po))
    );
    addAudit("Admin", `Updated PO status to "${status}"`, poRef);
  };

  const addCatalogProduct = (product: Omit<StoreProduct, "id">) => {
    const id = `prod-${Date.now()}`;
    const created: StoreProduct = { ...product, id };
    setCatalogProducts((prev) => [created, ...prev]);
    syncToSupabase("upsert", "products", {
      record: {
        id: created.id,
        sku: created.sku,
        name: created.name,
        category_slug: created.categorySlug,
        category_name: created.categoryName,
        brand: created.brand,
        model: created.model,
        price_kes: created.priceKES,
        is_indicative_price: created.isIndicativePrice,
        direct_order_enabled: created.directOrderEnabled,
        quote_enabled: created.quoteEnabled,
        supplier_status: created.supplierStatus,
        fulfilment_estimate: created.fulfilmentEstimate,
        warranty: created.warranty,
        stock_quantity: created.stockQuantity,
        tracking_number: created.trackingNumber,
        description: created.description,
        specifications: created.specifications,
        image_data_url: created.imageDataUrl || null,
      },
    });
    addAudit("Admin", `Added product "${product.name}"`, product.sku);
  };

  const editCatalogProduct = (
    productId: string,
    updates: Partial<StoreProduct>
  ) => {
    setCatalogProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const updated = { ...p, ...updates };
        syncToSupabase("upsert", "products", {
          record: {
            id: updated.id,
            sku: updated.sku,
            name: updated.name,
            category_slug: updated.categorySlug,
            category_name: updated.categoryName,
            brand: updated.brand,
            model: updated.model,
            price_kes: updated.priceKES,
            stock_quantity: updated.stockQuantity,
            tracking_number: updated.trackingNumber,
            fulfilment_estimate: updated.fulfilmentEstimate,
            warranty: updated.warranty,
            description: updated.description,
            image_data_url: updated.imageDataUrl || null,
          },
        });
        return updated;
      })
    );
    addAudit("Admin", "Edited product details", productId);
  };

  const restockCatalogProduct = (productId: string, addQty: number) => {
    setCatalogProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const nextQty = Math.max(0, (p.stockQuantity ?? 0) + addQty);
        syncToSupabase("update", "products", {
          matchColumn: "id",
          matchValue: productId,
          record: { stock_quantity: nextQty },
        });
        return { ...p, stockQuantity: nextQty };
      })
    );
    addAudit("Admin", `Adjusted stock by ${addQty >= 0 ? `+${addQty}` : addQty}`, productId);
  };

  const deleteCatalogProduct = (productId: string) => {
    setCatalogProducts((prev) => prev.filter((p) => p.id !== productId));
    syncToSupabase("delete", "products", { matchColumn: "id", matchValue: productId });
    addAudit("Admin", "Deleted product", productId);
  };

  const updateCatalogProductPrice = (
    productId: string,
    priceKES: number | null
  ) => {
    setCatalogProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        syncToSupabase("update", "products", {
          matchColumn: "id",
          matchValue: productId,
          record: { price_kes: priceKES },
        });
        return { ...p, priceKES };
      })
    );
    addAudit("Admin", `Updated price to ${priceKES ?? "Quote Only"}`, productId);
  };

  const addCatalogCategory = (name: string, description: string) => {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const id = `cat-${Date.now()}`;
    setCatalogCategories((prev) => {
      const sortOrder = prev.length + 1;
      syncToSupabase("upsert", "product_categories", {
        record: { id, slug, name, description, sort_order: sortOrder, active: true },
      });
      return [
        ...prev,
        {
          id,
          slug,
          name,
          description,
          accent: "violet",
          sortOrder,
          active: true,
        },
      ];
    });
    addAudit("Admin", `Added product category "${name}"`, id);
  };

  const deleteCatalogCategory = (categoryId: string) => {
    setCatalogCategories((prev) => prev.filter((c) => c.id !== categoryId));
    syncToSupabase("delete", "product_categories", { matchColumn: "id", matchValue: categoryId });
    addAudit("Admin", "Deleted product category", categoryId);
  };

  const toggleCatalogCategoryActive = (categoryId: string) => {
    setCatalogCategories((prev) =>
      prev.map((c) => {
        if (c.id !== categoryId) return c;
        const nextActive = !c.active;
        syncToSupabase("update", "product_categories", {
          matchColumn: "id",
          matchValue: categoryId,
          record: { active: nextActive },
        });
        return { ...c, active: nextActive };
      })
    );
    addAudit("Admin", "Toggled category active status", categoryId);
  };

  const addCatalogService = (service: ServiceDivision) => {
    setCatalogServices((prev) => [service, ...prev]);
    syncToSupabase("upsert", "services", {
      record: {
        slug: service.slug,
        number: service.number,
        title: service.title,
        category_slug: service.categorySlug || null,
        category_name: service.categoryName || null,
        overview: service.overview,
        sub_services: service.subServices,
        deliverables: service.deliverables,
        engagement_model: service.engagementModel,
        image_data_url: service.imageDataUrl || null,
      },
    });
    addAudit("Admin", `Added service "${service.title}"`, service.slug);
  };

  const editCatalogService = (
    slug: string,
    updates: Partial<ServiceDivision>
  ) => {
    setCatalogServices((prev) =>
      prev.map((s) => {
        if (s.slug !== slug) return s;
        const updated = { ...s, ...updates };
        syncToSupabase("upsert", "services", {
          record: {
            slug: updated.slug,
            number: updated.number,
            title: updated.title,
            category_slug: updated.categorySlug || null,
            category_name: updated.categoryName || null,
            overview: updated.overview,
            sub_services: updated.subServices,
            deliverables: updated.deliverables,
            engagement_model: updated.engagementModel,
            image_data_url: updated.imageDataUrl || null,
          },
        });
        return updated;
      })
    );
    addAudit("Admin", "Edited service details", slug);
  };

  const deleteCatalogService = (slug: string) => {
    setCatalogServices((prev) => prev.filter((s) => s.slug !== slug));
    syncToSupabase("delete", "services", { matchColumn: "slug", matchValue: slug });
    addAudit("Admin", "Deleted service", slug);
  };

  const addServiceCategory = (name: string, description: string) => {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const id = `scat-${Date.now()}`;
    setServiceCategories((prev) => [...prev, { id, slug, name, description }]);
    syncToSupabase("upsert", "service_categories", {
      record: { id, slug, name, description },
    });
    addAudit("Admin", `Added service category "${name}"`, id);
  };

  const deleteServiceCategory = (id: string) => {
    setServiceCategories((prev) => prev.filter((c) => c.id !== id));
    syncToSupabase("delete", "service_categories", { matchColumn: "id", matchValue: id });
    addAudit("Admin", "Deleted service category", id);
  };

  const updateDeliveryHQ = (hq: Omit<DeliveryHQConfig, "id">) => {
    const updated: DeliveryHQConfig = {
      id: "main-hq",
      address: hq.address,
      lat: hq.lat,
      lng: hq.lng,
      updatedAt: new Date().toISOString(),
    };
    setDeliveryHQ(updated);
    syncToSupabase("upsert", "delivery_settings", {
      record: {
        id: updated.id,
        address: updated.address,
        lat: updated.lat,
        lng: updated.lng,
        updated_at: updated.updatedAt,
      },
    });
    addAudit("Admin", "Updated HQ Delivery Location", `${updated.lat}, ${updated.lng}`);
  };

  const saveDeliveryTariffs = (tariffs: DeliveryTariffTier[]) => {
    setDeliveryTariffs(tariffs);
    tariffs.forEach((t, idx) => {
      syncToSupabase("upsert", "delivery_tariffs", {
        record: {
          id: t.id,
          min_km: t.minKm,
          max_km: t.maxKm,
          fee_kes: t.feeKES,
          label: t.label,
          sort_order: idx + 1,
        },
      });
    });
    addAudit("Admin", `Updated delivery tariff table (${tariffs.length} tiers)`, "delivery_tariffs");
  };

  const addTransportProvider = (
    provider: Omit<TransportProvider, "id" | "createdAt">
  ) => {
    const created: TransportProvider = {
      ...provider,
      id: `tp-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setTransportProviders((prev) => [created, ...prev]);
    syncToSupabase("upsert", "transport_providers", {
      record: {
        id: created.id,
        name: created.name,
        provider_type: created.providerType,
        phone: created.phone,
        service_areas: created.serviceAreas,
        agreed_fare_kes: created.agreedFareKES,
        active: created.active,
      },
    });
    addAudit("Admin", `Added transport provider "${created.name}"`, created.id);
  };

  const updateTransportProvider = (
    id: string,
    updates: Partial<TransportProvider>
  ) => {
    setTransportProviders((prev) =>
      prev.map((tp) => {
        if (tp.id !== id) return tp;
        const updated = { ...tp, ...updates };
        syncToSupabase("upsert", "transport_providers", {
          record: {
            id: updated.id,
            name: updated.name,
            provider_type: updated.providerType,
            phone: updated.phone,
            service_areas: updated.serviceAreas,
            agreed_fare_kes: updated.agreedFareKES,
            active: updated.active,
          },
        });
        return updated;
      })
    );
  };

  const deleteTransportProvider = (id: string) => {
    setTransportProviders((prev) => prev.filter((tp) => tp.id !== id));
    syncToSupabase("delete", "transport_providers", { matchColumn: "id", matchValue: id });
    addAudit("Admin", "Deleted transport provider", id);
  };

  const upsertDeliveryRecord = (record: DeliveryRecord) => {
    const updated: DeliveryRecord = { ...record, updatedAt: new Date().toISOString() };
    setDeliveryRecords((prev) => {
      const exists = prev.some((r) => r.orderRef === updated.orderRef);
      return exists
        ? prev.map((r) => (r.orderRef === updated.orderRef ? updated : r))
        : [updated, ...prev];
    });
    syncToSupabase("upsert", "delivery_records", {
      record: {
        order_ref: updated.orderRef,
        customer_name: updated.customerName,
        destination_address: updated.destinationAddress,
        destination_lat: updated.destinationLat,
        destination_lng: updated.destinationLng,
        road_distance_km: updated.roadDistanceKm,
        route_status: updated.routeStatus,
        customer_delivery_fee_kes: updated.customerDeliveryFeeKES,
        manual_quote_required: updated.manualQuoteRequired,
        revised_quote_kes: updated.revisedQuoteKES ?? null,
        transport_mode: updated.transportMode,
        primary_provider_id: updated.primaryProviderId ?? null,
        final_mile_provider_id: updated.finalMileProviderId ?? null,
        boda_cost_kes: updated.bodaCostKES,
        matatu_cost_kes: updated.matatuCostKES,
        collection_handling_kes: updated.collectionHandlingKES,
        final_mile_cost_kes: updated.finalMileCostKES,
        dispatch_approved: updated.dispatchApproved,
        milestone: updated.milestone,
        proof_of_delivery_note: updated.proofOfDeliveryNote ?? null,
        delivered_at: updated.deliveredAt ?? null,
        updated_at: updated.updatedAt,
      },
    });
  };

  const deleteDeliveryRecord = (orderRef: string) => {
    setDeliveryRecords((prev) => prev.filter((r) => r.orderRef !== orderRef));
    syncToSupabase("delete", "delivery_records", { matchColumn: "order_ref", matchValue: orderRef });
  };

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const toggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) return prev.filter((id) => id !== productId);
      if (prev.length >= 3) return [...prev.slice(1), productId];
      return [...prev, productId];
    });
  };

  const clearCompare = () => setCompareIds([]);

  const addPromoCode = (
    code: string,
    discountType: "KES" | "PERCENT",
    discountValue: number
  ) => {
    const newPromo: PromoCodeRecord = {
      id: `promo-${Date.now()}`,
      code: code.trim().toUpperCase(),
      discountType,
      discountValue,
      active: true,
      createdAt: new Date().toISOString(),
    };
    setPromoCodes((prev) => [newPromo, ...prev]);
    syncToSupabase("upsert", "promo_codes", {
      record: {
        id: newPromo.id,
        code: newPromo.code,
        discount_type: newPromo.discountType,
        discount_value: newPromo.discountValue,
        active: newPromo.active,
      },
    });
    addAudit("Admin", `Created promo code ${newPromo.code}`, newPromo.id);
  };

  const togglePromoCode = (id: string) => {
    setPromoCodes((prev) =>
      prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p))
    );
  };

  const deletePromoCode = (id: string) => {
    setPromoCodes((prev) => prev.filter((p) => p.id !== id));
    syncToSupabase("delete", "promo_codes", { matchColumn: "id", matchValue: id });
  };

  const addProductReview = (
    productId: string,
    customerName: string,
    rating: number,
    comment: string
  ) => {
    const verifiedPurchase = orders.some((o) =>
      o.items.some((i) => i.productId === productId)
    );
    const review: ProductReviewRecord = {
      id: `rev-${Date.now()}`,
      productId,
      customerName,
      rating,
      comment,
      verifiedPurchase,
      createdAt: new Date().toISOString(),
    };
    setProductReviews((prev) => [review, ...prev]);
    syncToSupabase("upsert", "product_reviews", {
      record: {
        id: review.id,
        product_id: review.productId,
        customer_name: review.customerName,
        rating: review.rating,
        comment: review.comment,
        verified_purchase: review.verifiedPurchase,
      },
    });
  };

  const addAdBanner = (title: string, imageUrl: string) => {
    const banner: AdBannerRecord = {
      id: `ad-${Date.now()}`,
      title,
      imageUrl,
      createdAt: new Date().toISOString(),
    };
    setAdBanners((prev) => [banner, ...prev]);
    syncToSupabase("upsert", "ad_banners", {
      record: { id: banner.id, title: banner.title, image_url: banner.imageUrl },
    });
    addAudit("Admin", `Published Home ad banner "${title}"`, banner.id);
  };

  const deleteAdBanner = (id: string) => {
    setAdBanners((prev) => prev.filter((b) => b.id !== id));
    syncToSupabase("delete", "ad_banners", { matchColumn: "id", matchValue: id });
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotalKES = cart.reduce(
    (acc, item) => acc + item.unitPriceKES * item.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotalKES,
        orders,
        quotes,
        serviceRequests,
        enquiries,
        customer,
        customers,
        savedAddresses,
        returnRequests,
        supportTickets,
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
        wishlistIds,
        compareIds,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        promoCodes,
        productReviews,
        adBanners,
        deliveryHQ,
        deliveryTariffs,
        transportProviders,
        deliveryRecords,
        updateDeliveryHQ,
        saveDeliveryTariffs,
        addTransportProvider,
        updateTransportProvider,
        deleteTransportProvider,
        upsertDeliveryRecord,
        deleteDeliveryRecord,
        addAdBanner,
        deleteAdBanner,
        toggleWishlist,
        toggleCompare,
        clearCompare,
        addPromoCode,
        togglePromoCode,
        deletePromoCode,
        addProductReview,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        placeOrder,
        updateOrderStatus,
        updateOrderTracking,
        approveOrderDocuments,
        submitQuote,
        respondToQuote,
        uploadQuoteDocument,
        acceptQuote,
        declineQuote,
        submitServiceRequest,
        updateServiceRequestStatus,
        updateServiceRequestTracking,
        approveServiceDocuments,
        updateReturnStatus,
        sendSupplierMessage,
        submitEnquiry,
        respondToEnquiry,
        deleteEnquiry,
        loginCustomer,
        logoutCustomer,
        updateCustomerProfile,
        deleteCustomerAccount,
        deleteOrder,
        deleteQuote,
        deleteServiceRequest,
        deleteReturnRequest,
        addSavedAddress,
        removeSavedAddress,
        submitReturnRequest,
        submitSupportTicket,
        sendDeliveryNote,
        deleteDeliveryNote,
        sendCustomerMessage,
        addSupplier,
        deleteSupplier,
        toggleSupplierActive,
        createPurchaseOrder,
        updatePurchaseOrderStatus,
        addCatalogProduct,
        editCatalogProduct,
        restockCatalogProduct,
        deleteCatalogProduct,
        updateCatalogProductPrice,
        addCatalogCategory,
        deleteCatalogCategory,
        toggleCatalogCategoryActive,
        addCatalogService,
        editCatalogService,
        deleteCatalogService,
        addServiceCategory,
        deleteServiceCategory,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return ctx;
}
