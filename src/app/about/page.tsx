import type { Metadata } from "next";
import {
  AboutHeroSection,
  CompanyOverviewSection,
  BackgroundAndWhoWeAreSection,
  WhatWeDoSection,
  MissionVisionValuesSection,
  ApproachAndWhyChooseSection,
  ServeReachComplianceSection,
  AboutCtaSection,
} from "@/components/about/AboutSections";

export const metadata: Metadata = {
  title: "About Us | GELWO Technologies",
  description:
    "Learn about GELWO Technologies (established 2022 in Kakamega County, Kenya) — our mission, vision, core values, business divisions and customer commitment.",
};

export default function AboutPage() {
  return (
    <>
      <AboutHeroSection />
      <CompanyOverviewSection />
      <BackgroundAndWhoWeAreSection />
      <WhatWeDoSection />
      <MissionVisionValuesSection />
      <ApproachAndWhyChooseSection />
      <ServeReachComplianceSection />
      <AboutCtaSection />
    </>
  );
}
