export type MarketingPlatform =
  | "instagram"
  | "facebook"
  | "tiktok"
  | "whatsapp"
  | "linkedin";

export type MarketingStatus =
  | "Generated"
  | "Awaiting Approval"
  | "Approved"
  | "Scheduled"
  | "Published"
  | "Failed"
  | "Rejected";

export interface MarketingCampaign {
  id: string;
  name: string;
  objective: string;
  targetAudience: string;
  itemType: "product" | "service" | "brand";
  itemRef?: string;
  itemName: string;
  platforms: MarketingPlatform[];
  description?: string;
  startDate?: string;
  endDate?: string;
  status: MarketingStatus;
  createdAt: string;
}

export interface MarketingContentItem {
  id: string;
  campaignId?: string;
  platform: MarketingPlatform;
  contentType: "post" | "poster_brief" | "video_script" | "status" | "announcement";
  title: string;
  caption: string;
  hashtags: string;
  cta: string;
  visualPrompt?: string;
  scheduledFor?: string;
  status: MarketingStatus;
  createdAt: string;
}

export const PLATFORM_LABELS: Record<MarketingPlatform, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
  whatsapp: "WhatsApp Business",
  linkedin: "LinkedIn",
};

export const CAMPAIGN_OBJECTIVES = [
  "Brand awareness",
  "Customer acquisition",
  "Product sales",
  "Service enquiries",
  "Website traffic",
  "Customer engagement",
  "Lead generation",
  "Customer retention",
];
