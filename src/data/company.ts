export const COMPANY = {
  name: "GELWO TECHNOLOGIES",
  shortName: "GELWO",
  tagline: "Securing Spaces. Powering Progress. Connecting Technology.",
  statement:
    "Your Trusted Partner in Technology, Supplies and Professional Solutions.",
  announcement:
    "Welcome to GELWO Technologies — Your One-Stop Partner for Technology, Supplies and Professional Services. Explore Our Solutions Today!",
  currency: {
    code: "KES",
    symbol: "KSh",
  },
  contact: {
    physicalAddress:
      "Lwande Apartment, Room 52, Along Kakamega–Kisumu Highway (A1) (near Kakamega CBD & Muliro Gardens), Kakamega County, Kenya",
    gps: {
      lat: 0.268965,
      lng: 34.750483,
      display: "0.268965° N, 34.750483° E",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=0.268965,34.750483",
    },
    postalAddress: "P.O. Box 1559–50100, Kakamega, Kenya",
    phones: ["079-782-9911", "0112 556 940"],
    primaryPhone: "079-782-9911",
    primaryPhoneTel: "+254797829911",
    secondaryPhone: "0112 556 940",
    secondaryPhoneTel: "+254112556940",
    whatsapp: "254112556940",
    whatsappDisplay: "0112 556 940",
    email: "gelwotech@gmail.com",
    businessHours: {
      weekdays: "Mon – Sat: 8:00 AM – 4:00 PM",
      saturday: "Mon – Sat: 8:00 AM – 4:00 PM",
      sunday: "Sunday: Closed",
      summary: "Mon–Sat: 8:00 AM – 4:00 PM",
    },
  },
  socials: [
    { name: "Facebook", href: "#facebook-official", handle: "GELWO Technologies" },
    { name: "Instagram", href: "#instagram-official", handle: "@gelwotech" },
    { name: "TikTok", href: "#tiktok-official", handle: "@gelwotech" },
  ],
} as const;

export function formatKES(amount: number): string {
  return `KSh ${amount.toLocaleString("en-KE")}`;
}
