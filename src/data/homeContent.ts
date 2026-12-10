export interface FeaturedProduct {
  id: string;
  name: string;
  category: string;
  priceKES: number | null;
  availability: "In Stock" | "Available on Order" | "Limited Stock";
  shortSpec: string;
  badge?: string;
  accent: "violet" | "azure" | "emerald";
}

export interface ServiceHighlight {
  id: string;
  title: string;
  summary: string;
  iconName:
    | "Cpu"
    | "Code2"
    | "Zap"
    | "Sun"
    | "Palette"
    | "Compass"
    | "PackageCheck"
    | "PaintBucket"
    | "Trees"
    | "Wrench";
  href: string;
}

export interface WhyChooseItem {
  title: string;
  description: string;
  metric: string;
}

export interface IndustryItem {
  name: string;
  description: string;
}

export interface ProjectSample {
  id: string;
  title: string;
  category: string;
  location: string;
  outcome: string;
}

export interface EngagementStep {
  step: string;
  title: string;
  description: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  organization: string;
}

export const FEATURED_PRODUCTS: FeaturedProduct[] = [
  {
    id: "prod-biometric-pro",
    name: "ZKTeco Biometric Attendance & Access Terminal",
    category: "Biometric Equipment",
    priceKES: 24500,
    availability: "In Stock",
    shortSpec: "Fingerprint, RFID & PIN • TCP/IP + Wi-Fi • 3,000 Users",
    badge: "Best Seller",
    accent: "violet",
  },
  {
    id: "prod-solar-hybrid",
    name: "5kVA Hybrid Solar Inverter + MPPT Controller",
    category: "Solar & Renewable Energy",
    priceKES: 78000,
    availability: "In Stock",
    shortSpec: "48V Pure Sine Wave • 100A MPPT • Lithium & Gel Ready",
    badge: "Energy Pick",
    accent: "emerald",
  },
  {
    id: "prod-ict-workstation",
    name: "Enterprise Core i7 Business Laptop (16GB / 512GB SSD)",
    category: "ICT Equipment & Accessories",
    priceKES: 96500,
    availability: "In Stock",
    shortSpec: "14\" FHD IPS • Windows 11 Pro • 1-Year Warranty",
    badge: "Verified Hardware",
    accent: "azure",
  },
  {
    id: "prod-electrical-panel",
    name: "3-Phase Industrial Distribution & Surge Protection Kit",
    category: "Electrical Equipment",
    priceKES: 32800,
    availability: "Available on Order",
    shortSpec: "IP65 Enclosure • Type 2 SPD • MCB & RCCB Compliant",
    accent: "violet",
  },
  {
    id: "prod-office-bundle",
    name: "Corporate Office Stationery & A4 Paper Bulk Pack",
    category: "Office Stationery",
    priceKES: 14200,
    availability: "In Stock",
    shortSpec: "10 Reams 80gsm + Assorted Executive Filing & Pens",
    accent: "azure",
  },
  {
    id: "prod-branding-kit",
    name: "Executive Corporate Branding & Roll-Up Banner Suite",
    category: "Printing & Branding Materials",
    priceKES: 18500,
    availability: "In Stock",
    shortSpec: "UV Print 85×200cm Stand + Branded Lanyards & Folders",
    accent: "emerald",
  },
];

export const MAIN_SERVICES: ServiceHighlight[] = [
  {
    id: "ict-solutions",
    title: "ICT Solutions & Technical Support",
    summary:
      "Structured cabling, enterprise networking, CCTV, biometric deployment and responsive IT helpdesk.",
    iconName: "Cpu",
    href: "/services#ict-solutions",
  },
  {
    id: "software-development",
    title: "Software & Application Development",
    summary:
      "Custom web platforms, mobile apps, institutional portals and business automation systems.",
    iconName: "Code2",
    href: "/services#software-development",
  },
  {
    id: "electrical-installation",
    title: "Electrical Installation & Maintenance",
    summary:
      "Certified commercial and residential wiring, power distribution, backup systems and safety audits.",
    iconName: "Zap",
    href: "/services#electrical-installation",
  },
  {
    id: "solar-energy",
    title: "Solar & Renewable Energy Solutions",
    summary:
      "Site energy audits, hybrid solar sizing, battery storage installation and off-grid power systems.",
    iconName: "Sun",
    href: "/services#solar-energy",
  },
  {
    id: "branding-printing",
    title: "Branding & Printing",
    summary:
      "Visual identity, corporate stationery, 3D signage, promotional apparel and large-format printing.",
    iconName: "Palette",
    href: "/services#branding-printing",
  },
  {
    id: "consultancy-research",
    title: "Consultancy, Survey & Research",
    summary:
      "Technical feasibility assessments, baseline surveys, procurement advisory and digital transformation.",
    iconName: "Compass",
    href: "/services#consultancy-research",
  },
  {
    id: "procurement-services",
    title: "General Supplies & Procurement",
    summary:
      "Reliable sourcing, tender fulfillment and timely delivery of verified equipment and consumables.",
    iconName: "PackageCheck",
    href: "/services#procurement-services",
  },
  {
    id: "small-works-interior",
    title: "Small Works, Interior Design & Painting",
    summary:
      "Workspace partitioning, acoustic finishes, interior remodeling and durable commercial painting.",
    iconName: "PaintBucket",
    href: "/services#small-works-interior",
  },
  {
    id: "cleaning-landscaping",
    title: "Cleaning & Landscaping",
    summary:
      "Scheduled corporate cleaning, post-construction deep cleans and outdoor grounds maintenance.",
    iconName: "Trees",
    href: "/services#cleaning-landscaping",
  },
  {
    id: "systems-maintenance",
    title: "Systems Maintenance & Technical Support",
    summary:
      "Preventive SLA contracts keeping your ICT, power, security and facility infrastructure running.",
    iconName: "Wrench",
    href: "/services#systems-maintenance",
  },
];

