export interface NavDropdownItem {
  label: string;
  href: string;
  description?: string;
}

export interface NavItem {
  id: string;
  number: string;
  label: string;
  href: string;
  isPortal?: boolean;
  dropdown?: NavDropdownItem[];
}

export const PRODUCT_CATEGORIES: NavDropdownItem[] = [
  {
    label: "Shop All Products",
    href: "/products",
    description: "Browse the full supplier-fulfilled catalogue",
  },
  {
    label: "Request a Quote",
    href: "/products/quote",
    description: "For bulk, institutional and special orders",
  },
  {
    label: "My Cart",
    href: "/products/cart",
    description: "Review selected products & checkout",
  },
  {
    label: "Office Stationery",
    href: "/products?category=office-stationery",
    description: "Paper, notebooks, pens, files & consumables",
  },
  {
    label: "ICT Equipment & Accessories",
    href: "/products?category=ict-equipment",
    description: "Laptops, printers, networking & peripherals",
  },
  {
    label: "Biometric Equipment",
    href: "/products?category=biometric-equipment",
    description: "Access control, time attendance & scanners",
  },
  {
    label: "Electrical Equipment",
    href: "/products?category=electrical-equipment",
    description: "Cables, switches, lighting & circuit breakers",
  },
  {
    label: "Solar & Renewable Energy",
    href: "/products?category=solar-renewable",
    description: "Solar panels, inverters, batteries & controllers",
  },
  {
    label: "Printing & Branding Materials",
    href: "/products?category=printing-branding",
    description: "Branded stationery, banners & corporate print",
  },
  {
    label: "General Supplies",
    href: "/products?category=general-supplies",
    description: "General-purpose institutional & corporate supplies",
  },
];

export const SERVICE_CATEGORIES: NavDropdownItem[] = [
  {
    label: "ICT Solutions & Technical Support",
    href: "/services/ict-solutions",
    description: "Networking, infrastructure & managed IT support",
  },
  {
    label: "Software & Application Development",
    href: "/services/software-development",
    description: "Web apps, portals, ERP & custom software",
  },
  {
    label: "Electrical Installation & Maintenance",
    href: "/services/electrical-installation",
    description: "Commercial wiring, panels & fault diagnostics",
  },
  {
    label: "Solar & Renewable Energy Solutions",
    href: "/services/solar-energy",
    description: "System sizing, installation & commissioning",
  },
  {
    label: "Branding & Printing",
    href: "/services/branding-printing",
    description: "Corporate identity, signage & large-format print",
  },
  {
    label: "Consultancy, Survey & Research",
    href: "/services/consultancy-research",
    description: "Feasibility studies, site surveys & advisory",
  },
  {
    label: "General Supplies & Procurement",
    href: "/services/procurement-services",
    description: "End-to-end sourcing & tender fulfillment",
  },
  {
    label: "Small Works, Interior Design & Painting",
    href: "/services/small-works-interior",
    description: "Office fit-outs, partitioning & finishes",
  },
  {
    label: "Cleaning & Landscaping",
    href: "/services/cleaning-landscaping",
    description: "Commercial hygiene & grounds maintenance",
  },
  {
    label: "Systems Maintenance & Technical Support",
    href: "/services/systems-maintenance",
    description: "Preventive SLAs, CCTV & biometric upkeep",
  },
];

export const MAIN_NAVIGATION: NavItem[] = [
  {
    id: "home",
    number: "01",
    label: "Home",
    href: "/",
  },
  {
    id: "about",
    number: "02",
    label: "About Us",
    href: "/about",
  },
  {
    id: "products",
    number: "03",
    label: "Products / Store",
    href: "/products",
    dropdown: PRODUCT_CATEGORIES,
  },
  {
    id: "services",
    number: "04",
    label: "Services",
    href: "/services",
    dropdown: SERVICE_CATEGORIES,
  },
  {
    id: "contact",
    number: "05",
    label: "Contact / Inquire",
    href: "/contact",
  },
  {
    id: "portal",
    number: "06",
    label: "Customer Portal",
    href: "/portal",
    isPortal: true,
  },
];
