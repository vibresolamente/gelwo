export interface CompanyFact {
  label: string;
  value: string;
}

export interface IdentityPillar {
  title: string;
  description: string;
  iconName: "Cpu" | "ShoppingBag" | "Wrench" | "Briefcase";
}

export interface BusinessDivision {
  title: string;
  focus: string;
  description: string;
  href: string;
  accent: "violet" | "azure" | "emerald";
}

export interface CoreValue {
  title: string;
  description: string;
  iconName:
    | "ShieldCheck"
    | "Award"
    | "Lightbulb"
    | "Users"
    | "CheckCircle2"
    | "TrendingUp";
}

export interface ApproachStep {
  step: string;
  title: string;
  description: string;
}

export interface BenefitItem {
  title: string;
  description: string;
}

export interface CustomerGroup {
  name: string;
  description: string;
  iconName:
    | "Building2"
    | "Landmark"
    | "GraduationCap"
    | "HeartPulse"
    | "Factory"
    | "UserCheck";
}

export const COMPANY_FACTS: CompanyFact[] = [
  { label: "Business Name", value: "GELWO Technologies" },
  { label: "Established", value: "2022" },
  { label: "Registration", value: "Registered Business (Kenya)" },
  { label: "Headquarters", value: "Kakamega County, Kenya" },
  { label: "Geographical Ambition", value: "Kenya & International Markets" },
  {
    label: "Business Model",
    value: "Technology, Products, Supplies & Professional Services",
  },
  { label: "Tagline", value: "Securing Spaces. Powering Progress. Connecting Technology." },
];

export const BUSINESS_AREAS_LIST: string[] = [
  "Information and Communication Technology",
  "Software and application development",
  "ICT equipment and accessories",
  "Biometric systems",
  "Electrical equipment and technical works",
  "Solar and renewable energy solutions",
  "General supplies and procurement",
  "Office stationery",
  "Printing, branding and corporate communications",
  "Consultancy, survey and research",
  "Interior design, painting and small works",
  "Cleaning, landscaping and maintenance",
];

export const WHO_WE_ARE_PILLARS: IdentityPillar[] = [
  {
    title: "Technology",
    description: "Digital systems, ICT infrastructure and custom software solutions.",
    iconName: "Cpu",
  },
  {
    title: "Products & Supplies",
    description: "Verified equipment, office stationery and general corporate supplies.",
    iconName: "ShoppingBag",
  },
  {
    title: "Technical Services",
    description: "Certified installation, preventive maintenance and technical support.",
    iconName: "Wrench",
  },
  {
    title: "Professional Solutions",
    description: "Consultancy, branding, printing, procurement and facility services.",
    iconName: "Briefcase",
  },
];

export const BUSINESS_DIVISIONS: BusinessDivision[] = [
  {
    title: "ICT & Digital Solutions",
    focus: "ICT equipment, software and digital systems",
    description:
      "ICT equipment, accessories, structured networking, digital systems and responsive technical support.",
    href: "/services#ict-solutions",
    accent: "violet",
  },
  {
    title: "Software Development",
    focus: "Websites, applications and customised business systems",
    description:
      "Website development, mobile applications, institutional portals and tailored business software.",
    href: "/services#software-development",
    accent: "azure",
  },
  {
    title: "Biometric Solutions",
    focus: "Biometric equipment and related systems",
    description:
      "Time-attendance terminals, access-control hardware and integrated identification systems.",
    href: "/products?category=biometric-equipment",
    accent: "emerald",
  },
  {
    title: "Electrical Solutions",
    focus: "Electrical products, installation and maintenance",
    description:
      "Electrical switchgear, wiring, commercial installation, power protection and fault maintenance.",
    href: "/services#electrical-installation",
    accent: "violet",
  },
  {
    title: "Renewable Energy",
    focus: "Solar equipment and related solutions",
    description:
      "Solar panels, hybrid inverters, lithium storage and off-grid renewable energy installations.",
    href: "/services#solar-energy",
    accent: "emerald",
  },
  {
    title: "General Supplies",
    focus: "Procurement and supply of assorted goods",
    description:
      "Office stationery, ICT hardware, general supplies and transparent institutional procurement.",
    href: "/products?category=general-supplies",
    accent: "azure",
  },
  {
    title: "Branding & Printing",
    focus: "Printing, branding and corporate materials",
    description:
      "Corporate printing, signage, promotional merchandise and visual brand communication.",
    href: "/services#branding-printing",
    accent: "violet",
  },
  {
    title: "Consultancy & Research",
    focus: "Consultancy, surveys and research assignments",
    description:
      "Professional advisory, baseline surveys, feasibility assessments and technical research.",
    href: "/services#consultancy-research",
    accent: "azure",
  },
  {
    title: "Construction & Interior Works",
    focus: "Small works, painting and interior improvements",
    description:
      "Workspace partitioning, commercial painting, interior finishes and selected small works.",
    href: "/services#small-works-interior",
    accent: "emerald",
  },
  {
    title: "Cleaning & Landscaping",
    focus: "Cleaning, grounds care and landscaping",
    description:
      "Scheduled commercial cleaning, deep hygiene services and outdoor grounds maintenance.",
    href: "/services#cleaning-landscaping",
    accent: "violet",
  },
];