export const WHY_CHOOSE_GELWO: WhyChooseItem[] = [
  {
    title: "Multi-Disciplinary Single Partner",
    description:
      "Procure verified hardware, commission technical installations and manage ongoing maintenance under one accountable team.",
    metric: "10+ Core Divisions",
  },
  {
    title: "Transparent KES Quotations",
    description:
      "Clear itemized pricing in Kenyan Shillings with zero hidden charges, formal LPO support and traceable invoicing.",
    metric: "100% Itemized",
  },
  {
    title: "Verified Quality & Standards",
    description:
      "Every ICT device, solar inverter, electrical component and supply batch is vetted for durability and manufacturer backing.",
    metric: "Genuine Warranty",
  },
  {
    title: "Responsive Local & Regional Support",
    description:
      "Headquartered in Kakamega County and serving clients across Kenya with fast dispatch and dedicated technical teams.",
    metric: "8 AM – 4 PM Desk",
  },
];

export const INDUSTRIES_SERVED: IndustryItem[] = [
  {
    name: "Corporate & SMEs",
    description: "Office ICT, networking, stationery, branding & workspace fit-outs",
  },
  {
    name: "Schools & Universities",
    description: "Computer labs, biometric attendance, solar backup & bulk supplies",
  },
  {
    name: "Healthcare & Clinics",
    description: "Reliable power backup, hygiene services & medical-grade IT",
  },
  {
    name: "County & Public Institutions",
    description: "Compliant tender procurement, surveys & infrastructure works",
  },
  {
    name: "NGOs & Faith Organizations",
    description: "Field solar kits, research surveys, printing & logistics support",
  },
  {
    name: "Retail & Hospitality",
    description: "POS hardware, CCTV security, electrical maintenance & signage",
  },
];

export const FEATURED_PROJECTS: ProjectSample[] = [
  {
    id: "proj-1",
    title: "Campus Biometric & Structured LAN Rollout",
    category: "ICT & Biometric Systems",
    location: "Kakamega County",
    outcome:
      "Deployed 14 biometric access terminals and Cat6A structured cabling across 3 administrative blocks.",
  },
  {
    id: "proj-2",
    title: "10kVA Hybrid Solar & Power Backup Installation",
    category: "Solar & Electrical",
    location: "Western Kenya",
    outcome:
      "Eliminated clinic power downtime with dual 5kVA hybrid inverters, lithium storage and surge protection.",
  },
  {
    id: "proj-3",
    title: "Executive Office Fit-Out, Branding & Supply Pack",
    category: "Small Works & Branding",
    location: "Kisumu–Kakamega Corridor",
    outcome:
      "Completed interior partitioning, custom 3D reception signage, workstations and full stationery stocking.",
  },
];

export const ENGAGEMENT_STEPS: EngagementStep[] = [
  {
    step: "01",
    title: "Share Your Requirement",
    description:
      "Browse our Products Store for equipment or submit a Service / Quotation request online, by phone, or via WhatsApp.",
  },
  {
    step: "02",
    title: "Assessment & KES Quote",
    description:
      "Our specialists review specifications—or conduct a site survey where needed—and issue a clear itemized quotation.",
  },
  {
    step: "03",
    title: "Supply, Build or Install",
    description:
      "Upon approval, our procurement or technical team delivers on schedule with full testing and documentation.",
  },
  {
    step: "04",
    title: "Portal Tracking & Support",
    description:
      "Monitor orders, invoices, receipts and ongoing maintenance SLAs directly from your GELWO Customer Portal.",
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "test-1",
    quote:
      "GELWO Technologies handled both our ICT hardware procurement and office network installation seamlessly. Having one reliable partner saved us weeks of coordination.",
    author: "Operations Manager",
    role: "Administrative Lead",
    organization: "Regional Training Institute, Kakamega",
  },
  {
    id: "test-2",
    quote:
      "Their solar backup installation and electrical audit gave our facility uninterrupted operations. Professional technicians and transparent KES billing.",
    author: "Facility Director",
    role: "Healthcare Administration",
    organization: "Lake Basin Medical Centre",
  },
  {
    id: "test-3",
    quote:
      "From branded corporate materials to monthly stationery deliveries, GELWO consistently delivers quality on time.",
    author: "Procurement Officer",
    role: "Supply Chain",
    organization: "Western Commercial Enterprise",
  },
];
