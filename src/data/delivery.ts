import { COMPANY } from "@/data/company";

export interface DeliveryHQConfig {
  id: string;
  address: string;
  lat: number;
  lng: number;
  updatedAt?: string;
}

export interface DeliveryTariffTier {
  id: string;
  minKm: number;
  maxKm: number | null; // null = no upper limit (e.g. above 60 km)
  feeKES: number | null; // null = Manual quotation required
  label: string;
  sortOrder: number;
}

export type TransportProviderType = "boda_boda" | "matatu_parcel" | "courier";

export interface TransportProvider {
  id: string;
  name: string;
  providerType: TransportProviderType;
  phone: string;
  serviceAreas: string;
  agreedFareKES: number;
  active: boolean;
  createdAt?: string;
}

export type TransportMode =
  | "boda_local"
  | "matatu_parcel"
  | "courier"
  | "matatu_plus_boda"
  | "self_collection";

export type DeliveryMilestone =
  | "Pending Review"
  | "Dispatch Ready"
  | "Provider Assigned"
  | "Parcel Collected"
  | "In Transit"
  | "Arrived"
  | "Delivered";

export const DELIVERY_MILESTONES: DeliveryMilestone[] = [
  "Pending Review",
  "Dispatch Ready",
  "Provider Assigned",
  "Parcel Collected",
  "In Transit",
  "Arrived",
  "Delivered",
];

export const TRANSPORT_MODE_LABELS: Record<TransportMode, string> = {
  boda_local: "Boda Boda (Local Delivery)",
  matatu_parcel: "Matatu Parcel Transport",
  courier: "Courier Delivery (Approved)",
  matatu_plus_boda: "Matatu Parcel + Final-Mile Boda Boda",
  self_collection: "Self-Collection at HQ",
};

export interface DeliveryRecord {
  orderRef: string;
  customerName: string;
  destinationAddress: string;
  destinationLat: number;
  destinationLng: number;
  roadDistanceKm: number | null;
  routeStatus: "CALCULATED" | "MANUAL_QUOTATION" | "UNAVAILABLE";
  customerDeliveryFeeKES: number; // 0 for free, or tariff fee, or revised quotation
  manualQuoteRequired: boolean;
  revisedQuoteKES?: number | null;
  transportMode: TransportMode;
  primaryProviderId?: string | null;
  finalMileProviderId?: string | null;
  bodaCostKES: number;
  matatuCostKES: number;
  collectionHandlingKES: number;
  finalMileCostKES: number;
  dispatchApproved: boolean;
  milestone: DeliveryMilestone;
  proofOfDeliveryNote?: string;
  deliveredAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export const DEFAULT_HQ_CONFIG: DeliveryHQConfig = {
  id: "main-hq",
  address: COMPANY.contact.physicalAddress,
  lat: COMPANY.contact.gps.lat,
  lng: COMPANY.contact.gps.lng,
};

export const INITIAL_DELIVERY_TARIFFS: DeliveryTariffTier[] = [
  { id: "tier-1", minKm: 0, maxKm: 2, feeKES: 0, label: "0–2 km", sortOrder: 1 },
  { id: "tier-2", minKm: 2, maxKm: 7, feeKES: 100, label: "Above 2–7 km", sortOrder: 2 },
  { id: "tier-3", minKm: 7, maxKm: 15, feeKES: 200, label: "Above 7–15 km", sortOrder: 3 },
  { id: "tier-4", minKm: 15, maxKm: 25, feeKES: 300, label: "Above 15–25 km", sortOrder: 4 },
  { id: "tier-5", minKm: 25, maxKm: 40, feeKES: 400, label: "Above 25–40 km", sortOrder: 5 },
  { id: "tier-6", minKm: 40, maxKm: 60, feeKES: 500, label: "Above 40–60 km", sortOrder: 6 },
  { id: "tier-7", minKm: 60, maxKm: null, feeKES: null, label: "Above 60 km", sortOrder: 7 },
];

export function lookupTariffForDistance(
  distanceKm: number,
  tariffs: DeliveryTariffTier[]
): { tier: DeliveryTariffTier | null; feeKES: number | null; manualQuoteRequired: boolean } {
  const sorted = [...tariffs].sort((a, b) => a.sortOrder - b.sortOrder);
  for (const tier of sorted) {
    const aboveMin = tier.minKm === 0 ? distanceKm >= 0 : distanceKm > tier.minKm;
    const belowMax = tier.maxKm === null ? true : distanceKm <= tier.maxKm;
    if (aboveMin && belowMax) {
      return {
        tier,
        feeKES: tier.feeKES,
        manualQuoteRequired: tier.feeKES === null,
      };
    }
  }
  return { tier: null, feeKES: null, manualQuoteRequired: true };
}

export function computeDeliveryFinancials(record: DeliveryRecord) {
  const effectiveCustomerFeeKES =
    record.revisedQuoteKES !== null && record.revisedQuoteKES !== undefined
      ? record.revisedQuoteKES
      : record.customerDeliveryFeeKES;

  const totalActualCostKES =
    (Number(record.bodaCostKES) || 0) +
    (Number(record.matatuCostKES) || 0) +
    (Number(record.collectionHandlingKES) || 0) +
    (Number(record.finalMileCostKES) || 0);

  const surplusOrShortfallKES = effectiveCustomerFeeKES - totalActualCostKES;
  const isGelwoFundedFreeDelivery =
    effectiveCustomerFeeKES === 0 && totalActualCostKES > 0;
  const exceedsTariffFlag =
    record.manualQuoteRequired ||
    record.routeStatus !== "CALCULATED" ||
    totalActualCostKES > effectiveCustomerFeeKES;

  return {
    effectiveCustomerFeeKES,
    totalActualCostKES,
    surplusOrShortfallKES,
    isGelwoFundedFreeDelivery,
    exceedsTariffFlag,
  };
}