export const MISSION_STATEMENT =
  "To provide reliable technology, quality products and practical professional solutions that address customer needs, improve operational efficiency and create lasting value.";

export const VISION_STATEMENT =
  "To become a trusted and recognised multi-sector solutions provider in Kenya and international markets, known for innovation, service excellence, reliability and sustainable growth.";

export const COMPANY_OBJECTIVES: string[] = [
  "Deliver practical and dependable products and services.",
  "Embrace technology and innovation in solving customer challenges.",
  "Build long-term relationships with customers and business partners.",
  "Maintain high standards of quality and professionalism.",
  "Expand access to integrated solutions across different sectors.",
  "Encourage continuous learning, improvement and responsible business practices.",
  "Create value through efficient service delivery and customer-focused operations.",
];

export const CORE_VALUES: CoreValue[] = [
  {
    title: "Integrity",
    description:
      "We conduct business honestly, ethically and transparently in every quotation and transaction.",
    iconName: "ShieldCheck",
  },
  {
    title: "Quality",
    description:
      "We strive for high standards in our products, workmanship and service delivery.",
    iconName: "Award",
  },
  {
    title: "Innovation",
    description:
      "We embrace creative ideas and appropriate modern technologies to solve practical challenges.",
    iconName: "Lightbulb",
  },
  {
    title: "Customer Focus",
    description:
      "We seek to understand each customer's requirements and provide suitable, practical solutions.",
    iconName: "Users",
  },
  {
    title: "Reliability",
    description:
      "We build confidence through accountability, consistency and clear communication.",
    iconName: "CheckCircle2",
  },
  {
    title: "Continuous Improvement",
    description:
      "We continually develop our skills, processes and capabilities to stay effective.",
    iconName: "TrendingUp",
  },
];

export const APPROACH_STEPS: ApproachStep[] = [
  {
    step: "01",
    title: "Understand",
    description: "Listen carefully to the customer's needs and operational requirements.",
  },
  {
    step: "02",
    title: "Assess",
    description: "Examine the scope, budget, site conditions and technical requirements.",
  },
  {
    step: "03",
    title: "Recommend",
    description: "Identify appropriate products, equipment or professional solutions.",
  },
  {
    step: "04",
    title: "Plan",
    description: "Agree on clear KES pricing, specifications, timelines and deliverables.",
  },
  {
    step: "05",
    title: "Deliver",
    description: "Supply verified products or execute the agreed service professionally.",
  },
  {
    step: "06",
    title: "Support",
    description: "Provide appropriate after-sales assistance, documentation and follow-up.",
  },
];

export const WHY_CHOOSE_BENEFITS: BenefitItem[] = [
  {
    title: "Integrated Solutions",
    description:
      "Access diverse products, supplies and professional services through one dependable company.",
  },
  {
    title: "Customer-Focused Engagement",
    description:
      "Every recommendation is considered in relation to your specific requirements and budget.",
  },
  {
    title: "Technology-Oriented Approach",
    description:
      "Emphasis on appropriate modern technologies that improve everyday efficiency.",
  },
  {
    title: "Multiple Business Capabilities",
    description:
      "Coordinated support across ICT, software, solar, electrical, branding and procurement.",
  },
  {
    title: "Clear Communication",
    description:
      "Transparent KES quotations, clear product specifications and consistent project updates.",
  },
  {
    title: "Continued Support",
    description:
      "Ongoing assistance and relationship continuity beyond initial delivery or completion.",
  },
];

export const TARGET_CUSTOMER_GROUPS: CustomerGroup[] = [
  {
    name: "Businesses & SMEs",
    description:
      "Intended for growing enterprises seeking ICT, branding, stationery and workspace solutions.",
    iconName: "Building2",
  },
  {
    name: "Government & Public Institutions",
    description:
      "Structured to support transparent procurement, technical works and institutional supplies.",
    iconName: "Landmark",
  },
  {
    name: "Schools & Educational Institutions",
    description:
      "Suitable for learning institutions requiring ICT labs, biometrics, printing and supplies.",
    iconName: "GraduationCap",
  },
  {
    name: "Healthcare Institutions",
    description:
      "Aligned for clinics and facilities needing solar power backup, IT and hygiene support.",
    iconName: "HeartPulse",
  },
  {
    name: "Industrial & Commercial Organisations",
    description:
      "Geared toward electrical installations, security systems, bulk supplies and maintenance.",
    iconName: "Factory",
  },
  {
    name: "Individuals & Entrepreneurs",
    description:
      "Accessible for personal technology hardware, solar kits, software and branding needs.",
    iconName: "UserCheck",
  },
];

export const QUALITY_COMMITMENTS: string[] = [
  "Providing clear product descriptions and accurate technical specifications.",
  "Using appropriate, dependable materials and verified equipment.",
  "Communicating project requirements, scope and timelines upfront.",
  "Maintaining transparency in KES quotations, invoices and transactions.",
  "Handling customer data and project information responsibly.",
  "Providing support according to the agreed service scope.",
  "Working continuously towards customer satisfaction and improvement.",
];
