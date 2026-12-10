export type SupplierStatus =
  | "Supplier Available"
  | "Confirming with Supplier"
  | "Quote Required";

export type OrderStatus =
  | "Awaiting supplier confirmation"
  | "Awaiting customer approval"
  | "Pending payment"
  | "Paid"
  | "Procurement in progress"
  | "Processing"
  | "Ready for collection"
  | "Dispatched"
  | "Out for delivery"
  | "Delivered"
  | "Cancelled"
  | "Refund processing"
  | "Refunded";

export interface StoreCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  accent: "violet" | "azure" | "emerald";
  sortOrder: number;
  active: boolean;
}

export interface StoreProduct {
  id: string;
  sku: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  subcategory: string;
  brand: string;
  model: string;
  priceKES: number | null;
  isIndicativePrice: boolean;
  directOrderEnabled: boolean;
  quoteEnabled: boolean;
  supplierStatus: SupplierStatus;
  fulfilmentEstimate: string;
  warranty: string;
  stockQuantity: number;
  trackingNumber: string;
  shortDescription: string;
  description: string;
  specifications: { label: string; value: string }[];
  featured?: boolean;
  promoBadge?: string;
  imageDataUrl?: string;
  accent: "violet" | "azure" | "emerald";
}

export const STORE_ANNOUNCEMENT =
  "Welcome to GELWO Store — Shop Technology, Equipment, Stationery and General Supplies.";

