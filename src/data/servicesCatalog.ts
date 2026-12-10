export interface ServiceCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
}

export interface ServiceDivision {
  slug: string;
  number: string;
  title: string;
  categorySlug?: string;
  categoryName?: string;
  shortSummary: string;
  overview: string;
  subServices: string[];
  deliverables: string[];
  engagementModel: string;
  imageDataUrl?: string;
  relatedStoreCategory?: {
    label: string;
    href: string;
  };
  accent: "violet" | "azure" | "emerald";
}

export const INITIAL_SERVICE_CATEGORIES: ServiceCategory[] = [
  { id: "scat-1", slug: "technology-digital", name: "Technology & Software", description: "ICT, networking, biometrics and custom software" },
  { id: "scat-2", slug: "power-engineering", name: "Electrical & Solar Energy", description: "Wiring, backup power, solar PV and maintenance" },
  { id: "scat-3", slug: "branding-consultancy", name: "Branding, Procurement & Advisory", description: "Corporate printing, surveys and institutional procurement" },
  { id: "scat-4", slug: "facilities-works", name: "Interior Works, Cleaning & Maintenance", description: "Small works, landscaping and SLA upkeep" },
];

export const SERVICE_DIVISIONS: ServiceDivision[] = [
  {
    slug: "ict-solutions",
    number: "01",
    title: "ICT Solutions & Technical Support",
    shortSummary:
      "Structured cabling, enterprise networking, CCTV, biometric deployment and responsive IT helpdesk.",
    overview:
      "We design, deploy and support dependable ICT infrastructure for offices, schools, clinics and commercial facilities—covering LAN/Wi-Fi networking, server setup, CCTV surveillance, biometric access integration and ongoing technical support.",
    subServices: [
      "Structured Cat6/Cat6A & Fibre Optic Cabling",
      "Office Wi-Fi, Routers, Switches & Firewall Setup",
      "CCTV Surveillance & NVR Deployment",
      "Biometric Attendance & Access Control Integration",
      "Workstation Setup, OS Imaging & IT Helpdesk Support",
    ],
    deliverables: [
      "Site network assessment & topology plan",
      "Neat rack termination, labelling & testing",
      "Handover documentation & staff orientation",
    ],
    engagementModel: "Site Survey + Itemized KSh Quotation / Support SLA",
    relatedStoreCategory: {
      label: "Shop ICT & Biometric Equipment",
      href: "/products?category=ict-equipment",
    },
    accent: "violet",
  },
  {
    slug: "software-development",
    number: "02",
    title: "Software & Application Development",
    shortSummary:
      "Custom web platforms, mobile apps, institutional portals and business automation systems.",
    overview:
      "Our software team builds modern, secure and scalable digital products tailored to your operational workflows—from corporate websites and e-commerce platforms to custom portals, inventory tools and API integrations.",
    subServices: [
      "Corporate Websites & E-Commerce Platforms",
      "Custom Web Applications & Customer/Admin Portals",
      "Mobile Applications (Android & Cross-Platform)",
      "M-Pesa Daraja & Third-Party API Integrations",
      "Database Design, Cloud Hosting & System Upgrades",
    ],
    deliverables: [
      "Requirements specification & UI/UX wireframes",
      "Responsive, tested production application",
      "User training, source handover & maintenance options",
    ],
    engagementModel: "Milestone-Based KSh Project Proposal",
    accent: "azure",
  },
  {
    slug: "electrical-installation",
    number: "03",
    title: "Electrical Installation & Maintenance",
    shortSummary:
      "Certified commercial and residential wiring, power distribution, backup systems and safety audits.",
    overview:
      "We execute safe, standards-compliant electrical installations, distribution board upgrades, surge protection, lighting retrofits and fault diagnostics for businesses, institutions and residential properties.",
    subServices: [
      "Commercial & Residential Wiring and Rewiring",
      "3-Phase & Single-Phase Distribution Boards",
      "Surge Protection, Earthing & Lightning Arrestors",
      "LED Commercial & Security Lighting Installations",
      "Preventive Electrical Audits & Fault Troubleshooting",
    ],
    deliverables: [
      "Load assessment & circuit scheduling",
      "Clean installation with labelled DB circuits",
      "Safety testing & commissioning report",
    ],
    engagementModel: "Site Inspection + Itemized KSh BoQ",
    relatedStoreCategory: {
      label: "Shop Electrical Equipment",
      href: "/products?category=electrical-equipment",
    },
    accent: "violet",
  },
  {
    slug: "solar-energy",
    number: "04",
    title: "Solar & Renewable Energy Solutions",
    shortSummary:
      "Site energy audits, hybrid solar sizing, battery storage installation and off-grid power systems.",
    overview:
      "Reduce power outages and energy costs with properly sized solar PV and hybrid backup systems. We handle load auditing, panel mounting, hybrid inverter configuration, lithium/gel battery banks and system commissioning.",
    subServices: [
      "Energy Load Audits & Solar System Sizing",
      "Hybrid Solar Inverter & Lithium Battery Installations",
      "Off-Grid Solar Kits for Schools, Clinics & Homes",
      "Solar Water Heating & Security Floodlight Systems",
      "Solar Array Cleaning, Diagnostics & Battery Checks",
    ],
    deliverables: [
      "Daily load profile & autonomy calculation",
      "Safe DC/AC protection & neat cable management",
      "System handover & monitoring walkthrough",
    ],
    engagementModel: "Energy Audit + Turnkey KSh Quotation",
    relatedStoreCategory: {
      label: "Shop Solar & Renewable Products",
      href: "/products?category=solar-renewable",
    },
    accent: "emerald",
  },
  {
    slug: "branding-printing",
    number: "05",
    title: "Branding & Printing",
    shortSummary:
      "Visual identity, corporate stationery, 3D signage, promotional apparel and large-format printing.",
    overview:
      "Present a cohesive, memorable brand across physical and digital touchpoints. From logo and brand guidelines to office signage, vehicle branding, roll-up banners and corporate gift packs, we manage design through production.",
    subServices: [
      "Brand Identity, Logo Design & Corporate Guidelines",
      "3D Reception Signage, Lightboxes & Outdoor Billboards",
      "Large-Format Banners, Stickers & Vehicle Branding",
      "Corporate Apparel, Lanyards, Mugs & Gift Packs",
      "Letterheads, Business Cards, Brochures & Receipts",
    ],
    deliverables: [
      "Print-ready artwork proofs for sign-off",
      "High-resolution colour-accurate production",
      "Delivery or on-site signage mounting",
    ],
    engagementModel: "Per-Job or Campaign KSh Quotation",
    relatedStoreCategory: {
      label: "Shop Printing & Branding Materials",
      href: "/products?category=printing-branding",
    },
    accent: "azure",
  },
  {
    slug: "consultancy-research",
    number: "06",
    title: "Consultancy, Survey & Research",
    shortSummary:
      "Technical feasibility assessments, baseline surveys, procurement advisory and digital transformation.",
    overview:
      "Make informed operational and investment decisions backed by structured field surveys, technical feasibility studies, IT & energy audits, and procurement advisory services.",
    subServices: [
      "Technical Feasibility & Needs Assessments",
      "Baseline, Market & Institutional Surveys",
      "ICT Strategy & Digital Transformation Advisory",
      "Equipment Specification & Tender Technical Support",
      "Data Collection, Analysis & Executive Reporting",
    ],
    deliverables: [
      "Structured survey instrument & methodology",
      "Analyzed findings & actionable recommendations",
      "Executive presentation & written report",
    ],
    engagementModel: "Terms of Reference + Fixed KSh Fee",
    accent: "violet",
  },
  {
    slug: "procurement-services",
    number: "07",
    title: "General Supplies & Procurement",
    shortSummary:
      "Reliable sourcing, tender fulfillment and timely delivery of verified equipment and consumables.",
    overview:
      "Separate from single-item online purchases, our Procurement Division manages multi-line sourcing, supplier vetting, LPO fulfillment, scheduled institutional replenishment and consolidated delivery.",
    subServices: [
      "Multi-Category Institutional & Tender Sourcing",
      "Scheduled Monthly/Quarterly Office Replenishment",
      "Vendor Verification & Specification Matching",
      "Consolidated Packaging & Multi-Site Delivery",
      "Formal Proforma, LPO & Tax Invoice Documentation",
    ],
    deliverables: [
      "Consolidated KSh proforma quotation",
      "Supplier-verified genuine goods",
      "Delivery notes, invoices & receipts",
    ],
    engagementModel: "RFQ / LPO Fulfillment in KSh",
    relatedStoreCategory: {
      label: "Browse General Supplies Store",
      href: "/products?category=general-supplies",
    },
    accent: "emerald",
  },
  {
    slug: "small-works-interior",
    number: "08",
    title: "Small Works, Interior Design & Painting",
    shortSummary:
      "Workspace partitioning, acoustic finishes, interior remodeling and durable commercial painting.",
    overview:
      "Transform offices, classrooms, clinics and retail spaces with practical interior upgrades—including aluminium & glass partitioning, gypsum ceilings, custom workstations, tiling and professional painting.",
    subServices: [
      "Office Partitioning (Aluminium, Glass & Drywall)",
      "Interior & Exterior Commercial Painting",
      "Gypsum Ceilings, Lighting Recesses & Finishes",
      "Reception Desks, Shelving & Minor Carpentry",
      "General Repairs, Tiling & Workspace Refresh",
    ],
    deliverables: [
      "Site measurement & scope schedule",
      "Clean, supervised workmanship",
      "Final walkthrough & site handover",
    ],
    engagementModel: "Site Visit + Itemized Works BoQ (KSh)",
    accent: "azure",
  },
  {
    slug: "cleaning-landscaping",
    number: "09",
    title: "Cleaning & Landscaping",
    shortSummary:
      "Scheduled corporate cleaning, post-construction deep cleans and outdoor grounds maintenance.",
    overview:
      "Keep your premises spotless, hygienic and welcoming with trained cleaning teams, post-renovation deep cleans, compound upkeep, lawn care and ornamental landscaping.",
    subServices: [
      "Daily & Weekly Office / Institutional Cleaning",
      "Post-Construction & Deep Hygiene Cleaning",
      "Compound Maintenance, Lawn Mowing & Pruning",
      "Garden Design, Planting & Outdoor Upkeep",
      "Sanitary & Facility Hygiene Support",
    ],
    deliverables: [
      "Site hygiene & grounds checklist",
      "Scheduled service logs & supervision",
      "Consistent eco-conscious supplies",
    ],
    engagementModel: "One-Off Clean or Monthly KSh Retainer",
    accent: "emerald",
  },
  {
    slug: "systems-maintenance",
    number: "10",
    title: "Systems Maintenance & Technical Support",
    shortSummary:
      "Preventive SLA contracts keeping your ICT, power, security and facility infrastructure running.",
    overview:
      "Protect your technology and infrastructure investments with proactive preventive maintenance—covering computers, printers, networks, CCTV, biometric terminals, electrical panels and solar backup systems.",
    subServices: [
      "Scheduled Preventive ICT & Network Servicing",
      "CCTV, Biometric & Access System Health Checks",
      "Solar Inverter, Panel & Battery Maintenance",
      "Priority Fault Response & Spare Parts Sourcing",
      "Quarterly Performance & Health Audit Reports",
    ],
    deliverables: [
      "Defined SLA response & visit schedule",
      "Preventive maintenance & asset logs",
      "Priority technical support desk access",
    ],
    engagementModel: "Quarterly / Annual Maintenance SLA (KSh)",
    accent: "violet",
  },
];