export const STORE_CATEGORIES: StoreCategory[] = [
  {
    id: "cat-1",
    slug: "office-stationery",
    name: "Office Stationery",
    description: "Paper, notebooks, pens, files, folders, office consumables and related supplies.",
    accent: "azure",
    sortOrder: 1,
    active: true,
  },
  {
    id: "cat-2",
    slug: "ict-equipment",
    name: "ICT Equipment & Accessories",
    description: "Computers, laptops, printers, networking devices, storage devices and ICT accessories.",
    accent: "violet",
    sortOrder: 2,
    active: true,
  },
  {
    id: "cat-3",
    slug: "biometric-equipment",
    name: "Biometric Equipment",
    description: "Fingerprint scanners, attendance systems, access-control devices and related equipment.",
    accent: "emerald",
    sortOrder: 3,
    active: true,
  },
  {
    id: "cat-4",
    slug: "electrical-equipment",
    name: "Electrical Equipment",
    description: "Electrical cables, switches, lighting equipment, circuit breakers and related materials.",
    accent: "violet",
    sortOrder: 4,
    active: true,
  },
  {
    id: "cat-5",
    slug: "solar-renewable",
    name: "Solar & Renewable Energy",
    description: "Solar panels, inverters, batteries, controllers and installation accessories.",
    accent: "emerald",
    sortOrder: 5,
    active: true,
  },
  {
    id: "cat-6",
    slug: "printing-branding",
    name: "Printing & Branding Materials",
    description: "Branded stationery, promotional materials, banners and corporate printing products.",
    accent: "azure",
    sortOrder: 6,
    active: true,
  },
  {
    id: "cat-7",
    slug: "general-supplies",
    name: "General Supplies",
    description: "General-purpose products and supplies for businesses, institutions and individual customers.",
    accent: "violet",
    sortOrder: 7,
    active: true,
  },
];

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: "prod-zkteco-k40",
    sku: "GLW-BIO-001",
    name: "ZKTeco K40 Biometric Time Attendance & Access Terminal",
    categorySlug: "biometric-equipment",
    categoryName: "Biometric Equipment",
    subcategory: "Time Attendance",
    brand: "ZKTeco",
    model: "K40 Pro",
    priceKES: 24500,
    isIndicativePrice: true,
    directOrderEnabled: true,
    quoteEnabled: true,
    supplierStatus: "Supplier Available",
    fulfilmentEstimate: "2–4 Business Days (Supplier Confirmed)",
    warranty: "12 Months Manufacturer Warranty",
    stockQuantity: 15,
    trackingNumber: "TRK-GLW-BIO-001",
    shortDescription: "Fingerprint & RFID attendance terminal with TCP/IP, USB host and built-in backup battery.",
    description:
      "Reliable biometric attendance and door-access control terminal ideal for offices, schools, clinics and commercial facilities. Sourced directly from verified ZKTeco distributors upon order confirmation.",
    specifications: [
      { label: "Fingerprint Capacity", value: "3,000 Templates" },
      { label: "ID Card / PIN", value: "3,000 RFID Cards" },
      { label: "Transaction Logs", value: "100,000 Records" },
      { label: "Connectivity", value: "TCP/IP, USB-Host" },
      { label: "Power Backup", value: "Built-in 2000mAh Li-Battery" },
    ],
    featured: true,
    promoBadge: "Best Seller",
    accent: "emerald",
  },
  {
    id: "prod-hp-probook-440",
    sku: "GLW-ICT-004",
    name: "HP ProBook 440 G10 Business Laptop (Core i7, 16GB, 512GB SSD)",
    categorySlug: "ict-equipment",
    categoryName: "ICT Equipment & Accessories",
    subcategory: "Business Laptops",
    brand: "HP",
    model: "ProBook 440 G10",
    priceKES: 98500,
    isIndicativePrice: true,
    directOrderEnabled: true,
    quoteEnabled: true,
    supplierStatus: "Supplier Available",
    fulfilmentEstimate: "2–5 Business Days",
    warranty: "12 Months HP Care Warranty",
    stockQuantity: 8,
    trackingNumber: "TRK-GLW-ICT-004",
    shortDescription: "14-inch FHD IPS business laptop powered by Intel Core i7, 16GB RAM and 512GB NVMe SSD.",
    description:
      "Built for corporate, institutional and executive workloads with enterprise security, spill-resistant keyboard and fast SSD storage. Supplier stock and current KSh pricing are verified prior to payment.",
    specifications: [
      { label: "Processor", value: "Intel Core i7 (13th Gen)" },
      { label: "Memory", value: "16GB DDR4-3200" },
      { label: "Storage", value: "512GB PCIe NVMe SSD" },
      { label: "Display", value: "14\" FHD (1920×1080) Anti-Glare" },
      { label: "Operating System", value: "Windows 11 Pro" },
    ],
    featured: true,
    promoBadge: "Corporate Pick",
    accent: "violet",
  },
  {
    id: "prod-solar-5kva-hybrid",
    sku: "GLW-SOL-002",
    name: "5kVA 48V Hybrid Solar Inverter with 100A MPPT Controller",
    categorySlug: "solar-renewable",
    categoryName: "Solar & Renewable Energy",
    subcategory: "Hybrid Inverters",
    brand: "Growatt / Must",
    model: "5kVA MPPT-100",
    priceKES: 78000,
    isIndicativePrice: true,
    directOrderEnabled: true,
    quoteEnabled: true,
    supplierStatus: "Supplier Available",
    fulfilmentEstimate: "3–5 Business Days",
    warranty: "24 Months Limited Warranty",
    stockQuantity: 6,
    trackingNumber: "TRK-GLW-SOL-002",
    shortDescription: "Pure sine wave 5kVA hybrid inverter supporting lithium & gel batteries with solar MPPT.",
    description:
      "High-efficiency hybrid solar inverter designed for offices, clinics, schools and residential backup systems. GELWO confirms supplier availability and compatibility before issuing final payment confirmation.",
    specifications: [
      { label: "Rated Power", value: "5,000VA / 5,000W" },
      { label: "System Voltage", value: "48V DC" },
      { label: "MPPT Charge Current", value: "100A Max" },
      { label: "Waveform", value: "Pure Sine Wave" },
      { label: "Battery Support", value: "LiFePO4, Gel, AGM" },
    ],
    featured: true,
    promoBadge: "Energy Offer",
    accent: "emerald",
  },
  {
    id: "prod-epson-ecotank",
    sku: "GLW-ICT-011",
    name: "Epson EcoTank L3250 Wi-Fi All-in-One Colour Printer",
    categorySlug: "ict-equipment",
    categoryName: "ICT Equipment & Accessories",
    subcategory: "Printers & Scanners",
    brand: "Epson",
    model: "EcoTank L3250",
    priceKES: 31500,
    isIndicativePrice: true,
    directOrderEnabled: true,
    quoteEnabled: true,
    supplierStatus: "Supplier Available",
    fulfilmentEstimate: "2–3 Business Days",
    warranty: "12 Months Epson Warranty",
    stockQuantity: 12,
    trackingNumber: "TRK-GLW-ICT-011",
    shortDescription: "Ultra-low-cost ink tank print, scan and copy multifunction printer with Wi-Fi Direct.",
    description:
      "Ideal for busy offices and schools needing reliable, economical colour and monochrome printing.",
    specifications: [
      { label: "Functions", value: "Print, Scan, Copy" },
      { label: "Connectivity", value: "USB, Wi-Fi, Wi-Fi Direct" },
      { label: "Print Speed", value: "Up to 33 ppm (Black)" },
      { label: "Ink System", value: "EcoTank Refillable Bottles" },
    ],
    featured: true,
    accent: "azure",
  },
  {
    id: "prod-a4-stationery-pack",
    sku: "GLW-STN-001",
    name: "Executive A4 80gsm Copy Paper & Office Stationery Box (10 Reams + Kit)",
    categorySlug: "office-stationery",
    categoryName: "Office Stationery",
    subcategory: "Paper & Desk Supplies",
    brand: "Double A / Mondi",
    model: "A4-80G-10R",
    priceKES: 14200,
    isIndicativePrice: true,
    directOrderEnabled: true,
    quoteEnabled: true,
    supplierStatus: "Supplier Available",
    fulfilmentEstimate: "1–3 Business Days",
    warranty: "Quality Guaranteed",
    stockQuantity: 40,
    trackingNumber: "TRK-GLW-STN-001",
    shortDescription: "2 cartons (10 reams) of 80gsm A4 paper bundled with box files, pens and sticky notes.",
    description:
      "Convenient office replenishment bundle for SMEs, schools and administrative departments. Bulk institutional discounts available via quotation.",
    specifications: [
      { label: "Paper Weight", value: "80gsm Bright White A4" },
      { label: "Quantity", value: "10 Reams (5,000 Sheets)" },
      { label: "Bundle Extras", value: "Box Files, Ballpoint Pens, Stapler" },
    ],
    featured: true,
    accent: "azure",
  },
  {
    id: "prod-electrical-db-kit",
    sku: "GLW-ELC-003",
    name: "3-Phase Industrial Distribution Board & Surge Protection Kit",
    categorySlug: "electrical-equipment",
    categoryName: "Electrical Equipment",
    subcategory: "Switchgear & Protection",
    brand: "Schneider / ABB",
    model: "TPN-12Way-SPD",
    priceKES: 32800,
    isIndicativePrice: true,
    directOrderEnabled: true,
    quoteEnabled: true,
    supplierStatus: "Confirming with Supplier",
    fulfilmentEstimate: "3–6 Business Days",
    warranty: "12 Months Manufacturer Warranty",
    stockQuantity: 5,
    trackingNumber: "TRK-GLW-ELC-003",
    shortDescription: "12-way TPN metal-clad distribution board with Type 2 surge arrester and MCB set.",
    description:
      "Complete commercial power distribution and surge protection assembly suitable for offices, workshops and institutional buildings.",
    specifications: [
      { label: "Configuration", value: "12-Way Three-Phase Neutral" },
      { label: "Protection", value: "Type 2 SPD + Main Isolator" },
      { label: "Enclosure", value: "IP65 Powder-Coated Steel" },
    ],
    accent: "violet",
  },
  {
    id: "prod-branding-rollup-suite",
    sku: "GLW-PRT-002",
    name: "Corporate Roll-Up Banner & Branded Merchandise Starter Pack",
    categorySlug: "printing-branding",
    categoryName: "Printing & Branding Materials",
    subcategory: "Event & Corporate Branding",
    brand: "GELWO Print",
    model: "BRN-SUITE-01",
    priceKES: 18500,
    isIndicativePrice: true,
    directOrderEnabled: true,
    quoteEnabled: true,
    supplierStatus: "Supplier Available",
    fulfilmentEstimate: "3–5 Business Days after Artwork Approval",
    warranty: "Print Quality Guarantee",
    stockQuantity: 20,
    trackingNumber: "TRK-GLW-PRT-002",
    shortDescription: "2 wide-base 85×200cm roll-up banners, 20 branded lanyards and 100 corporate folders.",
    description:
      "Complete corporate visibility package for conferences, receptions and institutional events.",
    specifications: [
      { label: "Banner Size", value: "85cm × 200cm Heavy-Duty Aluminium" },
      { label: "Print Finish", value: "High-Res UV Non-Curl PVC" },
      { label: "Includes", value: "Lanyards & Branded Presentation Folders" },
    ],
    featured: true,
    promoBadge: "Package Deal",
    accent: "azure",
  },
  {
    id: "prod-general-bulk-procurement",
    sku: "GLW-GEN-009",
    name: "Institutional Cleaning, Hygiene & General Office Consumables Pack",
    categorySlug: "general-supplies",
    categoryName: "General Supplies",
    subcategory: "Institutional Consumables",
    brand: "Assorted Verified Brands",
    model: "GEN-INST-PACK",
    priceKES: null,
    isIndicativePrice: true,
    directOrderEnabled: false,
    quoteEnabled: true,
    supplierStatus: "Quote Required",
    fulfilmentEstimate: "Quoted Based on Volume & Schedule",
    warranty: "Batch Quality Verified",
    stockQuantity: 100,
    trackingNumber: "TRK-GLW-GEN-009",
    shortDescription: "Custom-configured monthly or quarterly supply pack for schools, clinics and offices.",
    description:
      "Tailored general supply procurement covering cleaning agents, tissue dispensers, safety gear and pantry consumables. Request a formal KES quotation for your exact quantities.",
    specifications: [
      { label: "Order Mode", value: "Quotation / LPO Only" },
      { label: "Supply Frequency", value: "One-Off or Monthly Schedule" },
      { label: "Target Buyers", value: "Schools, Clinics, Offices, NGOs" },
    ],
    accent: "violet",
  },
];

export const ORDER_STATUS_WORKFLOW: {
  status: OrderStatus;
  meaning: string;
}[] = [
  { status: "Awaiting supplier confirmation", meaning: "Supplier availability and current cost are being verified." },
  { status: "Awaiting customer approval", meaning: "Revised price or delivery estimate awaits your confirmation." },
  { status: "Pending payment", meaning: "Final KSh amount confirmed; payment pending." },
  { status: "Paid", meaning: "Server-side payment verification completed." },
  { status: "Procurement in progress", meaning: "GELWO has issued the supplier purchase order." },
  { status: "Processing", meaning: "Items are being inspected and prepared." },
  { status: "Ready for collection", meaning: "Order is ready at our Kakamega collection point." },
  { status: "Dispatched", meaning: "Order has left our dispatch point." },
  { status: "Out for delivery", meaning: "Courier/driver is en route to your address." },
  { status: "Delivered", meaning: "Customer has received and confirmed the order." },
  { status: "Cancelled", meaning: "Order cancelled prior to fulfilment." },
  { status: "Refund processing", meaning: "Approved refund is being processed." },
  { status: "Refunded", meaning: "Refund completed." },
];
